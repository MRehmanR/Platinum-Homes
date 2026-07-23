from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_optional_user
from app.database import get_db
from app.models import User
from app.schemas.inquiry import InquiryCreate, InquiryRead
from app.services.inquiry_service import create_inquiry


router = APIRouter(prefix="/properties/{property_id}/inquiries", tags=["inquiries"])


@router.post("", response_model=InquiryRead, status_code=status.HTTP_201_CREATED)
def create(
    property_id: str,
    payload: InquiryCreate,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
) -> InquiryRead:
    return create_inquiry(db, property_id, payload, user)
