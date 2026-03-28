#!/usr/bin/env bash
# ╔══════════════════════════════════════════════════════════════════╗
# ║       Universal Deepfake Detector — Frontend Setup Script       ║
# ╚══════════════════════════════════════════════════════════════════╝

set -e

CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()  { echo -e "${CYAN}[setup]${NC} $1"; }
ok()   { echo -e "${GREEN}[  ok ]${NC} $1"; }
warn() { echo -e "${YELLOW}[ warn]${NC} $1"; }

echo ""
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}      Universal Deepfake Detector — Frontend Setup            ${NC}"
echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# ── Check Node.js ─────────────────────────────────────────────────
log "Checking Node.js..."
if ! command -v node &>/dev/null; then
    echo -e "${RED}[error]${NC} Node.js not found. Install from https://nodejs.org (v18+ recommended)"
    exit 1
fi
ok "Node.js: $(node --version)"
ok "npm: $(npm --version)"

# ── Install dependencies ──────────────────────────────────────────
log "Installing npm packages..."
npm install
ok "Dependencies installed"

echo ""
ok "Frontend setup complete!"
echo ""
echo -e "${GREEN}▶  Start dev server (make sure backend is running first):${NC}"
echo "   npm start"
echo ""
echo -e "${GREEN}▶  Build for production:${NC}"
echo "   npm run build"
echo ""
echo -e "${YELLOW}  The frontend will proxy API calls to http://localhost:8000${NC}"
echo -e "${YELLOW}  Start backend first: cd ../backend && uvicorn main:app --reload --port 8000${NC}"
echo ""
