@echo off
echo ============================================
echo   DeepScan - Universal Deepfake Detector
echo ============================================
echo.
echo Starting backend on http://localhost:8000
echo Frontend at http://localhost:8000 (served by backend)
echo API docs at http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop.
echo.

cd /d "%~dp0backend"
python -m uvicorn main:app --host 0.0.0.0 --port 8000
