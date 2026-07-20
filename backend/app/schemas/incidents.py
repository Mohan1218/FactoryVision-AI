from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class IncidentBase(BaseModel):
    worker_id: Optional[str] = None
    missing_ppe: str
    confidence: float
    status: str = "open"


class IncidentCreate(IncidentBase):
    pass


class IncidentUpdate(BaseModel):
    worker_id: Optional[str] = None
    missing_ppe: Optional[str] = None
    confidence: Optional[float] = None
    status: Optional[str] = None


class IncidentRead(IncidentBase):
    id: int
    timestamp: datetime
