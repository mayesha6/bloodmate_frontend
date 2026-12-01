# DEVLOG.md — BloodMate Frontend

> Development roadblocks, debugging steps, and fixes during the 2-day **RSL Spark2Ship** build (`bloodmate_frontend`).

---

## Roadblock 1: Leaflet Map Container Crash in React 18 StrictMode & Tile Sizing
- **Roadblock:** Under Next.js + React 18 StrictMode (`dev`), Leaflet threw `"Map container is already initialized"` on component re-mounts, and the map occasionally rendered partially collapsed when the layout resized.
- **I tried:** Inspected the Leaflet wrapper component lifecycle and CSS sizing around the discovery map.
- **I fixed it by:** Cleaning up/guarding Leaflet initialization properly across StrictMode double-mounts (`366bcfb`) and triggering `invalidateSize()` with proper `SelectInput` Chevron alignment (`4acddb8`).

---

## Roadblock 2: Search Input Focus Loss & Limited Static Area Lists
- **Roadblock:** Typing in the Home and Admin search inputs caused cursor focus to drop on updates, and static area dropdowns were too limited for real-world locations.
- **I tried:** Checked how query states triggered list re-renders and replaced hardcoded area dropdown options.
- **I fixed it by:**
  - Separating raw input state from debounced API queries so search inputs never lose focus while typing (`cbe2448`).
  - Replacing static area dropdowns with live OpenStreetMap Nominatim location search (`0f5ff64`).

---

## Roadblock 3: Tailwind Class Overrides on Profile Header & Vercel Next.js Security Block
- **Roadblock:** Shared `Card` component's default `bg-white` overrode custom background classes on the Profile header (`5589439`), and Vercel deployment required upgrading Next.js past a security advisory (`abf40ae`).
- **I tried:** Audited `Card` `className` composition and verified compatible Next.js 15 patch releases.
- **I fixed it by:**
  - Fixing `Card` class precedence so custom background classes apply cleanly on the Profile header (`5589439`).
  - Upgrading Next.js to `15.5.29` (`abf40ae`), followed by widening `AuthShell` (`ed38312`) and adding a direct Accept/Decline donor banner on `/requests/[id]` (`b360a03`).

---

## Demo Day Story (Key Frontend Highlights)
1. **Smooth Map & Geo UX:** Real-time OpenStreetMap + Leaflet donor discovery paired with Nominatim live location search and debounced filters.
2. **AI-Assisted Emergency Flow:** Seekers paste plain-text messages, review Gemini-parsed fields, and track live status (`Waiting for donors → Donor accepted → Blood received`) with phone privacy protection.
3. **Production-Ready Next.js 15 UI:** Complete RBAC flows across Discovery (`/`), Auth/OTP, Donor Profile (`/profile`), Requests (`/requests/new`, `/requests/[id]`), and Admin Dashboard (`/admin`).
