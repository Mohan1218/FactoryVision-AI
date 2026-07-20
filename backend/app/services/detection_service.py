import io
import logging
import os
from typing import List, Optional

from app.services.snapshot_service import SnapshotService

import cv2
import numpy as np
from PIL import Image
from ultralytics import YOLO

logger = logging.getLogger("factoryvision.service")


class DetectionService:
    """Service responsible for loading the YOLO model and running inference."""

    def __init__(self, model_path: str = "models/best.pt") -> None:
        self.model_path = model_path
        self._model: Optional[YOLO] = None
        self.snapshot_service = SnapshotService()

    def get_model(self) -> YOLO:
        if self._model is None:
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"Model file not found at {self.model_path}")
            self._model = YOLO(self.model_path)
        return self._model

    def detect_image_bytes(self, image_bytes: bytes) -> List[dict]:
        try:
            nparr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if frame is None:
                raise ValueError("cv2.imdecode failed to decode image")
            return self._run_inference(frame)
        except Exception as exc:
            logger.exception("Image inference failed")
            raise ValueError(f"Unable to process the uploaded image: {str(exc)}") from exc

    def detect_webcam_frame(self, source: int = 0) -> List[dict]:
        cap = cv2.VideoCapture(source)
        if not cap.isOpened():
            raise RuntimeError("Unable to access webcam. Please check the camera device.")

        try:
            ret, frame = cap.read()
            if not ret or frame is None:
                raise RuntimeError("Unable to read frames from the webcam")
            return self._run_inference(frame)
        finally:
            cap.release()

    def _run_inference(self, frame: np.ndarray) -> List[dict]:
        model = self.get_model()
        results = model(frame, stream=False, conf=0.35)
        detections: List[dict] = []
        
        if not results or not hasattr(results[0], 'boxes') or results[0].boxes is None:
            return detections
            
        result = results[0]
        for box in result.boxes:
            if box.cls is None or box.conf is None or box.xyxy is None:
                continue
            cls_id = int(box.cls[0])
            class_name = model.names[cls_id]
            confidence = float(box.conf[0])
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            detections.append(
                {
                    "class": class_name,
                    "confidence": round(confidence, 2),
                    "bbox": [x1, y1, x2, y2],
                }
            )

        if detections and self.snapshot_service:
            self.snapshot_service.save_snapshot(frame, prefix="detection")

        return detections

    def build_response(self, detections: List[dict], source: str = "image", compliance: Optional[dict] = None) -> dict:
        response = {
            "source": source,
            "detections": detections,
        }
        if compliance is not None:
            response["compliance"] = compliance
        return response
