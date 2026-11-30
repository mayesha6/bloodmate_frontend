# BloodMate Frontend

> **Every Drop Matters** — Next.js + Tailwind CSS + OpenStreetMap (Leaflet) frontend for BloodMate.

## Features
- **Nearby Donor Discovery (`/`):** Blood group filters, radius search, 90-day cooldown eligibility filter, interactive OpenStreetMap + Leaflet map, and direct email contact modal.
- **Auth & Redis OTP (`/login`, `/register`, `/verify-otp`, `/forgot-password`):** Credentials login, Google OAuth 2.0, Cloudinary avatar upload, and Redis-backed OTP verification & single-use password reset.
- **Emergency Requests & Gemini AI (`/requests/new`, `/requests/[id]`):** Natural-language AI extraction (`POST /ai/parse-request`), manual entry, confirmation step, live status stepper (`Waiting for donors` → `Donor accepted` → `Blood received`), and phone privacy gate.
- **Profile & Donor Controls (`/profile`):** Availability toggle, neighborhood-only privacy mode, incoming donor alerts (`I can donate` / `Not this time`), my requests, and change/set password.
- **Admin RBAC Dashboard (`/admin`):** KPI overview, flagged request safety moderation (`NEEDS_REVIEW`), and user/donor management.

## Run Locally
```bash
cp .env.example .env.local
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with the backend running on port `5000`.
