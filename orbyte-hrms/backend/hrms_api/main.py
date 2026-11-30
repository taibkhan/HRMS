import uuid
import smtplib
import os
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import date, timedelta, datetime
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, status, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import select, Session
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from pytz import timezone

# --- INTERNAL IMPORTS ---
from hrms_api.database import engine, get_session, init_db
from hrms_api.models import User, LeaveRequest
from hrms_api.schemas import (
    LoginRequest, TokenResponse, EmployeeCreate, 
    EmployeeUpdate, LeaveCreate, LeaveStatusUpdate
) 
from hrms_api.auth import verify_password, create_access_token, hash_password 

app = FastAPI(title="ZAMRA HRMS Backend")

# --- 1. MAXIMUM CORS CLEARANCE ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. MANUAL OPTIONS INTERCEPTOR ---
@app.middleware("http")
async def cors_handler(request: Request, call_next):
    if request.method == "OPTIONS":
        return Response(
            status_code=200,
            headers={
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "*",
                "Access-Control-Allow-Headers": "*",
            },
        )
    return await call_next(request)

# --- 3. UNIFIED STARTUP PROTOCOL ---
@app.on_event("startup")
def on_startup() -> None:
    # A. Initialize Tables in PostgreSQL
    init_db()
    
    # B. Initialize & Start the Daily Scheduler (IST)
    ist_tz = timezone('Asia/Kolkata')
    scheduler = BackgroundScheduler()
    
    # Set this to a time that makes sense for your daily check
    # e.g., 9:00 AM IST. 
    scheduler.add_job(
        check_expiries, 
        CronTrigger(hour=9, minute=0, timezone=ist_tz)
    )
    scheduler.start()
    print("🚀 HRMS ONLINE: Database synced and Expiry Scheduler active.")

# --- 4. DIAGNOSTIC ROUTES ---
@app.get("/health")
def health():
    return {"status": "ok", "message": "All systems operational", "server_time": datetime.now()}

# --- 5. AUTHENTICATION ---
@app.post("/api/login", response_model=TokenResponse)
def login(payload: LoginRequest, session: Session = Depends(get_session)):
    stmt = select(User).where(User.email == payload.email)
    user = session.exec(stmt).first()
    
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token(subject=str(user.id))
    
    return TokenResponse(
        access_token=token,
        role=user.role,
        first_name=user.first_name
    )

# --- 6. EMPLOYEE REGISTRATION ---
@app.post("/api/employees", status_code=status.HTTP_201_CREATED)
def register_employee(payload: EmployeeCreate, session: Session = Depends(get_session)):
    existing = session.exec(select(User).where(User.email == payload.email)).first()
    if existing:
        raise HTTPException(status_code=400, detail="CONFLICT: Email already exists.")

    generated_uid = str(uuid.uuid4())
    user_data = payload.model_dump()
    user_data["password_hash"] = hash_password("WELCOME2026") 
    user_data["uid"] = generated_uid 

    new_user = User(**user_data)
    session.add(new_user)
    session.commit()
    session.refresh(new_user)
    
    return {"message": "SUCCESS: Added to manifest.", "id": new_user.id, "uid": new_user.uid}

# --- 7. EMPLOYEE LIST ---
@app.get("/api/employees", response_model=List[User])
def get_employees(session: Session = Depends(get_session)):
    return session.exec(select(User)).all()

# --- 8. EMPLOYEE UPDATE ---
@app.put("/api/employees/{employee_id}")
def update_employee(employee_id: int, payload: EmployeeUpdate, session: Session = Depends(get_session)):
    employee = session.exec(select(User).where(User.id == employee_id)).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found.")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(employee, key, value)

    session.add(employee)
    session.commit()
    session.refresh(employee)
    return employee

# --- 9. EMPLOYEE DELETE ---
@app.delete("/api/employees/{employee_id}")
def delete_employee(employee_id: int, session: Session = Depends(get_session)):
    employee = session.exec(select(User).where(User.id == employee_id)).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Not found.")
    session.delete(employee)
    session.commit()
    return {"message": "Personnel removed."}

# --- 10. LEAVE REQUESTS (OPTIMIZED ROUTING) ---
@app.post("/api/leaves", status_code=status.HTTP_201_CREATED)
def create_leave_request(payload: LeaveCreate, session: Session = Depends(get_session)):
    employee = session.exec(select(User).where(User.id == payload.user_id)).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee record missing.")
    
    # Manager ID is stamped directly on the ticket for fast retrieval
    new_leave = LeaveRequest(
        **payload.model_dump(),
        manager_id=employee.manager_id 
    )


    
    session.add(new_leave)
    session.commit()
    session.refresh(new_leave)
    return new_leave

@app.get("/api/leaves")
def get_all_leaves(session: Session = Depends(get_session)):
    return session.exec(select(LeaveRequest)).all()

@app.put("/api/leaves/{leave_id}")
def update_leave_status(leave_id: int, payload: LeaveStatusUpdate, session: Session = Depends(get_session)):
    leave = session.exec(select(LeaveRequest).where(LeaveRequest.id == leave_id)).first()
    if not leave:
        raise HTTPException(status_code=404, detail="Request not found.")
    
    leave.status = payload.status
    session.add(leave)
    session.commit()
    session.refresh(leave)
    return leave

# --- 11. AUTOMATED EXPIRY ALERTS ---
SENDER_EMAIL = "zamra.company@gmail.com"    
SENDER_PASSWORD = "zmnhfemwonmkzvcg"    
ADMIN_EMAIL = "kaifkhan002424@gmail.com"    

def send_expiry_alert(expiring_employees):
    subject = "⚠️ Zamra: Document Expiry Alert"
    html_body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #6BA3BE;">Zamra Document Alert</h2>
        <p>The following personnel have documents expiring within 90 days:</p>
        <table border="1" cellpadding="10" cellspacing="0" style="width: 100%; border-collapse: collapse;">
          <tr style="background-color: #f4f4f4;"><th>Name</th><th>Document</th><th>Expiry Date</th></tr>
    """
    for emp, doc_type, expiry_date in expiring_employees:
        html_body += f"<tr><td>{emp.first_name} {emp.surname or ''}</td><td>{doc_type}</td><td style='color:red;'>{expiry_date}</td></tr>"
    html_body += "</table></body></html>"

    msg = MIMEMultipart()
    msg['From'] = f"Zamra HR <{SENDER_EMAIL}>"
    msg['To'] = ADMIN_EMAIL
    msg['Subject'] = subject
    msg.attach(MIMEText(html_body, 'html'))

    try:
        with smtplib.SMTP('smtp.gmail.com', 587) as server:
            server.starttls()
            server.login(SENDER_EMAIL, SENDER_PASSWORD)
            server.send_message(msg)
            print("✅ Alert email sent.")
    except Exception as e: print(f"❌ SMTP Error: {e}")

def check_expiries():
    with Session(engine) as session:
        today = date.today()
        ninety_days = today + timedelta(days=90)
        all_users = session.exec(select(User)).all()
        expiring_list = []
        for user in all_users:
            if user.passport_expiry and today <= user.passport_expiry <= ninety_days:
                expiring_list.append((user, "Passport", user.passport_expiry))
            if user.visa_expiry and today <= user.visa_expiry <= ninety_days:
                expiring_list.append((user, "Visa", user.visa_expiry))
        if expiring_list: send_expiry_alert(expiring_list)

@app.get("/api/test-expiry-alert")
def manual_trigger():
    check_expiries()
    return {"message": "Manual check triggered."}