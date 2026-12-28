"""Email and password accounts with sessions that can be ended on the server."""

import hashlib
import secrets
from base64 import b64decode, b64encode
from collections import deque
from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from hmac import compare_digest
from threading import Lock
from time import monotonic
from typing import Any, TypeVar
from uuid import uuid4

from sqlalchemy import select
from sqlalchemy.engine import Connection, Engine
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from backend.app.schemas.auth import Account, Role, Session
from backend.app.services.database import account_sessions, accounts
from backend.app.services.errors import ServiceError

T = TypeVar("T")
TOKEN_PREFIX = "nc_"
SHORT, REMEMBERED = timedelta(hours=12), timedelta(days=30)
SCRYPT = {"n": 2**14, "r": 8, "p": 5, "dklen": 32}


def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, **SCRYPT)
    return f"{b64encode(salt).decode()}${b64encode(digest).decode()}"


def password_matches(password: str, stored: str) -> bool:
    salt = b64decode(stored.partition("$")[0])
    return compare_digest(hash_password(password, salt), stored)


# Checked when an email is unknown, so both cases take the same time.
_NO_ACCOUNT = hash_password(secrets.token_urlsafe(16))


def _digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


class AttemptLimit:
    """Allow a number of attempts per key each minute, within this API process."""

    def __init__(self, limit: int) -> None:
        self.limit = limit
        self.attempts: dict[str, deque[float]] = {}
        self.lock = Lock()

    def check(self, key: str) -> None:
        now = monotonic()
        with self.lock:
            self.attempts = {k: v for k, v in self.attempts.items() if v[-1] > now - 60}
            recent = self.attempts.setdefault(key, deque(maxlen=self.limit))
            if len(recent) == self.limit and recent[0] > now - 60:
                raise ServiceError(429, "too_many_attempts", "Too many attempts. Wait a minute.")
            recent.append(now)


def _account(row: Any) -> Account:
    return Account(id=row["id"], email=row["email"], name=row["name"], role=row["role"])


class Accounts:
    def __init__(self, engine: Engine) -> None:
        self.engine = engine
        self.per_email = AttemptLimit(10)
        # Hashing is slow on purpose, so cap the total as well.
        self.overall = AttemptLimit(60)

    def _run(self, operation: Callable[[Connection], T]) -> T:
        try:
            with self.engine.begin() as conn:
                return operation(conn)
        except IntegrityError as error:
            raise ServiceError(
                409, "account_exists", "An account with this email already exists. Sign in instead."
            ) from error
        except SQLAlchemyError as error:
            raise ServiceError(
                503, "accounts_unavailable", "Accounts are unavailable right now."
            ) from error

    def _limit(self, email: str) -> None:
        self.per_email.check(email)
        self.overall.check("all")

    @staticmethod
    def _start(conn: Connection, account: Account, length: timedelta) -> Session:
        now = datetime.now(UTC)
        token = TOKEN_PREFIX + secrets.token_urlsafe(32)
        conn.execute(account_sessions.delete().where(account_sessions.c.expires_at <= now))
        conn.execute(
            account_sessions.insert().values(
                token_hash=_digest(token), account_id=account.id, expires_at=now + length
            )
        )
        return Session(token=token, expires_at=now + length, account=account)

    def sign_up(self, email: str, name: str, password: str) -> Session:
        self._limit(email)
        if password.strip().lower() == email:
            raise ServiceError(422, "weak_password", "Your password cannot be your email address.")
        account = Account(id=f"acct_{uuid4().hex}", email=email, name=name, role=None)
        password_hash = hash_password(password)

        def insert(conn: Connection) -> Session:
            conn.execute(
                accounts.insert().values(
                    **account.model_dump(),
                    password_hash=password_hash,
                    created_at=datetime.now(UTC),
                )
            )
            return self._start(conn, account, SHORT)

        return self._run(insert)

    def sign_in(self, email: str, password: str, remember: bool) -> Session:
        self._limit(email)
        row = self._run(
            lambda conn: (
                conn.execute(select(accounts).where(accounts.c.email == email))
                .mappings()
                .one_or_none()
            )
        )
        matches = password_matches(password, row["password_hash"] if row else _NO_ACCOUNT)
        if row is None or not matches:
            raise ServiceError(401, "wrong_credentials", "Email or password is incorrect.")
        length = REMEMBERED if remember else SHORT
        return self._run(lambda conn: self._start(conn, _account(row), length))

    def sign_out(self, token: str) -> None:
        self._run(
            lambda conn: conn.execute(
                account_sessions.delete().where(account_sessions.c.token_hash == _digest(token))
            )
        )

    def verify(self, token: str) -> Account:
        """Return the account behind a session. The role is read fresh on every request."""
        query = (
            select(accounts)
            .join(account_sessions, account_sessions.c.account_id == accounts.c.id)
            .where(
                account_sessions.c.token_hash == _digest(token),
                account_sessions.c.expires_at > datetime.now(UTC),
            )
        )
        row = self._run(lambda conn: conn.execute(query).mappings().one_or_none())
        if row is None:
            raise ServiceError(401, "authorization_required", "Sign in again to continue.")
        return _account(row)

    def set_role(self, email: str, role: Role | None) -> None:
        changed = self._run(
            lambda conn: (
                conn.execute(
                    accounts.update()
                    .where(accounts.c.email == email.strip().lower())
                    .values(role=role)
                ).rowcount
            )
        )
        if not changed:
            raise ServiceError(404, "account_not_found", "No account uses that email.")
