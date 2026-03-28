"""
Image Detector Unit Tests
Run: pytest tests/test_image.py -v
"""
import sys
import os
import io
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def create_test_image(path: str, size=(256, 256), color=(100, 150, 200)):
    from PIL import Image
    img = Image.new("RGB", size, color)
    img.save(path, format="JPEG")
    return path


class TestFrequencyAnalysis:
    def test_frequency_score_real_like(self, tmp_path):
        from utils.frequency import frequency_score
        img_path = str(tmp_path / "test.jpg")
        create_test_image(img_path)
        score = frequency_score(img_path)
        assert 0.0 <= score <= 1.0
        print(f"Frequency score for synthetic image: {score:.4f}")

    def test_frequency_score_returns_neutral_on_missing(self):
        from utils.frequency import frequency_score
        score = frequency_score("/nonexistent/path.jpg")
        assert score == 0.5


class TestC2PACheck:
    def test_c2pa_no_certificate(self, tmp_path):
        from utils.c2pa_check import c2pa_score
        img_path = str(tmp_path / "test.jpg")
        create_test_image(img_path)
        result = c2pa_score(img_path)
        assert "score" in result
        assert "status" in result
        assert result["score"] in [0.0, 0.35, 0.5, 1.0]


class TestImageDetector:
    def test_detect_returns_all_keys(self, tmp_path):
        from detectors.image_detector import ImageDetector
        img_path = str(tmp_path / "test.jpg")
        create_test_image(img_path)
        det = ImageDetector()
        result = det.detect(img_path)
        assert result["modality"] == "image"
        assert "frequency" in result
        assert "c2pa_status" in result

    def test_detect_scores_in_range(self, tmp_path):
        from detectors.image_detector import ImageDetector
        img_path = str(tmp_path / "test.jpg")
        create_test_image(img_path)
        det = ImageDetector()
        result = det.detect(img_path)
        for key, val in result.items():
            if isinstance(val, float):
                assert 0.0 <= val <= 1.0, f"{key}={val} out of range"
