"""Load data/places.csv into the places table.

Run from the backend folder (with the venv active):
    python -m scripts.seed

Safe to run again after editing the CSV: rows are matched by slug,
so existing places are updated and new ones are added.
"""

import csv
from datetime import date
from pathlib import Path

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Place

CSV_PATH = Path(__file__).resolve().parents[2] / "data" / "places.csv"


def main() -> None:
    with open(CSV_PATH, newline="", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    with SessionLocal() as db:
        for row in rows:
            data = {key: (value.strip() or None) for key, value in row.items()}

            # PostGIS wants longitude FIRST. "Well-known text" format: POINT(lng lat).
            lat = float(data.pop("latitude"))
            lng = float(data.pop("longitude"))
            data["location"] = f"SRID=4326;POINT({lng} {lat})"

            if data["last_verified"]:
                data["last_verified"] = date.fromisoformat(data["last_verified"])

            existing = db.scalar(select(Place).where(Place.slug == data["slug"]))
            if existing:
                for key, value in data.items():
                    setattr(existing, key, value)
            else:
                db.add(Place(**data))

        db.commit()  # nothing is saved until this line

    print(f"Seeded {len(rows)} place(s) from {CSV_PATH.name}")


if __name__ == "__main__":
    main()
