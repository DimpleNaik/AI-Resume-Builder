import json
import os
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlmodel import SQLModel, Session, select, create_engine
from models import User, Resume
from schemas import UserCreate, UserRead, ResumeCreate, ResumeRead
from auth import get_password_hash, verify_password, create_access_token, decode_access_token
from typing import List
from jose import JWTError
from dotenv import load_dotenv
from groq import Groq


app = FastAPI(title="Resume Builder API")

load_dotenv()

# Initialize Groq client
client = Groq(api_key=os.getenv("GROQ_API_KEY"))
print("🔑 Loaded OpenAI key:", os.getenv("OPENAI_API_KEY"))


# --- Database Setup ---
sqlite_file_name = "database.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"
engine = create_engine(sqlite_url, echo=False)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

# --- Helper Functions ---
def get_user_by_email(session: Session, email: str):
    """Fetch user by email (case-insensitive)."""
    return session.exec(select(User).where(User.email == email.lower())).first()

def get_db():
    with Session(engine) as session:
        yield session

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid token"
    )
    try:
        payload = decode_access_token(token)
        email = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = get_user_by_email(db, email)
    if user is None:
        raise credentials_exception
    return user


# --- API Endpoints ---

@app.get("/")
def read_root():
    return {"message": "Welcome to FastAPI Resume Backend!"}


# ---------- REGISTER ----------
@app.post("/register", response_model=UserRead)
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = get_user_by_email(db, user.email)
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Email '{user.email}' is already registered"
        )

    hashed_pw = get_password_hash(user.password)
    new_user = User(
        email=user.email.lower(),
        name=user.name,
        password=hashed_pw
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    print(f"✅ User registered successfully: {new_user.email}")
    return new_user


# ---------- LOGIN / TOKEN ----------
@app.post("/token")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Authenticate user and issue JWT token."""
    print(f"🔐 Login attempt: {form_data.username}")

    user = get_user_by_email(db, form_data.username)
    if not user:
        print("❌ User not found")
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    if not verify_password(form_data.password, user.password):
        print("❌ Password mismatch for user:", user.email)
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    token = create_access_token({"sub": user.email})
    print("✅ Token issued successfully for:", user.email)

    return {"access_token": token, "token_type": "bearer"}


# ---------- GET CURRENT USER ----------
@app.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)):
    print("👤 Current user accessed:", current_user.email)
    return current_user


# ---------- CREATE RESUME ----------
@app.post("/resumes", response_model=ResumeRead)
def create_resume(
    resume: ResumeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_resume = Resume(
        file_name=resume.file_name,
        personal_info=json.dumps(resume.personal_info),
        education_list=json.dumps(resume.education_list),
        experience_list=json.dumps(resume.experience_list),
        skills=resume.skills,
        owner_id=current_user.id
    )

    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)

    print(f"📝 Resume '{resume.file_name}' saved for user: {current_user.email}")

    return ResumeRead(
        id=db_resume.id,
        file_name=db_resume.file_name,
        personal_info=json.loads(db_resume.personal_info),
        education_list=json.loads(db_resume.education_list),
        experience_list=json.loads(db_resume.experience_list),
        skills=db_resume.skills,
        owner_id=db_resume.owner_id
    )


# ---------- GET ALL RESUMES ----------
@app.get("/resumes", response_model=List[ResumeRead])
def get_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_resumes = db.exec(select(Resume).where(Resume.owner_id == current_user.id)).all()
    resumes = [
        ResumeRead(
            id=r.id,
            file_name=r.file_name,
            personal_info=json.loads(r.personal_info),
            education_list=json.loads(r.education_list),
            experience_list=json.loads(r.experience_list),
            skills=r.skills,
            owner_id=r.owner_id
        )
        for r in db_resumes
    ]

    print(f"📄 {len(resumes)} resumes fetched for user: {current_user.email}")
    return resumes


@app.post("/suggest-skills")
def suggest_skills(
    data: dict,
    current_user: User = Depends(get_current_user)
):
    """
    Suggest relevant skills for a given job role using AI.
    """
    job_role = data.get("role", "").strip()
    if not job_role:
        raise HTTPException(status_code=400, detail="Job role is required")

    prompt = f"""
    Suggest a concise, comma-separated list of the most relevant technical and soft skills 
    for a candidate applying as a '{job_role}'.
    Focus on current, in-demand skills. 
    Keep it under 15 skills.
    """

    try:
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "You are a career expert and resume advisor."},
                {"role": "user", "content": prompt}
            ]
        )

        skills_suggestion = response.choices[0].message.content.strip()

        print(f"🎯 AI suggested skills for role '{job_role}' -> {current_user.email}")
        return {"skills": skills_suggestion}

    except Exception as e:
        print("❌ Error generating skill suggestions:", str(e))
        raise HTTPException(status_code=500, detail="AI skill suggestion failed.")
