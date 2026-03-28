"""
Audio Noise Floor Analysis
Detects TTS/AI audio via silence quality analysis.

Key insight: Real recordings always have background noise during pauses
(room tone, mic hiss, ambient sound). AI-generated audio has silence
that is too clean — RMS energy during pauses approaches absolute zero.
This is nearly impossible for natural recordings.
"""

import logging

logger = logging.getLogger(__name__)


def noise_floor_score(audio_path: str) -> float:
    """
    Analyze the noise floor during silent segments of audio.
    
    Real recordings: avg silence energy 0.002 - 0.008 (room tone, mic noise)
    AI audio: avg silence energy < 0.0005 (digitally clean, too perfect)
    
    Returns: float 0.0 (real) to 1.0 (fake)
    """
    try:
        import librosa
        import numpy as np

        wav, sr = librosa.load(audio_path, sr=16000)

        if len(wav) < sr * 0.5:  # Less than 0.5 seconds
            return 0.5  # Too short to analyze

        # Compute RMS energy in short frames (32ms frames, 16ms hop)
        rms = librosa.feature.rms(
            y=wav,
            frame_length=512,
            hop_length=256
        )[0]

        # Find silent frames (below speech threshold)
        # 0.015 = typical threshold for speech vs silence
        silent_frames = rms[rms < 0.015]

        if len(silent_frames) < 10:
            # Not enough silence to analyze (very loud/continuous audio)
            return 0.5

        avg_silence_energy = float(silent_frames.mean())

        # Decision thresholds based on RMS during silence
        # Real recordings: 0.002 - 0.008 (always some noise)
        # AI audio: < 0.0005 (too clean, digitally synthesized)
        if avg_silence_energy < 0.0005:
            return 0.85   # Very likely AI — silence too clean
        elif avg_silence_energy < 0.001:
            return 0.65   # Suspicious — unusually quiet
        elif avg_silence_energy < 0.002:
            return 0.45   # Borderline
        elif avg_silence_energy < 0.008:
            return 0.15   # Normal real recording noise floor
        else:
            return 0.10   # Clearly real (noisy environment)

    except Exception as e:
        logger.error(f"Noise floor score error: {e}")
        return 0.5


def detailed_noise_analysis(audio_path: str) -> dict:
    """
    Full noise floor analysis with statistics.
    Useful for debugging and explaining decisions.
    """
    try:
        import librosa
        import numpy as np

        wav, sr = librosa.load(audio_path, sr=16000)
        duration_secs = len(wav) / sr

        rms = librosa.feature.rms(y=wav, frame_length=512, hop_length=256)[0]
        silent_mask = rms < 0.015
        silent_frames = rms[silent_mask]
        speech_frames = rms[~silent_mask]

        result = {
            "duration_seconds": round(duration_secs, 2),
            "total_frames": len(rms),
            "silent_frames": int(silent_mask.sum()),
            "speech_frames": int((~silent_mask).sum()),
            "silence_ratio": round(float(silent_mask.mean()), 4),
        }

        if len(silent_frames) >= 10:
            result["avg_silence_rms"] = round(float(silent_frames.mean()), 6)
            result["max_silence_rms"] = round(float(silent_frames.max()), 6)
            result["min_silence_rms"] = round(float(silent_frames.min()), 6)
            result["score"] = noise_floor_score(audio_path)
            result["interpretation"] = (
                "ai_too_clean" if result["avg_silence_rms"] < 0.001
                else "borderline" if result["avg_silence_rms"] < 0.002
                else "natural_noise_floor"
            )
        else:
            result["error"] = "insufficient_silence"

        if len(speech_frames) > 0:
            result["avg_speech_rms"] = round(float(speech_frames.mean()), 4)

        return result

    except Exception as e:
        return {"error": str(e)}
