# smart83-enhanced Repository Guide

## 📖 What is this repository?

**smart83-enhanced** is the production-ready, full-stack implementation of Smart83 - a job application platform for South African government roles (Z83 forms).

This repository contains:
- ✅ **Backend API** (Express.js + tRPC)
- ✅ **Web Frontend** (React 19 + Tailwind)
- ✅ **Admin Dashboard** (System management & support)
- ✅ **Database** (MySQL/TiDB with Drizzle ORM)
- ✅ **Authentication** (bcryptjs + JWT)
- ✅ **Analytics** (Job tracking, user metrics)
- ✅ **Production Middleware** (Rate limiting, CORS, logging)

---

## 🎯 Purpose

This is the **primary production deployment** for Smart83. It serves:

1. **Web Users** - Job discovery and application via web browser
2. **Mobile Users** - Backend API for the React Native mobile app
3. **Admins** - Dashboard for system management and user support
4. **Analytics** - Real-time job and user analytics

---

## 🏗️ Repository Structure

```
smart83-enhanced/
├── client/                          # React web frontend
│   ├── src/
│   │   ├── pages/                  # Page components
│   │   │   ├── Home.tsx            # Landing page
│   │   │   ├── JobDiscovery.tsx    # Job search & swipe
│   │   │   ├── AdminDashboard.tsx  # Admin panel
│   │   │   ├── Login.tsx           # Authentication
│   │   │   ├── SignUp.tsx          # Registration
│   │   │   └── ...
│   │   ├── components/             # Reusable UI components
│   │   │   ├── SwipeDeck.tsx       # Swipe-based job feed
│   │   │   ├── JobCard.tsx         # Job display card
│   │   │   ├── DashboardLayout.tsx # Admin layout
│   │   │   └── ...
│   │   ├── hooks/                  # Custom React hooks
│   │   │   ├── useJobFilters.ts    # Job filtering logic
│   │   │   ├── useSwipeEngine.ts   # Swipe gesture handling
│   │   │   └── ...
│   │   ├── lib/                    # Utilities
│   │   │   └── trpc.ts             # tRPC client setup
│   │   ├── contexts/               # React contexts
│   │   └── App.tsx                 # Main app component
│   ├── public/                     # Static assets
│   └── index.html                  # HTML entry point
│
├── server/                          # Express backend
│   ├── routers/                    # tRPC procedure definitions
│   │   ├── auth.ts                 # Authentication endpoints
│   │   ├── jobs.ts                 # Job discovery endpoints
│   │   ├── applications.ts         # Application tracking
│   │   ├── admin.ts                # Admin endpoints
│   │   ├── analytics.ts            # Analytics endpoints
│   │   └── ...
│   ├── services/                   # Business logic
│   │   ├── authService.ts          # User auth (bcryptjs + JWT)
│   │   ├── jobAggregator.ts        # Job data aggregation
│   │   ├── analyticsService.ts     # Analytics tracking
│   │   ├── z83Generator.ts         # Z83 form generation
│   │   └── ...
│   ├── db.ts                       # Database query helpers
│   ├── routers.ts                  # Main tRPC router
│   ├── storage.ts                  # S3 file storage
│   └── _core/                      # Framework internals
│       ├── context.ts              # tRPC context setup
│       ├── middleware.ts           # Express middleware
│       ├── oauth.ts                # OAuth integration
│       ├── llm.ts                  # LLM integration
│       └── ...
│
├── drizzle/                         # Database
│   ├── schema.ts                   # Database tables
│   ├── analytics-schema.ts         # Analytics tables
│   └── migrations/                 # SQL migrations
│
├── shared/                          # Shared code
│   └── constants.ts                # App constants
│
├── tests/                           # Test files
│   └── *.test.ts                   # Vitest tests
│
├── ARCHITECTURE.md                  # System architecture (4 repos)
├── REPO_GUIDE.md                    # This file
├── PRODUCTION.md                    # Deployment guide
├── README.md                        # Project README
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
└── vitest.config.ts                # Test config
```

---

## 🔗 How This Repo Connects to Others

### **Depends On:**
- **smart83-shared-types** - Imports shared TypeScript types and API contracts
  ```typescript
  import { Job, User, ApplicationStatus } from 'smart83-shared-types';
  ```

### **Used By:**
- **Smart83** (mobile app) - Calls this repo's tRPC backend API
  ```
  Mobile App → tRPC Client → smart83-enhanced Backend
  ```
- **smart83-frontend** (legacy web) - Should connect to this repo's API
  ```
  Legacy Frontend → Should call → smart83-enhanced Backend
  ```

### **Replaces:**
- **smart83-frontend** - This repo is the production version of the web frontend

---

## 🚀 Quick Start

### Installation
```bash
cd smart83-enhanced
pnpm install
```

### Development
```bash
# Start dev server (frontend + backend)
pnpm dev

# Run tests
pnpm test

# Type check
npx tsc --noEmit

# Format code
npx prettier --write .
```

### Database
```bash
# Generate migration
pnpm drizzle-kit generate

# Apply migration
# (Use webdev_execute_sql tool in Manus UI)
```

---

## 🔐 Authentication

### Master Admin Account
- **Email:** `ledwabaashley@outlook.com`
- **Password:** `New25!@#$`
- **Role:** Admin (full system access)

### How to Create Admin Account
1. Run seed script: `node seed-admin.mjs`
2. Admin can access dashboard at `/admin`
3. Admin can manage users, view analytics, toggle features

### User Registration/Login
1. User signs up with email + password
2. Password hashed with bcryptjs (10 salt rounds)
3. JWT token stored in HTTP-only cookie
4. All API calls include token in cookie
5. Backend validates token on each request

---

## 📊 Key Features

### 1. Job Discovery
- Real-time job aggregation from JSearch API
- Swipe-based interface for quick browsing
- Advanced filtering (location, salary, experience)
- Bookmark jobs for later

### 2. Job Applications
- One-click application with pre-filled profile
- Automatic Z83 form generation for government jobs
- Application tracking and history
- Status updates (applied, interviewed, rejected)

### 3. User Profile
- Canonical profile vault for reusable information
- Document storage and expiry tracking
- Z83 profile auto-fill
- Privacy and security settings

### 4. Admin Dashboard
- Real-time system analytics
- User management and support messaging
- Feature flag toggling
- Data export (JSON/CSV)
- System health monitoring

### 5. Analytics
- Job view tracking
- Swipe action tracking
- Application success rates
- User engagement metrics
- Popular jobs and employers

---

## 🧪 Testing

### Run All Tests
```bash
pnpm test
```

### Run Specific Test
```bash
pnpm test server/auth.logout.test.ts
```

### Test Coverage
- **49 tests passing** ✅
- **0 TypeScript errors** ✅
- **Unit tests** for all services
- **Integration tests** for API endpoints

### Key Test Files
- `server/auth.logout.test.ts` - Authentication tests
- `server/services.test.ts` - Service tests
- `server/services/analyticsService.test.ts` - Analytics tests
- `client/src/hooks/*.test.ts` - Hook tests

---

## 📈 Performance & Scalability

### Optimizations
- ✅ Database connection pooling
- ✅ Response caching with Redis
- ✅ Rate limiting (100 req/min per IP)
- ✅ Gzip compression
- ✅ Lazy loading on frontend
- ✅ Code splitting and tree-shaking

### Capacity
- **Current:** 10K+ monthly visitors (330/day)
- **Single server:** Can handle 50K+ visitors
- **With caching:** Can scale to 100K+ visitors

### Monitoring
- Error logging with console.error
- Request logging with timestamps
- Performance metrics in analytics
- Admin dashboard for system health

---

## 🛠️ Development Workflow

### Adding a New Feature

1. **Update Database Schema** (if needed)
   ```typescript
   // drizzle/schema.ts
   export const newTable = mysqlTable('new_table', {
     id: int().primaryKey().autoincrement(),
     // ... columns
   });
   ```

2. **Generate Migration**
   ```bash
   pnpm drizzle-kit generate
   ```

3. **Apply Migration**
   - Use Manus UI: Management → Database → Execute SQL

4. **Add Query Helper** (if needed)
   ```typescript
   // server/db.ts
   export async function getNewData(id: string) {
     const db = await getDb();
     return db.select().from(newTable).where(eq(newTable.id, id));
   }
   ```

5. **Add tRPC Endpoint**
   ```typescript
   // server/routers.ts
   newFeature: protectedProcedure
     .input(z.object({ id: z.string() }))
     .query(async ({ input }) => {
       return await getNewData(input.id);
     }),
   ```

6. **Add Frontend Component**
   ```typescript
   // client/src/pages/NewFeature.tsx
   export function NewFeature() {
     const { data } = trpc.newFeature.useQuery({ id: '123' });
     return <div>{/* UI */}</div>;
   }
   ```

7. **Add Tests**
   ```typescript
   // server/services/newService.test.ts
   describe('New Service', () => {
     it('should do something', () => {
       // test code
     });
   });
   ```

8. **Run Tests & Deploy**
   ```bash
   pnpm test
   pnpm dev
   ```

---

## 🚀 Deployment

### Prerequisites
- Master admin account created (see `seed-admin.mjs`)
- All tests passing (`pnpm test`)
- TypeScript clean (`npx tsc --noEmit`)
- No console.log statements in production code

### Deploy to Manus
1. Click "Publish" button in Manus UI
2. Select checkpoint to deploy
3. Wait for build to complete
4. Access at: `https://smart83-enhanced.manus.space`

### Environment Variables
All automatically injected by Manus:
- `DATABASE_URL` - MySQL connection
- `JWT_SECRET` - Session signing key
- `VITE_APP_ID` - OAuth app ID
- `BUILT_IN_FORGE_API_KEY` - LLM/Storage API key
- (See `server/_core/env.ts` for full list)

---

## 📚 Additional Documentation

- **ARCHITECTURE.md** - System architecture and 4 repos overview
- **PRODUCTION.md** - Deployment and production setup guide
- **README.md** - Project overview and tech stack
- **server/_core/env.ts** - Environment variables reference

---

## ❓ Common Questions

**Q: How do I add a new page?**  
A: Create `client/src/pages/NewPage.tsx`, add route in `App.tsx`, and call backend endpoints with tRPC.

**Q: How do I add a new API endpoint?**  
A: Add procedure in `server/routers.ts`, add tests, and call from frontend with `trpc.*.useQuery/useMutation`.

**Q: How do I manage users as admin?**  
A: Login with master account, go to `/admin`, use "Users" tab to view, edit, or delete users.

**Q: How do I export data?**  
A: Go to Admin Dashboard → Settings → Export, select data type and format (JSON/CSV).

**Q: How do I reset a user's password?**  
A: Admin Dashboard → Users → Find user → Click "Reset Password" (sends email link).

**Q: Can I use this with the mobile app?**  
A: Yes! The mobile app (Smart83) connects to this backend via tRPC. Just set the API URL.

---

## 📞 Support

For issues or questions:
1. Check ARCHITECTURE.md for system overview
2. Check PRODUCTION.md for deployment help
3. Review test files for usage examples
4. Check server/_core/ for framework details

---

**Last Updated:** April 20, 2026  
**Status:** Production Ready ✅  
**Maintained By:** Zenops-AI Development Team
