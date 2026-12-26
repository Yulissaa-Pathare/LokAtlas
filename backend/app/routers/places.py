"""The /api/places endpoints.

Since M3 the data comes from the PostgreSQL database instead of the CSV.
"""

from fastapi import APIRouter, Depends, HTTPException
from geoalchemy2 import Geometry
from sqlalchemy import cast, func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Place
from app.schemas import Category, PlaceDetail, PlaceSummary

router = APIRouter(prefix="/api/places", tags=["places"])

# The database stores one `location` point. The API returns separate latitude and longitude.
# ST_Y / ST_X read them out (Y = latitude, X = longitude). They need a geometry, so we cast.
latitude = func.ST_Y(cast(Place.location, Geometry)).label("latitude")
longitude = func.ST_X(cast(Place.location, Geometry)).label("longitude")

# The columns every response includes. The list leaves out `story`; the detail adds it.
SUMMARY_COLUMNS = (
    Place.slug,
    Place.name,
    Place.category,
    latitude,
    longitude,
    Place.blurb,
    Place.best_time,
    Place.photo_url,
    Place.photo_credit,
    Place.source,
    Place.last_verified,
)


@router.get("", response_model=list[PlaceSummary])
def list_places(category: Category | None = None, db: Session = Depends(get_db)):
    """All places, without their full story. Add ?category=food to get one category.

    Because `category` is typed as Category, FastAPI rejects unknown values
    (like ?category=beach) with a 422 error before this function even runs.
    """
    query = select(*SUMMARY_COLUMNS).order_by(Place.name)
    if category is not None:
        query = query.where(Place.category == category)
    rows = db.execute(query).mappings().all()
    return [PlaceSummary(**row) for row in rows]


# NOTE: when we add /nearby (M6), it must be declared ABOVE this route.
# FastAPI checks routes in order, and "/{slug}" would otherwise catch "/nearby" as a slug.
@router.get("/{slug}", response_model=PlaceDetail)
def get_place(slug: str, db: Session = Depends(get_db)):
    """One place, including its full story. 404 if no place has this slug."""
    query = select(*SUMMARY_COLUMNS, Place.story).where(Place.slug == slug)
    row = db.execute(query).mappings().first()
    if row is None:
        raise HTTPException(status_code=404, detail="Place not found")
    return PlaceDetail(**row)
