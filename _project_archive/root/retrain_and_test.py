#!/usr/bin/env python3
"""
Simple training and testing script for the deepfake model
"""
import sys
import os
# Ensure backend package path is on sys.path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from training.deepfake_final import train, predict_file
from pathlib import Path

print("\n" + "="*80)
print("RETRAINING DEEPFAKE MODEL WITH AI-STYLE TRAINING IMAGES")
print("="*80)

# Use Windows-style absolute paths (repo-root-relative)
repo_root = os.path.dirname(__file__)
real_dir = os.path.join(repo_root, 'data', 'train_real')
fake_dir = os.path.join(repo_root, 'data', 'train_fake')
model_path = os.path.join(repo_root, 'backend', 'models', 'deepfake_model.pkl')

# Train the model
print("\nTraining model...")
md = train(real_dir, fake_dir, model_path)

print("\n" + "="*80)
print("TESTING ON USER'S PROBLEMATIC IMAGES")
print("="*80)

user_fake_dir = Path('/c/Users/Paresh/deepfake_detector/data/user_fake')
test_images = ['te.png', 'tes.png', 'ai.jpeg']

print("\nTesting on known AI-generated images:")
print("-" * 80)
for img_name in test_images:
    path = user_fake_dir / img_name
    if path.exists():
        score = predict_file(str(path), md)
        verdict = "FAKE" if score >= 50 else "REAL"
        status = "✓ CORRECT" if score >= 50 else "✗ WRONG"
        print(f"  {img_name:<20} {score:>6.1f}%  {verdict:<8} {status}")
    else:
        print(f"  {img_name:<20} FILE NOT FOUND")

print("\n" + "="*80)
print("TESTING ON REAL IMAGES")
print("="*80)

real_test_dir = Path('/c/Users/Paresh/deepfake_detector/data/test_real')
if real_test_dir.exists():
    real_files = list(real_test_dir.glob('*.jpg')) + list(real_test_dir.glob('*.jpeg')) + list(real_test_dir.glob('*.png'))
    print(f"\nTesting {len(real_files)} real images:")
    print("-" * 80)
    correct = 0
    for path in real_files[:5]:  # Test first 5
        score = predict_file(str(path), md)
        verdict = "FAKE" if score >= 50 else "REAL"
        status = "✓ CORRECT" if score < 50 else "✗ WRONG"
        if score < 50:
            correct += 1
        print(f"  {path.name:<40} {score:>6.1f}%  {verdict:<8} {status}")
    if real_files:
        print(f"\n  Real image accuracy (sample): {correct}/{min(5, len(real_files))}")

print("\n" + "="*80)
print("MODEL SAVED TO: " + model_path)
print("="*80 + "\n")
