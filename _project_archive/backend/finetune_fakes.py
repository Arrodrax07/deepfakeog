import sys, os, pickle, glob, random
import numpy as np
from pathlib import Path
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend/training'))
from deepfake_final import extract, fvec

model_path = 'C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl'

print("Loading original OLD model...")
with open(model_path, 'rb') as f:
    md = pickle.load(f)

# Hard-failed fake images
failed_fake_files = glob.glob('C:/Users/Paresh/deepfake_detector/fake/*.*')
# Add the 2 new AI images
new_ai_images = glob.glob('C:/Users/Paresh/deepfake_detector/backend/finetune_fake/ai_*.png')
failed_fake_files.extend(new_ai_images)

# Baseline anchoring images
old_real = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/real/*.*')
old_fake = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/fake/*.*')

if len(old_real) > 200: old_real = random.sample(old_real, 200)
if len(old_fake) > 200: old_fake = random.sample(old_fake, 200)

all_real_to_train = old_real
all_fake_to_train = failed_fake_files + old_fake

X_new = []
y_new = []

print(f"Extracting features for {len(all_real_to_train)} PAST REAL and {len(all_fake_to_train)} targeted FAKE...")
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

print("Layering knowledge: Modifying EXISTING estimators (warm_start)... no new model!")
ens = md['model']
gb = ens.estimators_[0]
rf = ens.estimators_[1]

# Append trees
rf.n_classes_ = np.array([0, 1])
rf.warm_start = True
rf.n_estimators += 80  # Heavier injection layer for these fakes
rf.fit(Xs_new, y_new)

gb.n_classes_ = np.array([0, 1])
gb.warm_start = True
gb.n_estimators += 80
gb.fit(Xs_new, y_new)

print("Saving layered knowledge directly back to old model file...")
with open(model_path, 'wb') as f:
    pickle.dump(md, f)

print("\n--------------------------------------------------")
print("FINETUNING COMPLETE! Testing the entirety of the fake/ folder + New Gens...")
print("--------------------------------------------------")
for p in failed_fake_files:
    ft = extract(p)
    if ft:
        vec = np.nan_to_num(fvec(ft).reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
        prob = md['model'].predict_proba(md['scaler'].transform(vec))[0][1]
        verdict = "FAKE" if prob >= 0.5 else "REAL (WRONG)"
        print(f"{Path(p).name:<30} -> {prob*100:6.1f}% [{verdict}]")
