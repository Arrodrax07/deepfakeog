import sys, os, glob
from pathlib import Path
sys.path.insert(0, os.path.abspath('C:/Users/Paresh/deepfake_detector/backend'))

os.environ['ENABLE_CLIP'] = '1'

from detectors.image_detector import ImageDetector
from fusion import fuse

detector = ImageDetector()

results = []

def test_folder(folder, expected_label):
    paths = glob.glob(f'{folder}/*.*')
    folder_results = []
    for p in paths:
        try:
            name = Path(p).name
            raw = detector.detect(p)
            result = fuse(raw)
            v = result['verdict']
            s = result['score']
            ok = (expected_label == 'FAKE' and v == 'FAKE') or (expected_label == 'REAL' and v == 'REAL')
            folder_results.append((name, expected_label, v, s, ok))
        except Exception as e:
            folder_results.append((Path(p).name, expected_label, 'ERROR', 0, False))
    return folder_results

real_results = test_folder('C:/Users/Paresh/deepfake_detector/real', 'REAL')
fake_results = test_folder('C:/Users/Paresh/deepfake_detector/fake', 'FAKE')

with open('batch_score_out.txt', 'w', encoding='utf-8') as f:
    f.write("=" * 70 + "\n")
    f.write("REAL FOLDER RESULTS (all images should be REAL)\n")
    f.write("=" * 70 + "\n")
    pass_count = 0
    for name, exp, verdict, score, ok in real_results:
        tag = "PASS" if ok else ("FAIL" if verdict != 'UNCERTAIN' else "UNCERTAIN")
        if ok: pass_count += 1
        f.write(f"  {name[:45]:<45} | {verdict:<10} | {score*100:5.1f}% | {tag}\n")
    f.write(f"\nReal folder: {pass_count}/{len(real_results)} correctly identified as REAL\n\n")

    f.write("=" * 70 + "\n")
    f.write("FAKE FOLDER RESULTS (all images should be FAKE)\n")
    f.write("=" * 70 + "\n")
    pass_count = 0
    for name, exp, verdict, score, ok in fake_results:
        tag = "PASS" if ok else ("FAIL" if verdict != 'UNCERTAIN' else "UNCERTAIN")
        if ok: pass_count += 1
        f.write(f"  {name[:45]:<45} | {verdict:<10} | {score*100:5.1f}% | {tag}\n")
    f.write(f"\nFake folder: {pass_count}/{len(fake_results)} correctly identified as FAKE\n\n")

    total = len(real_results) + len(fake_results)
    total_pass = sum(1 for _,_,v,_,ok in real_results + fake_results if ok)
    f.write(f"OVERALL ACCURACY: {total_pass}/{total} = {total_pass/total*100:.1f}%\n")
