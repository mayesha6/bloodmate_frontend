# Prompt 01: Donor Discovery UI, UI Primitives & OpenStreetMap (Leaflet)

## Role
Architect & Frontend Coder

## Prompt
```text
Context: Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS, Leaflet / react-leaflet, lucide-react.
Task:
1. Build reusable UI primitives and navigation shell for BloodMate.
2. Implement the Home page (/) with blood-group filters, radius search, 90-day cooldown eligibility toggle, interactive OpenStreetMap + Leaflet donor map, and direct email contact modal.
3. Replace static area lists with live OpenStreetMap Nominatim autocomplete search and add debounced filtering that preserves search input focus.
Done when: Typecheck (tsc --noEmit), ESLint (next lint), and Leaflet SSR/StrictMode rendering run without errors.
```

## Outcome
Shipped `/` donor discovery with Leaflet map, Nominatim search, and debounced queries (`b27898d`, `366bcfb`, `0f5ff64`, `cbe2448`).
