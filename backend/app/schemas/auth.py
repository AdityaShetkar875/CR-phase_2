"""Contracts for email and password accounts."""

from datetime import datetime
from typing import Annotated, Literal

from needlecast_ml.evaluation.artifacts import Record
from pydantic import Field, StringConstraints

Role = Literal["analyst", "viewer"]
Email = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        to_lower=True,
        max_length=254,
        pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$",
    ),
]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]


class SignUpRequest(Record):
    email: Email
    name: Name
    password: str = Field(min_length=8, max_length=200)


class SignInRequest(Record):
    email: Email
    password: str = Field(min_length=1, max_length=200)
    remember: bool = False


class Account(Record):
    id: str
    email: str
    name: str
    # Accounts start without a role. An operator grants one before the audit trail opens.
    role: Role | None


class Session(Record):
    token: str
    expires_at: datetime
    account: Account


class SignedOut(Record):
    signed_out: Literal[True] = True
