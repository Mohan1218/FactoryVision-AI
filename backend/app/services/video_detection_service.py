import logging
import os
import time
from typing import List, Optional

import cv2
import numpy as np
from ultralytics import YOLO

logger = logging.getLogger("factoryvision.video")


class VideoDetectionService:
    """Process uploaded videos frame by frame and write annotated output."""

    def __init__(self, model_path: str = "models/best.pt") -> None:
        self.model_path = model_path
        self._model: Optional[YOLO] = None

    def get_model(self) -> YOLO:
        if self._model is None:
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"Model file not found at {self.model_path}")
            self._model = YOLO(self.model_path)
        return self._model

    def process_video_bytes(self, video_bytes: bytes, output_path: Optional[str] = None) -> dict:
        start_time = time.time()
        temp_input = None
        temp_output = output_path

        try:
            if output_path is None:
                temp_output = os.path.join("/tmp", f"annotated_{int(time.time())}.mp4")
            temp_input = os.path.join("/tmp", f"input_{int(time.time())}.mp4")
            with open(temp_input, "wb") as handle:
                handle.write(video_bytes)

            cap = cv2.VideoCapture(temp_input)
            if not cap.isOpened():
                raise ValueError("Unable to open uploaded video")

            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)) or 640
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)) or 480
            fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
            fourcc = cv2.VideoWriter_fourcc(*"mp4v")
            writer = cv2.VideoWriter(temp_output, fourcc, fps, (width, height))
            if not writer.isOpened():
                raise ValueError("Unable to create annotated video output")

            total_violations = 0
            frame_count = 0
            model = self.get_model()
            while True:
                ret, frame = cap.read()
                if not ret:
                    break
                frame_count += 1
                results = model(frame, stream=False, conf=0.35)[0]
                annotated = results.plot()
                if annotated is not None:
                    writer.write(annotated)
                detections = [
                    {
                        "class": model.names[int(box.cls[0])],
                        "confidence": round(float(box.conf[0]), 2),
                    }
                    for box in results.boxes
                ]
                if detections:
                    total_violations += len(detections)

            cap.release()
            writer.release()

            return {
                "output_path": temp_output,
                "total_violations": total_violations,
                "compliance_score": max(0, 100 - total_violations * 5),
                "processing_time_seconds": round(time.time() - start_time, 2),
                "frame_count": frame_count,
            }
        except Exception as exc:
            logger.exception("Video processing failed")
            raise ValueError("Unable to process the uploaded video") from exc
        finally:
            if temp_input and os.path.exists(temp_input):
                os.remove(temp_input)
