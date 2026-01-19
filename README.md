# Smart83

[![build status](https://img.shields.io/badge/build-passing-brightgreen)](#) [![license](https://img.shields.io/badge/license-proprietary-lightgrey)](#)

Smart83 is a mobile-first, swipe-driven job application platform that eliminates friction, reduces costs, and standardises applications for candidates and employers — with first-class support for South African government jobs via Z83 auto-fill and extensibility to any application form.

This repository contains the candidate-facing mobile application, built for speed, offline resilience, and deterministic behaviour.

---

## Quick links

- Docs: [Frontend Developer Documentation](./docs/frontend-responsibilities.md)  
- Backend docs: ./docs/backend.md (placeholder)  
- Contributing: ./CONTRIBUTING.md (placeholder)  
- Code owners: ./.github/CODEOWNERS (optional)

---

## Why Smart83

Applying for jobs — especially government roles — is slow, repetitive, and expensive.

Smart83 replaces:

- Repeated form filling
- Printing, scanning, emailing
- Manual Z83 completion

With:

- One canonical profile
- Swipe-to-apply intent
- Automatic form generation
- Structured, auditable submissions

---

## Core principles

- Swipe = Commit — a swipe right authorises an application.  
- Zero friction — no forced signup, no blocking spinners.  
- Offline first — works on low-end devices and poor networks.  
- Deterministic — same input always produces the same output.  
- Backend-enforced security — frontend does not grant access.

---

## App architecture (high level)

```
Candidate Intent (Swipe)
        ↓
Offline Queue (Local)
        ↓
Backend Validation & Autofill
        ↓
Immutable Application Submission
        ↓
Employer Review & Status Updates
```

---

## Key features

- Swipe-based job discovery and one-click applications  
- Canonical profile & document vault  
- Z83 auto-fill for government jobs (template-based)  
- Offline queueing with background sync and idempotent retries  
- Application tracking with realtime updates

---

## Tech stack (frontend)

- React Native (Expo)
- TypeScript
- TanStack Query (server state)
- Zustand (local/global state)
- Reanimated + Gesture Handler (swipe UX)
- SQLite / AsyncStorage (offline persistence)

Backend: Supabase (Postgres, Auth, Storage), RLS, and Edge Functions.

---

## Repository structure

```
/src
  /components        # Reusable UI components
  /screens           # App screens
  /services          # API, uploads, realtime, offline queue
  /store             # Session, sync, profile state
  /utils             # Helpers and formatters
  /assets            # Icons, fonts
```

---

## Developer concepts (short)

- Swipe engine: feed is a queue; swipe advances UI; network reconciliation runs in background.  
- Offline queue: persist swipe intents locally; retry when online; events must be idempotent.  
- Canonical profile: single source of truth used for all auto-fills.  
- Form autofill engine: template-based (Z83 = Template v1), produces immutable submission artifacts.

See docs/frontend-responsibilities.md for full details, diagrams, and payload examples.

---

## Non-negotiable rules

- Swipe Right must never block UI.  
- Never re-prompt confirmed fields.  
- Never re-upload documents unnecessarily.  
- Never log PII or permanent document URLs.  
- Never bypass backend validation.

---

## Environment setup

Prerequisites: Node.js 18+, Expo CLI, Yarn or npm

Install:

```bash
npm install
# or
yarn install
```

Run (development):

```bash
expo start
```

---

## Contribution

- Use feature branches.  
- PRs require review.  
- Keep payloads minimal and respect offline-first design.  
- Add/update docs in /docs when you change UX or architecture.

---

## License

Proprietary — All rights reserved.

---

## Questions / Help

Read the frontend and backend developer documentation first. If something is unclear after that, open an issue or contact the maintainers listed in CODEOWNERS.