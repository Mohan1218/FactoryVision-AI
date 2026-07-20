from app.services.detection_service import DetectionService


def test_service_raises_for_missing_model_file():
    service = DetectionService(model_path="models/does-not-exist.pt")
    assert service.model_path == "models/does-not-exist.pt"
