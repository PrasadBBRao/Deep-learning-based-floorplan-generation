import models, schemas
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

# Create new user
def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(username=user.username, password=user.password)
    db.add(db_user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        return None
    db.refresh(db_user)
    return db_user

# Login user
def login_user(db: Session, user: schemas.UserLogin):
    return (
        db.query(models.User)
        .filter(
            models.User.username == user.username,
            models.User.password == user.password,
        )
        .first()
    )

# Save chat
def save_chat(db: Session, user_id: int, prompt: str, response: str, input_type: str, image: str | None = None, room_details: str | None = None):
    db_chat = models.Chat(user_id=user_id, prompt=prompt, response=response, input_type=input_type, image=image, room_details=room_details)
    db.add(db_chat)
    db.commit()
    db.refresh(db_chat)
    return db_chat

# Get all chats (admin panel)
def get_all_chats(db: Session):
    return db.query(models.Chat).all()
