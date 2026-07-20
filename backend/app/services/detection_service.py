import io
import logging
import os
from typing import List, Optional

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

    def get_model(self) -> YOLO:
        if self._model is None:
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"Model file not found at {self.model_path}")
            self._model = YOLO(self.model_path)
        return self._model

    def detect_image_bytes(self, image_bytes: bytes) -> List[dict]:
        try:
            image = Image.open(io.BytesIO(image_bytes))
            rgb_image = image.convert("RGB")
            frame = np.array(rgb_image)
            return self._run_inference(frame)
        except Exception as exc:
            logger.exception("Image inference failed")
            raise ValueError("Unable to process the uploaded image") from exc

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
        result = model(frame, stream=False, conf=0.35)[0]
        detections: List[dict] = []

        for box in result.boxes:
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

        return detections

    def build_response(self, detections: List[dict], source: str = "image") -> dict:
        return {
            "source": source,
            "detections": detections,
        }
