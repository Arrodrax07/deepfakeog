"""
Media Router - MIME detection and media type classification
Uses python-magic for reliable MIME detection, falls back to extension sniffing
"""

import os
import mimetypes
from pathlib import Path


# MIME type mappings
IMAGE_MIMES = {
    "image/jpeg", "image/png", "image/webp", "image/bmp",
    "image/tiff", "image/gif", "image/avif"
}
AUDIO_MIMES = {
    "audio/mpeg", "audio/wav", "audio/x-wav", "audio/flac",
    "audio/ogg", "audio/mp4", "audio/aac", "audio/x-m4a",
    "audio/vnd.wave", "audio/wave"
}
VIDEO_MIMES = {
    "video/mp4", "video/avi", "video/x-msvideo", "video/quicktime",
    "video/x-matroska", "video/webm", "video/mpeg", "video/x-flv"
}

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff", ".gif", ".avif"}
AUDIO_EXTS = {".wav", ".mp3", ".flac", ".ogg", ".m4a", ".aac", ".opus"}
VIDEO_EXTS = {".mp4", ".avi", ".mov", ".mkv", ".webm", ".flv", ".mpeg", ".mpg"}


def _detect_mime(file_path: str) -> str:
    """Detect MIME type using python-magic if available, else mimetypes module."""
    try:
        import magic
        mime = magic.from_file(file_path, mime=True)
        return mime
    except ImportError:
        pass

    # Fallback: use mimetypes library
    mime, _ = mimetypes.guess_type(file_path)
    return mime or "application/octet-stream"


def route_media(file_path: str) -> dict:
    """
    Detect the media type of a file and return routing metadata.
    
    Returns:
        dict with keys: type ('image'|'audio'|'video'|'unknown'), mime, ext
    """
    if not os.path.exists(file_path):
        return {"type": "unknown", "mime": None, "ext": None, "error": "File not found"}

    ext = Path(file_path).suffix.lower()
    mime = _detect_mime(file_path)

    # MIME-based routing (most reliable)
    if mime in IMAGE_MIMES:
        media_type = "image"
    elif mime in AUDIO_MIMES:
        media_type = "audio"
    elif mime in VIDEO_MIMES:
        media_type = "video"
    # Extension-based fallback
    elif ext in IMAGE_EXTS:
        media_type = "image"
    elif ext in AUDIO_EXTS:
        media_type = "audio"
    elif ext in VIDEO_EXTS:
        media_type = "video"
    else:
        media_type = "unknown"

    file_size = os.path.getsize(file_path)

    return {
        "type": media_type,
        "mime": mime,
        "ext": ext,
        "size_bytes": file_size,
        "size_kb": round(file_size / 1024, 1),
    }
