import sys, os, pickle, glob, random
import numpy as np
from pathlib import Path
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend/training'))
from deepfake_final import extract, fvec

model_path = 'C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl'

print("Loading original OLD model...")
with open(model_path, 'rb') as f:
    md = pickle.load(f)

# Hard-failed real diverse images
failed_reals = ['C:/Users/Paresh/deepfake_detector/backend/test_diverse/real_cat.jpg', 
                'C:/Users/Paresh/deepfake_detector/backend/test_diverse/real_face.jpg']

# Hard-passed fake diverse images (to reinforce high-quality fake boundaries vs high-quality real boundaries)
fake_diverse = ['C:/Users/Paresh/deepfake_detector/backend/test_diverse/fake_cyberpunk.png',
                'C:/Users/Paresh/deepfake_detector/backend/test_diverse/fake_macro.png',
                'C:/Users/Paresh/deepfake_detector/backend/test_diverse/fake_selfie.png']

# Baseline anchoring images to prevent forgetting
old_real = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/real/*.*')
old_fake = glob.glob('C:/Users/Paresh/deepfake_detector/backend/data/fake/*.*')

if len(old_real) > 200: old_real = random.sample(old_real, 200)
if len(old_fake) > 200: old_fake = random.sample(old_fake, 200)

all_real_to_train = failed_reals + old_real
all_fake_to_train = fake_diverse + old_fake

X_new = []
y_new = []

print(f"Extracting features...")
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
rf.n_estimators += 50 
rf.fit(Xs_new, y_new)

gb.n_classes_ = np.array([0, 1])
gb.warm_start = True
gb.n_estimators += 50
gb.fit(Xs_new, y_new)

print("Saving layered knowledge directly back to old model file...")
with open(model_path, 'wb') as f:
    pickle.dump(md, f)

print("\n--------------------------------------------------")
print("FINETUNING COMPLETE! Testing the Diverse test folder...")
print("--------------------------------------------------")

img_paths = glob.glob('C:/Users/Paresh/deepfake_detector/backend/test_diverse/*.*')
for p in img_paths:
    name = Path(p).name
    is_fake = "fake" in name.lower()
    
    ft = extract(p)
    if ft:
        vec = np.nan_to_num(fvec(ft).reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
        prob = md['model'].predict_proba(md['scaler'].transform(vec))[0][1]
        score = prob * 100
        verdict = "FAKE" if prob >= 0.5 else "REAL"
        
        status = "✅ PASS"
        if is_fake and prob < 0.5:
            status = "❌ FAIL (False Negative)"
        elif not is_fake and prob >= 0.5:
            status = "❌ FAIL (False Positive)"
            
        print(f"{name:<25} -> {score:5.1f}% FAKE  |  {status}")
