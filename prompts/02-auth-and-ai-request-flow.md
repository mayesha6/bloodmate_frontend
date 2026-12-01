# Prompt 02: Auth Flows, Google OAuth, Redis OTP & AI Emergency Requests

## Role
Frontend Coder

## Prompt
```text
Context: BloodMate backend (/api/v1/auth, /api/v1/otp, /api/v1/ai, /api/v1/blood-request).
Task:
1. Build AuthShell and auth pages (/login, /register, /verify-otp, /forgot-password) supporting credentials login, Google OAuth 2.0, Cloudinary avatar upload, and single-use Redis OTP password reset.
2. Build /requests/new with Gemini AI natural-language extraction (POST /api/v1/ai/parse-request), manual entry fallback, and a confirmation step.
3. Build /requests/[id] with live status stepper (Waiting for donors → Donor accepted → Blood received), phone privacy gate, and direct Accept/Decline donor response banner.
Done when: Complete end-to-end auth and emergency request flows work against the backend API.
```

## Outcome
Implemented balanced 50/50 `AuthShell` (`1579408`, `cf30b37`, `ed38312`), AI request creation (`081180f`), and live tracking + donor response (`b360a03`).
