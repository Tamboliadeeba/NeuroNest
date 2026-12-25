# 🧠 NeuroNest

**AI-based Cognitive Gaming & Memory Assistance Platform for Elderly Dementia Patients**

NeuroNest is a full-stack web application featuring two complete interfaces — a **Caregiver Dashboard** and an **Elderly-Friendly Patient Interface** — with AI-powered memory games, progress tracking, personalized story generation, and multilingual voice support.

---

## 🖥️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, React Router 6, Recharts |
| Backend | Node.js + Express 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |
| AI | OpenAI API (GPT-4o-mini) + Mock AI features |
| File Uploads | Multer |
| i18n | Custom locale system (EN, ES, FR, AR) |
| Voice | Web Speech API (`speechSynthesis`) |

---

## 📁 Project Structure

```
neuronest/
├── client/                    # React frontend (Vite)
│   └── src/
│       ├── api/               # Axios instance with JWT interceptors
│       ├── components/layout/ # CaregiverLayout, PatientLayout
│       ├── context/           # AuthContext, LanguageContext
│       ├── hooks/             # useSpeech (Web Speech API)
│       ├── i18n/              # Translations (en, es, fr, ar)
│       └── pages/
│           ├── caregiver/     # Login, Register, Dashboard, Patients, Reminders, Charts
│           └── patient/       # Login, Dashboard, GameHub, 3 Games, MemoryStory
├── server/                    # Express backend
│   └── src/
│       ├── models/            # Caregiver, Patient, Reminder, GameSession
│       ├── middleware/        # JWT auth middleware
│       ├── routes/            # auth, patients, reminders, progress, ai
│       ├── index.js           # App entry point
│       └── seed.js            # Sample data seeder
├── uploads/                   # Uploaded photos (auto-created)
├── package.json               # Root (concurrently scripts)
├── setup.bat                  # Windows setup script
├── setup.sh                   # macOS/Linux setup script
└── README.md
```

---

## 🌐 Deploy (Render + MongoDB Atlas)

Web Service, root directory: leave empty (main folder).
Build command: `npm run build` · Start command: `npm start`
Environment variables: `MONGODB_URI`, `JWT_SECRET` (and optionally `OPENAI_API_KEY`).

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18 — [Download](https://nodejs.org)
- **MongoDB** — [Download Community Edition](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/atlas)

### Option A — Windows (Double-click)

```
setup.bat
```

### Option B — macOS/Linux

```bash
chmod +x setup.sh && ./setup.sh
```

### Option C — Manual

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure environment
# Edit server/.env — set MONGODB_URI and optionally OPENAI_API_KEY

# 3. Seed the database
npm run seed

# 4. Start development servers
npm run dev
```

Then open:
- **Caregiver Interface**: http://localhost:5173/login  
- **Patient Interface**: http://localhost:5173/patient/login

---

## 🔑 Demo Credentials

| Role | Email / Name | Password |
|------|-------------|----------|
| Caregiver | demo@neuronest.com | Demo1234 |
| Patient 1 | Margaret Thompson | PIN: 1234 |
| Patient 2 | Harold Martinez | PIN: 5678 |

---

## 🔧 Environment Variables

Create `server/.env` (copy from `server/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/neuronest
JWT_SECRET=neuronest_super_secret_jwt_key_2024
OPENAI_API_KEY=your_openai_api_key_here   # Optional — uses mock if absent
NODE_ENV=development
```

**Note**: If `OPENAI_API_KEY` is not set, the story generation feature uses a built-in mock response. All other features work without it.

---

## 🌟 Features

### Caregiver Interface
- ✅ Registration and JWT login
- ✅ Add/edit/delete patient profiles with photo upload
- ✅ Upload loved ones' photos with labels
- ✅ Set medicine and check-up reminders (daily/weekly scheduling)
- ✅ View AI-generated progress charts (line + bar, Recharts)
- ✅ Real-time activity alerts feed
- ✅ Patient PIN management

### Patient Interface
- ✅ Elderly-friendly login with patient selector + PIN or camera Face ID (after caregiver sets up the device)
- ✅ Large buttons, high contrast, calming blue/lavender UI
- ✅ Three memory games with AI difficulty adjustment:
  - **Photo Match** — flip-card memory game with loved ones
  - **Word Recall** — memorize then select words from distractor list
  - **Story Sequence** — arrange story cards in correct order
- ✅ AI-adjusts game difficulty based on last 3 sessions
- ✅ Progress score shown on dashboard
- ✅ AI-generated personalized memory story (OpenAI GPT-4o-mini)
- ✅ Loved Ones gallery with mock slideshow video feature
- ✅ Text-to-speech via Web Speech API (Read Aloud on all pages)
- ✅ Multilingual: English, Spanish, French, Arabic (full RTL support)

---

## 🤖 AI Features

| Feature | Implementation |
|---------|---------------|
| Difficulty Adjustment | Rule-based on last 3 session averages |
| Story Generation | OpenAI GPT-4o-mini (degrades to mock) |
| Face Recognition | Mocked (confidence simulation) |
| Memory Video | Mocked slideshow compilation |

---

## ⚠️ Disclaimer

NeuroNest is designed as a **cognitive assistance tool** only. It does **not** provide medical diagnoses, treatment recommendations, or clinical assessments. Always consult a licensed healthcare professional for medical advice.

---

## 📜 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Caregiver registration |
| POST | /api/auth/login | Caregiver login |
| POST | /api/auth/patient-login | Patient login |
| GET | /api/auth/me | Get current user |
| GET | /api/patients | List caregiver's patients |
| POST | /api/patients | Create patient |
| PUT | /api/patients/:id | Update patient |
| DELETE | /api/patients/:id | Delete patient |
| POST | /api/patients/:id/photo | Upload patient photo |
| POST | /api/patients/:id/loved-ones | Upload loved one photo |
| GET | /api/reminders | List reminders |
| POST | /api/reminders | Create reminder |
| PUT | /api/reminders/:id | Update reminder |
| DELETE | /api/reminders/:id | Delete reminder |
| GET | /api/progress/:patientId | Get progress chart data |
| POST | /api/progress | Save game session |
| GET | /api/progress/:patientId/alerts | Get activity alerts |
| POST | /api/ai/story | Generate memory story |
| POST | /api/ai/face-check | Mock face recognition |
| POST | /api/ai/video-preview | Mock video generation |
| POST | /api/ai/difficulty | AI difficulty suggestion |
