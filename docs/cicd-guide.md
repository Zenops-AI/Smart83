# Smart83 CI/CD Guide

This document outlines the automated pipeline for the Smart83 mobile application using GitHub Actions and Expo Application Services (EAS).

## 1. Pipeline Overview

The pipeline is divided into two main workflows:

### 1.1. Continuous Integration (CI)
- **Trigger:** Every Pull Request to `main` and every push to `main`.
- **Jobs:**
    - **Quality Check:** Runs `npm install`, `tsc` (Type Check), and `npm test` (Jest).
    - **Build Check:** Performs a dry-run build check for Android and iOS on merges to `main`.

### 1.2. Continuous Deployment (CD)
- **Trigger:** Manual trigger via GitHub Actions (`workflow_dispatch`).
- **Jobs:**
    - **Deploy:** Builds and submits the app to the Apple App Store and Google Play Store using EAS Build and Submit.

---

## 2. Required Secrets

To enable the full pipeline, the following secrets must be configured in the GitHub Repository Settings (**Settings > Secrets and variables > Actions**):

| Secret Name | Description |
| :--- | :--- |
| `EXPO_TOKEN` | Personal Access Token from Expo account for EAS authentication. |
| `SENTRY_AUTH_TOKEN` | Token for uploading source maps to Sentry (if applicable). |
| `APP_STORE_CONNECT_API_KEY` | Base64 encoded API key for Apple App Store submission. |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | JSON key for Google Play Store submission. |

---

## 3. Manual Deployment Process

1. Navigate to the **Actions** tab in the GitHub repository.
2. Select the **Smart83 CD (Deploy)** workflow.
3. Click **Run workflow**.
4. Select the target **Platform** (android, ios, or both) and the **Profile** (production or preview).
5. Click **Run workflow** to start the automated build and submission process.

---

## 4. Local Verification

Before pushing changes, developers should run the following commands locally to ensure the CI pipeline passes:

```bash
cd mobile
npm install
npx tsc --noEmit
npm test
```
