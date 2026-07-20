import logging
from typing import Optional

from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app.database.database import create_incident
from app.schemas.detection import DetectionResponse, WebcamDetectionRequest
from app.schemas.incidents import IncidentCreate
from app.schemas.video import VideoProcessingResponse
from app.services.compliance_service import ComplianceService
from app.services.detection_service import DetectionService
from app.services.snapshot_service import SnapshotService
from app.services.video_detection_service import VideoDetectionService

logger = logging.getLogger("factoryvision.api")
router = APIRouter()
service = DetectionService()
compliance_service = ComplianceService()
video_service = VideoDetectionService()
snapshot_service = SnapshotService()


@router.get("/health")
def health() -> dict:
    return {
        "status": "Detection API Running",
        "model_path": service.model_path,
        "supported_classes": ["helmet", "gloves", "safety_vest"],
    }


@router.get("/classes")
def classes() -> dict:
    try:
        model = service.get_model()
        return {"classes": model.names}
    except Exception as exc:  # pragma: no cover - defensive logging
        logger.exception("Unable to load model classes")
        raise HTTPException(status_code=500, detail=str(exc)) from exc


import time
from datetime import datetime
import os
from pathlib import Path

last_incident_time = 0.0
INCIDENT_STORAGE_DIR = Path(__file__).resolve().parent.parent.parent.parent / "storage" / "incidents"
os.makedirs(INCIDENT_STORAGE_DIR, exist_ok=True)

@router.post("/upload", response_model=DetectionResponse)
async def upload_image(file: UploadFile = File(...)) -> DetectionResponse:
    if not file.filename or not file.filename.lower().endswith((".jpg", ".jpeg", ".png", ".bmp")):
        raise HTTPException(status_code=400, detail="Please upload a valid image file")

    contents = await file.read()
    detections = service.detect_image_bytes(contents)
    compliance_summary = compliance_service.analyze_detections(detections)
    
    global last_incident_time
    current_time = time.time()
    
    is_violation = compliance_summary["missing_ppe"] != "none" or compliance_summary["risk_level"] != "low"
    
    if is_violation and (current_time - last_incident_time) > 10.0:
        last_incident_time = current_time
        timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"incident_{timestamp_str}.jpg"
        file_path = INCIDENT_STORAGE_DIR / filename
        
        with open(file_path, "wb") as f:
            f.write(contents)
            
        create_incident(
            IncidentCreate(
                worker_id="unknown",
                missing_ppe=compliance_summary["missing_ppe"],
                confidence=max(item["confidence"] for item in detections) if detections else 0.0,
                status="open",
                compliance_score=compliance_summary["compliance_score"],
                risk_level=compliance_summary["risk_level"],
                recommendation=compliance_summary["recommendation"],
                image_path=f"/storage/incidents/{filename}",
                camera_id="CAM-01"
            )
        )
        compliance_summary["image_path"] = f"/storage/incidents/{filename}"
        compliance_summary["incident_created"] = True
        
    return service.build_response(detections=detections, source="image", compliance=compliance_summary)


@router.post("/video", response_model=VideoProcessingResponse)
async def upload_video(file: UploadFile = File(...)) -> VideoProcessingResponse:
    if not file.filename or not file.filename.lower().endswith((".mp4", ".avi")):
        raise HTTPException(status_code=400, detail="Please upload a valid video file")

    try:
        contents = await file.read()
        summary = video_service.process_video_bytes(contents)
        return VideoProcessingResponse(**summary)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - defensive logging
        logger.exception("Video upload detection failed")
        raise HTTPException(status_code=500, detail="Failed to process uploaded video") from exc


@router.post("/webcam", response_model=DetectionResponse)
def webcam_detection(payload: Optional[WebcamDetectionRequest] = None, source: int = Query(default=0)) -> DetectionResponse:
    try:
        request = payload or WebcamDetectionRequest(source=source)
        detections = service.detect_webcam_frame(source=request.source)
        compliance_summary = compliance_service.analyze_detections(detections)
        create_incident(
            IncidentCreate(
                worker_id="unknown",
                missing_ppe=compliance_summary["missing_ppe"],
                confidence=max(item["confidence"] for item in detections) if detections else 0.0,
                status="open" if compliance_summary["risk_level"] != "low" else "reviewed",
                compliance_score=compliance_summary["compliance_score"],
                risk_level=compliance_summary["risk_level"],
                recommendation=compliance_summary["recommendation"],
            )
        )
        return service.build_response(detections=detections, source="webcam", compliance=compliance_summary)
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - defensive logging
        logger.exception("Webcam detection failed")
        raise HTTPException(status_code=500, detail="Failed to process webcam feed") from exc