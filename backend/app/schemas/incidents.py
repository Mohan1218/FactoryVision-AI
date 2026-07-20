from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class IncidentBase(BaseModel):
    worker_id: Optional[str] = None
    missing_ppe: str
    confidence: float
    status: str = "open"
    compliance_score: Optional[float] = None
    risk_level: Optional[str] = None
    recommendation: Optional[str] = None
    image_path: Optional[str] = None
    camera_id: Optional[str] = None


class IncidentCreate(IncidentBase):
    pass


class IncidentUpdate(BaseModel):
    worker_id: Optional[str] = None
    missing_ppe: Optional[str] = None
    confidence: Optional[float] = None
    status: Optional[str] = None
    compliance_score: Optional[float] = None
    risk_level: Optional[str] = None
    recommendation: Optional[str] = None
    image_path: Optional[str] = None
    camera_id: Optional[str] = None


class IncidentRead(IncidentBase):
    id: int
    timestamp: datetime
