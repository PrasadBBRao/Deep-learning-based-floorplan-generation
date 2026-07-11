from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import models, schemas, crud
from db import SessionLocal, engine, run_safe_migrations
from ml_model import generate_floorplan
import random
import json

# Create DB tables
models.Base.metadata.create_all(bind=engine)
run_safe_migrations()

app = FastAPI(title="Floorplan Generator API")

# CORS configuration to allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# JWT settings
SECRET_KEY = "a175a364285f589de8e4aa5630bac67859a6f3c691c55a0c0d8d8eb37d8115a9y"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

# Hardcoded admin credentials
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "Admin@123"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/token")

# Dependency for DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

class SimpleUser:
    def __init__(self, id: int, username: str):
        self.id = id
        self.username = username

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(status_code=401, detail="Could not validate credentials")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str | None = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    # Allow admin user without DB record
    if username == ADMIN_USERNAME:
        return SimpleUser(0, ADMIN_USERNAME)
    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise credentials_exception
    return user


# Register user
@app.post("/register/", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    created = crud.create_user(db, user)
    if created is None:
        raise HTTPException(status_code=400, detail="Username already exists")
    return created


# OAuth2 token endpoint (password grant)
@app.post("/token")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Hardcoded admin
    if form_data.username == ADMIN_USERNAME and form_data.password == ADMIN_PASSWORD:
        access_token = create_access_token({"sub": ADMIN_USERNAME})
        return {"access_token": access_token, "token_type": "bearer", "user": {"id": 0, "username": ADMIN_USERNAME}}
    # Regular user from DB
    user = crud.login_user(db, schemas.UserLogin(username=form_data.username, password=form_data.password))
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access_token = create_access_token({"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer", "user": schemas.UserResponse.model_validate(user).dict()}


# Generate floorplan
@app.post("/floorplan/preview")
def floorplan_preview(req: schemas.FloorplanRequest, current_user: models.User = Depends(get_current_user)):
    result = generate_floorplan(req.prompt)
    return result

@app.post("/floorplan/confirm")
def floorplan_confirm(req: schemas.FloorplanRequest, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    result = generate_floorplan(req.prompt)
    # Convert room_details to JSON string if it exists
    room_details_str = None
    if result.get("room_details"):
        room_details_str = json.dumps(result.get("room_details"))
    chat = crud.save_chat(db, current_user.id, req.prompt, result["text"], req.input_type, result.get("image"), room_details_str)
    
    # Return properly formatted response
    chat_dict = {
        "id": chat.id,
        "user_id": chat.user_id,
        "prompt": chat.prompt,
        "response": chat.response,
        "image": chat.image,
        "input_type": chat.input_type,
        "room_details": None,
        "created_at": None
    }
    # Convert room_details JSON to list
    if hasattr(chat, 'room_details') and chat.room_details:
        try:
            chat_dict["room_details"] = json.loads(chat.room_details)
        except:
            chat_dict["room_details"] = None
    # Convert datetime to string
    if hasattr(chat, 'created_at') and chat.created_at:
        chat_dict["created_at"] = chat.created_at.isoformat()
    return chat_dict

@app.post("/floorplan/regenerate")
def floorplan_regenerate(req: schemas.FloorplanRequest, current_user: models.User = Depends(get_current_user)):
    try:
        # Generate a random seed and layout strategy to create a different floorplan
        seed = random.randint(1, 10000)
        layout_strategies = ["default", "grid", "circular", "organic"]
        layout_strategy = random.choice(layout_strategies)
        
        print(f"Regenerating floorplan with seed: {seed}, strategy: {layout_strategy}, prompt: {req.prompt}")
        
        result = generate_floorplan(req.prompt, seed=seed, layout_strategy=layout_strategy)
        
        print(f"Regenerate result: {result}")
        return result
        
    except Exception as e:
        print(f"Error in regenerate endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error regenerating floorplan: {str(e)}")


# Admin: fetch chat history
@app.get("/admin/chats/")
def get_chats(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    chats = crud.get_all_chats(db)
    # Convert room_details JSON to list for response
    result = []
    for chat in chats:
        chat_dict = {
            "id": chat.id,
            "user_id": chat.user_id,
            "prompt": chat.prompt,
            "response": chat.response,
            "image": chat.image,
            "input_type": chat.input_type,
            "room_details": None,
            "created_at": None
        }
        # Convert room_details JSON to list
        if hasattr(chat, 'room_details') and chat.room_details:
            try:
                chat_dict["room_details"] = json.loads(chat.room_details)
            except:
                chat_dict["room_details"] = None
        # Convert datetime to string
        if hasattr(chat, 'created_at') and chat.created_at:
            chat_dict["created_at"] = chat.created_at.isoformat()
        result.append(chat_dict)
    return result

@app.get("/admin/users/", response_model=list[schemas.UserResponse])
def list_users(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.User).all()

@app.get("/admin/users/{user_id}/chats")
def list_user_chats(user_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    chats = db.query(models.Chat).filter(models.Chat.user_id == user_id).all()
    # Convert room_details JSON to list for response
    result = []
    for chat in chats:
        chat_dict = {
            "id": chat.id,
            "user_id": chat.user_id,
            "prompt": chat.prompt,
            "response": chat.response,
            "image": chat.image,
            "input_type": chat.input_type,
            "room_details": None,
            "created_at": None
        }
        # Convert room_details JSON to list
        if hasattr(chat, 'room_details') and chat.room_details:
            try:
                chat_dict["room_details"] = json.loads(chat.room_details)
            except:
                chat_dict["room_details"] = None
        # Convert datetime to string
        if hasattr(chat, 'created_at') and chat.created_at:
            chat_dict["created_at"] = chat.created_at.isoformat()
        result.append(chat_dict)
    return result
