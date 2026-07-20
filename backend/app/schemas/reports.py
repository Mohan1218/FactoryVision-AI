from typing import List

from pydantic import BaseModel


class ComplianceSummary(BaseModel):
    missing_ppe: str
    compliance_score: float
    risk_level: str
    recommendation: str
    detected_ppe: List[str]
