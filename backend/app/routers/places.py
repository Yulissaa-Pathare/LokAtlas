"""The /api/places endpoints.

For M2 the data comes straight from data/places.csv.
In M3 we replace the CSV reading with a database query; the endpoint stays the same.
"""

import csv
from pathlib import Path

from fastapi import APIRouter

from app.schemas import PlaceSummary

router = APIRouter(prefix="/api/places", tags=["places"])

# backend/app/routers/places.py -> up 4 levels is the repo root.
CSV_PATH = Path(__file__).resolve().parents[3] / "data" / "places.csv"


def load_places_from_csv() -> list[PlaceSummary]:
    places = []
    # utf-8-sig also handles the invisible "BOM" character Excel adds at the start of a file.
    with open(CSV_PATH, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            # Empty cells arrive as "" — turn them into None so optional fields are really empty.
            cleaned = {key: (value.strip() or None) for key, value in row.items()}
            places.append(PlaceSummary(**cleaned))
    return places


@router.get("", response_model=list[PlaceSummary])
def list_places():
    """All places, without their full story."""
    return load_places_from_csv()
