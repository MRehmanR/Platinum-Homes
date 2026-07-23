from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models import User
from app.schemas.favorite import FavoriteToggle, FavoritesResponse
from app.services.favorite_service import list_favorites, toggle_favorite


router = APIRouter(prefix="/favorites", tags=["favorites"])


@router.get("", response_model=FavoritesResponse)
def index(db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> FavoritesResponse:
    return FavoritesResponse(favorites=list_favorites(db, user))


@router.post("/toggle", response_model=FavoritesResponse)
def toggle(payload: FavoriteToggle, db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> FavoritesResponse:
    return FavoritesResponse(favorites=toggle_favorite(db, user, payload.property_id))
