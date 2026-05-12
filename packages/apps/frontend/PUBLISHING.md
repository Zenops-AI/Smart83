# Smart83 Publishing & Deployment Guide

This guide provides step-by-step instructions for publishing the Smart83 platform to production.

## 1. Web Application (smart83-frontend)

The web application consists of a React frontend and a Node.js backend.

### Prerequisites
- A server with Node.js installed (e.g., AWS EC2, DigitalOcean Droplet, or Vercel/Railway).
- A MySQL database instance (e.g., AWS RDS or TiDB Cloud).
- S3-compatible storage for documents.

### Deployment Steps
1.  **Environment Variables**: Create a `.env` file on your server with the following:
    ```env
    DATABASE_URL=mysql://user:pass@host:port/db
    PORT=3000
    NODE_ENV=production
    # Add OAuth and S3 credentials here
    ```
2.  **Build**:
    ```bash
    pnpm install
    pnpm build
    ```
3.  **Database Migration**:
    ```bash
    pnpm db:push
    ```
4.  **Start Server**:
    ```bash
    pnpm start
    ```
    *Recommendation: Use a process manager like `pm2` to keep the server running.*

---

## 2. Mobile Application (Smart83/mobile)

The mobile app is built with Expo, making publishing straightforward.

### Prerequisites
- An [Expo Account](https://expo.dev/).
- [EAS CLI](https://docs.expo.dev/build/setup/) installed (`npm install -g eas-cli`).
- Apple Developer Program account (for iOS) or Google Play Console account (for Android).

### Deployment Steps
1.  **Configure EAS**:
    ```bash
    eas build:configure
    ```
2.  **Update API URL**: Ensure `src/services/apiClient.ts` points to your production web server URL.
3.  **Build for Production**:
    - **Android**: `eas build --platform android`
    - **iOS**: `eas build --platform ios`
4.  **Submit to Stores**:
    - **Android**: `eas submit --platform android`
    - **iOS**: `eas submit --platform ios`
5.  **OTA Updates**: To push small fixes without a full store resubmission:
    ```bash
    eas update --branch production
    ```

---

## 3. Post-Publishing Checklist
- [ ] Verify SSL certificates are active for the web domain.
- [ ] Test the "Outbox Pattern" sync between mobile and production backend.
- [ ] Ensure S3 bucket permissions allow the production server to upload/download documents.
- [ ] Monitor Sentry for any production-only crashes.

---

*Authored by Manus AI*
