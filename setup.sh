#!/usr/bin/env bash
set -e

echo "============================================"
echo " NeuroNest — Setup Script"
echo "============================================"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "[ERROR] Node.js is not installed."
  echo "Please install from https://nodejs.org (LTS)"
  exit 1
fi

echo "Node.js $(node --version) detected"

# Check MongoDB
if ! command -v mongod &> /dev/null; then
  echo "[WARNING] MongoDB not found. Install from https://www.mongodb.com/try/download/community"
fi

if [ ! -f server/.env ]; then
  cp server/.env.example server/.env
  echo "Created server/.env"
fi

echo "[1/4] Installing root dependencies..."
npm install

echo "[2/4] Installing server dependencies..."
cd server && npm install && cd ..

echo "[3/4] Installing client dependencies..."
cd client && npm install && cd ..

echo "[4/4] Seeding database..."
cd server && npm run seed && cd ..

echo ""
echo "============================================"
echo " Setup complete!"
echo "============================================"
echo ""
echo "Start: npm run dev"
echo ""
echo "Caregiver: http://localhost:5173/login"
echo "Patient:   http://localhost:5173/patient/login"
echo ""
echo "Demo: demo@neuronest.com / Demo1234"
echo "Patient 1: Margaret / PIN: 1234"
echo "Patient 2: Harold   / PIN: 5678"
