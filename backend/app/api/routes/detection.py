import logging
from typing import Optional

from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app.schemas.detection import DetectionResponse, WebcamDetectionRequest
from app.services.detection_service import DetectionService

logger = logging.getLogger("factoryvision.api")
router = APIRouter()
service = DetectionService()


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


@router.post("/upload", response_model=DetectionResponse)
async def upload_image(file: UploadFile = File(...)) -> DetectionResponse:
    if not file.filename or not file.filename.lower().endswith((".jpg", ".jpeg", ".png", ".bmp")):
        raise HTTPException(status_code=400, detail="Please upload a valid image file")

    try:
        contents = await file.read()
        detections = service.detect_image_bytes(contents)
        return service.build_response(detections=detections, source="image")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - defensive logging
        logger.exception("Image upload detection failed")
        raise HTTPException(status_code=500, detail="Failed to process uploaded image") from exc


@router.post("/webcam", response_model=DetectionResponse)
def webcam_detection(payload: Optional[WebcamDetectionRequest] = None, source: int = Query(default=0)) -> DetectionResponse:
    try:
        request = payload or WebcamDetectionRequest(source=source)
        detections = service.detect_webcam_frame(source=request.source)
        return service.build_response(detections=detections, source="webcam")
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - defensive logging
        logger.exception("Webcam detection failed")
        raise HTTPException(status_code=500, detail="Failed to process webcam feed") from exc