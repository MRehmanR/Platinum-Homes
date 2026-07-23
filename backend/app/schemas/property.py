from typing import Literal

from pydantic import BaseModel, Field, field_validator


PropertyType = Literal["Flat", "Plot", "Farmhouse", "Home", "Commercial"]
ListingType = Literal["Rent", "Sale"]


class PropertyBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=180)
    description: str = Field(..., min_length=2)
    price: int = Field(..., ge=0)
    type: PropertyType
    listing: ListingType
    location: str = Field(..., min_length=1, max_length=180)
    city: str = Field(..., min_length=1, max_length=100)
    area: int = Field(..., ge=0)
    bedrooms: int = Field(0, ge=0)
    bathrooms: int = Field(0, ge=0)
    image: str = Field(..., min_length=1, max_length=500)
    featured: bool = False

    @field_validator("image")
    @classmethod
    def validate_image(cls, value: str) -> str:
        if value.startswith(("http://", "https://")):
            return value
        raise ValueError("image must be an http(s) URL")


class PropertyCreate(PropertyBase):
    images: list[str] | None = None
    rating: float = Field(4.7, ge=0, le=5)


class PropertyUpdate(BaseModel):
    title: str | None = Field(None, min_length=2, max_length=180)
    description: str | None = Field(None, min_length=2)
    price: int | None = Field(None, ge=0)
    type: PropertyType | None = None
    listing: ListingType | None = None
    location: str | None = Field(None, min_length=1, max_length=180)
    city: str | None = Field(None, min_length=1, max_length=100)
    area: int | None = Field(None, ge=0)
    bedrooms: int | None = Field(None, ge=0)
    bathrooms: int | None = Field(None, ge=0)
    image: str | None = Field(None, min_length=1, max_length=500)
    images: list[str] | None = None
    rating: float | None = Field(None, ge=0, le=5)
    featured: bool | None = None


class PropertyRead(PropertyBase):
    id: str
    images: list[str]
    rating: float

    model_config = {"from_attributes": True}


class PropertyListResponse(BaseModel):
    items: list[PropertyRead]
