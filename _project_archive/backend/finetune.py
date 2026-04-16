import sys, os, pickle, glob
import numpy as np
from pathlib import Path

# Add backend directory properly
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend/training'))
from deepfake_final import extract, fvec

model_path = 'C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl'

print("Loading original model...")
with open(model_path, 'rb') as f:
    md = pickle.load(f)

import random

real_files = glob.glob('C:/Users/Paresh/deepfake_detector/backend/finetune_real/*.*')
fake_files = glob.glob('C:/Users/Paresh/deepfake_detector/backend/finetune_fake/*.*')

old_real = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/real/*.*')
old_fake = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/fake/*.*')

if len(old_real) > 200: old_real = random.sample(old_real, 200)
if len(old_fake) > 200: old_fake = random.sample(old_fake, 200)

real_files.extend(old_real)
fake_files.extend(old_fake)

X_new = []
y_new = []

print(f"Extracting features for {len(real_files)} REAL and {len(fake_files)} FAKE...")
for p in real_files:
    ft = extract(p)
    if ft:
        X_new.append(fvec(ft))
        y_new.append(0)

for p in fake_files:
    ft = extract(p)
    if ft:
        X_new.append(fvec(ft))
        y_new.append(1)

X_new = np.nan_to_num(np.array(X_new), nan=0, posinf=1e6, neginf=-1e6)
y_new = np.array(y_new)

print("Scaling data with EXISTING scaler...")
Xs_new = md['scaler'].transform(X_new)

print("Modifying estimators...")
ens = md['model']
gb = ens.estimators_[0]
rf = ens.estimators_[1]

# RF
rf.n_classes_ = np.array([0, 1])
rf.warm_start = True
rf.n_estimators += 50
print("Fitting new trees to RF...")
rf.fit(Xs_new, y_new)

# GB
gb.warm_start = True
gb.n_estimators += 50
print("Fitting new estimators to GB...")
gb.fit(Xs_new, y_new)

print("Saving finetuned model...")
with open(model_path, 'wb') as f:
    pickle.dump(md, f)

print("Finetuning complete! Testing the images again to verify...")
print("-" * 50)
for p in ['C:/Users/Paresh/deepfake_detector/backend/finetune_real/real_00064.jpg',
          'C:/Users/Paresh/deepfake_detector/backend/finetune_fake/test_fake_1_1776285292648.png']:
    ft = extract(p)
    if ft:
        vec = np.nan_to_num(fvec(ft).reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
        prob = md['model'].predict_proba(md['scaler'].transform(vec))[0][1]
        verdict = "FAKE" if prob >= 0.5 else "REAL"
        print(f"{Path(p).name}: {prob*100:.1f}% -> {verdict}")
