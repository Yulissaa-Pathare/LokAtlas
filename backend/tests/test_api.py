"""API tests. The database must be running (docker compose up -d) and migrated (alembic upgrade head).

Tests that write data do it inside a transaction that is rolled back at the end,
so they never leave anything behind in the real database.
"""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from app.database import engine, get_db
from app.main import app
from app.models import Place

client = TestClient(app)


@pytest.fixture
def db():
    """A database session whose changes are thrown away after the test."""
    connection = engine.connect()
    transaction = connection.begin()


    session = Session(bind=connection, join_transaction_mode="create_savepoint")
    # Make the API use this same session, so it sees the test's uncommitted rows.
    app.dependency_overrides[get_db] = lambda: session
    yield session
    app.dependency_overrides.clear()
    session.close()
    transaction.rollback()
    connection.close()


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_places_returns_a_list_without_story():
    response = client.get("/api/places")
    assert response.status_code == 200
    places = response.json()
    assert isinstance(places, list)
    for place in places:
        assert "story" not in place


def test_place_coordinates_come_back_in_the_right_order(db):
    # Obviously fake test data, not real content. Stored as POINT(longitude latitude).
    db.add(
        Place(
            slug="test-place",
            name="Test Place",
            category="sight",
            location="SRID=4326;POINT(72.5 18.5)",
            blurb="Only exists during this test.",
            story="Hidden from the list endpoint.",
        )
    )
    db.flush()

    places = client.get("/api/places").json()
    test_place = next(p for p in places if p["slug"] == "test-place")
    assert test_place["latitude"] == pytest.approx(18.5)
    assert test_place["longitude"] == pytest.approx(72.5)
    assert "story" not in test_place


def test_database_rejects_unknown_category(db):
    db.add(
        Place(
            slug="bad-category",
            name="Bad",
            category="beach",
            location="SRID=4326;POINT(72.5 18.5)",
            blurb="Should be refused.",
        )
    )
    # pg8000 reports this as a ProgrammingError (psycopg would say IntegrityError).
    # Both are DBAPIErrors, so check for that and for the constraint's name.
    with pytest.raises(DBAPIError, match="places_category_check"):
        db.flush()


def test_get_one_place_includes_story(db):
    db.add(
        Place(
            slug="test-place",
            name="Test Place",
            category="food",
            location="SRID=4326;POINT(72.5 18.5)",
            blurb="Only exists during this test.",
            story="The full story.",
        )
    )
    db.flush()

    response = client.get("/api/places/test-place")
    assert response.status_code == 200
    place = response.json()
    assert place["name"] == "Test Place"
    assert place["story"] == "The full story."
    assert place["latitude"] == pytest.approx(18.5)


def test_get_unknown_place_returns_404():
    response = client.get("/api/places/no-such-place")
    assert response.status_code == 404
    assert response.json() == {"detail": "Place not found"}


def test_filter_places_by_category(db):
    for slug, category in [("test-food", "food"), ("test-sight", "sight")]:
        db.add(
            Place(
                slug=slug,
                name=slug,
                category=category,
                location="SRID=4326;POINT(72.5 18.5)",
                blurb="Only exists during this test.",
            )
        )
    db.flush()

    places = client.get("/api/places?category=food").json()
    slugs = [p["slug"] for p in places]
    assert "test-food" in slugs
    assert "test-sight" not in slugs
    assert all(p["category"] == "food" for p in places)


def test_unknown_category_is_rejected():
    response = client.get("/api/places?category=beach")
    assert response.status_code == 422
