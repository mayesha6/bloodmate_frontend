# DEPLOY.md — BloodMate Frontend Deployment Guide

## 1. Local Development

### Prerequisites
- Node.js `>= 20.0.0`, npm `>= 10.0.0`
- Running BloodMate Backend API (default: `http://localhost:5000/api/v1`)

### Setup & Run
```bash
cp .env.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
npm install
npm run dev       # Port 3000
```

---

## 2. Vercel Deployment

1. Import `https://github.com/mayesha6/bloodmate_frontend` into Vercel.
2. Configure Environment Variable in Vercel Project Settings:
   - `NEXT_PUBLIC_API_URL=https://bloodmate-backend.vercel.app/api/v1`
3. Deploy — Next.js `15.5.29` builds automatically via `npm run build`.
4. Ensure backend `FRONTEND_URL` and Google OAuth Authorized JavaScript Origins include `https://bloodmate-frontend.vercel.app`.

---

## 3. Verification Commands
```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
npm run build       # next build
```
