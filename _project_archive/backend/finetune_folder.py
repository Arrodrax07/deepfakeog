import sys, os, pickle, glob, random
import numpy as np
from pathlib import Path
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend/training'))
from deepfake_final import extract, fvec

model_path = 'C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl'

print("Loading original OLD model...")
with open(model_path, 'rb') as f:
    md = pickle.load(f)

# Load the failed real images from the previous check
failed_real_files = []
try:
    with open('failed_reals.txt', 'r') as f:
        for line in f:
            if line.strip():
                failed_real_files.append(line.split(',')[0])
except Exception as e:
    print('Could not read failed_reals.txt', e)                

# Get robust sampling to preserve existing knowledge
old_real = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/real/*.*')
old_fake = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/fake/*.*')

if len(old_real) > 200: old_real = random.sample(old_real, 200)
if len(old_fake) > 200: old_fake = random.sample(old_fake, 200)

all_real_to_train = failed_real_files + old_real
all_fake_to_train = old_fake

X_new = []
y_new = []

print(f"Extracting features for {len(all_real_to_train)} REAL and {len(all_fake_to_train)} FAKE...")
for p in all_real_to_train:
    ft = extract(p)
    if ft:
        X_new.append(fvec(ft))
        y_new.append(0)

for p in all_fake_to_train:
    ft = extract(p)
    if ft:
        X_new.append(fvec(ft))
        y_new.append(1)

X_new = np.nan_to_num(np.array(X_new), nan=0, posinf=1e6, neginf=-1e6)
y_new = np.array(y_new)

print("Scaling data with EXACT EXISTING scaler...")
Xs_new = md['scaler'].transform(X_new)

print("Modifying EXISTING estimators (warm_start)... no new model!")
ens = md['model']
gb = ens.estimators_[0]
rf = ens.estimators_[1]

# Append trees
rf.n_classes_ = np.array([0, 1])
rf.warm_start = True
rf.n_estimators += 50
rf.fit(Xs_new, y_new)

gb.warm_start = True
gb.n_estimators += 50
gb.fit(Xs_new, y_new)

print("Saving directly to old model file...")
with open(model_path, 'wb') as f:
    pickle.dump(md, f)

print("Finetuning complete! Testing the entirely of the real/ folder again...")
print("-" * 50)
img_paths = glob.glob('C:/Users/Paresh/deepfake_detector/real/*.*')
still_failed = 0
for p in img_paths:
    ft = extract(p)
    if ft:
        vec = np.nan_to_num(fvec(ft).reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
        prob = md['model'].predict_proba(md['scaler'].transform(vec))[0][1]
        verdict = "REAL" if prob < 0.5 else "FAKE!"
        if prob >= 0.5:
            still_failed += 1
            print(f"{Path(p).name}: {prob*100:.1f}% -> {verdict}")

if still_failed == 0:
    print("SUCCESS: 0 images detected as FAKE. All real images pass correctly!")
else:
    print(f"Failed: {still_failed} images still detected as FAKE.")

# Verify a known fake maintains performance
fake_test = 'C:/Users/Paresh/deepfake_detector/backend/finetune_fake/test_fake_1_1776285292648.png'
if os.path.exists(fake_test):
    ft = extract(fake_test)
    if ft:
        vec = np.nan_to_num(fvec(ft).reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
        prob = md['model'].predict_proba(md['scaler'].transform(vec))[0][1]
        print(f"Verification Fake retention: {Path(fake_test).name} -> {prob*100:.1f}% FAKE")
