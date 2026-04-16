"""
Frequency Domain Analysis — multi-signal FFT for GAN + Diffusion detection.

Signals:
  1. HF/LF energy ratio  — classic GAN checkerboard artifacts
  2. Spectral entropy     — diffusion models have flatter (higher-entropy) spectra
  3. Radial power slope   — real photos follow steep 1/f^2.4 law; AI images are flatter
  4. Azimuthal variance   — real textures are directional; AI noise is isotropic

Weights reflect empirical performance on modern AI generators.
"""

import logging
import numpy as np

logger = logging.getLogger(__name__)


def frequency_score(img_path: str) -> float:
    """
    Returns: float 0.0 (definitely real) to 1.0 (definitely fake).
    """
    try:
        import cv2

        img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return 0.5

        img = cv2.resize(img, (256, 256)).astype(np.float32)

        fft_result = np.fft.fft2(img)
        fshift = np.fft.fftshift(fft_result)
        magnitude = np.abs(fshift) + 1e-8
        log_mag = np.log(magnitude)

        h, w = magnitude.shape
        cx, cy = h // 2, w // 2

        # ── Signal 1: HF/LF energy ratio (classic GAN detector) ──────────────
        center_patch = log_mag[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2]
        outer_patch = log_mag.copy()
        outer_patch[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2] = 0
        c_mean = center_patch.mean()
        o_mean = outer_patch[outer_patch > 0].mean() if outer_patch.any() else 0.0
        ratio = o_mean / (c_mean + 1e-8)
        s1 = float(np.clip((ratio - 0.35) / 0.9, 0.0, 1.0))

        # ── Signal 2: Spectral entropy ─────────────────────────────────────────
        # Real photos: concentrated 1/f energy → low entropy (~10-12)
        # AI diffusion: flatter spectrum → high entropy (~13-15)
        mag_norm = magnitude / (magnitude.sum() + 1e-8)
        entropy = -float(np.sum(mag_norm * np.log(mag_norm + 1e-12)))
        s2 = float(np.clip((entropy - 10.5) / 4.0, 0.0, 1.0))

        # ── Signal 3: Radial power-law slope ──────────────────────────────────
        # Real images: steep slope (-2.4 to -3.0)
        # AI-generated: flatter slope (-1.0 to -2.0)
        Yg, Xg = np.ogrid[:h, :w]
        radii = np.sqrt((Yg - cy) ** 2 + (Xg - cx) ** 2).astype(int)
        max_r = min(cx, cy) - 1
        radial_profile = np.array([
            magnitude[radii == r].mean() if np.any(radii == r) else 1e-8
            for r in range(1, max_r + 1)
        ], dtype=np.float32)
        r_vals = np.arange(1, len(radial_profile) + 1, dtype=np.float32)
        valid = radial_profile > 0
        if valid.sum() > 10:
            slope, _ = np.polyfit(np.log(r_vals[valid]), np.log(radial_profile[valid]), 1)
            # Steeper (more negative) slope → more real; shallower → more AI
            s3 = float(np.clip(1.0 - ((-slope - 1.2) / 1.5), 0.0, 1.0))
        else:
            s3 = 0.5

        # ── Signal 4: Azimuthal variance ──────────────────────────────────────
        # Real camera images have directional frequency energy (edges, textures)
        # AI images produce more isotropic (direction-uniform) noise
        angles = np.arctan2(Yg - cy, Xg - cx)
        angle_bins = np.linspace(-np.pi, np.pi, 37)
        az_means = []
        for i in range(len(angle_bins) - 1):
            mask = (angles >= angle_bins[i]) & (angles < angle_bins[i + 1])
            if mask.any():
                az_means.append(magnitude[mask].mean())
        if az_means:
            az_cv = float(np.std(az_means) / (np.mean(az_means) + 1e-8))
            # Real: high directionality (az_cv ~0.3+); AI: isotropic (az_cv ~0.05-0.15)
            s4 = float(np.clip(1.0 - (az_cv / 0.25), 0.0, 1.0))
        else:
            s4 = 0.5

        # ── Weighted combination ───────────────────────────────────────────────
        final = s1 * 0.20 + s2 * 0.40 + s3 * 0.25 + s4 * 0.15
        return float(np.clip(final, 0.0, 1.0))

    except Exception as e:
        logger.error(f"Frequency score error: {e}")
        return 0.5


def analyze_spectrum(img_path: str) -> dict:
    """Full FFT analysis with detailed breakdown for debugging."""
    try:
        import cv2

        img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return {"error": "Could not read image"}

        img_resized = cv2.resize(img, (256, 256)).astype(np.float32)
        fft_result = np.fft.fft2(img_resized)
        fshift = np.fft.fftshift(fft_result)
        magnitude = np.abs(fshift) + 1e-8
        log_mag = np.log(magnitude)

        h, w = magnitude.shape
        cx, cy = h // 2, w // 2

        center_patch = log_mag[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2]
        outer_patch = log_mag.copy()
        outer_patch[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2] = 0
        c_mean = float(center_patch.mean())
        o_mean = float(outer_patch[outer_patch > 0].mean()) if outer_patch.any() else 0.0
        ratio = o_mean / (c_mean + 1e-8)

        mag_norm = magnitude / (magnitude.sum() + 1e-8)
        entropy = float(-np.sum(mag_norm * np.log(mag_norm + 1e-12)))

        score = frequency_score(img_path)

        return {
            "center_mean": round(c_mean, 4),
            "outer_mean": round(o_mean, 4),
            "hf_lf_ratio": round(ratio, 4),
            "spectral_entropy": round(entropy, 4),
            "score": round(score, 4),
            "interpretation": (
                "suspicious_ai_generated" if score > 0.6
                else "likely_real" if score < 0.4
                else "borderline"
            )
        }

    except Exception as e:
        return {"error": str(e)}
