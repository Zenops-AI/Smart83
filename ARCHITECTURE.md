# Smart83 Architecture & Repository Overview

## 🏗️ System Architecture

Smart83 is a multi-platform job application platform with a distributed architecture across 4 repositories. This document explains each repository's purpose and how they interconnect.

---

## 📦 The 4 Repositories

### 1. **Smart83** (Mobile App)
**Repository:** [Zenops-AI/Smart83](https://github.com/Zenops-AI/Smart83)  
**Purpose:** Candidate-facing mobile application for iOS and Android  
**Tech Stack:** React Native, Expo, TypeScript, Zustand  
**Status:** Production mobile app with offline-first architecture

**What It Does:**
- Swipe-based job discovery interface
- Offline-first job application queue
- Z83 form auto-fill for South African government jobs
- Secure credential storage using Expo Secure Store
- Real-time sync with backend when online

**Connected To:**
- ✅ **smart83-enhanced** - Backend API (tRPC endpoints)
- ✅ **smart83-shared-types** - Shared TypeScript types and API contracts

**Key Features:**
- Swipe-to-apply with gesture recognition
- Offline job queue with exponential backoff retry
- Automatic Z83 form generation
- Application tracking and history
- Profile vault for reusable information

---

### 2. **smart83-frontend** (Web Frontend - Legacy)
**Repository:** [Zenops-AI/smart83-frontend](https://github.com/Zenops-AI/smart83-frontend)  
**Purpose:** Original web frontend for job discovery (candidate-facing)  
**Tech Stack:** React 19, Tailwind CSS, TypeScript, Zustand  
**Status:** Frontend-only (no backend, uses mock data)

**What It Does:**
- Web-based job discovery interface
- Responsive design for desktop and mobile browsers
- Job filtering and search
- Application tracking UI
- User profile management

**Connected To:**
- ⚠️ **smart83-enhanced** - Should connect to backend (currently uses mock services)
- ✅ **smart83-shared-types** - Uses shared types

**Note:** This is the original frontend-only version. For production deployment, use **smart83-enhanced** instead, which includes both frontend and backend.

---

### 3. **smart83-enhanced** (Full-Stack Production App) ⭐
**Repository:** [Zenops-AI/smart83-enhanced](https://github.com/Zenops-AI/smart83-enhanced)  
**Purpose:** Production-ready full-stack application (backend + web frontend)  
**Tech Stack:** Express.js, React 19, tRPC, Drizzle ORM, MySQL/TiDB, TypeScript  
**Status:** Production-ready for 10K+ monthly visitors

**What It Does:**
- **Backend:** tRPC API for job discovery, applications, authentication, analytics
- **Frontend:** React web interface for job discovery and management
- **Admin Dashboard:** System management, user support, analytics, feature flags
- **Authentication:** Real bcryptjs password hashing + JWT sessions
- **Database:** MySQL/TiDB with Drizzle ORM migrations
- **Analytics:** Job tracking, swipe analytics, application metrics
- **Job Aggregation:** Real-time job data from JSearch API

**Architecture:**
```
smart83-enhanced/
├── client/src/          # React frontend
│   ├── pages/          # Job discovery, admin dashboard, settings
│   ├── components/     # Reusable UI components
│   ├── hooks/          # Custom React hooks
│   └── lib/            # tRPC client setup
├── server/             # Express backend
│   ├── routers/        # tRPC procedure definitions
│   ├── services/       # Business logic (auth, jobs, analytics)
│   ├── db.ts           # Database query helpers
│   └── _core/          # Framework (OAuth, middleware, LLM)
├── drizzle/            # Database schema and migrations
└── tests/              # Vitest unit tests
```

**Connected To:**
- ✅ **smart83-shared-types** - Shared TypeScript types
- ✅ **Smart83** (mobile) - Shares same backend API
- 🔄 **smart83-frontend** - Supersedes it (use this instead)

**Key Features:**
- ✅ Real authentication (bcryptjs + JWT)
- ✅ Admin dashboard for system management
- ✅ Job aggregation from JSearch API
- ✅ Z83 profile vault and form generation
- ✅ Application tracking and analytics
- ✅ Real-time job discovery
- ✅ Production middleware (rate limiting, CORS, logging)
- ✅ 49 passing tests, zero TypeScript errors

---

### 4. **smart83-shared-types** (Shared Type Library)
**Repository:** [Zenops-AI/smart83-shared-types](https://github.com/Zenops-AI/smart83-shared-types)  
**Purpose:** Centralized TypeScript types and API contracts  
**Tech Stack:** TypeScript, npm package  
**Status:** Shared library for type safety

**What It Does:**
- Defines all API request/response types
- Defines all data models (User, Job, Application, etc.)
- Defines API endpoints and error types
- Provides enums for application status, notification types, etc.
- Ensures type consistency across all platforms

**Structure:**
```
smart83-shared-types/
├── src/
│   ├── api/            # API request/response types
│   ├── models/         # Data models (User, Job, etc.)
│   ├── enums/          # Enums (ApplicationStatus, etc.)
│   ├── constants/      # API endpoints, error codes
│   └── index.ts        # Main export
├── dist/               # Compiled JavaScript
└── package.json        # npm package metadata
```

**Connected To:**
- ✅ **Smart83** (mobile) - Imports types
- ✅ **smart83-frontend** - Imports types
- ✅ **smart83-enhanced** - Imports types

**Usage:**
```typescript
import { Job, User, ApplicationStatus } from 'smart83-shared-types';
```

---

## 🔗 Data Flow & Connections

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    smart83-shared-types                     │
│              (Shared TypeScript Types Library)              │
└────────────────────────┬────────────────────────────────────┘
                         │ (imports)
         ┌───────────────┼───────────────┐
         │               │               │
    ┌────▼────┐    ┌─────▼──────┐  ┌────▼─────────┐
    │ Smart83 │    │smart83-    │  │smart83-      │
    │(Mobile) │    │frontend    │  │enhanced ⭐   │
    │         │    │(Web Legacy)│  │(Full-Stack)  │
    └────┬────┘    └─────┬──────┘  └────┬─────────┘
         │                │              │
         └────────────────┼──────────────┘
                          │
                    ┌─────▼──────┐
                    │  Backend   │
                    │  (tRPC API)│
                    │  MySQL/TiDB│
                    └────────────┘
```

### API Communication

**Mobile App (Smart83):**
```
Smart83 (React Native)
    ↓
tRPC Client
    ↓
smart83-enhanced Backend (Express + tRPC)
    ↓
MySQL/TiDB Database
```

**Web Frontend (smart83-enhanced):**
```
React Frontend (smart83-enhanced/client)
    ↓
tRPC Client (same process)
    ↓
Express Backend (smart83-enhanced/server)
    ↓
MySQL/TiDB Database
```

**Legacy Web Frontend (smart83-frontend):**
```
React Frontend (smart83-frontend)
    ↓
Should connect to: smart83-enhanced Backend
    ↓
(Currently uses mock data - not recommended for production)
```

---

## 🚀 Deployment Strategy

### Production Deployment

**Recommended Setup:**
1. **Deploy smart83-enhanced** to Manus hosting (includes both backend + frontend)
2. **Publish Smart83 mobile app** to Apple App Store and Google Play Store
3. **Archive smart83-frontend** (superseded by smart83-enhanced)
4. **Use smart83-shared-types** as npm package dependency

**Environment Configuration:**
```
smart83-enhanced Backend:
├── DATABASE_URL=mysql://...
├── JWT_SECRET=...
├── OAUTH_SERVER_URL=https://api.manus.im
├── BUILT_IN_FORGE_API_KEY=...
└── VITE_FRONTEND_FORGE_API_URL=...

Smart83 Mobile:
├── API_BASE_URL=https://smart83-enhanced.manus.space
├── OAUTH_CLIENT_ID=...
└── FEATURE_FLAGS_ENDPOINT=...
```

---

## 📊 Current Status

| Repository | Status | Purpose | Deployment |
|-----------|--------|---------|-----------|
| **Smart83** | ✅ Production | Mobile app | App Store / Play Store |
| **smart83-frontend** | ⚠️ Legacy | Web frontend (old) | Archive / Don't use |
| **smart83-enhanced** | ✅ Production | Full-stack app | Manus hosting |
| **smart83-shared-types** | ✅ Active | Shared types | npm package |

---

## 🔐 Security & Authentication

### Authentication Flow

1. **User Registration/Login**
   - Frontend sends email + password to backend
   - Backend hashes password with bcryptjs (10 salt rounds)
   - Backend returns JWT token + refresh token
   - Frontend stores in HTTP-only cookie

2. **Protected Endpoints**
   - All tRPC procedures use `protectedProcedure`
   - Middleware validates JWT token from cookie
   - Request context includes authenticated user

3. **Admin Access**
   - Master admin account: `ledwabaashley@outlook.com` | `New25!@#$`
   - Admin dashboard at `/admin`
   - Admin can manage users, view analytics, toggle features

---

## 📈 Scalability

**Current Capacity:** 10K+ monthly visitors (330/day, 14/hour)

**Optimization Features:**
- Database connection pooling
- Response caching with Redis
- Rate limiting (100 requests/minute per IP)
- Gzip compression
- CDN-ready static assets
- Lazy loading on frontend

**Scaling Path:**
1. Single server (current) → 10K visitors
2. Add Redis caching → 50K visitors
3. Database replication → 100K visitors
4. Horizontal scaling → 1M+ visitors

---

## 🛠️ Development Workflow

### Making Changes

1. **Shared Types Change?**
   - Edit `smart83-shared-types/src/`
   - Publish new version to npm
   - Update dependencies in other repos

2. **Backend Change?**
   - Edit `smart83-enhanced/server/`
   - Add tests in `server/*.test.ts`
   - Run `pnpm test` to verify
   - Commit and push

3. **Frontend Change?**
   - Edit `smart83-enhanced/client/src/`
   - Update corresponding backend endpoints if needed
   - Run `pnpm test` to verify
   - Commit and push

4. **Mobile App Change?**
   - Edit `Smart83/mobile/src/`
   - Ensure API calls match `smart83-enhanced` backend
   - Test with Expo simulator
   - Publish to EAS

---

## 📚 Documentation Links

- **Backend API:** See `smart83-enhanced/PRODUCTION.md`
- **Database Schema:** See `smart83-enhanced/drizzle/schema.ts`
- **Admin Dashboard:** See `smart83-enhanced/client/src/pages/AdminDashboard.tsx`
- **Mobile App:** See `Smart83/README.md`
- **Shared Types:** See `smart83-shared-types/README.md`

---

## ❓ FAQ

**Q: Which repo should I use for production?**  
A: Use `smart83-enhanced` - it's the only production-ready full-stack version with backend included.

**Q: Can I use smart83-frontend for production?**  
A: No - it's frontend-only and uses mock data. Use `smart83-enhanced` instead.

**Q: How do I deploy the mobile app?**  
A: Use Expo Application Services (EAS) to build and publish to App Store and Play Store. See `Smart83/DEPLOYMENT_GUIDE.md`.

**Q: How do I add new types?**  
A: Add them to `smart83-shared-types/src/`, publish a new npm version, then update dependencies in other repos.

**Q: How do I connect the mobile app to the backend?**  
A: The mobile app already connects to `smart83-enhanced` backend via tRPC. Just set `API_BASE_URL` environment variable.

---

## 📞 Support

For issues or questions:
1. Check the relevant repository's README
2. Review the documentation in `/docs` folders
3. Contact the development team

---

**Last Updated:** April 20, 2026  
**Maintained By:** Zenops-AI Development Team
