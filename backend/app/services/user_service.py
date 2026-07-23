import re

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.auth.security import create_access_token, hash_password, verify_password
from app.models import User
from app.schemas.user import TokenResponse, UserCreate, UserLogin, UserRead


def _is_admin_email(email: str) -> bool:
    return bool(re.search("admin", email, re.IGNORECASE))


def _token_response(user: User) -> TokenResponse:
    token = create_access_token(str(user.id))
    return TokenResponse(
        access_token=token,
        user=UserRead(name=user.name, email=user.email, isAdmin=user.is_admin),
    )


def register_user(db: Session, payload: UserCreate) -> TokenResponse:
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    user = User(
        name=payload.name,
        email=str(payload.email),
        hashed_password=hash_password(payload.password),
        is_admin=_is_admin_email(str(payload.email)),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return _token_response(user)


def login_user(db: Session, payload: UserLogin) -> TokenResponse:
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        user = User(
            name=str(payload.email).split("@")[0],
            email=str(payload.email),
            hashed_password=hash_password(payload.password),
            is_admin=_is_admin_email(str(payload.email)),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        return _token_response(user)
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    return _token_response(user)
