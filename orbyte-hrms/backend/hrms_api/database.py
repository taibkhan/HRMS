from sqlmodel import SQLModel, create_engine, Session
import os

# Example: postgresql://user:password@host:port/dbname
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/hrms",
)

engine = create_engine(DATABASE_URL, echo=True)


def get_session() -> Session:
    print('2')
    with Session(engine) as session:
        yield session


def init_db() -> None:
    """Create tables if they don't exist."""
    from hrms_api.models import User  # ensure models are imported

    SQLModel.metadata.create_all(engine)