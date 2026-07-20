from typing import List

from pydantic import BaseModel, ConfigDict, Field


class Detection(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    class_name: str = Field(alias="class")
    confidence: float
    bbox: List[int]


class DetectionResponse(BaseModel):
    source: str
    detections: List[Detection]


class WebcamDetectionRequest(BaseModel):
    source: int = 0
