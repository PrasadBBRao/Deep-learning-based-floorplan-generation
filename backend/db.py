from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

SQLALCHEMY_DATABASE_URL = "sqlite:///./floorplan.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Safe migration for adding image and room_details columns to chats
def run_safe_migrations():
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE chats ADD COLUMN image TEXT"))
        except Exception:
            pass
        try:
            conn.execute(text("ALTER TABLE chats ADD COLUMN room_details TEXT"))
        except Exception:
            pass
        try:
            conn.execute(text("ALTER TABLE chats ADD COLUMN created_at DATETIME"))
        except Exception:
            pass
