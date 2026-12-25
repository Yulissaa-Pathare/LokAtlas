from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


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
