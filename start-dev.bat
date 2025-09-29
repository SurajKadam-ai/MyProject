@echo off
echo Starting ATS Development Environment...
echo.

REM Kill any existing processes on ports 3000 and 5000
echo Cleaning up existing processes...
npx kill-port 3000 5000 > nul 2>&1

echo Starting services...
echo Frontend will be available at: http://localhost:3000
echo Backend API will be available at: http://localhost:5000
echo.

REM Start both frontend and backend
npm run dev