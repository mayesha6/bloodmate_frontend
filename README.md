# BloodMate Frontend

> **Every Drop Matters** — Next.js + Tailwind CSS + OpenStreetMap (Leaflet) frontend for BloodMate.

## About BloodMate
- **The Problem:** During medical emergencies, families still depend on buried Facebook group posts, static spreadsheets, and manual phone calls to find matching blood donors—wasting critical hours verifying blood group, distance, and donation eligibility.
- **The Goal:** Replace scattered manual searches with an intuitive map-first web app that lets seekers discover nearby eligible donors, parse natural-language emergency messages with Gemini AI, notify donors directly, and track fulfillment in real time while protecting donor privacy.
- **Who It's For:** Patients' families, hospital attendants, volunteer blood coordinators, and voluntary donors.

### Links
- **Live App:** [https://bloodmate-frontend.vercel.app](https://bloodmate-frontend.vercel.app)
- **Backend API:** [https://bloodmate-backend.vercel.app/api/v1](https://bloodmate-backend.vercel.app/api/v1)
- **Repository:** [https://github.com/mayesha6/bloodmate_frontend](https://github.com/mayesha6/bloodmate_frontend)

---

## Tech Stack
- **Framework:** Next.js (`15.5.29`, App Router) + React 18 + TypeScript
- **Styling & Icons:** Tailwind CSS, `lucide-react`
- **Maps & Geocoding:** OpenStreetMap + Leaflet (`leaflet`, `react-leaflet`)

---

## Features & Pages
- **Nearby Donor Discovery (`/`):** Blood group filters, radius search, 90-day cooldown eligibility filter, interactive OpenStreetMap + Leaflet map, and direct email contact modal.
- **Auth & Redis OTP (`/login`, `/register`, `/verify-otp`, `/forgot-password`):** Credentials login, Google OAuth 2.0, Cloudinary avatar upload, and Redis-backed OTP verification & single-use password reset.
- **Emergency Requests & Gemini AI (`/requests/new`, `/requests/[id]`):** Natural-language AI extraction (`POST /ai/parse-request`), manual entry, confirmation step, live status stepper (`Waiting for donors` → `Donor accepted` → `Blood received`), and phone privacy gate.
- **Profile & Donor Controls (`/profile`):** Availability toggle, neighborhood-only privacy mode, incoming donor alerts (`I can donate` / `Not this time`), my requests, and change/set password.
- **Admin RBAC Dashboard (`/admin`):** KPI overview, flagged request safety moderation (`NEEDS_REVIEW`), and user/donor management.

---

## Environment Variables
Copy `.env.example` to `.env.local` and set your backend API base URL:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```
For production deployment on Vercel, point `NEXT_PUBLIC_API_URL` to your deployed backend URL (e.g., `https://bloodmate-backend.vercel.app/api/v1`).

---

## Run Locally
```bash
cp .env.example .env.local
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with the backend running on port `5000`.

---

## Scripts
- `npm run dev` — Start development server on port `3000`
- `npm run build` — Build production Next.js bundle
- `npm start` — Start production Next.js server on port `3000`
- `npm run lint` — Run Next.js ESLint checks
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)

---

## Screenshots

### 1. Donor Discovery & AI Emergency Request
| Nearby Donor Discovery & Map (`/`) | AI Emergency Request Extractor (`/requests/new`) |
| --- | --- |
| ![Home Page - Donor Discovery & Leaflet Map](./img/homePage.jpg) | ![Emergency Request with AI Assist](./img/reqForBloodWithExtractAIFeature.jpg) |

---

### 2. Matching Alert & Privacy-Safe Fulfillment Flow
| 1. Donor Receives Email Alert | 2. Donor Response Banner (Phone Hidden) |
| --- | --- |
| ![Donor Email Alert](./img/DonorReceiveMail.jpg) | ![Donor Response Prompt](./img/donorRenpond.jpg) |

| 3. Donor Accepts (Phone Unlocked) | 4. Seeker Sees Accepted Donor |
| --- | --- |
| ![After Donor Accepts](./img/afterDonorResponse.jpg) | ![Seeker Accepted Donor View](./img/FoundDonor.jpg) |

| 5. Request Fulfilled (`Blood received`) |
| --- |
| ![Request Fulfilled](./img/afterReceiveBlood.jpg) |

---

### 3. Profile, Incoming Alerts & Security
| Donor Profile & Settings | Incoming Donor Alerts |
| --- | --- |
| ![Profile Settings](./img/OwnProfileGetAndUpdate.jpg) | ![Incoming Alerts](./img/seekerAlert.jpg) |

| My Blood Requests | Change Password & Security |
| --- | --- |
| ![My Requests](./img/OwnRequest.jpg) | ![Change Password](./img/changeOwnPass.jpg) |

---

### 4. Authentication & Password Recovery
| Register | Login | Forgot / Reset Password |
| --- | --- | --- |
| ![Register](./img/register.jpg) | ![Login](./img/login.jpg) | ![Forgot and Reset Password](./img/forgotResetPass.jpg) |

---

## Project Docs
- [`PLAN.md`](./PLAN.md) — Problem, scope, build plan, cost & sales strategy
- [`DEVLOG.md`](./DEVLOG.md) — Roadblocks & fixes during development
- [`DEPLOY.md`](./DEPLOY.md) — Local & Vercel deployment guide
- [`CLAUDE.md`](./CLAUDE.md) — Project coding rules & AI guardrails
- [`prompts/`](./prompts) — Saved AI engineering prompts used to build the frontend
