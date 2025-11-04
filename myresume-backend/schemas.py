from pydantic import BaseModel, EmailStr
from typing import List, Optional

class UserCreate(BaseModel):
    email: str
    name: str
    password: str

class UserRead(BaseModel):
    id: int
    email: EmailStr
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class ResumeCreate(BaseModel):
    file_name: str
    personal_info: dict
    education_list: list
    experience_list: list
    skills: str

class ResumeRead(BaseModel):
    id: int
    file_name: str
    personal_info: dict  # ✅ Fixed indentation
    education_list: list
    experience_list: list
    skills: str
    owner_id: int
