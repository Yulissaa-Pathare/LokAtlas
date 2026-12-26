"""The /api/places endpoints.

Since M3 the data comes from the PostgreSQL database instead of the CSV.
The response shape is unchanged, so the frontend does not need to change.
"""

from fastapi import APIRouter, Depends
from geoalchemy2 import Geometry
from sqlalchemy import cast, func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Place
from app.schemas import PlaceSummary

router = APIRouter(prefix="/api/places", tags=["places"])

# The database stores one `location` point. The API returns separate latitude and longitude.
# ST_Y / ST_X read them out (Y = latitude, X = longitude). They need a geometry, so we cast.
latitude = func.ST_Y(cast(Place.location, Geometry)).label("latitude")
longitude = func.ST_X(cast(Place.location, Geometry)).label("longitude")


@router.get("", response_model=list[PlaceSummary])
def list_places(db: Session = Depends(get_db)):
    """All places, without their full story."""
    query = select(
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
    ).order_by(Place.name)
    rows = db.execute(query).mappings().all()
    return [PlaceSummary(**row) for row in rows]
