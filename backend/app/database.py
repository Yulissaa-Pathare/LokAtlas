"""The database connection.

- engine: knows how to talk to PostgreSQL (holds a pool of open connections).
- SessionLocal: makes a Session, our "conversation" with the database for one request.
- Base: the parent class for our table models in models.py.
- get_db: a FastAPI dependency that hands each request its own session and closes it afterwards.
"""

import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Load the .env file from the repo root (C:\LokAtlas\.env) into environment variables.
load_dotenv(Path(__file__).resolve().parents[2] / ".env")

DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set. Copy .env.example to .env and fill it in.")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db  # the endpoint runs here
    finally:
        db.close()  # always runs, even if the endpoint raised an error
