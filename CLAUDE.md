# LokAtlas: instructions for Claude Code

## 1. What we are building

LokAtlas is a location-pinned cultural discovery app: an interactive guidebook on a map.
The MVP covers one walkable area of South Mumbai, **Marine Drive to Churchgate**, with about 30 pins.

Every pin is a **place** with one of four categories:

| Category value | Audience | Shows |
|---|---|---|
| `sight` | Sightseers | Famous spots, best time to visit |
| `food` | Foodies | Local dishes and where to eat them |
| `souvenir` | Souvenir Hunters | Things to take home and where to buy them |
| `culture` | Culture Buffs | Festivals, traditions, local history |

All four use the same table, API and components. Do not build four separate systems.

**The MVP is done when** a person on a phone can open a link, see the pins, filter by category, tap a pin, read a short card, and expand it for the full story.

### Not in the MVP
Do not build these, or prepare code for them, unless we ask: login, user-submitted places, reviews, AI features, transit routing (link to an external maps app instead), other cities, native apps.

## 2. Who you are working with

Two friends are building this **to learn full-stack development**. Our understanding matters more than speed. At the start of a session, ask whether Swaps or his friend is at the keyboard, then follow the split in section 10.

One of us also studies the concepts in a separate Claude chat. You teach through the code you write; that chat covers the wider theory.

## 3. How to work with us

### For every feature
1. Explain the plan and how the parts connect. **Write no code yet.**
2. List the concepts we need, one line each.
3. Break the feature into small steps, each something we can run and see.
4. Wait for our go-ahead.
5. Implement **one step only**, then stop.
6. Explain each new file, important function, React hook and unfamiliar piece of syntax.
7. Give the exact commands to run it and what we should see.
8. Give 1 or 2 small exercises. Do not give the answers until we try.
9. Ask one question that checks understanding. Move on when we have answered it or told you to continue.

### Let us write code
In each feature, leave at least one small, suitable piece for us to write. Describe what it must do, then review our attempt. If we are stuck, give a hint before a solution.

### When something breaks
Show us how to read the error first. Explain the cause, then fix it. Do not rewrite working code to hide a problem.

### Handoff note
At the end of each step, print this so we can paste it into the teaching chat:

```
LESSON HANDOFF
Step finished:
Files changed:
New concepts:
What I found confusing: (we fill this in)
```

## 4. Hard rules

1. Never generate the whole application at once.
2. Never invent places, coordinates, opening times, stories or sources. Content comes from us through `data/places.csv`. If something is missing, ask.
3. Do not hardcode place data in the frontend. It comes from the API.
4. Do not add a library beyond section 5 without explaining why and getting a yes.
5. Do not change unrelated files without permission.
6. Never commit secrets. Keep them in `.env` (git-ignored) and maintain `.env.example`.
7. Every screen that loads data handles loading, error and empty states.
8. Prefer simple, readable code over clever code.

## 5. Tech stack

| Part | Choice |
|---|---|
| Frontend | React + TypeScript, created with Vite |
| Styling | Tailwind CSS |
| Map | Leaflet with `react-leaflet`, OpenStreetMap data |
| Backend | Python + FastAPI |
| Database access | SQLAlchemy + GeoAlchemy2, migrations with Alembic |
| Database | PostgreSQL + PostGIS, run locally with Docker Compose |
| Tests | `pytest` for the API |

Use current stable versions and check official docs when unsure.
Use plain `fetch` and React state. Do not add Redux or a data-fetching library.
Always show the OpenStreetMap attribution. Its public tile server is only for light use, so check its usage policy and choose a tile provider before sharing the app widely.

## 6. Folder structure

Create folders only when a step needs them.

```
lokatlas/
├── CLAUDE.md
├── README.md
├── docker-compose.yml        # PostgreSQL + PostGIS
├── .env.example
├── data/
│   └── places.csv            # our content
├── backend/
│   ├── app/
│   │   ├── main.py           # starts FastAPI
│   │   ├── database.py       # database connection
│   │   ├── models.py         # database tables
│   │   ├── schemas.py        # API request and response shapes
│   │   └── routers/
│   │       └── places.py     # /api/places endpoints
│   ├── alembic/              # database migrations
│   ├── scripts/
│   │   └── seed.py           # loads places.csv into the database
│   ├── tests/
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/              # functions that call the backend
        ├── components/       # reusable UI
        ├── types/            # shared TypeScript types
        └── App.tsx
```

Naming: `snake_case` for Python and database columns, `PascalCase` for React components, `camelCase` for TypeScript variables and functions. Keep JSON fields in `snake_case` so names match the database.

## 7. Data model

One table, `places`:

| Column | Type | Notes |
|---|---|---|
| `id` | integer | primary key |
| `slug` | text | unique, URL-friendly, e.g. `marine-drive` |
| `name` | text | required |
| `category` | text | one of `sight`, `food`, `souvenir`, `culture`; enforce with a check constraint |
| `location` | geography(Point, 4326) | spatial index |
| `blurb` | text | required, under 30 words |
| `best_time` | text | optional |
| `story` | text | optional, shown after "Read more" |
| `photo_url` | text | optional |
| `photo_credit` | text | required if there is a photo |
| `source` | text | where the facts came from |
| `last_verified` | date | when one of us last checked it |

`data/places.csv` has the same columns, except `id` is omitted and `location` is split into `latitude` and `longitude`.

**Coordinate order:** PostGIS uses longitude, latitude. Leaflet uses latitude, longitude. The API returns separate `latitude` and `longitude` fields so they cannot be confused.

## 8. API

| Request | Returns |
|---|---|
| `GET /api/health` | `{"status": "ok"}` |
| `GET /api/places` | all places, without `story` |
| `GET /api/places?category=food` | places in one category |
| `GET /api/places/nearby?lat=..&lng=..&radius_m=1000` | nearby places, closest first |
| `GET /api/places/{slug}` | one place, including `story`; 404 if missing |

Declare `/nearby` before `/{slug}`, and explain why.
For each endpoint, show an example request and response, and how to try it at `/docs`.

## 9. Milestones

Work in order. Do not start the next until we say so.

- **M0 Setup:** repo, folders, tools checked, README with run commands.
- **M1 Map:** React page showing a full-screen map centred on Marine Drive. No pins.
- **M2 First API:** FastAPI reads `places.csv` and serves `/api/places`; the map shows our first 6 pins. Teaches the request and response cycle, and CORS.
- **M3 Database:** Docker, PostGIS, the `places` table, a migration and a seed script. The API reads from the database and the frontend does not change.
- **M4 Place card:** tap a pin to open a card, then "Read more" for the story.
- **M5 Category filter:** filter pins by category through the API.
- **M6 Split work:** see section 10.
- **M7 Release:** phone layout, deployment, then testing with 5 real people.

## 10. Splitting the work

Build M0 to M5 together, swapping who types. Then:

| | Swaps | Friend |
|---|---|---|
| Categories | `souvenir`, `culture` | `sight`, `food` |
| Content | About 15 pins across both | About 15 pins across both |
| Feature 1 | "Take Home" checklist for souvenirs, saved in the browser | "Near me", from PostGIS query to button |
| Feature 2 | Story reading view for culture pins | Search, from API to search box |

- Each person adds and checks the content for their own categories, starting with 3 pins each for M2.
- Each person builds their own features on their own branch. Do not work on the other person's features unless we ask.
- The table, API and shared components belong to both of us. Changes to them need the other person's review.
- Both people should still touch the backend and frontend, so both learn the full stack.

## 11. Git workflow

- Never push directly to `main`.
- One branch per feature, e.g. `feature/place-card`.
- Small commits that each do one thing, e.g. `Add places endpoint`.
- Merge through a pull request reviewed by the other person. The author explains the code.
- Explain a Git command the first time it is used.
- Ask before committing, pushing or merging. Never force-push.

## 12. Start here

In your first reply, do not write code or create files. Instead:
1. Summarise the project in 3 sentences.
2. Ask which operating system we use, and which of these are installed: Git, Node.js, Python, Docker.
3. Explain the plan for M0 and wait.
