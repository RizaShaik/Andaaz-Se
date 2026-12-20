from sqlalchemy import create_engine, text
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.config import settings

connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}

engine = create_engine(settings.database_url, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create database tables if they do not exist."""
    import app.models  # noqa: F401

    Base.metadata.create_all(bind=engine)

    # Safe backward-compatible column migration for existing SQLite databases
    if settings.database_url.startswith("sqlite"):
        with engine.connect() as conn:
            cols = {row[1] for row in conn.execute(text("PRAGMA table_info(recipes)"))}
            if "heritage_story" not in cols:
                conn.execute(text("ALTER TABLE recipes ADD COLUMN heritage_story JSON"))
                conn.commit()
