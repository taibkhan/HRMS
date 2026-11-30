import uuid
from sqlmodel import Session, select
# from hrms_api.database import engine
# from hrms_api.models import User
# from hrms_api.auth import hash_password
from database import engine
from models import User
from auth import hash_password

def seed_hierarchy():
    with Session(engine) as session:
        # --- 1. CREATE ADMIN (Superuser) ---
        admin_email = "kaif@zamra.com"
        admin = session.exec(select(User).where(User.email == admin_email)).first()
        if not admin:
            admin = User(
                uid=str(uuid.uuid4()),
                email=admin_email,
                password_hash=hash_password("admin123"),
                first_name="Kaif",
                surname="Khan",
                role="admin"
            )
            session.add(admin)
            session.commit()
            print(f"✅ Admin created: {admin_email} (Password: admin123)")
        else:
            print(f"⚡ Admin {admin_email} already exists.")

        # --- 2. CREATE MANAGER (Team Lead) ---
        manager_email = "manager@zamra.com"
        manager = session.exec(select(User).where(User.email == manager_email)).first()
        if not manager:
            manager = User(
                uid=str(uuid.uuid4()),
                email=manager_email,
                password_hash=hash_password("manager123"),
                first_name="John",
                surname="Lead",
                role="manager"
            )
            session.add(manager)
            session.commit()
            session.refresh(manager) # We refresh to get John's database ID!
            print(f"✅ Manager created: {manager_email} (Password: manager123)")
        else:
            print(f"⚡ Manager {manager_email} already exists.")

        # --- 3. CREATE IC (Individual Contributor) ---
        ic_email = "employee@zamra.com"
        ic = session.exec(select(User).where(User.email == ic_email)).first()
        if not ic:
            # We need to make sure the manager actually exists before linking
            current_manager = session.exec(select(User).where(User.email == manager_email)).first()
            
            ic = User(
                uid=str(uuid.uuid4()),
                email=ic_email,
                password_hash=hash_password("employee123"),
                first_name="Sarah",
                surname="Dev",
                role="ic",
                manager_id=current_manager.id if current_manager else None # <-- The Magic Link!
            )
            session.add(ic)
            session.commit()
            print(f"✅ IC created: {ic_email} (Linked to Manager ID: {current_manager.id})")
        else:
            print(f"⚡ IC {ic_email} already exists.")

if __name__ == "__main__":
    print("🌱 Starting Database Seed...")
    seed_hierarchy()
    print("✨ Seeding Complete!")