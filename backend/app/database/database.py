import sqlite3
from datetime import datetime
from pathlib import Path
from typing import List, Optional

from app.schemas.incidents import IncidentCreate, IncidentRead, IncidentUpdate

DB_PATH = Path(__file__).resolve().parent / "factoryvision.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS incidents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                worker_id TEXT,
                missing_ppe TEXT NOT NULL,
                confidence REAL NOT NULL,
                status TEXT NOT NULL,
                timestamp TEXT NOT NULL
            )
            """
        )
        conn.commit()


def create_incident(payload: IncidentCreate) -> IncidentRead:
    timestamp = datetime.utcnow().isoformat()
    with get_connection() as conn:
        cursor = conn.execute(
            """
            INSERT INTO incidents (worker_id, missing_ppe, confidence, status, timestamp)
            VALUES (?, ?, ?, ?, ?)
            """,
            (payload.worker_id, payload.missing_ppe, payload.confidence, payload.status, timestamp),
        )
        incident_id = cursor.lastrowid
        row = conn.execute(
            "SELECT * FROM incidents WHERE id = ?",
            (incident_id,),
        ).fetchone()
    return IncidentRead(**dict(row))


def get_incidents() -> List[IncidentRead]:
    with get_connection() as conn:
        rows = conn.execute("SELECT * FROM incidents ORDER BY timestamp DESC").fetchall()
    return [IncidentRead(**dict(row)) for row in rows]


def update_incident(incident_id: int, payload: IncidentUpdate) -> Optional[IncidentRead]:
    fields = []
    values = []
    if payload.worker_id is not None:
        fields.append("worker_id = ?")
        values.append(payload.worker_id)
    if payload.missing_ppe is not None:
        fields.append("missing_ppe = ?")
        values.append(payload.missing_ppe)
    if payload.confidence is not None:
        fields.append("confidence = ?")
        values.append(payload.confidence)
    if payload.status is not None:
        fields.append("status = ?")
        values.append(payload.status)
    if not fields:
        return None
    values.append(incident_id)
    with get_connection() as conn:
        conn.execute(f"UPDATE incidents SET {', '.join(fields)} WHERE id = ?", values)
        conn.commit()
        row = conn.execute("SELECT * FROM incidents WHERE id = ?", (incident_id,)).fetchone()
    return IncidentRead(**dict(row)) if row is not None else None


def delete_incident(incident_id: int) -> bool:
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM incidents WHERE id = ?", (incident_id,))
        conn.commit()
    return cursor.rowcount > 0
