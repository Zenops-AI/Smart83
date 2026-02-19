# Smart83

[![build status](https://img.shields.io/badge/build-passing-brightgreen)](#) [![license](https://img.shields.io/badge/license-proprietary-lightgrey)](#)

Smart83 is a mobile-first, swipe-driven job application platform that eliminates friction, reduces costs, and standardises applications for candidates and employers — with first-class support for South African government jobs via Z83 auto-fill and extensibility to any application form.

This repository contains the candidate-facing mobile application, built for speed, offline resilience, and deterministic behaviour.

---

## 🚀 Quick Links

- **Documentation:** [Frontend Developer Documentation](./docs/frontend-guide.md)
- **CI/CD Guide:** [Automated Pipeline Documentation](./docs/cicd-guide.md)
- **Deployment:** [Deployment Guide](./mobile/DEPLOYMENT_GUIDE.md)
- **Project Summary:** [Phase 2 Completion Summary](./mobile/PROJECT_SUMMARY.md)

---

## 💡 Why Smart83?

Applying for jobs — especially government roles — is slow, repetitive, and expensive. Smart83 replaces repeated form filling, printing, scanning, and manual Z83 completion with:

- **One Canonical Profile:** A single source of truth for all applications.
- **Swipe-to-Apply:** A frictionless intent-based application process.
- **Automatic Form Generation:** Instant, accurate Z83 and custom form generation.
- **Structured Submissions:** Auditable and immutable application artifacts.

---

## 🏗️ Architecture & Core Services

The application is built with an **Offline-First** philosophy, ensuring a smooth experience even on poor networks.

### 1. Swipe Engine & Offline Queue
The core interaction is a swipe-based feed. A swipe right creates an **Intent**, which is queued in a local outbox and synchronized with the backend using an idempotent retry mechanism with **Exponential Backoff**.

### 2. Security & Persistence
- **Secure Storage:** Sensitive data like authentication tokens are stored in the device's native Keychain/Keystore via `expo-secure-store`.
- **Local State:** Non-sensitive state is persisted using `Zustand` and `AsyncStorage`.
- **Database Migrations:** A robust `MigrationService` handles schema versioning and data integrity across app updates.

### 3. Performance & Optimization
- **Memoization:** High-frequency components like `JobCard` are memoized to prevent unnecessary re-renders.
- **Native Acceleration:** Animations utilize GPU-accelerated rasterization for 60FPS performance.
- **Image Caching:** Background pre-fetching of assets ensures a lag-free visual experience.

### 4. Feature Management
- **Feature Flags:** Remote toggling of features with deterministic gradual rollout logic based on user IDs.

---

## 🛠️ Tech Stack

- **Framework:** React Native (Expo)
- **Language:** TypeScript
- **State Management:** Zustand (Local), TanStack Query (Server)
- **Animations:** React Native Reanimated + Gesture Handler
- **Security:** Expo Secure Store
- **CI/CD:** GitHub Actions + Expo Application Services (EAS)

---

## 📂 Repository Structure

```text
/mobile
  /src
    /components        # Reusable UI components (SwipeDeck, JobCard, etc.)
    /screens           # App screens (Feed, Profile, Applications)
    /services          # Core logic (API, Sync, FeatureFlags, Migrations)
    /store             # Global state management (Zustand)
    /utils             # Security, accessibility, and helpers
    /i18n              # Internationalization strings
  /docs                # Detailed technical documentation
```

---

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator or Android Emulator

### Installation
```bash
cd mobile
npm install
```

### Running the App
```bash
npx expo start
```

---

## 🧪 Quality Assurance

We maintain high code quality through automated checks:

- **Linting & Type Checking:** `npm run lint` / `npx tsc --noEmit`
- **Unit Testing:** `npm test`
- **CI/CD:** Every PR is automatically validated via GitHub Actions.

---

## 📜 License

Proprietary — All rights reserved. © 2026 Zenops-AI.
