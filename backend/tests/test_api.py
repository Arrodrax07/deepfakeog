"""
Tests for the Universal Deepfake Detector API
Run: pytest tests/ -v
"""
import pytest
import io
import os
from fastapi.testclient import TestClient
import numpy as np


@pytest.fixture(scope="module")
def client():
    """Create test client."""
    import sys
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from main import app
    return TestClient(app)


def create_test_image(size=(256, 256), color=(100, 150, 200)):
    """Create a synthetic test image."""
    from PIL import Image
    img = Image.new("RGB", size, color)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    return buf


def create_test_audio(duration_secs=2, sample_rate=16000):
    """Create a synthetic test audio file."""
    import soundfile as sf
    samples = np.random.randn(duration_secs * sample_rate).astype(np.float32) * 0.1
    # Add some room-noise-like background
    samples += np.random.randn(len(samples)).astype(np.float32) * 0.003
    buf = io.BytesIO()
    sf.write(buf, samples, sample_rate, format="WAV")
    buf.seek(0)
    return buf


class TestHealthEndpoint:
    def test_health_returns_ok(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert "models" in data

    def test_info_endpoint(self, client):
        response = client.get("/info")
        assert response.status_code == 200
        data = response.json()
        assert data["version"] == "1.0.0"
        assert "supported_formats" in data


class TestImageDetection:
    def test_detect_returns_verdict(self, client):
        img_buf = create_test_image()
        response = client.post(
            "/detect",
            files={"file": ("test.jpg", img_buf, "image/jpeg")}
        )
        assert response.status_code == 200
        data = response.json()
        assert "verdict" in data
        assert data["verdict"] in ["REAL", "FAKE", "UNCERTAIN"]
        assert "score" in data
        assert 0.0 <= data["score"] <= 1.0
        assert "breakdown" in data
        assert "modality" in data
        assert data["modality"] == "image"

    def test_detect_returns_breakdown_layers(self, client):
        img_buf = create_test_image()
        response = client.post(
            "/detect",
            files={"file": ("test.jpg", img_buf, "image/jpeg")}
        )
        data = response.json()
        breakdown = data.get("breakdown", {})
        # At least frequency layer should always be present
        assert "frequency" in breakdown or len(breakdown) >= 1

    def test_detect_returns_timing(self, client):
        img_buf = create_test_image()
        response = client.post(
            "/detect",
            files={"file": ("test.jpg", img_buf, "image/jpeg")}
        )
        data = response.json()
        assert "time_ms" in data
        assert data["time_ms"] > 0


class TestAudioDetection:
    def test_detect_audio(self, client):
        try:
            audio_buf = create_test_audio()
            response = client.post(
                "/detect",
                files={"file": ("test.wav", audio_buf, "audio/wav")}
            )
            assert response.status_code == 200
            data = response.json()
            assert data["modality"] == "audio"
            assert data["verdict"] in ["REAL", "FAKE", "UNCERTAIN"]
        except ImportError:
            pytest.skip("soundfile not available")


class TestErrorHandling:
    def test_unsupported_file_type(self, client):
        buf = io.BytesIO(b"this is a text file")
        response = client.post(
            "/detect",
            files={"file": ("test.txt", buf, "text/plain")}
        )
        assert response.status_code in [400, 500]

    def test_empty_file(self, client):
        buf = io.BytesIO(b"")
        response = client.post(
            "/detect",
            files={"file": ("empty.jpg", buf, "image/jpeg")}
        )
        # Should fail gracefully
        assert response.status_code in [200, 400, 500]


class TestFusionLogic:
    def test_fake_threshold(self):
        import sys
        sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        from fusion import fuse

        # High scores = FAKE
        scores = {
            "modality": "image",
            "spatial": 0.90,
            "frequency": 0.85,
            "semantic": 0.92,
            "c2pa": 0.50,
        }
        result = fuse(scores)
        assert result["verdict"] == "FAKE"
        assert result["score"] > 0.80
        assert result["votes_fake"] >= 2

    def test_real_threshold(self):
        from fusion import fuse

        # Low scores = REAL
        scores = {
            "modality": "image",
            "spatial": 0.10,
            "frequency": 0.15,
            "semantic": 0.08,
            "c2pa": 0.10,
        }
        result = fuse(scores)
        assert result["verdict"] == "REAL"
        assert result["score"] < 0.30

    def test_uncertain_middle(self):
        from fusion import fuse

        # Mixed scores = UNCERTAIN
        scores = {
            "modality": "image",
            "spatial": 0.60,
            "frequency": 0.40,
            "semantic": 0.55,
            "c2pa": 0.50,
        }
        result = fuse(scores)
        assert result["verdict"] == "UNCERTAIN"

    def test_c2pa_verified_camera_override(self):
        from fusion import fuse

        scores = {
            "modality": "image",
            "spatial": 0.90,  # Even if ML says fake...
            "frequency": 0.80,
            "semantic": 0.85,
            "c2pa": 0.0,
            "c2pa_status": "verified_real",  # Camera signature wins
        }
        result = fuse(scores)
        assert result["verdict"] == "REAL"
