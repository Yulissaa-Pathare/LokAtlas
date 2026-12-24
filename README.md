# LokAtlas

<!-- TODO (your piece of M0): replace this comment with one short paragraph, in your own words,
     describing what LokAtlas is and who it is for. -->

## Project status

- [x] M0 Setup: repo, folders, README
- [x] M1 Map: full-screen map centred on Marine Drive, no pins
- [ ] M2 First API
- [ ] M3 Database
- [ ] M4 Place card
- [ ] M5 Category filter
- [ ] M6 Split work
- [ ] M7 Release

## Requirements

| Tool | Version we use | Needed from |
|---|---|---|
| Git | 2.54 | M0 |
| Node.js (with npm) | 24 | M1 |
| Python | 3.14 | M2 |
| Docker Desktop | latest | M3 |

## How to run

### Frontend (the map)

```
cd frontend
npm install        # first time only, or after package.json changes
npm run dev
```

Open the address it prints (usually http://localhost:5173).

### Backend

Not built yet (arrives in M2).

## Folder layout

```
CLAUDE.md        instructions for Claude Code
data/places.csv  our place content (one row per pin)
frontend/        React + TypeScript app (Vite, Tailwind, Leaflet)
```

## Map data

Map tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
