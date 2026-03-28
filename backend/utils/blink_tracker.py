"""
Eye Blink Tracker - MediaPipe FaceMesh
Detects anomalous blink patterns in video frames.
Real humans: 15-20 blinks/minute, 100-400ms per blink
Deepfakes: often no blinks or unnaturally uniform patterns
"""

import logging
import numpy as np

logger = logging.getLogger(__name__)

# Eye Aspect Ratio threshold for blink detection
EAR_BLINK_THRESHOLD = 0.20
MIN_FRAMES_FOR_ANALYSIS = 15

# MediaPipe FaceMesh eye landmark indices
LEFT_EYE_TOP = 159
LEFT_EYE_BOTTOM = 145
LEFT_EYE_LEFT = 33
LEFT_EYE_RIGHT = 133
LEFT_EYE_TOP2 = 158
LEFT_EYE_BOTTOM2 = 153


def compute_ear(landmarks) -> float:
    """
    Compute Eye Aspect Ratio from MediaPipe landmarks.
    EAR = (vertical_1 + vertical_2) / (2 * horizontal)
    EAR < 0.2 indicates a blink.
    """
    p1 = landmarks[LEFT_EYE_TOP]
    p2 = landmarks[LEFT_EYE_BOTTOM]
    p3 = landmarks[LEFT_EYE_LEFT]
    p4 = landmarks[LEFT_EYE_RIGHT]
    p5 = landmarks[LEFT_EYE_TOP2]
    p6 = landmarks[LEFT_EYE_BOTTOM2]

    vert1 = ((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2) ** 0.5
    vert2 = ((p5.x - p6.x) ** 2 + (p5.y - p6.y) ** 2) ** 0.5
    horiz = ((p3.x - p4.x) ** 2 + (p3.y - p4.y) ** 2) ** 0.5

    ear = (vert1 + vert2) / (2.0 * horiz + 1e-6)
    return float(ear)


def analyze_blink_pattern(ear_values: list) -> dict:
    """
    Analyze EAR time series for anomalous blink patterns.
    
    Returns detailed blink statistics.
    """
    if len(ear_values) < MIN_FRAMES_FOR_ANALYSIS:
        return {
            "score": 0.5,
            "reason": "insufficient_frames",
            "blink_rate": None,
            "blink_count": 0
        }

    ear_array = np.array(ear_values)
    blink_frames = ear_array < EAR_BLINK_THRESHOLD
    blink_count = int(blink_frames.sum())
    blink_rate = blink_count / len(ear_values)

    # Detect blink events (consecutive blink frames count as 1 event)
    blink_events = 0
    in_blink = False
    for is_blink in blink_frames:
        if is_blink and not in_blink:
            blink_events += 1
            in_blink = True
        elif not is_blink:
            in_blink = False

    # Score based on blink rate
    if blink_rate < 0.005:
        score = 0.85
        reason = "no_blinks_detected"
    elif blink_rate < 0.02:
        score = 0.50
        reason = "abnormally_low_blink_rate"
    elif blink_rate > 0.40:
        score = 0.40
        reason = "unusually_high_blink_rate"
    else:
        score = 0.15
        reason = "normal_blink_pattern"

    return {
        "score": round(score, 4),
        "reason": reason,
        "blink_rate": round(blink_rate, 4),
        "blink_count": blink_count,
        "blink_events": blink_events,
        "total_frames": len(ear_values),
        "mean_ear": round(float(ear_array.mean()), 4),
        "min_ear": round(float(ear_array.min()), 4),
    }
