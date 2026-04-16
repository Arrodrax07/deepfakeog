# 🔍 DeepScan — Universal Deepfake Detector

> Detect AI-generated images, cloned audio, and deepfake video with multi-layer AI analysis.  
> 100% local · No data leaves your machine · MIT License · Free & open source

---

## What It Detects

| Type | Examples | Detection Method |
|------|----------|-----------------|
| Old GAN face swaps | FaceSwap, DeepFaceLab, Face2Face | EfficientNet-B4 spatial artifacts |
| Old GAN synthesis | StyleGAN2, ProGAN, BigGAN | FFT checkerboard patterns |
| New diffusion images | Midjourney v6, DALL-E 3, SD 3, Flux.1 | CLIP semantic off-distribution probe |
| Cloned audio / TTS | ElevenLabs, VALL-E, Bark, Tortoise | Wav2Vec2 + mel-spectrogram + noise floor |
| Deepfake video | FTCN targets, lip sync, full synthetic | Frame-level + temporal + blink + audio |
| Camera-certified real | Any C2PA-enabled camera | Cryptographic C2PA verification |

---

## Project Structure

```
deepfake_detector/
├── backend/                  ← FastAPI Python backend
│   ├── main.py               ← API entry point (uvicorn)
│   ├── router.py             ← MIME type detection
│   ├── fusion.py             ← Weighted voting + verdict logic
│   ├── requirements.txt
│   ├── setup.sh              ← One-command setup
│   ├── detectors/
│   │   ├── image_detector.py ← EfficientNet + FFT + CLIP + C2PA
│   │   ├── audio_detector.py ← Wav2Vec2 + mel-spectrogram
│   │   └── video_detector.py ← Frames + FTCN + blink + audio
│   ├── utils/
│   │   ├── frequency.py      ← FFT spectrum analysis
│   │   ├── c2pa_check.py     ← C2PA provenance verification
│   │   ├── noise_floor.py    ← Audio silence energy analysis
│   │   └── blink_tracker.py  ← Eye blink EAR computation
│   ├── training/
│   │   ├── train_clip_head.py    ← Train CLIP head (most important)
│   │   └── train_efficientnet.py ← Fine-tune EfficientNet
│   ├── models/               ← Pretrained weights go here
│   ├── data/
│   │   ├── real/             ← Real images/audio for training
│   │   └── fake/             ← AI-generated content for training
│   └── tests/
│       └── test_api.py
│
└── frontend/                 ← React frontend
    ├── package.json
    ├── setup.sh
    └── src/
        ├── App.js            ← Full UI (upload, results, history)
        └── App.css           ← Dark professional styling
```

---

## Quick Start

### 1. Backend

```bash
cd backend

# One-command setup (creates venv, installs all dependencies)
bash setup.sh

# Activate and start
source venv/bin/activate
uvicorn main:app --reload --port 8000

# API available at:
# http://localhost:8000/docs    ← Swagger UI
# http://localhost:8000/health  ← Health check
```

### 2. Frontend

```bash
cd frontend

# Setup
bash setup.sh

# Start (backend must be running first)
npm start

# Opens at http://localhost:3000
```

---

## API Usage

### Detect a file

```bash
curl -X POST http://localhost:8000/detect \
  -F "file=@photo.jpg"
```

**Response (FAKE example):**
```json
{
  "verdict": "FAKE",
  "score": 0.887,
  "votes_fake": 3,
  "votes_real": 0,
  "confidence": "high_confidence_fake",
  "modality": "image",
  "filename": "midjourney_portrait.jpg",
  "time_ms": 340,
  "breakdown": {
    "semantic": 0.94,
    "spatial": 0.88,
    "frequency": 0.76,
    "c2pa": 0.50
  },
  "layers_analyzed": ["spatial", "frequency", "semantic", "c2pa"]
}
```

**Response (REAL example):**
```json
{
  "verdict": "REAL",
  "score": 0.02,
  "confidence": "verified_real_camera",
  "c2pa_status": "verified_real",
  "c2pa_signer": "Nikon Z9"
}
```

---

## Decision Logic

```
FAKE      ← score > 0.80  AND  at least 2 layers voted fake (>0.75)
REAL      ← score < 0.30  AND  zero layers voted fake
UNCERTAIN ← everything else → human review queue
```

**Key principle:** Precision over recall. Better to miss a fake than to wrongly accuse real content.

---

## Improving Accuracy (Train the Models)

The pretrained backbones work out-of-the-box but fine-tuning improves accuracy significantly.

### Train CLIP Head (most impactful — improves new AI image detection)

1. Add images to `backend/data/real/` and `backend/data/fake/`
2. Download [GenImage dataset](https://github.com/GenImage-Dataset/GenImage) for best results
3. Run training:

```bash
cd backend
source venv/bin/activate
python training/train_clip_head.py --real ./data/real --fake ./data/fake
# ~30 min CPU, ~5 min GPU
# Saves to models/clip_head.pth
```

### Enable CLIP Semantic Layer (improves new AI image detection)

CLIP adds a semantic analysis layer that detects AI-generated images by checking if visual content is "out-of-distribution" compared to real photography. It requires ~1.2GB download on first use.

```bash
# 1. Install deep learning dependencies
cd backend
pip install torch torchvision transformers

# 2. Set environment variable
# Windows (cmd):
set ENABLE_CLIP=1
# Windows (PowerShell):
$env:ENABLE_CLIP="1"
# macOS/Linux:
export ENABLE_CLIP=1

# 3. Verify CLIP head exists
ls backend/models/clip_head.pth
# (If missing, train it first: python training/train_clip_head.py)

# 4. Restart the backend
uvicorn main:app --reload --port 8000
```

Expected startup log: `CLIP semantic layer enabled (ViT-L/14 + fine-tuned head)`

**Performance note:** CLIP inference adds ~2-5s per image on CPU; GPU recommended for production.

---

### Load FTCN for Video (improves temporal video detection)

```bash
git clone https://github.com/yinglinzheng/FTCN
# Download pretrained weights from FTCN GitHub releases
cp FTCN/checkpoints/best.pth backend/models/ftcn_ff.pth
```

---

## Training Datasets (All Free)

| Dataset | Content | Where |
|---------|---------|-------|
| FaceForensics++ | 1000 videos, 4 deepfake methods | github.com/ondyari/FaceForensics |
| DFDC | 119,154 videos | kaggle.com/c/deepfake-detection-challenge |
| GenImage | Real + SD/MJ/DALL-E/Flux images | github.com/GenImage-Dataset/GenImage |
| ASVspoof 2021 | Genuine + spoofed speech | asvspoof.org/index2021.html |
| WaveFake | Fake audio, 6 neural vocoders | github.com/RUB-SysSec/WaveFake |
| FakeAVCeleb | Deepfake video + cloned audio | github.com/DASH-Lab/FakeAVCeleb |

---

## System Requirements

| | Minimum | Recommended |
|-|---------|-------------|
| Python | 3.9+ | 3.11 |
| RAM | 8 GB | 16 GB |
| GPU | None (CPU works, slower) | NVIDIA 6GB+ VRAM |
| Storage | 10 GB | 50 GB |
| OS | Linux, macOS, Windows | Ubuntu 22.04 |
| Node.js | 16+ | 18+ |

---

## Known Limitations

1. No system achieves 100% accuracy — `UNCERTAIN` exists for this reason.
2. Heavily compressed images (WhatsApp, Twitter) lose artifacts — accuracy drops ~10–15%.
3. Models trained before 2024 will be weaker on the newest generators.
4. The CLIP head must be trained — the untrained head is weak on new AI images.
5. Audio clips < 3 seconds give unreliable results.
6. Videos with no visible face cannot use blink or FaceMesh layers.
7. **This is not forensic-grade evidence.** Use for flagging, not legal proceedings.

---

## License

MIT License — free for personal and commercial use.

Model weights inherit their original licenses:
- EfficientNet-B4: Apache 2.0 (via timm)
- CLIP ViT-L/14: MIT (OpenAI)
- Wav2Vec2: Apache 2.0 (Meta)
- Whisper: MIT (OpenAI)
- MediaPipe: Apache 2.0 (Google)
