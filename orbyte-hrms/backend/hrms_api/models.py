from sqlmodel import SQLModel, Field, Relationship
from datetime import date, datetime
from typing import Optional

class User(SQLModel, table=True):
    __tablename__ = "users"

    # Primary Internal ID
    id: Optional[int] = Field(default=None, primary_key=True)
    
    # --- UNIQUE USER ID ---
    uid: Optional[str] = Field(default=None, unique=True, index=True) 

    # Authentication Fields
    email: str = Field(unique=True, index=True)
    password_hash: str 

    # --- ROLE & HIERARCHY ---
    role: str = Field(default="ic", index=True) 
    manager_id: Optional[int] = Field(default=None, foreign_key="users.id")
    
    # --- RESTORED LEGACY FIELD ---
    # Keeping this so you don't lose your existing text data
    reporting_manager: Optional[str] = Field(default=None)

    # --- EMPLOYEE FIELDS ---
    first_name: Optional[str] = Field(default=None, index=True)
    surname: Optional[str] = Field(default=None, index=True)
    mobile_number: Optional[str] = Field(default=None, unique=True)
    nationality: Optional[str] = Field(default=None)
    gender: Optional[str] = Field(default=None)
    location: Optional[str] = Field(default=None)
    date_of_birth: Optional[date] = Field(default=None)
    date_of_joining: Optional[date] = Field(default=None)
    designation: Optional[str] = Field(default=None)

    # Documentation
    passport_id: Optional[str] = Field(default=None, unique=True)
    passport_expiry: Optional[date] = Field(default=None)
    visa_id: Optional[str] = Field(default=None, unique=True)
    visa_expiry: Optional[date] = Field(default=None)

    # System Status
    is_active: bool = Field(default=True)
    
    # Metadata
    created_at: datetime = Field(default_factory=datetime.utcnow)


    # --- ADD THIS TO THE BOTTOM OF models.py ---

class LeaveRequest(SQLModel, table=True):
    __tablename__ = "leave_requests"

    id: Optional[int] = Field(default=None, primary_key=True)
    
    # This links the leave request directly to the employee asking for it
    user_id: int = Field(foreign_key="users.id", index=True)
    manager_id: Optional[int] = Field(default=None, index=True)
    start_date: date
    end_date: date
    reason: str
    
    # Status can be: "pending", "approved", or "rejected"
    status: str = Field(default="pending", index=True) 
    
    created_at: datetime = Field(default_factory=datetime.utcnow)