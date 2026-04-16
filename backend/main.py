"""
Universal Deepfake Detector - FastAPI Backend
Detects: Images · Audio · Video · Old GANs · Newest Diffusion AI · Real Media
"""

from pathlib import Path
from dotenv import load_dotenv

# Load .env file from backend/ directory
_env_path = Path(__file__).parent / ".env"
if _env_path.exists():
    load_dotenv(_env_path)
else:
    load_dotenv()  # tries default .env in cwd

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, FileResponse
import shutil, uuid, os, sys, time, logging

_BACKEND_DIR = os.path.abspath(os.path.dirname(__file__))
if _BACKEND_DIR not in sys.path:
    sys.path.insert(0, _BACKEND_DIR)

from router import route_media
from fusion import fuse
from detectors.image_detector import ImageDetector
from detectors.audio_detector import AudioDetector
from detectors.video_detector import VideoDetector
from middleware.auth import APIKeyAuthMiddleware
from routes.history import router as history_router
import storage

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Universal Deepfake Detector",
    description="Detects fake images, audio, and video using multi-layer AI analysis",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

FRONTEND_ORIGIN = os.environ.get("FRONTEND_ORIGIN", "http://localhost:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(APIKeyAuthMiddleware)

app.include_router(history_router, prefix="/history", tags=["history"])

import tempfile
TMP_DIR = os.path.join(tempfile.gettempdir(), "deepfake_uploads")
os.makedirs(TMP_DIR, exist_ok=True)


@app.on_event("startup")
async def load_models():
    logger.info("Loading all detection models...")
    try:
        app.state.img_det = ImageDetector()
        logger.info("✓ Image detector loaded")
    except Exception as e:
        logger.error(f"✗ Image detector failed: {e}")
        app.state.img_det = None

    try:
        app.state.aud_det = AudioDetector()
        logger.info("✓ Audio detector loaded")
    except Exception as e:
        logger.error(f"✗ Audio detector failed: {e}")
        app.state.aud_det = None

    try:
        app.state.vid_det = VideoDetector()
        logger.info("✓ Video detector loaded")
    except Exception as e:
        logger.error(f"✗ Video detector failed: {e}")
        app.state.vid_det = None

    try:
        await storage.init_db()
        logger.info("✓ Detection history DB initialized")
    except Exception as e:
        logger.error(f"✗ History DB init failed: {e}")

    logger.info("All models initialized.")


@app.post("/detect", summary="Detect if media is AI-generated")
async def detect(file: UploadFile = File(...)):
    """
    Accepts any image, audio, or video file and returns:
    - verdict: REAL | FAKE | UNCERTAIN
    - score: 0.0 (real) to 1.0 (fake)
    - confidence label
    - per-layer breakdown
    """
    start = time.time()
    file_ext = os.path.splitext(file.filename)[1].lower() if file.filename else ""
    tmp_path = os.path.join(TMP_DIR, f"{uuid.uuid4()}{file_ext}")

    with open(tmp_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        media = route_media(tmp_path)
        mod = media["type"]
        logger.info(f"Detected media type: {mod} for file: {file.filename}")

        if mod == "image":
            if not app.state.img_det:
                raise HTTPException(503, "Image detector not available")
            raw_scores = app.state.img_det.detect(tmp_path)

        elif mod == "audio":
            if not app.state.aud_det:
                raise HTTPException(503, "Audio detector not available")
            raw_scores = app.state.aud_det.detect(tmp_path)

        elif mod == "video":
            if not app.state.vid_det:
                raise HTTPException(503, "Video detector not available")
            raw_scores = app.state.vid_det.detect(tmp_path)

        else:
            raise HTTPException(400, f"Unsupported media type: {media.get('mime', 'unknown')}")

        result = fuse(raw_scores)
        result["filename"] = file.filename
        result["file_size_kb"] = round(os.path.getsize(tmp_path) / 1024, 1)
        result["time_ms"] = round((time.time() - start) * 1000)
        result["media_info"] = media

        logger.info(f"Result: {result['verdict']} (score={result['score']}) in {result['time_ms']}ms")

        # Save to detection history (fire-and-forget, don't block response)
        result["timestamp"] = int(time.time() * 1000)
        try:
            await storage.save_detection(result)
        except Exception as e:
            logger.warning(f"Failed to save detection history: {e}")

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Detection failed: {e}")
        raise HTTPException(500, f"Detection error: {str(e)}")
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


@app.get("/health", summary="Health check")
def health():
    return {
        "status": "ok",
        "models": {
            "image": app.state.img_det is not None,
            "audio": app.state.aud_det is not None,
            "video": app.state.vid_det is not None,
        },
        "audio_keras": app.state.aud_det._keras_available if app.state.aud_det else False,
    }


@app.get("/info", summary="System information")
def info():
    return {
        "name": "Universal Deepfake Detector",
        "version": "1.0.0",
        "description": "Multi-layer deepfake detection for images, audio, and video",
        "supported_formats": {
            "image": [".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"],
            "audio": [".wav", ".mp3", ".flac", ".ogg", ".m4a", ".aac"],
            "video": [".mp4", ".avi", ".mov", ".mkv", ".webm"]
        },
        "detection_layers": {
            "image": ["ML Forensic Model (43 features)", "FFT frequency analysis", "CLIP semantic (optional)", "C2PA provenance"],
            "audio": ["Wav2Vec2 waveform (optional)", "Mel-spectrogram", "Noise floor analysis", "Prosody variance"],
            "video": ["Frame-level (image pipeline)", "Temporal consistency", "Eye blink pattern (MediaPipe)", "Audio analysis"]
        },
        "thresholds": {
            "fake": 0.65,
            "real": 0.40,
            "min_votes_for_fake": 1
        },
        "auth_required": bool(os.environ.get("API_KEYS", "").strip()),
    }

FRONTEND_BUILD = os.path.join(os.path.dirname(__file__), "..", "frontend", "build")

if os.path.isdir(FRONTEND_BUILD):

    for folder in ["_next", "images", "models", "static"]:
        folder_path = os.path.join(FRONTEND_BUILD, folder)
        if os.path.isdir(folder_path):
            app.mount(f"/{folder}", StaticFiles(directory=folder_path), name=folder)

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_frontend(full_path: str):
        """Serve Next.js app for any non-API route."""
     
        if not full_path:
            return FileResponse(os.path.join(FRONTEND_BUILD, "index.html"))
        
        file_path = os.path.join(FRONTEND_BUILD, full_path)
        
        if os.path.isfile(file_path):
            return FileResponse(file_path)
            
        return FileResponse(os.path.join(FRONTEND_BUILD, "index.html"))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
