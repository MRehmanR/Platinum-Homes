from sqlalchemy.orm import Session

from app.auth.security import hash_password
from app.models import Property, User


IMAGE_URLS = {
    "prop-1": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1280&q=80",
    "prop-2": "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1280&q=80",
    "prop-3": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1280&q=80",
    "prop-4": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1280&q=80",
    "prop-5": "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1280&q=80",
    "prop-6": "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1280&q=80",
}


def _image(key: str) -> str:
    return IMAGE_URLS[key]


SEED_PROPERTIES = [
    {
        "id": "1",
        "title": "Sunlit Arched Loft",
        "description": "A serene cream-toned residence with soaring arched windows, oak floors, and a stone hearth. Light pours in from morning till dusk.",
        "price": 745000,
        "type": "Home",
        "listing": "Sale",
        "location": "Calle de Olivar 14",
        "city": "Seville",
        "area": 2100,
        "bedrooms": 3,
        "bathrooms": 2,
        "image": _image("prop-1"),
        "images": [_image("prop-1"), _image("prop-2"), _image("prop-6")],
        "rating": 4.8,
        "featured": True,
    },
    {
        "id": "2",
        "title": "Cypress Hill Farmhouse",
        "description": "A restored stone farmhouse perched above a valley of cypress and olive groves. Hand-hewn beams, terracotta tile, and a working chimney.",
        "price": 1250000,
        "type": "Farmhouse",
        "listing": "Sale",
        "location": "Strada del Sole 7",
        "city": "Tuscany",
        "area": 3800,
        "bedrooms": 5,
        "bathrooms": 4,
        "image": _image("prop-2"),
        "images": [_image("prop-2"), _image("prop-1"), _image("prop-4")],
        "rating": 4.9,
        "featured": True,
    },
    {
        "id": "3",
        "title": "Brickwork Balcony Flat",
        "description": "Top-floor flat in a beloved arched-brick building. Two private balconies, brass fixtures, walkable to the old market square.",
        "price": 2400,
        "type": "Flat",
        "listing": "Rent",
        "location": "Avinguda Diagonal 220",
        "city": "Barcelona",
        "area": 980,
        "bedrooms": 2,
        "bathrooms": 2,
        "image": _image("prop-3"),
        "images": [_image("prop-3"), _image("prop-1"), _image("prop-5")],
        "rating": 4.6,
        "featured": True,
    },
    {
        "id": "4",
        "title": "Golden Meadow Plot",
        "description": "Twelve acres of rolling pasture with mountain views. Build your retreat where the light lasts longest.",
        "price": 320000,
        "type": "Plot",
        "listing": "Sale",
        "location": "Camino Alto",
        "city": "Andalusia",
        "area": 522720,
        "bedrooms": 0,
        "bathrooms": 0,
        "image": _image("prop-4"),
        "images": [_image("prop-4"), _image("prop-2")],
        "rating": 4.7,
        "featured": False,
    },
    {
        "id": "5",
        "title": "Boutique Storefront",
        "description": "Twin-arched ground-floor commercial space on a cobblestone lane. Tall ceilings, original moldings, foot traffic for days.",
        "price": 5800,
        "type": "Commercial",
        "listing": "Rent",
        "location": "Via dei Fornai 22",
        "city": "Bologna",
        "area": 1450,
        "bedrooms": 0,
        "bathrooms": 1,
        "image": _image("prop-5"),
        "images": [_image("prop-5"), _image("prop-3")],
        "rating": 4.5,
        "featured": False,
    },
    {
        "id": "6",
        "title": "Palmgrove Pool House",
        "description": "A private estate framed by palms with a mirror-still pool, glass-walled great room, and sunsets that look painted.",
        "price": 3450000,
        "type": "Home",
        "listing": "Sale",
        "location": "Camino del Mar 88",
        "city": "Marbella",
        "area": 6200,
        "bedrooms": 6,
        "bathrooms": 7,
        "image": _image("prop-6"),
        "images": [_image("prop-6"), _image("prop-1"), _image("prop-2")],
        "rating": 5.0,
        "featured": True,
    },
]


def seed_initial_data(db: Session) -> None:
    db.query(Property).filter(Property.listing == "Buy").update({"listing": "Sale"})
    for key, url in IMAGE_URLS.items():
        for property_item in db.query(Property).filter(Property.image == key).all():
            property_item.image = url
            property_item.images = [IMAGE_URLS.get(image, image) for image in property_item.images]
    if not db.query(Property).first():
        db.add_all(Property(**item) for item in SEED_PROPERTIES)
    if not db.query(User).filter(User.email == "admin@platinum.com").first():
        db.add(
            User(
                name="Admin",
                email="admin@platinum.com",
                hashed_password=hash_password("admin1234"),
                is_admin=True,
            )
        )
    db.commit()
