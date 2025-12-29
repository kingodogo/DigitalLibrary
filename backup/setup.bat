@echo off
echo ========================================
echo Cozy Reading Corner - Setup
echo ========================================
echo.

echo Installing Python dependencies...
pip install -r requirements.txt

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the application:
echo   1. Run: python server.py (in one terminal)
echo   2. Run: npm run dev (in another terminal)
echo.
pause

