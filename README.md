# LokAtlas

<!-- TODO (your piece of M0): replace this comment with one short paragraph, in your own words,
     describing what LokAtlas is and who it is for. -->

## Project status

- [x] M0 Setup: repo, folders, README
- [x] M1 Map: full-screen map centred on Marine Drive, no pins
- [x] M2 First API (code done; waiting for the first 6 rows in places.csv)
- [x] M3 Database (PostgreSQL + PostGIS in Docker)
- [x] M4 Place card (tap a pin, then "Read more" for the story)
- [x] M5 Category filter (filter buttons, filtered by the API)
- [ ] M6 Split work
- [ ] M7 Release

## Requirements

| Tool | Version we use | Needed from |
|---|---|---|
| Git | 2.54 | M0 |
| Node.js (with npm) | 24 | M1 |
| Python | 3.14 | M2 |
| Docker Desktop | 29 | M3 |

## How to run

Run the backend and frontend in **two separate terminals** at the same time.

### Database (first time only)

1. Install and open **Docker Desktop** (it must be running).
2. Copy `.env.example` to `.env` and choose a password (change `change-me` in both places).
3. From the repo root:

```
docker compose up -d
```

`docker compose down` stops it; your data is kept. `docker compose ps` shows whether it is running.

### Backend (the API)

First time only:

```
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head        # creates the tables
python -m scripts.seed      # loads data/places.csv into the database
```

Re-run `python -m scripts.seed` whenever you edit `places.csv`.

Every time:

```
cd backend
.venv\Scripts\activate
fastapi dev app/main.py
```

The API runs at http://localhost:8000. Try it in the browser at http://localhost:8000/docs.

Run the tests with `pytest` (inside `backend`, with the venv active and the database running).

### Frontend (the map)

```
cd frontend
npm install        # first time only, or after package.json changes
npm run dev
```

Open the address it prints (usually http://localhost:5173).

## Folder layout

```
CLAUDE.md           instructions for Claude Code
docker-compose.yml  the PostgreSQL + PostGIS database
data/places.csv     our place content (one row per pin)
backend/            FastAPI app (Python)
frontend/           React + TypeScript app (Vite, Tailwind, Leaflet)
```

## Map data

Map tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
