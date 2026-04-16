import sys, os
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend'))

from detectors.image_detector import ImageDetector
from fusion import fuse

detector = ImageDetector()

test_files = [
    r"C:\Users\Paresh\.gemini\antigravity\brain\627dfff6-d7e8-45b8-aa8d-7c0d8caaf7a8\ai_face_new_1_1776286848378.png",
    r"C:\Users\Paresh\.gemini\antigravity\brain\627dfff6-d7e8-45b8-aa8d-7c0d8caaf7a8\ai_scene_new_2_1776286902376.png",
    r"C:\Users\Paresh\.gemini\antigravity\brain\627dfff6-d7e8-45b8-aa8d-7c0d8caaf7a8\fake_cyberpunk_1776287457039.png",
    r"C:\Users\Paresh\.gemini\antigravity\brain\627dfff6-d7e8-45b8-aa8d-7c0d8caaf7a8\fake_selfie_1776287494797.png"
]

print("="*50)
print("TESTING NEWLY GENERATED AI IMAGES")
print("="*50)

for p in test_files:
    if not os.path.exists(p):
        print(f"MISSING: {p}")
        continue
    raw = detector.detect(p)
    res = fuse(raw)
    print(f"File: {os.path.basename(p)}")
    print(f"  Verdict: {res['verdict']} (Score: {res['score']*100:.1f}%)")
    print(f"  Signals: Spatial={raw['spatial']:.2f}, Freq={raw['frequency']:.2f}, Semantic={raw['semantic']:.2f}")
    print("-" * 30)
