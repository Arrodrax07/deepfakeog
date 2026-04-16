"""
Spatial model fine-tuner — fixes WhatsApp false positives + reinforces modern fakes.

Uses warm_start incremental learning (no catastrophic forgetting):
  - Adds 50 new trees to GradientBoosting
  - Adds 50 new trees to RandomForest

Trains on:
  - ALL real/ images (49 real photos including WhatsApp)
  - ALL fake/ images (18 AI-generated images)

Usage:
    python finetune_spatial.py
"""
import os, sys, pickle, glob
import numpy as np
from pathlib import Path

ROOT = "C:/Users/Paresh/deepfake_detector"
REAL_DIR  = os.path.join(ROOT, "real")
FAKE_DIR  = os.path.join(ROOT, "fake")
MODEL_PATH = os.path.join(ROOT, "backend", "models", "deepfake_model.pkl")

sys.path.insert(0, os.path.join(ROOT, "backend"))
from training.deepfake_final import extract, FEAT_KEYS


def collect_features(folder, label, desc):
    ext = ["*.jpg", "*.jpeg", "*.png", "*.webp"]
    paths = []
    for e in ext:
        paths += glob.glob(os.path.join(folder, e))

    X, y = [], []
    for i, p in enumerate(paths):
        feat = extract(p)
        if feat:
            vec = np.array([feat.get(k, 0.0) for k in FEAT_KEYS], dtype=np.float32)
            X.append(vec)
            y.append(label)
        print(f"  {desc} [{i+1}/{len(paths)}] {Path(p).name[:45]}", end="\r")
    print()
    return X, y


def main():
    print("\n" + "=" * 60)
    print("  SPATIAL MODEL FINE-TUNER — warm_start incremental update")
    print("=" * 60)

    # Load existing model
    with open(MODEL_PATH, "rb") as f:
        data = pickle.load(f)

    model   = data["model"]
    scaler  = data["scaler"]
    n_prev  = data.get("n_samples", 0)

    gb  = model.estimators_[0]  # GradientBoostingClassifier
    rf  = model.estimators_[1]  # RandomForestClassifier

    print(f"\n  Loaded model: {n_prev} training samples in memory")
    print(f"  GBC trees: {len(gb.estimators_)}  |  RF trees: {rf.n_estimators}")

    # Collect new training data
    print("\n  Extracting features from real/ folder...")
    X_real, y_real = collect_features(REAL_DIR, 0, "REAL")
    print("\n  Extracting features from fake/ folder...")
    X_fake, y_fake = collect_features(FAKE_DIR, 1, "FAKE")

    X_all = np.array(X_real + X_fake, dtype=np.float32)
    y_all = np.array(y_real + y_fake, dtype=np.int64)

    # Handle NaN/Inf
    X_all = np.nan_to_num(X_all, nan=0, posinf=1e6, neginf=-1e6)

    # Scale using existing scaler (DO NOT refit — preserve original distribution)
    Xs = scaler.transform(X_all)

    n_real_new = sum(y_real)
    print(f"\n  New samples: {len(X_all)} ({len(X_real)} real, {len(X_fake)} fake)")
    print(f"  Class balance: {len(X_real)} real vs {len(X_fake)} fake")

    # ── Warm-start GradientBoosting ─────────────────────────────────────────
    prev_gb_trees = len(gb.estimators_)
    gb.n_estimators = prev_gb_trees + 60
    gb.warm_start = True
    gb.learning_rate = 0.015
    gb.subsample = 0.8
    print(f"\n  Fine-tuning GradientBoosting: {prev_gb_trees} -> {prev_gb_trees + 60} trees...")
    gb.fit(Xs, y_all)
    print(f"  Done. GBC trees: {len(gb.estimators_)}")

    # ── Warm-start RandomForest ─────────────────────────────────────────────
    prev_rf_trees = rf.n_estimators
    rf.n_estimators = prev_rf_trees + 60
    rf.warm_start = True
    print(f"\n  Fine-tuning RandomForest: {prev_rf_trees} -> {prev_rf_trees + 60} trees...")
    rf.fit(Xs, y_all)
    print(f"  Done. RF trees: {rf.n_estimators}")

    # Quick evaluation on new data
    preds = model.predict(Xs)
    acc   = float(np.mean(preds == y_all)) * 100

    real_preds = preds[y_all == 0]
    fake_preds = preds[y_all == 1]
    real_acc   = float(np.mean(real_preds == 0)) * 100
    fake_acc   = float(np.mean(fake_preds == 1)) * 100

    print(f"\n  Accuracy on new data:")
    print(f"    Real: {real_acc:.1f}%  |  Fake: {fake_acc:.1f}%  |  Overall: {acc:.1f}%")

    # Save updated model
    data["model"]    = model
    data["n_samples"] = n_prev + len(X_all)
    data["n_real"]   = data.get("n_real", 0) + len(X_real)
    data["n_fake"]   = data.get("n_fake", 0) + len(X_fake)

    with open(MODEL_PATH, "wb") as f:
        pickle.dump(data, f)

    print(f"\n  Model saved → {MODEL_PATH}")
    print(f"  Total samples seen: {data['n_samples']}")
    print("\n  Restart the backend to apply the updated model.\n")


if __name__ == "__main__":
    main()
