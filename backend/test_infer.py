import cv2
import numpy as np
from ultralytics import YOLO
from app.services.detection_service import DetectionService

# Let's test the service directly
service = DetectionService()
img = np.zeros((640, 640, 3), dtype=np.uint8)

try:
    print("Running inference...")
    dets = service._run_inference(img)
    print("Detections:", dets)
except Exception as e:
    import traceback
    traceback.print_exc()
