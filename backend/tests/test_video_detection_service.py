import os
import tempfile
import cv2
import numpy as np

from app.services.video_detection_service import VideoDetectionService


class FakeBox:
    def __init__(self, class_name, confidence, xyxy):
        self.class_name = class_name
        self.confidence = confidence
        self.xyxy = xyxy


class FakeResult:
    def __init__(self, boxes):
        self.boxes = boxes


class FakeModel:
    def __init__(self):
        self.names = {0: "helmet"}

    def __call__(self, frame, stream=False, conf=0.35):
        return [FakeResult([FakeBox("helmet", 0.95, [0, 0, 10, 10])])]


def test_process_video_bytes_creates_output_and_summary(tmp_path):
    service = VideoDetectionService()
    service.get_model = lambda: FakeModel()

    video_path = tmp_path / "sample.mp4"
    writer = cv2.VideoWriter(str(video_path), cv2.VideoWriter_fourcc(*"mp4v"), 10.0, (64, 64))
    for _ in range(2):
        frame = np.zeros((64, 64, 3), dtype=np.uint8)
        writer.write(frame)
    writer.release()

    output_path = tmp_path / "annotated.mp4"
    summary = service.process_video_bytes(video_path.read_bytes(), output_path=str(output_path))

    assert os.path.exists(output_path)
    assert summary["total_violations"] >= 0
    assert 0 <= summary["compliance_score"] <= 100
    assert summary["processing_time_seconds"] >= 0
