from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.auth.dependencies import require_admin
from app.database import get_db
from app.models import User
from app.schemas.property import PropertyCreate, PropertyListResponse, PropertyRead, PropertyUpdate
from app.services.property_service import create_property, delete_property, get_property, list_properties, update_property


router = APIRouter(prefix="/properties", tags=["properties"])


@router.get("", response_model=PropertyListResponse)
def index(
    q: str | None = None,
    type: str | None = Query(default=None),
    listing: str | None = None,
    max_price: int | None = None,
    min_beds: int | None = None,
    db: Session = Depends(get_db),
) -> PropertyListResponse:
    return PropertyListResponse(
        items=list_properties(
            db,
            q=q,
            property_type=type,
            listing=listing,
            max_price=max_price,
            min_beds=min_beds,
        )
    )


@router.get("/{property_id}", response_model=PropertyRead)
def show(property_id: str, db: Session = Depends(get_db)) -> PropertyRead:
    return get_property(db, property_id)


@router.post("", response_model=PropertyRead, status_code=status.HTTP_201_CREATED)
def create(payload: PropertyCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)) -> PropertyRead:
    return create_property(db, payload)


@router.patch("/{property_id}", response_model=PropertyRead)
def update(
    property_id: str,
    payload: PropertyUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> PropertyRead:
    return update_property(db, property_id, payload)


@router.delete("/{property_id}", status_code=status.HTTP_204_NO_CONTENT)
def destroy(property_id: str, db: Session = Depends(get_db), _: User = Depends(require_admin)) -> Response:
    delete_property(db, property_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
