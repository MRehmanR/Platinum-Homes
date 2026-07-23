import time

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models import Property
from app.schemas.property import PropertyCreate, PropertyUpdate


def list_properties(
    db: Session,
    q: str | None = None,
    property_type: str | None = None,
    listing: str | None = None,
    max_price: int | None = None,
    min_beds: int | None = None,
) -> list[Property]:
    query = db.query(Property)
    if q:
        pattern = f"%{q}%"
        query = query.filter(or_(Property.title.ilike(pattern), Property.location.ilike(pattern), Property.city.ilike(pattern)))
    if property_type and property_type != "All":
        query = query.filter(Property.type == property_type)
    if listing and listing != "All":
        query = query.filter(Property.listing == listing)
    if max_price is not None:
        query = query.filter(Property.price <= max_price)
    if min_beds is not None:
        query = query.filter(Property.bedrooms >= min_beds)
    return query.order_by(Property.created_at.desc()).all()


def get_property(db: Session, property_id: str) -> Property:
    property_item = db.get(Property, property_id)
    if not property_item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")
    return property_item


def create_property(db: Session, payload: PropertyCreate) -> Property:
    data = payload.model_dump()
    data["id"] = f"c-{int(time.time() * 1000)}"
    data["images"] = data["images"] or [data["image"]]
    property_item = Property(**data)
    db.add(property_item)
    db.commit()
    db.refresh(property_item)
    return property_item


def update_property(db: Session, property_id: str, payload: PropertyUpdate) -> Property:
    property_item = get_property(db, property_id)
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(property_item, key, value)
    if not property_item.images:
        property_item.images = [property_item.image]
    db.commit()
    db.refresh(property_item)
    return property_item


def delete_property(db: Session, property_id: str) -> None:
    property_item = get_property(db, property_id)
    db.delete(property_item)
    db.commit()
