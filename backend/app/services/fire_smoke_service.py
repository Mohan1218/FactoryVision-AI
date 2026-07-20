import logging
import os
from typing import List, Optional

import cv2
import numpy as np
from ultralytics import YOLO

logger = logging.getLogger("factoryvision.fire")


class FireSmokeService:
    """Detect fire and smoke independently from PPE detections."""

    def __init__(self, model_path: Optional[str] = None) -> None:
        self.model_path = model_path or "models/fire_smoke.pt"
        self._model: Optional[YOLO] = None

    def get_model(self) -> YOLO:
        if self._model is None:
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"Model file not found at {self.model_path}")
            self._model = YOLO(self.model_path)
        return self._model

    def detect_emergency_events(self, frame: np.ndarray) -> List[dict]:
        try:
            if not os.path.exists(self.model_path):
                return []
            model = self.get_model()
            results = model(frame, stream=False, conf=0.35)[0]
            events: List[dict] = []
            for box in results.boxes:
                class_name = model.names[int(box.cls[0])].lower()
                confidence = round(float(box.conf[0]), 2)
                if class_name in {"fire", "smoke"}:
                    events.append(
                        {
                            "class": class_name,
                            "confidence": confidence,
                            "bbox": [int(v) for v in box.xyxy[0].tolist()],
                            "alert": "Emergency detected" if class_name == "fire" else "Smoke detected",
                            "severity": "critical" if class_name == "fire" else "high",
                        }
                    )
            return events
        except Exception as exc:
            logger.exception("Fire/smoke detection failed")
            return []
