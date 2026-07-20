from typing import List

from pydantic import BaseModel


class VideoProcessingResponse(BaseModel):
    output_path: str
    total_violations: int
    compliance_score: float
    processing_time_seconds: float
    frame_count: int
    detections: List[dict] = []
