from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship


class User(SQLModel, table = True):
    id: Optional[int] = Field(default = None, primary_key = True)
    email: str = Field(index = True, unique = True)
    name: str
    password: str 
    resumes: List["Resume"] = Relationship(back_populates = "owner")

class Resume(SQLModel, table = True):
    id: Optional[int] = Field(default = None, primary_key = True)
    file_name: str
    personal_info: str  # You can store as JSON string
    education_list: str # Store as JSON string
    experience_list: str
    skills: str
    owner_id: int = Field(foreign_key="user.id")
    owner: Optional[User] = Relationship(back_populates="resumes")