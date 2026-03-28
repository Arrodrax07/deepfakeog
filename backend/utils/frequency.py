"""
Frequency Domain Analysis - FFT spectrum analysis
Detects GAN checkerboard patterns and diffusion periodic noise
Both old GANs and new diffusion models leave traces in frequency domain
"""

import logging
import numpy as np

logger = logging.getLogger(__name__)


def frequency_score(img_path: str) -> float:
    """
    Analyze the 2D FFT magnitude spectrum for AI-generated artifacts.
    
    GANs: Characteristic checkerboard patterns from transposed convolutions
    Diffusion: Faint periodic high-frequency noise from denoising process
    
    Signal: ratio of high-frequency energy to low-frequency energy
    Real photos: ratio ~0.4-0.7
    AI-generated: ratio often > 1.2
    
    Returns: float 0.0 (real) to 1.0 (fake)
    """
    try:
        import cv2

        img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return 0.5  # Unknown = neutral score

        img = cv2.resize(img, (256, 256))

        # Compute 2D FFT and shift zero-frequency to center
        fft_result = np.fft.fft2(img.astype(np.float32))
        fshift = np.fft.fftshift(fft_result)
        magnitude = np.log(np.abs(fshift) + 1)

        h, w = magnitude.shape
        cx, cy = h // 2, w // 2

        # Low-frequency region (center 50% of spectrum)
        center = magnitude[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2]

        # High-frequency region (outer 50%) = everything outside center
        outer = magnitude.copy()
        outer[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2] = 0

        # AI images: unusually high energy in outer (high-freq) bands
        center_mean = center.mean()
        outer_mean = outer[outer > 0].mean() if outer.any() else 0.0
        ratio = outer_mean / (center_mean + 1e-8)

        # Normalize: real images ratio ~0.4-0.7, AI images often > 1.2
        score = min(max((ratio - 0.4) / 1.0, 0.0), 1.0)
        return float(score)

    except Exception as e:
        logger.error(f"Frequency score error: {e}")
        return 0.5


def analyze_spectrum(img_path: str) -> dict:
    """
    Full FFT analysis with detailed breakdown.
    Returns spectrum statistics for debugging and visualization.
    """
    try:
        import cv2

        img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            return {"error": "Could not read image"}

        img_resized = cv2.resize(img, (256, 256))
        fft_result = np.fft.fft2(img_resized.astype(np.float32))
        fshift = np.fft.fftshift(fft_result)
        magnitude = np.log(np.abs(fshift) + 1)

        h, w = magnitude.shape
        cx, cy = h // 2, w // 2

        center = magnitude[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2]
        outer = magnitude.copy()
        outer[cx // 2: cx + cx // 2, cy // 2: cy + cy // 2] = 0

        center_mean = float(center.mean())
        outer_mean = float(outer[outer > 0].mean()) if outer.any() else 0.0
        ratio = outer_mean / (center_mean + 1e-8)

        return {
            "center_mean": round(center_mean, 4),
            "outer_mean": round(outer_mean, 4),
            "hf_lf_ratio": round(ratio, 4),
            "score": round(min(max((ratio - 0.4) / 1.0, 0.0), 1.0), 4),
            "interpretation": (
                "suspicious_high_freq" if ratio > 1.2
                else "normal" if ratio < 0.7
                else "borderline"
            )
        }

    except Exception as e:
        return {"error": str(e)}
