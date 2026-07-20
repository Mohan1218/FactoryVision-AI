from typing import List

from fastapi import APIRouter, HTTPException

from app.database.database import save_zone_event
from app.schemas.zones import ZoneCreate, ZoneResponse
from app.services.restricted_zone_service import RestrictedZoneService

router = APIRouter()
zone_service = RestrictedZoneService()


@router.get("", response_model=List[ZoneResponse])
def list_zones() -> List[ZoneResponse]:
    return [ZoneResponse(**zone) for zone in zone_service.zones]


@router.post("", response_model=ZoneResponse)
def create_zone(payload: ZoneCreate) -> ZoneResponse:
    if len(payload.points) < 3:
        raise HTTPException(status_code=400, detail="A restricted zone requires at least three points")
    zone = zone_service.add_zone(payload.name, payload.points, severity=payload.severity)
    return ZoneResponse(**zone)


@router.post("/check")
def check_zone(payload: dict) -> dict:
    detections = payload.get("detections", [])
    alerts = zone_service.detect_zone_entry(detections)
    for alert in alerts:
        save_zone_event(alert)
    return {"alerts": alerts}
