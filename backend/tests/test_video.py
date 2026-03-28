"""
Video Detector Unit Tests
Run: pytest tests/test_video.py -v
"""
import sys
import os
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def create_test_video(path: str, num_frames=30, fps=15, size=(112, 112)):
    """Create a synthetic test video file."""
    try:
        import cv2
        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        writer = cv2.VideoWriter(path, fourcc, fps, size)
        for i in range(num_frames):
            # Gradual color shift to simulate motion
            r = int(100 + i * 5)
            g = int(100 + i * 2)
            b = 150
            frame = np.full((size[1], size[0], 3), [b, g, r], dtype=np.uint8)
            # Add some noise
            noise = np.random.randint(0, 30, frame.shape, dtype=np.uint8)
            frame = np.clip(frame.astype(int) + noise, 0, 255).astype(np.uint8)
            writer.write(frame)
        writer.release()
        return True
    except Exception as e:
        print(f"Could not create test video: {e}")
        return False


class TestVideoDetector:
    def test_frame_sampling(self, tmp_path):
        from detectors.video_detector import VideoDetector
        vid_path = str(tmp_path / "test.mp4")
        if not create_test_video(vid_path):
            import pytest
            pytest.skip("cv2 not available or video creation failed")
        
        det = VideoDetector()
        frames = det._sample_frames(vid_path, every_n=5, max_frames=10)
        assert len(frames) > 0
        print(f"Sampled {len(frames)} frames")

    def test_temporal_score_in_range(self, tmp_path):
        from detectors.video_detector import VideoDetector
        import cv2
        vid_path = str(tmp_path / "test.mp4")
        if not create_test_video(vid_path):
            import pytest
            pytest.skip("cv2 not available")
        
        det = VideoDetector()
        frames = det._sample_frames(vid_path)
        score = det._temporal_score(frames)
        assert 0.0 <= score <= 1.0
        print(f"Temporal score for synthetic video: {score:.4f}")

    def test_detect_returns_all_keys(self, tmp_path):
        from detectors.video_detector import VideoDetector
        vid_path = str(tmp_path / "test.mp4")
        if not create_test_video(vid_path):
            import pytest
            pytest.skip("cv2 not available")
        
        det = VideoDetector()
        result = det.detect(vid_path)
        assert result["modality"] == "video"
        assert "frame_level" in result
        assert "temporal" in result
        assert "blink_pattern" in result

    def test_all_scores_in_range(self, tmp_path):
        from detectors.video_detector import VideoDetector
        vid_path = str(tmp_path / "test.mp4")
        if not create_test_video(vid_path):
            import pytest
            pytest.skip("cv2 not available")
        
        det = VideoDetector()
        result = det.detect(vid_path)
        for key, val in result.items():
            if isinstance(val, float):
                assert 0.0 <= val <= 1.0, f"{key}={val} out of range"
