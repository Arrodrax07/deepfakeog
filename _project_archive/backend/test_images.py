import sys, os, pickle, glob
from pathlib import Path
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend/training'))
import deepfake_final as df

model_path = 'C:/Users/Paresh/deepfake_detector/backend/models/deepfake_model.pkl'
with open(model_path, 'rb') as f:
    md = pickle.load(f)

print('Testing Images:')
for img_path in glob.glob('C:/Users/Paresh/deepfake_detector/backend/test_images/*.*'):
    score = df.predict_file(img_path, md)
    print(f'{Path(img_path).name}: {score}% FAKE')
