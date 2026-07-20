from fastapi import APIRouter, HTTPException

from app.database.database import create_incident
from app.schemas.incidents import IncidentCreate
from app.services.fire_smoke_service import FireSmokeService

router = APIRouter()
service = FireSmokeService()


@router.post("/scan")
def scan_emergency(payload: dict) -> dict:
    frame = payload.get("frame")
    if not frame:
        raise HTTPException(status_code=400, detail="A frame payload is required")
    detections = service.detect_emergency_events(frame)
    if detections:
        for event in detections:
            create_incident(
                IncidentCreate(
                    worker_id="emergency",
                    missing_ppe=event["class"],
                    confidence=event["confidence"],
                    status="open",
                    compliance_score=0.0,
                    risk_level=event["severity"],
                    recommendation="Evacuate the area and notify emergency response." if event["class"] == "fire" else "Investigate smoke source immediately and alert staff.",
                )
            )
    return {"events": detections}
