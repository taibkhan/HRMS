from pydantic import BaseModel, EmailStr, field_validator
from datetime import date
from typing import Optional

# --- 1. AUTHENTICATION SCHEMAS ---
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str          
    first_name: str    

# --- 2. EMPLOYEE REGISTRATION SCHEMA ---
class EmployeeCreate(BaseModel):
    first_name: str
    email: EmailStr
    mobile_number: str
    passport_id: str
    visa_id: str
    
    # --- HIERARCHY & MANAGER FIELDS ---
    role: Optional[str] = "ic"
    manager_id: Optional[int] = None
    reporting_manager: Optional[str] = None # <--- RESTORED

    surname: Optional[str] = None
    nationality: Optional[str] = None
    gender: Optional[str] = None      
    location: Optional[str] = None    
    designation: Optional[str] = None
    
    date_of_birth: Optional[date] = None
    date_of_joining: Optional[date] = None
    passport_expiry: Optional[date] = None
    visa_expiry: Optional[date] = None

    @field_validator(
        'date_of_birth', 'date_of_joining', 'passport_expiry', 'visa_expiry', 
        'surname', 'nationality', 'designation', 'gender', 'location', 
        'role', 'manager_id', 'reporting_manager', # <--- ADDED HERE
        mode='before'
    )
    @classmethod
    def allow_empty_values(cls, v):
        if v == "" or v is None:
            return None
        return v

# --- 3. EMPLOYEE UPDATE SCHEMA ---
class EmployeeUpdate(BaseModel):
    first_name: str
    email: EmailStr
    mobile_number: str
    passport_id: str
    visa_id: str
    
    # --- HIERARCHY & MANAGER FIELDS ---
    role: Optional[str] = None
    manager_id: Optional[int] = None
    reporting_manager: Optional[str] = None # <--- RESTORED

    surname: Optional[str] = None
    nationality: Optional[str] = None
    gender: Optional[str] = None      
    location: Optional[str] = None    
    designation: Optional[str] = None
    
    date_of_birth: Optional[date] = None
    date_of_joining: Optional[date] = None
    passport_expiry: Optional[date] = None
    visa_expiry: Optional[date] = None

    @field_validator(
        'date_of_birth', 'date_of_joining', 'passport_expiry', 'visa_expiry', 
        'surname', 'nationality', 'designation', 'gender', 'location',
        'role', 'manager_id', 'reporting_manager', # <--- ADDED HERE
        mode='before'
    )
    @classmethod
    def allow_empty_values(cls, v):
        if v == "" or v is None:
            return None
        return v

        # --- ADD THIS TO THE BOTTOM OF schemas.py ---

class LeaveCreate(BaseModel):
    user_id: int
    start_date: date
    end_date: date
    reason: str

class LeaveStatusUpdate(BaseModel):
    status: str