"""Verify password accounts, session handling and that a role is needed for the audit trail."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select

from backend.app.main import create_app
from backend.app.services.database import account_sessions, accounts
from backend.tests.test_audit import database, review, settings  # noqa: F401

PERSON = {"email": "Asha@Example.com", "name": "Asha", "password": "correct horse battery"}
LOGIN = {"email": "asha@example.com", "password": PERSON["password"]}


@pytest.fixture
def client(database):  # noqa: F811
    config = settings(database).model_copy(update={"local_accounts": True})
    with TestClient(create_app(config)) as test_client:
        yield test_client


def bearer(session):
    return {"Authorization": f"Bearer {session.json()['token']}"}


def test_sign_up_sign_in_and_sign_out(client):
    created = client.post("/api/auth/signup", json=PERSON)
    assert created.status_code == 201
    assert created.json()["account"]["email"] == "asha@example.com"
    assert client.post("/api/auth/signup", json=PERSON).status_code == 409
    assert client.post("/api/auth/login", json={**LOGIN, "password": "wrong"}).status_code == 401
    unknown = client.post("/api/auth/login", json={**LOGIN, "email": "nobody@example.com"})
    assert unknown.json()["message"] == "Email or password is incorrect."

    session = client.post("/api/auth/login", json={**LOGIN, "remember": True})
    assert client.get("/api/auth/me", headers=bearer(session)).json()["name"] == "Asha"
    assert client.post("/api/auth/logout", headers=bearer(session)).status_code == 200
    assert client.get("/api/auth/me", headers=bearer(session)).status_code == 401
    # Signing out one device leaves the others signed in.
    assert client.get("/api/auth/me", headers=bearer(created)).status_code == 200


def test_weak_passwords_and_bad_emails_are_refused(client):
    for change in ({"password": "short"}, {"email": "not-an-email"}, {"name": "  "}):
        assert client.post("/api/auth/signup", json={**PERSON, **change}).status_code == 422
    same = {**PERSON, "password": PERSON["email"]}
    assert client.post("/api/auth/signup", json=same).json()["code"] == "weak_password"


def test_repeated_guesses_are_slowed_down(client):
    codes = [client.post("/api/auth/login", json=LOGIN).status_code for _ in range(11)]
    assert codes == [401] * 10 + [429]


def test_the_audit_trail_needs_a_role_and_records_the_account(client):
    session = client.post("/api/auth/signup", json=PERSON)
    record = lambda headers: client.post("/api/audit/reviews", json=review(), headers=headers)  # noqa: E731
    assert record(bearer(session)).status_code == 403
    client.app.state.accounts.set_role("asha@example.com", "viewer")
    assert client.get("/api/audit/reviews", headers=bearer(session)).status_code == 200
    assert record(bearer(session)).status_code == 403
    client.app.state.accounts.set_role("asha@example.com", "analyst")
    saved = record(bearer(session)).json()
    assert saved["analyst_verified"] is True
    assert saved["analyst_id"] == session.json()["account"]["id"]
    # Shared tokens stop working, as they do with Clerk.
    assert record({"Authorization": "Bearer analyst-token"}).status_code == 401
    assert record({"Authorization": "Bearer nc_made-up"}).status_code == 401


def test_only_hashes_are_stored(client, database):  # noqa: F811
    token = client.post("/api/auth/signup", json=PERSON).json()["token"]
    engine = create_engine(database)
    with engine.connect() as conn:
        stored = str(
            conn.execute(select(accounts)).all() + conn.execute(select(account_sessions)).all()
        )
    engine.dispose()
    assert PERSON["password"] not in stored and token not in stored


def test_accounts_are_off_by_default(database):  # noqa: F811
    with TestClient(create_app(settings(database))) as client:
        assert client.post("/api/auth/signup", json=PERSON).status_code == 503
        assert client.get("/api/compliance/status").json()["accounts_configured"] is False
