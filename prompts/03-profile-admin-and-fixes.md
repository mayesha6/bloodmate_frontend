# Prompt 03: Donor Profile, Admin RBAC Dashboard & Polish Fixes

## Role
Reviewer & Bug Fixer

## Prompt
```text
Context: BloodMate frontend (/profile, /admin) and Vercel deployment readiness.
Task:
1. Build /profile with donor availability toggle, neighborhood-only privacy mode, incoming donor alerts (I can donate / Not this time), my requests, and change/set password tabs.
2. Build /admin with RBAC protection, KPI overview, NEEDS_REVIEW flagged request moderation, and user/donor management.
3. Fix UI bugs (Card bg-white overriding Profile header background, Leaflet StrictMode re-init, SelectInput spacing) and keep Next.js patched for Vercel deployment.
Done when: npm run typecheck, npm run lint, and npm run build pass cleanly for Vercel production.
```

## Outcome
Delivered `/profile` (`d63821e`), `/admin` (`410368f`), UI bug fixes (`5589439`, `4acddb8`), and patched Next.js `15.5.29` (`abf40ae`).
