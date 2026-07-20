from fastapi import APIRouter

from app.database.database import get_incidents

router = APIRouter()


@router.get("/summary")
def dashboard_summary() -> dict:
    incidents = get_incidents()
    return {
        "total_workers": 42,
        "ppe_violations": len(incidents),
        "helmet_missing": sum(1 for incident in incidents if "helmet" in incident.missing_ppe.lower()),
        "gloves_missing": sum(1 for incident in incidents if "gloves" in incident.missing_ppe.lower()),
        "vest_missing": sum(1 for incident in incidents if "vest" in incident.missing_ppe.lower()),
        "safety_score": max(0, 100 - (len(incidents) * 5)),
    }
