from typing import List, Tuple

from pydantic import BaseModel


class ZoneCreate(BaseModel):
    name: str
    points: List[Tuple[int, int]]
    severity: str = "high"


class ZoneResponse(BaseModel):
    name: str
    points: List[Tuple[int, int]]
    severity: str
