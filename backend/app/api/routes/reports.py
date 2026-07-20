from fastapi import APIRouter, HTTPException

from app.services.reporting_service import ReportingService

router = APIRouter()
service = ReportingService()


@router.get("/{period}")
def get_report(period: str) -> dict:
    if period not in {"daily", "weekly", "monthly"}:
        raise HTTPException(status_code=400, detail="Period must be one of daily, weekly, or monthly")
    return service.get_report(period)


@router.get("/{period}/csv")
def export_csv(period: str) -> dict:
    if period not in {"daily", "weekly", "monthly"}:
        raise HTTPException(status_code=400, detail="Period must be one of daily, weekly, or monthly")
    return {"path": service.export_csv(period)}


@router.get("/{period}/pdf")
def export_pdf(period: str) -> dict:
    if period not in {"daily", "weekly", "monthly"}:
        raise HTTPException(status_code=400, detail="Period must be one of daily, weekly, or monthly")
    return {"path": service.export_pdf(period)}
