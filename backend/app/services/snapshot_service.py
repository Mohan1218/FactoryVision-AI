import logging
import os
from datetime import datetime
from typing import Optional

import cv2
import numpy as np

logger = logging.getLogger("factoryvision.snapshots")


class SnapshotService:
    """Save annotated images for violations and return a public file path."""

    def __init__(self, storage_dir: Optional[str] = None) -> None:
        self.storage_dir = storage_dir or os.path.join(os.getcwd(), "storage", "snapshots")
        os.makedirs(self.storage_dir, exist_ok=True)

    def save_snapshot(self, frame: np.ndarray, prefix: str = "violation") -> str:
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        filename = f"{prefix}_{timestamp}.jpg"
        path = os.path.join(self.storage_dir, filename)
        cv2.imwrite(path, frame)
        return path
