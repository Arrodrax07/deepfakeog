"""
SQLite storage layer for detection history.
Database file: backend/data/history.db
"""

import aiosqlite
import json
import logging
import os
from typing import Any

logger = logging.getLogger(__name__)

_DB_PATH = os.path.join(os.path.dirname(__file__), "data", "history.db")


async def init_db():
    """Create the detections table if it doesn't exist."""
    async with aiosqlite.connect(_DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS detections (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp INTEGER NOT NULL,
                filename TEXT,
                file_type TEXT NOT NULL,
                verdict TEXT NOT NULL,
                score REAL NOT NULL,
                confidence TEXT,
                breakdown TEXT,
                media_info TEXT,
                time_ms INTEGER
            )
        """)
        await db.execute("CREATE INDEX IF NOT EXISTS idx_timestamp ON detections(timestamp DESC)")
        await db.commit()
    logger.info("Detection history database initialized")


async def save_detection(result: dict) -> int:
    """Save a detection result. Returns the row ID."""
    async with aiosqlite.connect(_DB_PATH) as db:
        row = await db.execute("""
            INSERT INTO detections (timestamp, filename, file_type, verdict, score, confidence, breakdown, media_info, time_ms)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            result.get("timestamp", 0),
            result.get("filename", ""),
            result.get("modality", ""),
            result.get("verdict", ""),
            result.get("score", 0.0),
            result.get("confidence", ""),
            json.dumps(result.get("breakdown", {})),
            json.dumps(result.get("media_info", {})),
            result.get("time_ms", 0),
        ))
        await db.commit()
        return row.lastrowid


async def get_history(limit: int = 100, offset: int = 0) -> list[dict]:
    """Fetch recent detection history."""
    async with aiosqlite.connect(_DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        rows = await db.execute_fetchall("""
            SELECT * FROM detections ORDER BY timestamp DESC LIMIT ? OFFSET ?
        """, (limit, offset))
        return [_row_to_dict(row) for row in rows]


async def get_stats(days: int = 30) -> dict:
    """Aggregate stats over the last N days."""
    async with aiosqlite.connect(_DB_PATH) as db:
        db.row_factory = aiosqlite.Row

        # Get cutoff timestamp
        cutoff = (await db.execute_fetchall(
            "SELECT strftime('%s', 'now', '-1 day') * 1000"
        ))[0][0] if days == 1 else 0

        rows = await db.execute_fetchall("""
            SELECT
                COUNT(*) as total,
                SUM(CASE WHEN verdict = 'REAL' THEN 1 ELSE 0 END) as real_count,
                SUM(CASE WHEN verdict = 'FAKE' THEN 1 ELSE 0 END) as fake_count,
                SUM(CASE WHEN verdict = 'UNCERTAIN' THEN 1 ELSE 0 END) as uncertain_count,
                AVG(score) as avg_score,
                AVG(time_ms) as avg_time_ms
            FROM detections
            WHERE timestamp > ?
        """, (cutoff,))
        summary = _row_to_dict(rows[0]) if rows else {}

        # Daily trend (last 7 days)
        daily_rows = await db.execute_fetchall("""
            SELECT
                date(timestamp / 1000, 'unixepoch') as day,
                SUM(CASE WHEN verdict = 'REAL' THEN 1 ELSE 0 END) as real_count,
                SUM(CASE WHEN verdict = 'FAKE' THEN 1 ELSE 0 END) as fake_count
            FROM detections
            WHERE timestamp > strftime('%s', 'now', '-7 days') * 1000
            GROUP BY day
            ORDER BY day ASC
        """)
        trend = [{"date": r[0], "real": r[1], "fake": r[2]} for r in daily_rows]

        # By file type
        type_rows = await db.execute_fetchall("""
            SELECT
                file_type,
                COUNT(*) as count
            FROM detections
            WHERE timestamp > strftime('%s', 'now', '-30 days') * 1000
            GROUP BY file_type
        """)
        media_type = [{"name": r[0].capitalize(), "value": r[1]} for r in type_rows]

        # Confidence histogram (score buckets)
        confidence_buckets = await db.execute_fetchall("""
            SELECT
                CASE
                    WHEN score >= 0.90 THEN '90-100%'
                    WHEN score >= 0.80 THEN '80-89%'
                    WHEN score >= 0.70 THEN '70-79%'
                    ELSE '<70%'
                END as bucket,
                COUNT(*) as count
            FROM detections
            WHERE timestamp > strftime('%s', 'now', '-30 days') * 1000
            GROUP BY bucket
            ORDER BY bucket DESC
        """)
        confidence_hist = [{"range": r[0], "count": r[1]} for r in confidence_buckets]

        return {
            "total": summary.get("total", 0),
            "real_count": summary.get("real_count", 0),
            "fake_count": summary.get("fake_count", 0),
            "uncertain_count": summary.get("uncertain_count", 0),
            "avg_score": round(summary.get("avg_score", 0) or 0, 4),
            "avg_time_ms": round(summary.get("avg_time_ms", 0) or 0, 1),
            "trend": trend,
            "media_type": media_type,
            "confidence_hist": confidence_hist,
        }


def _row_to_dict(row: aiosqlite.Row) -> dict:
    return dict(row)