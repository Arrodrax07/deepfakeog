#!/usr/bin/env python3
"""
Analyze user fake images to extract their forensic characteristics
"""
import os, sys
sys.path.insert(0, '/c/Users/Paresh/deepfake_detector/backend')
from training.deepfake_final import extract
from pathlib import Path
import json
import numpy as np

USER_FAKE_DIR = '/c/Users/Paresh/deepfake_detector/data/user_fake'
TARGET_IMAGES = ['te.png', 'tes.png', 'ai.jpeg']

print("\n=== ANALYZING USER FAKE IMAGES ===\n")

results = {}
for img_name in TARGET_IMAGES:
    path = Path(USER_FAKE_DIR) / img_name
    if not path.exists():
        print(f"  {img_name}: NOT FOUND")
        continue

    print(f"  Analyzing {img_name}...")
    feat = extract(str(path))

    if feat:
        results[img_name] = feat
        print(f"    - ela75_mean: {feat.get('ela75_mean', 0):.2f}")
        print(f"    - ela75_std: {feat.get('ela75_std', 0):.2f}")
        print(f"    - ela90_mean: {feat.get('ela90_mean', 0):.2f}")
        print(f"    - ela90_std: {feat.get('ela90_std', 0):.2f}")
        print(f"    - lap_var: {feat.get('lap_var', 0):.2f}")
        print(f"    - noise_mu: {feat.get('noise_mu', 0):.2f}")
        print(f"    - noise_ch: {feat.get('noise_ch', 0):.2f}")
        print(f"    - tonal: {feat.get('tonal', 0):.2f}")
        print(f"    - lv_mu: {feat.get('lv_mu', 0):.2f}")
        print()

# Save for reference
with open('/c/Users/Paresh/deepfake_detector/user_image_analysis.json', 'w') as f:
    json.dump(results, f, indent=2, default=float)

print("\n=== KEY INSIGHTS ===")
if results:
    avg_ela = np.mean([f.get('ela75_mean', 0) for f in results.values()])
    avg_lap = np.mean([f.get('lap_var', 0) for f in results.values()])
    avg_noise = np.mean([f.get('noise_mu', 0) for f in results.values()])
    print(f"  Average ELA75_mean: {avg_ela:.2f} (AI pristine < 2.0)")
    print(f"  Average Lap_var: {avg_lap:.2f} (AI smooth < 50)")
    print(f"  Average Noise_mu: {avg_noise:.2f} (AI clean < 3.0)")
    print(f"  TARGET PROFILE: Ultra-low ELA, smooth textures, uniform noise")
