@echo off
echo ============================================
echo  NeuroNest — Setup Script
echo ============================================
echo.

REM Fix PowerShell execution policy so npm scripts work
powershell -Command "Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force" >nul 2>&1

REM Check Node.js
node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo [ERROR] Node.js is not installed.
  echo Please install Node.js from https://nodejs.org (LTS version)
  echo Then run this script again.
  pause
  exit /b 1
)

REM Check MongoDB
echo Checking MongoDB...
mongod --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo [WARNING] MongoDB not found in PATH.
  echo Please install MongoDB Community from https://www.mongodb.com/try/download/community
  echo Or use MongoDB Atlas (cloud) and update MONGODB_URI in server\.env
  echo.
)

REM Create server .env if missing
if not exist server\.env (
  echo [INFO] Creating server\.env from example...
  copy server\.env.example server\.env >nul
  echo [OK] server\.env created. Edit it to set your OPENAI_API_KEY.
  echo.
)

echo [1/4] Installing root dependencies...
call npm install

echo [2/4] Installing server dependencies...
cd server
call npm install
cd ..

echo [3/4] Installing client dependencies...
cd client
call npm install
cd ..

echo [4/4] Seeding database with sample data...
cd server
call npm run seed
cd ..

echo.
echo ============================================
echo  Setup complete!
echo ============================================
echo.
echo To start the application:
echo   npm run dev
echo.
echo Then open:
echo   Caregiver: http://localhost:5173/login
echo   Patient:   http://localhost:5173/patient/login
echo.
echo Demo credentials:
echo   Caregiver: demo@neuronest.com / Demo1234
echo   Patient 1: Margaret Thompson / PIN: 1234
echo   Patient 2: Harold Martinez   / PIN: 5678
echo.
pause
