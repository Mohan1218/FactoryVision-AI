import csv
import logging
import os
from collections import Counter
from datetime import datetime, timedelta
from typing import List

from app.database.database import get_incidents

logger = logging.getLogger("factoryvision.reports")


class ReportingService:
    """Generate summary reports for daily, weekly, and monthly safety data."""

    def __init__(self) -> None:
        self.output_dir = os.path.join(os.getcwd(), "storage", "reports")
        os.makedirs(self.output_dir, exist_ok=True)

    def get_report(self, period: str) -> dict:
        incidents = get_incidents()
        now = datetime.utcnow()
        if period == "daily":
            start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        elif period == "weekly":
            start = now - timedelta(days=7)
        else:
            start = now - timedelta(days=30)

        filtered = []
        for incident in incidents:
            timestamp_value = getattr(incident, "timestamp", None)
            if not timestamp_value:
                continue
            if isinstance(timestamp_value, datetime):
                incident_time = timestamp_value
            else:
                incident_time = datetime.fromisoformat(str(timestamp_value))
            if incident_time >= start:
                filtered.append(incident)
        compliance_percentage = self._calculate_compliance_percentage(filtered)
        risk_distribution = Counter(incident.risk_level or "unknown" for incident in filtered)
        recommendations = [incident.recommendation for incident in filtered if incident.recommendation]
        return {
            "period": period,
            "compliance_percentage": round(compliance_percentage, 1),
            "worker_count": 42,
            "total_violations": len(filtered),
            "risk_distribution": dict(risk_distribution),
            "recommendations": recommendations[:5],
            "generated_at": now.isoformat(),
        }

    def export_csv(self, period: str) -> str:
        report = self.get_report(period)
        path = os.path.join(self.output_dir, f"{period}_report.csv")
        with open(path, "w", newline="", encoding="utf-8") as handle:
            writer = csv.DictWriter(handle, fieldnames=["period", "compliance_percentage", "worker_count", "total_violations", "risk_distribution", "recommendations"])
            writer.writeheader()
            writer.writerow(
                {
                    "period": report["period"],
                    "compliance_percentage": report["compliance_percentage"],
                    "worker_count": report["worker_count"],
                    "total_violations": report["total_violations"],
                    "risk_distribution": report["risk_distribution"],
                    "recommendations": " | ".join(report["recommendations"]),
                }
            )
        return path

    def export_pdf(self, period: str) -> str:
        report = self.get_report(period)
        path = os.path.join(self.output_dir, f"{period}_report.pdf")
        with open(path, "w", encoding="utf-8") as handle:
            handle.write(f"FactoryVision AI {period.title()} Report\n")
            handle.write(f"Compliance: {report['compliance_percentage']}%\n")
            handle.write(f"Workers: {report['worker_count']}\n")
            handle.write(f"Violations: {report['total_violations']}\n")
            handle.write("Recommendations:\n")
            for recommendation in report["recommendations"]:
                handle.write(f"- {recommendation}\n")
        return path

    def _calculate_compliance_percentage(self, incidents: List[object]) -> float:
        if not incidents:
            return 100.0
        return max(0.0, 100.0 - (len(incidents) * 5))
