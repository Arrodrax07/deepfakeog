"""History API routes — requires authentication."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import storage

router = APIRouter()


class DetectionRecord(BaseModel):
    filename: Optional[str] = ""
    modality: str
    verdict: str
    score: float
    confidence: Optional[str] = ""
    breakdown: Optional[dict] = {}
    media_info: Optional[dict] = {}
    time_ms: Optional[int] = 0
    timestamp: Optional[int] = 0


class HistoryStatsResponse(BaseModel):
    total: int
    real_count: int
    fake_count: int
    uncertain_count: int
    avg_score: float
    avg_time_ms: float
    trend: list
    media_type: list
    confidence_hist: list


@router.post("", summary="Save a detection result")
async def save_history(record: DetectionRecord):
    """Save a detection result to history."""
    import time
    if record.timestamp == 0:
        record.timestamp = int(time.time() * 1000)
    result = record.model_dump()
    row_id = await storage.save_detection(result)
    return {"id": row_id, "saved": True}


@router.get("", summary="Get detection history")
async def get_history(limit: int = 100, offset: int = 0):
    """Fetch recent detection history."""
    history = await storage.get_history(limit=limit, offset=offset)
    return {"history": history, "total": len(history)}


@router.get("/stats", summary="Get aggregated detection stats")
async def get_stats(days: int = 30):
    """Get aggregated stats for analytics dashboard."""
    stats = await storage.get_stats(days=days)
    return stats