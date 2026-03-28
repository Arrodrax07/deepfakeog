#!/usr/bin/env python3
"""
Comprehensive test and evaluation of retrained deepfake model
"""
import sys
sys.path.insert(0, '.')
import pickle
import numpy as np
from pathlib import Path
from training.deepfake_final import extract, FEAT_KEYS

MODEL_PATH = './models/deepfake_model.pkl'
USER_FAKE_DIR = '../data/user_fake'

# Load model
with open(MODEL_PATH, 'rb') as f:
    md = pickle.load(f)

def predict(path):
    feat = extract(str(path))
    if not feat:
        return 0.5
    vec = np.array([feat.get(k, 0.0) for k in md['feat_keys']], dtype=np.float32)
    vec = np.nan_to_num(vec.reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
    vec = md['scaler'].transform(vec)
    prob = md['model'].predict_proba(vec)[0][1]
    return float(prob)

print("\n" + "="*80)
print("RETRAINED MODEL EVALUATION")
print("="*80)

print(f"\nModel Statistics:")
print(f"  Training Samples: {md['n_samples']}")
print(f"  Real: {md['n_real']}, Fake: {md['n_fake']}")
print(f"  Training Accuracy: {md['train_acc']*100:.1f}%")
print(f"  CV Accuracy: {md['cv_mean']*100:.1f}% ± {md['cv_std']*100:.1f}%")

# Test on user's problematic images
print("\n" + "="*80)
print("TESTING ON PROBLEMATIC USER IMAGES (Previously Misclassified as REAL)")
print("="*80)

user_fake_path = Path(USER_FAKE_DIR)
target_images = ['te.png', 'tes.png', 'ai.jpeg']

print("\nExpected: All scores >= 50 (FAKE)\n")
print(f"{'Image':<25} {'Score':<10} {'Verdict':<15} {'Status':<15}")
print("-" * 65)

all_correct = True
for img_name in target_images:
    path = user_fake_path / img_name
    if path.exists():
        score = predict(path)
        verdict = "FAKE" if score >= 0.5 else "REAL"
        status = "CORRECT" if score >= 0.5 else "WRONG!"
        print(f"{img_name:<25} {score*100:>6.1f}%     {verdict:<15} {status:<15}")
        if score < 0.5:
            all_correct = False
    else:
        print(f"{img_name:<25} NOT FOUND")

print("\n" + "="*80)
print("TESTING ON REAL IMAGES (Verification - should score < 50)")
print("="*80)

real_test_dir = Path('../data/test_real')
if real_test_dir.exists():
    real_files = list(real_test_dir.glob('*.jpg')) + list(real_test_dir.glob('*.jpeg')) + list(real_test_dir.glob('*.png'))
    real_files = sorted(real_files)[:10]  # Test first 10

    print(f"\nTesting {len(real_files)} real images:\n")
    print(f"{'File':<35} {'Score':<10} {'Verdict':<15} {'Status':<15}")
    print("-" * 75)

    real_correct = 0
    for path in real_files:
        score = predict(path)
        verdict = "FAKE" if score >= 0.5 else "REAL"
        status = "CORRECT" if score < 0.5 else "FALSE POSITIVE"
        if score < 0.5:
            real_correct += 1
        print(f"{path.name:<35} {score*100:>6.1f}%     {verdict:<15} {status:<15}")

    print(f"\nReal Image Accuracy: {real_correct}/{len(real_files)} = {real_correct/len(real_files)*100:.1f}%")

print("\n" + "="*80)
print("SUMMARY")
print("="*80)
print(f"Problematic AI Images: {'ALL CORRECT' if all_correct else 'SOME FAILURES'}")
print(f"Model saved to: {MODEL_PATH}")
print("\n" + "="*80 + "\n")
