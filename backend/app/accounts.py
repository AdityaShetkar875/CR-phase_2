"""Give an account its audit role from an operator-controlled shell."""

import argparse

from sqlalchemy import create_engine

from backend.app.config import ApiSettings
from backend.app.services.accounts import Accounts
from backend.app.services.errors import ServiceError


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("email")
    parser.add_argument("role", choices=("analyst", "viewer", "none"))
    args = parser.parse_args()
    settings = ApiSettings()
    if settings.database_url is None:
        parser.exit(1, "Set DATABASE_URL and run the migrations first.\n")
    engine = create_engine(settings.database_url.get_secret_value())
    try:
        Accounts(engine).set_role(args.email, None if args.role == "none" else args.role)
    except ServiceError as error:
        parser.exit(1, f"{error.code}: {error.message}\n")
    finally:
        engine.dispose()
    print(f"The role is now {args.role}.")


if __name__ == "__main__":
    main()
