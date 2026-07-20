import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import dashboard, detection, incidents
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


@app.get("/")
def home() -> dict:
    return {
        "message": "FactoryVision AI Backend Running",
        "service": "FastAPI + YOLO",
    }