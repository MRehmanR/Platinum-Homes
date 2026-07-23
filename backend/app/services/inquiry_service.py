from sqlalchemy.orm import Session

from app.models import Inquiry, User
from app.schemas.inquiry import InquiryCreate
from app.services.property_service import get_property


def create_inquiry(db: Session, property_id: str, payload: InquiryCreate, user: User | None) -> Inquiry:
    get_property(db, property_id)
    inquiry = Inquiry(property_id=property_id, user_id=user.id if user else None, message=payload.message)
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return inquiry
