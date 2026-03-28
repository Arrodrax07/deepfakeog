"""
Video Detection Pipeline - 4 Independent Layers
Layer A: Frame-level image analysis (ML forensic model on sampled frames)
Layer B: Temporal motion consistency (DiffCV — AI has unnaturally regular motion)
Layer C: Noise consistency analysis (NoiseCV — AI lacks varying sensor noise)
Layer D: Audio track analysis (when audio exists)
"""

import cv2
import numpy as np
import tempfile
import os
import subprocess
import logging

from detectors.image_detector import ImageDetector
from detectors.audio_detector import AudioDetector

# Add local ffmpeg to PATH if available
_FFMPEG_LOCAL = os.path.join(os.path.dirname(__file__), "..", "..", "tools",
                              "ffmpeg-7.1.1-essentials_build", "bin")
if os.path.isdir(_FFMPEG_LOCAL):
    os.environ["PATH"] = _FFMPEG_LOCAL + os.pathsep + os.environ.get("PATH", "")

logger = logging.getLogger(__name__)


def _sigmoid(x: float) -> float:
    """Numerically stable sigmoid."""
    x = max(-20.0, min(20.0, x))
    return 1.0 / (1.0 + np.exp(-x))


class VideoDetector:
    """
    4-layer video deepfake detector.

    Catches:
    - AI-generated videos: ElevenLabs, Kling, Veo, Seedance, Sora
    - GAN face swaps: FaceSwap, DeepFaceLab, Face2Face
    - Temporal artifacts: unnatural smoothness, flickering
    - Missing camera noise variation: AI frames have consistent noise
    """

    def __init__(self):
        self.img_det = ImageDetector()
        self.aud_det = AudioDetector()
        logger.info("VideoDetector initialized")

    def _sample_frames(self, video_path: str, every_n: int = 10, max_frames: int = 30) -> list:
        """Sample frames from the video at regular intervals."""
        cap = cv2.VideoCapture(video_path)
        frames = []
        i = 0

        fps = cap.get(cv2.CAP_PROP_FPS) or 25
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duration_secs = total_frames / fps if fps > 0 else 0

        if duration_secs > 60:
            every_n = 30
        elif duration_secs > 30:
            every_n = 15

        while cap.isOpened() and len(frames) < max_frames:
            ret, frame = cap.read()
            if not ret:
                break
            if i % every_n == 0:
                frames.append(frame)
            i += 1

        cap.release()
        logger.info(f"Sampled {len(frames)} frames from {duration_secs:.1f}s video")
        return frames

    def _frame_level_score(self, frames: list) -> float:
        """
        Layer A: Run image pipeline on sampled frames.
        Uses spatial + frequency scores from the ML forensic model.
        """
        if not frames:
            return 0.5

        scores = []
        for frame in frames:
            try:
                with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as f:
                    cv2.imwrite(f.name, frame)
                    tmp_path = f.name

                result = self.img_det.detect(tmp_path)
                os.unlink(tmp_path)

                spatial = result.get("spatial", 0.5)
                frequency = result.get("frequency", 0.5)
                frame_score = (spatial * 0.7 + frequency * 0.3)
                scores.append(frame_score)

            except Exception as e:
                logger.warning(f"Frame analysis error: {e}")
                continue

        return float(np.mean(scores)) if scores else 0.5

    def _temporal_score(self, frames: list) -> float:
        """
        Layer B: Temporal motion consistency.

        Measures the coefficient of variation (CV) of frame-to-frame differences.
        AI-generated videos have unnaturally consistent motion (low CV).
        Real camera footage has natural jitter, varying motion (high CV).

        Calibrated on: ElevenLabs (Kling, Veo, Gen-4, Seedance) vs real phone videos.
        FAKE DiffCV range: 0.06 - 0.33 (median ~0.23)
        REAL DiffCV range: 0.28 - 0.82 (median ~0.37)
        """
        if len(frames) < 4:
            return 0.5

        diffs = []
        prev_gray = None

        for frame in frames:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            gray = cv2.resize(gray, (160, 160)).astype(np.float32)

            if prev_gray is not None:
                diff = np.abs(gray - prev_gray).mean()
                diffs.append(diff)
            prev_gray = gray

        if len(diffs) < 3:
            return 0.5

        diffs = np.array(diffs)
        diff_cv = float(diffs.std() / (diffs.mean() + 1e-8))

        # Sigmoid: center=0.28, scale=0.06
        # CV < 0.15 -> ~0.93 (strong fake), CV=0.28 -> 0.50, CV > 0.40 -> ~0.12 (real)
        score = _sigmoid((0.28 - diff_cv) / 0.06)

        return float(np.clip(score, 0.05, 0.95))

    def _noise_consistency_score(self, frames: list) -> float:
        """
        Layer C: Noise pattern consistency across frames.

        Measures CV of Laplacian variance (noise level) across sampled frames.
        Real camera footage has varying noise from exposure/focus/lighting changes.
        AI-generated frames have very consistent noise (or none at all).

        Calibrated on: ElevenLabs (Kling, Veo, Gen-4, Seedance) vs real phone videos.
        FAKE NoiseCV range: 0.02 - 0.17 (median ~0.08)
        REAL NoiseCV range: 0.13 - 0.87 (median ~0.21)
        """
        if len(frames) < 4:
            return 0.5

        noise_levels = []
        for frame in frames:
            try:
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                gray = cv2.resize(gray, (200, 200))
                lap = cv2.Laplacian(gray, cv2.CV_64F)
                noise_levels.append(float(lap.var()))
            except Exception:
                continue

        if len(noise_levels) < 4:
            return 0.5

        noise_arr = np.array(noise_levels)
        noise_cv = float(noise_arr.std() / (noise_arr.mean() + 1e-8))

        # Sigmoid: center=0.13, scale=0.04
        # NoiseCV < 0.05 -> ~0.93 (strong fake), NoiseCV=0.13 -> 0.50, NoiseCV > 0.25 -> ~0.04
        score = _sigmoid((0.13 - noise_cv) / 0.04)

        return float(np.clip(score, 0.05, 0.95))

    def _extract_audio(self, video_path: str) -> str | None:
        """Extract audio track from video using ffmpeg."""
        audio_path = video_path + "_extracted_audio.wav"
        try:
            result = subprocess.run(
                [
                    "ffmpeg", "-i", video_path,
                    "-vn", "-ar", "16000", "-ac", "1",
                    "-f", "wav", audio_path,
                    "-y", "-loglevel", "quiet"
                ],
                capture_output=True, timeout=60
            )
            if result.returncode == 0 and os.path.exists(audio_path):
                if os.path.getsize(audio_path) > 1000:
                    return audio_path
                os.unlink(audio_path)
            return None
        except Exception as e:
            logger.warning(f"Audio extraction failed: {e}")
            return None

    def detect(self, video_path: str) -> dict:
        """
        Run all 4 video detection layers.
        Returns per-layer scores for fusion.
        """
        frames = self._sample_frames(video_path)

        # Layer A: Frame-level image analysis
        frame_score = self._frame_level_score(frames)

        # Layer B: Temporal motion consistency (DiffCV)
        temporal_score = self._temporal_score(frames)

        # Layer C: Noise consistency (NoiseCV)
        noise_score = self._noise_consistency_score(frames)

        # Layer D: Audio analysis
        audio_path = self._extract_audio(video_path)
        if audio_path and os.path.exists(audio_path):
            try:
                audio_scores = self.aud_det.detect(audio_path)
                audio_waveform = audio_scores.get("waveform", 0.5)
            except Exception as e:
                logger.warning(f"Audio detection failed: {e}")
                audio_waveform = 0.5
            finally:
                if os.path.exists(audio_path):
                    os.unlink(audio_path)
        else:
            audio_waveform = 0.5

        return {
            "modality": "video",
            "frame_level": round(frame_score, 4),
            "temporal": round(temporal_score, 4),
            "noise_consistency": round(noise_score, 4),
            "audio_waveform": round(audio_waveform, 4),
        }
