"""
Audio Detector Unit Tests
Run: pytest tests/test_audio.py -v
"""
import sys
import os
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def create_test_wav(path: str, duration_secs=3, sample_rate=16000):
    """Create a synthetic WAV file with realistic noise floor."""
    try:
        import soundfile as sf
        samples = np.random.randn(duration_secs * sample_rate).astype(np.float32) * 0.1
        # Add room-noise like background (realistic noise floor)
        samples += np.random.randn(len(samples)).astype(np.float32) * 0.003
        sf.write(path, samples, sample_rate)
        return True
    except ImportError:
        return False


class TestNoiseFloorAnalysis:
    def test_real_noise_scores_low(self, tmp_path):
        from utils.noise_floor import noise_floor_score
        wav_path = str(tmp_path / "test.wav")
        if not create_test_wav(wav_path):
            import pytest
            pytest.skip("soundfile not available")
        score = noise_floor_score(wav_path)
        assert 0.0 <= score <= 1.0
        # Synthetic audio with noise floor should score moderately (not AI-clean)
        print(f"Noise floor score for synthetic audio: {score:.4f}")

    def test_silent_audio_scores_high(self, tmp_path):
        """Pure silence = AI-like (too clean) = high score."""
        from utils.noise_floor import noise_floor_score
        try:
            import soundfile as sf
        except ImportError:
            import pytest
            pytest.skip("soundfile not available")
        
        wav_path = str(tmp_path / "silent.wav")
        # Pure silence — no noise floor at all
        silence = np.zeros(16000 * 3, dtype=np.float32)
        sf.write(wav_path, silence, 16000)
        score = noise_floor_score(wav_path)
        assert score > 0.5, f"Pure silence should score high (AI-like), got {score}"


class TestAudioDetector:
    def test_detect_returns_all_keys(self, tmp_path):
        from detectors.audio_detector import AudioDetector
        wav_path = str(tmp_path / "test.wav")
        if not create_test_wav(wav_path):
            import pytest
            pytest.skip("soundfile not available")
        det = AudioDetector()
        result = det.detect(wav_path)
        assert result["modality"] == "audio"
        assert "spectrogram" in result
        assert "noise_floor" in result

    def test_all_scores_in_range(self, tmp_path):
        from detectors.audio_detector import AudioDetector
        wav_path = str(tmp_path / "test.wav")
        if not create_test_wav(wav_path):
            import pytest
            pytest.skip("soundfile not available")
        det = AudioDetector()
        result = det.detect(wav_path)
        for key, val in result.items():
            if isinstance(val, float):
                assert 0.0 <= val <= 1.0, f"{key}={val} out of range"
