# Platinum Homes Backend

FastAPI backend for the Platinum Homes frontend. It provides PostgreSQL persistence, JWT auth, property CRUD, favorites, and owner inquiries.

## Setup

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
```

Update `.env` with your PostgreSQL connection:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/platinum_homes
SECRET_KEY=change-this-to-a-long-random-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
FRONTEND_URL=http://localhost:3000
```

## Database

Create the database in PostgreSQL, then run migrations:

```powershell
alembic upgrade head
```

The app also seeds the original frontend sample listings and a demo admin account on startup:

- Email: `admin@platinum.com`
- Password: `admin1234`

## Run Backend

```powershell
uvicorn app.main:app --reload
```

API docs are available at:

- Swagger: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Run Frontend

From the repository root:

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

Set `VITE_API_URL=http://localhost:8000` in `frontend/.env`.

## API Endpoints

### Health

- `GET /health`

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Auth returns a JWT access token. Send it as:

```http
Authorization: Bearer <token>
```

### Properties

- `GET /api/properties`
- `GET /api/properties/{property_id}`
- `POST /api/properties` admin only
- `PATCH /api/properties/{property_id}` admin only
- `DELETE /api/properties/{property_id}` admin only

Supported list filters:

- `q`
- `type`
- `listing`
- `max_price`
- `min_beds`

### Favorites

- `GET /api/favorites`
- `POST /api/favorites/toggle`

Favorites require authentication. Guest favorites still work locally in the frontend.

### Inquiries

- `POST /api/properties/{property_id}/inquiries`

Inquiries accept both authenticated and guest users.

## Notes

- CORS is configured from `FRONTEND_URL`.
- Config values are loaded from `.env` through `pydantic-settings`.
- Database models use SQLAlchemy ORM.
- Migrations are managed by Alembic.
