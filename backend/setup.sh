#!/usr/bin/env bash
# ╔══════════════════════════════════════════════════════════════════╗
# ║       Universal Deepfake Detector — Backend Setup Script        ║
# ╚══════════════════════════════════════════════════════════════════╝

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()   { echo -e "${CYAN}[setup]${NC} $1"; }
ok()    { echo -e "${GREEN}[  ok ]${NC} $1"; }
warn()  { echo -e "${YELLOW}[ warn]${NC} $1"; }
error() { echo -e "${RED}[error]${NC} $1"; }

echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}      Universal Deepfake Detector — Backend Setup             ${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# ── Check Python ─────────────────────────────────────────────────
log "Checking Python version..."
if ! command -v python3 &>/dev/null; then
    error "Python 3 not found. Install Python 3.9+ first."
    exit 1
fi
PYVER=$(python3 -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')")
log "Found Python $PYVER"

# ── Check ffmpeg ──────────────────────────────────────────────────
log "Checking ffmpeg..."
if command -v ffmpeg &>/dev/null; then
    ok "ffmpeg found"
else
    warn "ffmpeg not found — video detection will not work"
    echo "  Install: sudo apt install ffmpeg  (Linux)"
    echo "           brew install ffmpeg      (macOS)"
fi

# ── Virtual environment ───────────────────────────────────────────
if [ ! -d "venv" ]; then
    log "Creating virtual environment..."
    python3 -m venv venv
    ok "venv created"
else
    ok "venv already exists"
fi

source venv/bin/activate
log "Activated venv: $(which python)"

# ── Upgrade pip ───────────────────────────────────────────────────
log "Upgrading pip..."
pip install --upgrade pip --quiet

# ── Install PyTorch ───────────────────────────────────────────────
log "Installing PyTorch..."
if python3 -c "import torch" 2>/dev/null; then
    ok "PyTorch already installed: $(python3 -c 'import torch; print(torch.__version__)')"
else
    # Try CUDA first, fall back to CPU
    if command -v nvcc &>/dev/null || nvidia-smi &>/dev/null 2>&1; then
        log "CUDA detected — installing PyTorch with CUDA 11.8 support"
        pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118 --quiet
    else
        log "No CUDA detected — installing CPU-only PyTorch"
        pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu --quiet
    fi
    ok "PyTorch installed"
fi

# ── Install requirements ──────────────────────────────────────────
log "Installing Python dependencies..."
pip install \
    timm>=0.9.0 \
    transformers>=4.35.0 \
    fastapi>=0.104.0 \
    "uvicorn[standard]>=0.24.0" \
    python-multipart>=0.0.6 \
    "opencv-python>=4.8.0" \
    Pillow>=10.0.0 \
    "librosa>=0.10.0" \
    soundfile>=0.12.0 \
    "mediapipe>=0.10.0" \
    scipy>=1.11.0 \
    numpy>=1.24.0 \
    --quiet

ok "Core dependencies installed"

# ── Optional: openai-whisper ──────────────────────────────────────
log "Installing optional: openai-whisper..."
pip install openai-whisper --quiet && ok "Whisper installed" || warn "Whisper install failed (optional)"

# ── Optional: python-magic ────────────────────────────────────────
log "Installing python-magic..."
pip install python-magic --quiet && ok "python-magic installed" || warn "python-magic failed (will use fallback)"

# ── Optional: c2pa-python ─────────────────────────────────────────
log "Installing c2pa-python (C2PA provenance)..."
pip install c2pa-python --quiet && ok "c2pa-python installed" || warn "c2pa-python not available (optional)"

# ── Create models directory ───────────────────────────────────────
mkdir -p models data/real data/fake
ok "Directories: models/ data/real/ data/fake/ created"

# ── FTCN note ─────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}┌─ Optional: FTCN video model (for best video accuracy) ─────────┐${NC}"
echo -e "${YELLOW}│  git clone https://github.com/yinglinzheng/FTCN               │${NC}"
echo -e "${YELLOW}│  cp FTCN/checkpoints/best.pth models/ftcn_ff.pth              │${NC}"
echo -e "${YELLOW}└────────────────────────────────────────────────────────────────┘${NC}"
echo ""
echo -e "${YELLOW}┌─ Optional: Train CLIP head (improves new AI image detection) ──┐${NC}"
echo -e "${YELLOW}│  Add images to data/real/ and data/fake/                      │${NC}"
echo -e "${YELLOW}│  python training/train_clip_head.py                           │${NC}"
echo -e "${YELLOW}└────────────────────────────────────────────────────────────────┘${NC}"
echo ""

ok "Setup complete!"
echo ""
echo -e "${GREEN}▶  Start the server:${NC}"
echo "   source venv/bin/activate"
echo "   uvicorn main:app --reload --port 8000"
echo ""
echo -e "${GREEN}▶  API docs:${NC}  http://localhost:8000/docs"
echo -e "${GREEN}▶  Health:${NC}    http://localhost:8000/health"
echo ""
