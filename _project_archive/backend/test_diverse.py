import sys, os, pickle, glob
from pathlib import Path
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend/training'))
from deepfake_final import extract, fvec

model_path = 'C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl'
with open(model_path, 'rb') as f:
    md = pickle.load(f)

img_paths = glob.glob('C:/Users/Paresh/deepfake_detector/backend/test_diverse/*.*')

failed_real = []
failed_fake = []

print("TESTING DIVERSE IMAGES:")
print("-" * 50)
for p in img_paths:
    name = Path(p).name
    is_fake = "fake" in name.lower()
    
    ft = extract(p)
    if ft:
        import numpy as np
        vec = np.nan_to_num(fvec(ft).reshape(1, -1), nan=0, posinf=1e6, neginf=-1e6)
        prob = md['model'].predict_proba(md['scaler'].transform(vec))[0][1]
        score = prob * 100
        
        verdict = "FAKE" if prob >= 0.5 else "REAL"
        
        status = "✅ PASS"
        if is_fake and prob < 0.5:
            status = "❌ FAIL (False Negative)"
            failed_fake.append(p)
        elif not is_fake and prob >= 0.5:
            status = "❌ FAIL (False Positive)"
            failed_real.append(p)
            
        print(f"{name:<25} -> {score:5.1f}% FAKE  |  {status}")

with open('failed_diverse.txt', 'w') as f:
    for fr in failed_real:
        f.write(f'real,{fr}\n')
    for ff in failed_fake:
        f.write(f'fake,{ff}\n')
