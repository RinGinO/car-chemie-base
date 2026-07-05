from sqlmodel import Session, SQLModel, select

from app.core.config import settings
from app.core.security import hash_password
from app.db.session import engine
from app.models import User, UserRole


def create_db_and_tables() -> None:
    SQLModel.metadata.create_all(engine)


def create_first_admin() -> None:
    with Session(engine) as session:
        existing_admin = session.exec(
            select(User).where(User.role == UserRole.admin)
        ).first()
        if existing_admin:
            return

        admin = User(
            username=settings.first_admin_username,
            password_hash=hash_password(settings.first_admin_password),
            role=UserRole.admin,
            is_active=True,
        )
        session.add(admin)
        session.commit()


def init_db() -> None:
    create_db_and_tables()
    create_first_admin()
