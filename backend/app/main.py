import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import os

from app.api.routes import dashboard, detection, incidents, reports, zones
from app.api.routes.emergency import router as emergency_router
from app.database.database import init_db

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")

app = FastAPI(title="FactoryVision AI")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()

INCIDENT_STORAGE_DIR = Path(__file__).resolve().parent.parent / "storage" / "incidents"
os.makedirs(INCIDENT_STORAGE_DIR, exist_ok=True)
app.mount("/storage/incidents", StaticFiles(directory=INCIDENT_STORAGE_DIR), name="incidents")

app.include_router(
    detection.router,
    prefix="/api/detection",
    tags=["Detection"],
)
app.include_router(
    incidents.router,
    prefix="/api/incidents",
    tags=["Incidents"],
)
app.include_router(
    dashboard.router,
    prefix="/api/dashboard",
    tags=["Dashboard"],
)
app.include_router(
    zones.router,
    prefix="/api/zones",
    tags=["Restricted Zones"],
)
app.include_router(
    emergency_router,
    prefix="/api/emergency",
    tags=["Emergency"],
)
app.include_router(
    reports.router,
    prefix="/api/reports",
    tags=["Reports"],
)


@app.get("/")
def home() -> dict:
    return {
        "message": "FactoryVision AI Backend Running",
        "service": "FastAPI + YOLO",
    }

@app.get("/api/health")
def api_health() -> dict:
    return {
        "status": "ok",
        "ai": "running"
    }