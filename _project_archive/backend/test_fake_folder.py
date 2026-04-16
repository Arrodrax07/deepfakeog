import sys, os, pickle, glob
from pathlib import Path
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend/training'))
import deepfake_final as df

model_path = 'C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl'
with open(model_path, 'rb') as f:
    md = pickle.load(f)

img_paths = glob.glob('C:/Users/Paresh/deepfake_detector/fake/*.*')
print(f'Testing {len(img_paths)} images from deepfake_detector/fake/')

failed = []
passed = []

for img_path in img_paths:
    score = df.predict_file(img_path, md)
    if score < 70.0:  # < 70 is uncertain/real for expected fakes
        failed.append((img_path, score))
    else:
        passed.append((img_path, score))

print('Passed (FAKE verdict > 70%):', len(passed))
print('Failed (UNCERTAIN/REAL verdict < 70%):', len(failed))

with open('failed_fakes.txt', 'w') as f:
    for fail_path, s in failed:
        f.write(f'{fail_path},{s}\n')
        print(f'FAIL/UNCERTAIN: {Path(fail_path).name} -> {s}% FAKE')
