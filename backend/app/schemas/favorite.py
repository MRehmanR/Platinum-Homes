from pydantic import BaseModel


class FavoriteToggle(BaseModel):
    property_id: str


class FavoritesResponse(BaseModel):
    favorites: list[str]
