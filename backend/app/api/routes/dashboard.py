from collections import Counter

from fastapi import APIRouter

from app.database.database import get_incidents
from app.services.reporting_service import ReportingService

router = APIRouter()
service = ReportingService()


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


@router.get("/overview")
def dashboard_overview() -> dict:
    incidents = get_incidents()
    return {
        "total_workers": 42,
        "ppe_compliance": max(0, 100 - (len(incidents) * 5)),
        "today_violations": len(incidents),
        "weekly_violations": len(incidents),
        "monthly_violations": len(incidents),
        "recent_incidents": [incident.model_dump() for incident in incidents[:5]],
        "risk_distribution": dict(Counter(incident.risk_level or "unknown" for incident in incidents)),
    }


@router.get("/compliance")
def dashboard_compliance() -> dict:
    return {
        "daily": service.get_report("daily"),
        "weekly": service.get_report("weekly"),
        "monthly": service.get_report("monthly"),
    }


@router.get("/incidents")
def dashboard_incidents() -> list:
    return [incident.model_dump() for incident in get_incidents()]


@router.get("/reports")
def dashboard_reports() -> dict:
    return {
        "daily": service.get_report("daily"),
        "weekly": service.get_report("weekly"),
        "monthly": service.get_report("monthly"),
    }


@router.get("/charts")
def dashboard_charts() -> dict:
    incidents = get_incidents()
    return {
        "labels": [incident.timestamp for incident in incidents[:10]],
        "violations": [1 for _ in incidents[:10]],
    }
