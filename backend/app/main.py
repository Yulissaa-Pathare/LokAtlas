"""Starts the FastAPI app and connects the routers."""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import places

app = FastAPI(title="LokAtlas API")

# CORS: the browser blocks a page on one origin (http://localhost:5173, the frontend)
# from reading responses from another origin (http://localhost:8000, this API)
# unless the API says that origin is allowed.
frontend_origin = os.environ.get("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


app.include_router(places.router)
