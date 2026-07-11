from pydantic import BaseModel

# User schemas
class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str

    class Config:
        from_attributes = True   # ✅ replaces orm_mode


# Floorplan request schema
class FloorplanRequest(BaseModel):
    prompt: str
    input_type: str   # text | form | voice


# Chat response schema
class ChatResponse(BaseModel):
    id: int
    user_id: int
    prompt: str
    response: str
    image: str | None = None
    input_type: str
    room_details: list | None = None
    created_at: str | None = None

    class Config:
        from_attributes = True   # ✅ replaces orm_mode
