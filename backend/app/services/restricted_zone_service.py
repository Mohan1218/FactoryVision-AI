import logging
from typing import List, Optional, Tuple

import cv2
import numpy as np

logger = logging.getLogger("factoryvision.zones")


class RestrictedZoneService:
    """Detect when a person enters a configured restricted zone."""

    def __init__(self) -> None:
        self.zones: List[dict] = []

    def add_zone(self, name: str, points: List[Tuple[int, int]], severity: str = "high") -> dict:
        zone = {"name": name, "points": points, "severity": severity.lower()}
        self.zones.append(zone)
        return zone

    def detect_zone_entry(self, detections: List[dict], frame_shape: Optional[Tuple[int, int]] = None) -> List[dict]:
        if not self.zones:
            return []
        alerts: List[dict] = []
        height, width = frame_shape or (480, 640)
        for zone in self.zones:
            points = np.array(zone["points"], dtype=np.int32)
            if len(points) < 3:
                continue
            for detection in detections:
                bbox = detection.get("bbox") or []
                if len(bbox) != 4:
                    continue
                x1, y1, x2, y2 = bbox
                center = ((x1 + x2) / 2, (y1 + y2) / 2)
                if self._point_in_polygon(center, points):
                    alerts.append(
                        {
                            "zone": zone["name"],
                            "severity": "critical" if zone["severity"] == "critical" else "high",
                            "alert": f"Person entered restricted zone '{zone['name']}'",
                            "bbox": bbox,
                        }
                    )
        return alerts

    def _point_in_polygon(self, point: Tuple[float, float], polygon: np.ndarray) -> bool:
        x, y = point
        inside = False
        j = len(polygon) - 1
        for i in range(len(polygon)):
            xi, yi = polygon[i]
            xj, yj = polygon[j]
            intersect = ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi)
            if intersect:
                inside = not inside
            j = i
        return inside
