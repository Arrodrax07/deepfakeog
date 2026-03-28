"""
Score Fusion - Weighted voting and threshold-based decision logic
Precision-over-recall: only call FAKE when strongly confident.
Skips neutral (0.5) scores from unavailable/untrained layers.
"""

WEIGHTS = {
    "image": {
        "spatial":   0.60,   # ML forensic model (43 features) — primary signal
        "frequency": 0.20,   # FFT spectrum — rule-based, always works
        "semantic":  0.10,   # CLIP (when available) — good for new AI images
        "c2pa":      0.10,   # C2PA provenance — highest confidence but rare
    },
    "audio": {
        "waveform":    0.55,  # Keras CNN mel-spectrogram classifier — primary signal
        "spectrogram": 0.20,  # Mel flat-region (rule-based)
        "noise_floor": 0.15,  # Silence energy (rule-based)
        "prosody":     0.10,  # Spectral flux / ZCR (rule-based)
    },
    "video": {
        "frame_level":       0.20,   # ML forensic model on sampled frames
        "temporal":          0.30,   # DiffCV — motion consistency
        "noise_consistency": 0.35,   # NoiseCV — noise pattern consistency
        "audio_waveform":    0.15,   # Audio track (when available)
    }
}

FAKE_THRESHOLD      = 0.65   # Catch clear fakes while minimizing false positives
REAL_THRESHOLD      = 0.40   # Below this = confident real
MIN_VOTES_FOR_FAKE  = 1      # At least 1 active layer must exceed 0.70

# Video has inherently noisier signals; use a lower threshold
VIDEO_FAKE_THRESHOLD = 0.55
VIDEO_REAL_THRESHOLD = 0.38


def fuse(scores: dict) -> dict:
    modality = scores.get("modality")
    if modality not in WEIGHTS:
        return {"verdict": "UNCERTAIN", "score": 0.5, "votes_fake": 0,
                "confidence": "uncertain", "breakdown": {}, "modality": modality,
                "error": f"Unknown modality: {modality}"}

    weights = WEIGHTS[modality]
    total_weight = 0.0
    weighted_sum = 0.0
    available_layers = []

    for key, weight in weights.items():
        if key in scores and scores[key] is not None:
            val = float(scores[key])
            # Skip neutral 0.5 scores from unavailable/untrained layers
            if val == 0.5:
                continue
            weighted_sum += val * weight
            total_weight += weight
            available_layers.append(key)

    final_score = weighted_sum / total_weight if total_weight > 0 else 0.5

    # Primary layer override: if the primary ML model is very confident
    # (>0.90 or <0.10), boost its influence to prevent rule-based layers
    # from overriding a strong signal.
    PRIMARY_LAYERS = {"image": "spatial", "audio": "waveform"}
    primary_key = PRIMARY_LAYERS.get(modality)
    if primary_key and primary_key in scores and scores[primary_key] is not None:
        pval = float(scores[primary_key])
        if pval != 0.5:
            if pval > 0.90:
                final_score = final_score * 0.3 + pval * 0.7
            elif pval < 0.10:
                final_score = final_score * 0.3 + pval * 0.7

    # Video-specific: if EITHER temporal or noise_consistency is very confident,
    # boost the overall score. These are our strongest video signals.
    if modality == "video":
        for vkey in ("temporal", "noise_consistency"):
            if vkey in scores and scores[vkey] is not None:
                vval = float(scores[vkey])
                if vval != 0.5:
                    if vval > 0.85:
                        # Strong fake signal from temporal/noise layer
                        final_score = final_score * 0.4 + vval * 0.6
                    elif vval < 0.10:
                        # Strong real signal
                        final_score = final_score * 0.5 + vval * 0.5

    votes_fake = sum(
        1 for key in weights
        if key in scores and scores[key] is not None
        and float(scores[key]) != 0.5  # Don't count neutral scores
        and float(scores[key]) > 0.70
    )
    votes_real = sum(
        1 for key in weights
        if key in scores and scores[key] is not None
        and float(scores[key]) != 0.5
        and float(scores[key]) < 0.30
    )

    # Use modality-specific thresholds
    fake_thresh = VIDEO_FAKE_THRESHOLD if modality == "video" else FAKE_THRESHOLD
    real_thresh = VIDEO_REAL_THRESHOLD if modality == "video" else REAL_THRESHOLD

    # C2PA cryptographic override — highest confidence
    c2pa_status = scores.get("c2pa_status", "")
    if c2pa_status == "verified_real":
        verdict = "REAL"; final_score = 0.02; confidence = "verified_real_camera"
    elif c2pa_status == "verified_fake":
        verdict = "FAKE"; final_score = 0.98; confidence = "verified_ai_tool"
    elif final_score > fake_thresh and votes_fake >= MIN_VOTES_FOR_FAKE:
        verdict = "FAKE"; confidence = _confidence_label(final_score)
    elif final_score < real_thresh and votes_fake == 0:
        verdict = "REAL"; confidence = _confidence_label(final_score)
    else:
        verdict = "UNCERTAIN"; confidence = _confidence_label(final_score)

    breakdown = {
        k: round(float(scores[k]), 4)
        for k in weights if k in scores and scores[k] is not None
    }

    return {
        "verdict":          verdict,
        "score":            round(final_score, 4),
        "votes_fake":       votes_fake,
        "votes_real":       votes_real,
        "confidence":       confidence,
        "breakdown":        breakdown,
        "modality":         modality,
        "layers_analyzed":  available_layers,
        "c2pa_status":      c2pa_status or "not_checked",
    }


def _confidence_label(score: float) -> str:
    if score < 0.15:  return "high_confidence_real"
    if score < 0.30:  return "likely_real"
    if score < 0.45:  return "leaning_real"
    if score < 0.55:  return "uncertain"
    if score < 0.70:  return "leaning_fake"
    if score < 0.85:  return "likely_fake"
    return "high_confidence_fake"
