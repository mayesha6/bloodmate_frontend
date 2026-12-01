# PLAN.md — BloodMate (Frontend)

**Project Name:** BloodMate  
**Tagline:** Every Drop Matters  
**One-Line Summary:** BloodMate connects people who urgently need blood with nearby, eligible donors by blood group and location—replacing slow, scattered manual searches.

---

## 1. The Problem
When someone needs blood urgently, families still rely on posting in Facebook groups and calling personal contacts one by one to find a matching, nearby, eligible donor. Posts get buried, eligibility/location matching is manual, and every failed lead wastes critical hours.

## 2. What Exists Today (and Where It Falls Short)
| Existing Option | How People Use It | Main Gap / Limitation |
|---|---|---|
| **Facebook Groups & Pages** | Post urgent requests and wait for comments | Unstructured, buried quickly, no blood-group/distance filtering or tracking |
| **Personal Networks (Calls/WhatsApp)** | Call friends and relatives one by one | Small reach, slow manual follow-up |
| **Manual Donor Lists / Spreadsheets** | Static club notebooks/sheets | Outdated availability/eligibility, no proximity matching |

## 3. Solution & Frontend Scope
This repository (`bloodmate_frontend`) delivers the user-facing Next.js application:
1. **Donor Discovery & Map (`/`):** Blood-group & radius filters, 90-day cooldown eligibility filter, OpenStreetMap + Leaflet map, Nominatim location search, and email contact modal.
2. **Auth & Redis OTP (`/login`, `/register`, `/verify-otp`, `/forgot-password`):** Credentials, Google OAuth 2.0, Cloudinary avatar upload, and OTP verification/reset.
3. **AI Emergency Requests (`/requests/new`, `/requests/[id]`):** Natural-language AI extraction (`POST /ai/parse-request`), confirmation form, live status stepper, phone privacy gate, and direct Accept/Decline banner.
4. **Donor Controls (`/profile`) & Admin RBAC Dashboard (`/admin`):** Availability & privacy toggles, incoming alerts, KPI metrics, and `NEEDS_REVIEW` moderation.

## 4. Development & AI Workflow
- **Architect:** Defines user flows, route structure, and API contracts.
- **Coder:** Builds Next.js App Router pages, TypeScript types, and Leaflet map integration.
- **Reviewer:** Audits UI bugs (StrictMode Leaflet re-init, Tailwind precedence, focus loss) and Next.js security patches.
- **Tester:** Verifies `typecheck`, `lint`, `build`, and live end-to-end Demo Day user journeys.
- **Writer:** Maintains `README.md`, `DEPLOY.md`, `DEVLOG.md`, and `prompts/`.

## 5. Deployment Plan & Estimated Cost
- **Demo / Dev Phase:** Vercel (`bloodmate-frontend.vercel.app`) + OpenStreetMap + Leaflet → **৳0 / month**.
- **Production Phase:** Included in overall BloodMate VPS/hosting plan (≈ **৳1,900–2,300 / month** combined with backend & SMTP/Gemini services).

## 6. Sales & Growth Plan
- Free forever for blood seekers and individual voluntary donors.
- Initial rollout via university blood donation clubs and neighborhood clinics/hospitals.
- Future institutional B2B dashboard/priority coordination tier for hospitals and blood banks.
