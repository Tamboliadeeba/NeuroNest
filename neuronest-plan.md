# NeuroNest — Implementation Plan

## Overview

NeuroNest is a full-stack AI-assisted cognitive gaming and memory platform for elderly dementia patients with two distinct interfaces: a **Caregiver Interface** and a **Patient Interface**. The stack is:

- **Frontend**: React (Vite), React Router, Axios, Chart.js, Tailwind CSS (via CDN / inline styles for portability)
- **Backend**: Node.js + Express, MongoDB (Mongoose), JWT auth, Multer (file uploads), OpenAI SDK
- **Monorepo layout**: `/client` (React), `/server` (Express), root `package.json` for convenience scripts
- **AI**: Real OpenAI API for story/text generation; mocked face recognition and video generation

---

## Sub-Tasks

### 1. Monorepo Scaffold
**Intent**: Create the root workspace structure, initialize `/client` (Vite React) and `/server` (Express), install all dependencies.  
**Expected Outcomes**: `npm run dev` at root starts both client and server concurrently. Project compiles without errors.  
**Todo**:
- [ ] Create root `package.json` with `concurrently` dev script
- [ ] Scaffold `/server` with Express, Mongoose, JWT, Multer, OpenAI, cors, dotenv, bcryptjs
- [ ] Scaffold `/client` with Vite + React, React Router, Axios, recharts
- [ ] Create `.env.example` for server
**Status**: [ ] pending

---

### 2. Backend — Models & Auth
**Intent**: Define MongoDB schemas and implement JWT-based registration/login for caregivers.  
**Expected Outcomes**: `POST /api/auth/register` and `POST /api/auth/login` return JWT tokens. Caregiver and Patient models are seeded.  
**Todo**:
- [ ] `Caregiver` model (name, email, passwordHash, patients[])
- [ ] `Patient` model (name, age, photo, language, games[], reminders[], progressScores[])
- [ ] `Reminder` model (patientId, type: medicine|checkup, time, label, active)
- [ ] `GameSession` model (patientId, gameType, score, difficulty, timestamp)
- [ ] Auth routes: register, login, me
- [ ] `authMiddleware` JWT verification
- [ ] Seed script with sample caregiver + 2 patients + sessions
**Status**: [ ] pending

---

### 3. Backend — Caregiver & Patient APIs
**Intent**: Full CRUD for patients, reminders, photo uploads, and progress data retrieval.  
**Expected Outcomes**: Caregivers can add/edit/delete patients, upload photos, manage reminders, and fetch chart data via REST endpoints.  
**Todo**:
- [ ] `GET/POST/PUT/DELETE /api/patients`
- [ ] `POST /api/patients/:id/photo` (Multer upload)
- [ ] `GET/POST/PUT/DELETE /api/reminders`
- [ ] `GET /api/progress/:patientId` — aggregated game scores over time
- [ ] `GET /api/alerts/:patientId` — latest activity alerts
**Status**: [ ] pending

---

### 4. Backend — AI Features
**Intent**: OpenAI-powered story generation for memory activities; mock endpoints for face recognition and video generation.  
**Expected Outcomes**: `POST /api/ai/story` returns a personalized narrative. `POST /api/ai/face-check` returns a mock match result. `POST /api/ai/video-preview` returns a mock video URL.  
**Todo**:
- [ ] Story generation route using OpenAI Chat Completions (GPT-4o-mini)
- [ ] Mock face recognition route
- [ ] Mock video generation route
- [ ] Game difficulty suggestion route (returns next difficulty based on recent scores)
**Status**: [ ] pending

---

### 5. Frontend — Foundation & Auth
**Intent**: Set up React app with routing, global theme (calming blue/lavender, large fonts), and auth pages.  
**Expected Outcomes**: Caregiver can register and log in. Patient can log in with password or face (mocked). JWT stored in localStorage. Protected routes redirect unauthenticated users.  
**Todo**:
- [ ] `App.jsx` with React Router (caregiver routes + patient routes)
- [ ] Global CSS — calming palette, large readable fonts, accessible buttons
- [ ] `AuthContext` + `useAuth` hook
- [ ] Caregiver Login / Register pages
- [ ] Patient Login page (password + Face ID mock button)
- [ ] `ProtectedRoute` component
**Status**: [ ] pending

---

### 6. Frontend — Caregiver Dashboard & Patient Management
**Intent**: Full caregiver experience: dashboard overview, patient list, add/edit patient with photo upload, reminders, alerts.  
**Expected Outcomes**: Caregiver sees summary cards, patient list, can open a patient profile, upload a photo, and manage reminders.  
**Todo**:
- [ ] Caregiver Dashboard (summary cards: patients, pending reminders, alerts)
- [ ] Patient List page
- [ ] Add/Edit Patient form (name, age, language, photo upload)
- [ ] Patient Profile page (photo, loved-ones gallery, reminders, recent scores)
- [ ] Reminders management panel (add medicine/check-up with time)
- [ ] Alerts feed panel
**Status**: [ ] pending

---

### 7. Frontend — Patient Dashboard & Memory Games
**Intent**: Elderly-friendly patient UI with large buttons, three memory game types with AI-adjusted difficulty.  
**Expected Outcomes**: Patient sees a welcoming dashboard with name, daily reminder badge, and access to games. Three games work: Photo Match, Word Recall, and Story Sequence. Difficulty auto-adjusts.  
**Todo**:
- [ ] Patient Dashboard (greeting, daily reminders, game launch cards)
- [ ] Memory Game Hub page
- [ ] Game 1: Photo Match (match photos of loved ones — drag/click pairs)
- [ ] Game 2: Word Recall (remember and select words — 3 difficulty levels)
- [ ] Game 3: Story Sequence (arrange story cards in order)
- [ ] `GameEngine` hook — records session, calls difficulty API, updates score
- [ ] Post-game result screen with encouragement message
**Status**: [ ] pending

---

### 8. Frontend — Progress Charts & AI Story Activity
**Intent**: Visual progress charts for caregivers and an AI-powered memory story activity for patients.  
**Expected Outcomes**: Caregiver sees line/bar charts of patient game scores over time. Patient can view an AI-generated story using their uploaded photos and memories.  
**Todo**:
- [ ] Progress Chart page (Recharts line chart + bar chart, filterable by game type)
- [ ] Recovery Score card with trend indicator
- [ ] AI Memory Story page (patient views generated story with photo placeholders)
- [ ] Story generation trigger button (calls `/api/ai/story`)
- [ ] Loved Ones Recognition section (mock AI video player)
**Status**: [ ] pending

---

### 9. Frontend — Multilingual Voice Support & Accessibility Polish
**Intent**: Add language selector (EN, ES, FR, AR), text-to-speech for game instructions and reminders, and final accessibility pass.  
**Expected Outcomes**: UI language switches via dropdown (strings from a locale file). Game instructions are spoken aloud via Web Speech API. All buttons have min 48px touch targets.  
**Todo**:
- [ ] `i18n` locale files (en, es, fr, ar) with key UI strings
- [ ] `LanguageContext` + `useLanguage` hook
- [ ] Language selector component in nav
- [ ] `useSpeech` hook wrapping Web Speech API `speechSynthesis`
- [ ] Speak button on game instructions and reminders
- [ ] Accessibility audit: contrast, font sizes, button sizes, aria-labels
**Status**: [ ] pending

---

### 10. Sample Data Seed & End-to-End Wiring
**Intent**: Seed database with realistic demo data, ensure all frontend pages connect to live backend.  
**Expected Outcomes**: On `npm run seed` a caregiver with email `demo@neuronest.com` / password `Demo1234` and two patients with full game history are available. All pages load real data.  
**Todo**:
- [ ] Finalize seed script
- [ ] Verify all Axios calls point to correct endpoints
- [ ] Test auth flow end-to-end
- [ ] Test game session recording
- [ ] Test AI story generation
**Status**: [ ] pending

---

## Notes
- OpenAI API key must be set in `/server/.env` as `OPENAI_API_KEY`
- MongoDB URI defaults to `mongodb://localhost:27017/neuronest`
- Frontend runs on port 5173 (Vite default), backend on port 5000
- All AI features degrade gracefully if API key is absent (mock responses used)
