#!/usr/bin/env bash
# DeepScan — Universal Deepfake Detector

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "      DeepScan — Universal Deepfake Detector"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Backend + Frontend: http://localhost:8000"
echo "API Docs:           http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop."
echo ""

cd "$(dirname "$0")/backend"
python -m uvicorn main:app --host 0.0.0.0 --port 8000
