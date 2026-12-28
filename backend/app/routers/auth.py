"""Sign up, sign in and sign out with an email and password."""

from typing import Annotated, Any

from fastapi import APIRouter, Header, Request

from backend.app.schemas.auth import Account, Session, SignedOut, SignInRequest, SignUpRequest
from backend.app.services.accounts import Accounts
from backend.app.services.errors import ERROR_RESPONSES, ServiceError

router = APIRouter(prefix="/api/auth", tags=["Accounts"])
Authorization = Annotated[str | None, Header()]


def _responses(*codes: int) -> dict[int | str, dict[str, Any]]:
    return {code: ERROR_RESPONSES[code] for code in codes}


def _accounts(request: Request) -> Accounts:
    service: Accounts | None = request.app.state.accounts
    if service is None:
        raise ServiceError(503, "accounts_unavailable", "Password accounts are not turned on here.")
    return service


def _token(authorization: str | None) -> str:
    scheme, _, supplied = (authorization or "").partition(" ")
    if scheme.lower() != "bearer" or not supplied:
        raise ServiceError(401, "authorization_required", "Sign in to continue.")
    return supplied


@router.post("/signup", status_code=201, responses=_responses(409, 422, 429, 503))
def sign_up(payload: SignUpRequest, request: Request) -> Session:
    return _accounts(request).sign_up(payload.email, payload.name, payload.password)


@router.post("/login", responses=_responses(401, 422, 429, 503))
def sign_in(payload: SignInRequest, request: Request) -> Session:
    return _accounts(request).sign_in(payload.email, payload.password, payload.remember)


@router.post("/logout", responses=_responses(401, 503))
def sign_out(request: Request, authorization: Authorization = None) -> SignedOut:
    _accounts(request).sign_out(_token(authorization))
    return SignedOut()


@router.get("/me", responses=_responses(401, 503))
def me(request: Request, authorization: Authorization = None) -> Account:
    return _accounts(request).verify(_token(authorization))
