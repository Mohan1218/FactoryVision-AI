import logging
from typing import Dict, List

logger = logging.getLogger("factoryvision.compliance")


class ComplianceService:
    """Evaluate PPE detections and translate them into safety risk and compliance data."""

    REQUIRED_PPE = {"helmet", "gloves", "safety_vest"}
    PPE_LABEL_MAP = {
        "helmet": "helmet",
        "gloves": "gloves",
        "safety_vest": "safety_vest",
    }

    def analyze_detections(self, detections: List[dict]) -> Dict[str, object]:
        detected_classes = {item["class"].lower() for item in detections}
        detected_classes = {self.PPE_LABEL_MAP.get(cls, cls) for cls in detected_classes if cls in self.PPE_LABEL_MAP}

        missing_ppe = [ppe for ppe in sorted(self.REQUIRED_PPE) if ppe not in detected_classes]
        compliance_score = self._calculate_compliance_score(detected_classes)
        risk_level = self._classify_risk(missing_ppe, compliance_score)
        recommendation = self._build_recommendation(missing_ppe, risk_level)

        return {
            "missing_ppe": ", ".join(missing_ppe) if missing_ppe else "none",
            "compliance_score": round(compliance_score, 1),
            "risk_level": risk_level,
            "recommendation": recommendation,
            "detected_ppe": sorted(detected_classes),
        }

    def _calculate_compliance_score(self, detected_classes: set) -> float:
        if not detected_classes:
            return 0.0
        present_count = len(detected_classes)
        total = len(self.REQUIRED_PPE)
        return max(0.0, min(100.0, round((present_count / total) * 100, 1)))

    def _classify_risk(self, missing_ppe: List[str], compliance_score: float) -> str:
        if compliance_score < 40 or "helmet" in missing_ppe:
            return "critical"
        if compliance_score < 70 or "gloves" in missing_ppe or "safety_vest" in missing_ppe:
            return "high"
        return "low"

    def _build_recommendation(self, missing_ppe: List[str], risk_level: str) -> str:
        if not missing_ppe:
            return "PPE compliance is satisfactory. Continue routine monitoring."
        if risk_level == "critical":
            return "Immediate intervention required. Remove the worker from the hazardous zone until PPE is corrected."
        if risk_level == "high":
            return "Provide corrective PPE immediately and review safety procedures with the worker."
        return "Monitor the worker closely and reinforce PPE usage."
