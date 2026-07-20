from typing import List

from fastapi import APIRouter, HTTPException

from app.database.database import create_incident, delete_incident, get_incidents, update_incident
from app.schemas.incidents import IncidentCreate, IncidentRead, IncidentUpdate

router = APIRouter()


@router.get("", response_model=List[IncidentRead])
def list_incidents() -> List[IncidentRead]:
    return get_incidents()


@router.post("", response_model=IncidentRead)
def create_incident_route(payload: IncidentCreate) -> IncidentRead:
    return create_incident(payload)


@router.put("/{incident_id}", response_model=IncidentRead)
def update_incident_route(incident_id: int, payload: IncidentUpdate) -> IncidentRead:
    incident = update_incident(incident_id, payload)
    if incident is None:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident


@router.delete("/{incident_id}")
def delete_incident_route(incident_id: int) -> dict:
    deleted = delete_incident(incident_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Incident not found")
    return {"message": "Incident deleted"}
