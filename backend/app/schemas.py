"""The shapes of data the API sends back (and later, receives).

Pydantic checks every value against these types. If a row in places.csv
has a bad category or a latitude that isn't a number, we get a clear error
instead of silently sending broken data to the frontend.
"""

from datetime import date
from typing import Literal

from pydantic import BaseModel

Category = Literal["sight", "food", "souvenir", "culture"]


class PlaceSummary(BaseModel):
    """One place as shown in the list. Leaves out `story` to keep the response small."""

    slug: str
    name: str
    category: Category
    latitude: float
    longitude: float
    blurb: str
    best_time: str | None = None
    photo_url: str | None = None
    photo_credit: str | None = None
    source: str | None = None
    last_verified: date | None = None


class PlaceDetail(PlaceSummary):
    """One place with everything, including the full story. Used by GET /api/places/{slug}."""

    story: str | None = None
