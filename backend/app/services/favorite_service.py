from sqlalchemy.orm import Session

from app.models import Favorite, User
from app.services.property_service import get_property


def list_favorites(db: Session, user: User) -> list[str]:
    return [favorite.property_id for favorite in db.query(Favorite).filter(Favorite.user_id == user.id).all()]


def toggle_favorite(db: Session, user: User, property_id: str) -> list[str]:
    get_property(db, property_id)
    favorite = db.query(Favorite).filter(Favorite.user_id == user.id, Favorite.property_id == property_id).first()
    if favorite:
        db.delete(favorite)
    else:
        db.add(Favorite(user_id=user.id, property_id=property_id))
    db.commit()
    return list_favorites(db, user)
