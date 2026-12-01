# CLAUDE.md — BloodMate Frontend Rules

## Project Overview
- **Name:** BloodMate Frontend (*Every Drop Matters*)
- **Goal:** Next.js App Router web app for nearby blood donor discovery (OpenStreetMap + Leaflet), Gemini-assisted emergency requests, donor profile controls, and Admin RBAC moderation.
- **Stack:** Next.js (`15.5.29`), React `18.3.1`, TypeScript, Tailwind CSS, Leaflet (`leaflet`, `react-leaflet`), `lucide-react`.

## Coding Rules
1. Keep pages organized under `src/app/` and shared UI/API helpers under `src/components/`, `src/context/`, `src/lib/`, `src/types/`.
2. Read the API base URL strictly from `process.env.NEXT_PUBLIC_API_URL`—never hardcode secrets or production tokens.
3. Guard Leaflet/browser-only map components from SSR (`dynamic(..., { ssr: false })`) and React 18 StrictMode double-init errors.
4. Keep search inputs responsive by debouncing API calls without unmounting inputs or dropping focus.
5. Respect backend RBAC & privacy rules (never display hidden donor phone numbers until request acceptance).

## What AI Must Not Do
- Never expose backend secrets or private keys in client-side `NEXT_PUBLIC_*` variables.
- Never silently swallow API validation/auth errors; surface clear messages in the UI.
- Never claim `build`, `lint`, or `typecheck` passed without running them after edits.
