# Smart83 Complete Architecture Overview

**Last Updated:** April 27, 2026  
**Project Status:** Production-Ready (Web), MVP-Ready (Mobile)  
**Deployment Target:** 10,000+ monthly visitors

---

## 🎯 Project Vision

Smart83 is a **job application platform for South African government and corporate roles**, specifically designed to eliminate friction in the Z83 form submission process. It allows candidates to swipe through jobs, auto-fill Z83 forms, and track applications—all with offline-first capabilities.

**Core Problem Solved:**
- Government job applications require Z83 forms (repetitive, time-consuming)
- Candidates apply to multiple jobs with same information
- No centralized vault for documents and profiles

**Smart83 Solution:**
- One canonical profile with all information
- Auto-fill Z83 forms with one click
- Swipe-based job discovery (like Tinder)
- Offline-first for poor network conditions
- Real-time application tracking

---

## 🏗️ System Architecture (High Level)

```
┌─────────────────────────────────────────────────────────────────┐
│                        END USERS                                │
├──────────────────┬──────────────────┬──────────────────────────┤
│   Web Browser    │   iOS App        │   Android App            │
│  (React 19)      │  (React Native)  │  (React Native)          │
└────────┬─────────┴────────┬─────────┴──────────────┬───────────┘
         │                  │                        │
         └──────────────────┼────────────────────────┘
                            │
                    ┌───────▼────────┐
                    │  tRPC API      │
                    │  (Express.js)  │
                    │  Port 3000     │
                    └───────┬────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
   ┌────▼────┐      ┌──────▼──────┐    ┌──────▼──────┐
   │ MySQL   │      │  AWS S3     │    │ Job APIs    │
   │Database │      │  Storage    │    │ (JSearch)   │
   └─────────┘      └─────────────┘    └─────────────┘
```

---

## 📦 Repository Structure

### 1. **smart83-enhanced** (Main Full-Stack App)
**Purpose:** Production-ready backend + web frontend  
**Language:** TypeScript  
**Framework:** Express.js + React 19 + tRPC  
**Status:** ✅ Complete and deployable

**Directory Structure:**
```
smart83-enhanced/
├── server/                          # Backend (Express.js + tRPC)
│   ├── _core/
│   │   ├── index.ts                # Server entry point
│   │   ├── context.ts              # tRPC context (auth, user)
│   │   ├── middleware.ts           # Rate limiting, CORS, logging
│   │   ├── auth.ts                 # Authentication logic
│   │   ├── llm.ts                  # LLM integration (Manus)
│   │   ├── voiceTranscription.ts   # Speech-to-text
│   │   ├── imageGeneration.ts      # Image generation
│   │   ├── map.ts                  # Google Maps integration
│   │   ├── notification.ts         # Push notifications
│   │   ├── env.ts                  # Environment variables
│   │   └── oauth.ts                # OAuth handling
│   ├── routers/
│   │   ├── auth.ts                 # Auth endpoints (login, register, logout)
│   │   ├── jobs.ts                 # Job search and filtering
│   │   ├── applications.ts         # Job applications
│   │   ├── documents.ts            # Document management
│   │   ├── messages.ts             # Messaging system
│   │   ├── analytics.ts            # Analytics tracking
│   │   ├── admin.ts                # Admin dashboard
│   │   └── bookmarks.ts            # Saved jobs
│   ├── services/
│   │   ├── authService.ts          # Real auth with bcryptjs
│   │   ├── jobAggregator.ts        # Multi-source job aggregation
│   │   ├── analyticsService.ts     # Analytics tracking
│   │   ├── z83Generator.ts         # Z83 PDF generation
│   │   ├── aiSuggestions.ts        # AI job recommendations
│   │   ├── i18n.ts                 # Internationalization
│   │   ├── offlineSync.ts          # Offline sync logic
│   │   └── jobDataFallback.ts      # Fallback job data (64 jobs)
│   ├── db.ts                        # Database query helpers
│   ├── routers.ts                   # Main tRPC router
│   └── storage.ts                   # S3 storage helpers
│
├── client/                          # Frontend (React 19)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx            # Landing page
│   │   │   ├── Login.tsx           # Login page
│   │   │   ├── SignUp.tsx          # Registration page
│   │   │   ├── JobDiscovery.tsx    # Main swipe interface
│   │   │   ├── Applications.tsx    # Application tracking
│   │   │   ├── SavedJobs.tsx       # Bookmarked jobs
│   │   │   ├── AdminDashboard.tsx  # Admin panel
│   │   │   ├── AnalyticsDashboard.tsx # User analytics
│   │   │   ├── DocumentManager.tsx # Z83 vault
│   │   │   └── Messages.tsx        # Chat interface
│   │   ├── components/
│   │   │   ├── SwipeDeck.tsx       # Swipe card stack
│   │   │   ├── JobCard.tsx         # Individual job card
│   │   │   ├── JobFilterPanel.tsx  # Filter UI
│   │   │   ├── DashboardLayout.tsx # Main layout
│   │   │   ├── AIChatBox.tsx       # AI chat
│   │   │   ├── Map.tsx             # Google Maps
│   │   │   └── ui/                 # shadcn/ui components
│   │   ├── lib/
│   │   │   ├── trpc.ts             # tRPC client config
│   │   │   ├── jobsApi.ts          # Job API client
│   │   │   └── hooks/              # Custom React hooks
│   │   ├── App.tsx                 # Main app with routing
│   │   ├── main.tsx                # React entry point
│   │   └── index.css               # Global styles
│   └── public/                      # Static assets
│
├── drizzle/                         # Database schema
│   ├── schema.ts                    # All table definitions
│   ├── migrations/                  # SQL migration files
│   └── 0001_*.sql                   # Migration SQL
│
├── shared/                          # Shared utilities
│   └── constants.ts                 # Shared constants
│
├── package.json                     # Dependencies
├── vite.config.ts                   # Vite config
├── tsconfig.json                    # TypeScript config
├── ARCHITECTURE.md                  # Architecture docs
├── PRODUCTION.md                    # Deployment guide
├── REPO_GUIDE.md                    # Repository guide
└── todo.md                          # Feature checklist
```

---

### 2. **smart83-frontend** (Web-Only Version)
**Purpose:** Lightweight web-only frontend  
**Language:** TypeScript + React 19  
**Status:** ⚠️ Legacy (superseded by smart83-enhanced)

**Use Case:** If you want just the web app without backend, use this. Otherwise, use smart83-enhanced.

---

### 3. **Smart83** (Mobile App - React Native)
**Purpose:** iOS and Android native apps  
**Language:** TypeScript + React Native (Expo)  
**Status:** ❌ Not yet implemented (README only)

**Will Include:**
- Offline-first job discovery
- Swipe-based application
- Z83 auto-fill
- Push notifications
- Biometric authentication

---

### 4. **smart83-shared-types** (Shared TypeScript Types)
**Purpose:** Shared type definitions between web and mobile  
**Language:** TypeScript  
**Status:** ✅ Exists but minimal

**Contains:**
- API response types
- Database model types
- Validation schemas (Zod)

---

## 🔄 Data Flow Architecture

### User Registration Flow
```
1. User fills signup form (email, password)
   ↓
2. Frontend validates (password strength, email format)
   ↓
3. Frontend sends to tRPC: trpc.auth.register.mutate()
   ↓
4. Backend validates again (security)
   ↓
5. Backend hashes password with bcryptjs (10 rounds)
   ↓
6. Backend creates user in MySQL database
   ↓
7. Backend creates JWT session token
   ↓
8. Backend returns session cookie (HTTP-only)
   ↓
9. Frontend redirects to job discovery
```

### Job Discovery Flow
```
1. User lands on JobDiscovery page
   ↓
2. Frontend calls: trpc.jobs.searchAll.useQuery()
   ↓
3. Backend checks cache (Redis - if available)
   ↓
4. If cache miss, backend calls JSearch API
   ↓
5. JSearch returns ~50 South African jobs
   ↓
6. Backend filters by user preferences
   ↓
7. Backend returns jobs to frontend
   ↓
8. Frontend renders SwipeDeck with JobCards
   ↓
9. User swipes right (like) or left (skip)
   ↓
10. Frontend records swipe in analytics
```

### Job Application Flow
```
1. User swipes right on job
   ↓
2. Frontend creates Intent (offline-first)
   ↓
3. Frontend saves to IndexedDB (local storage)
   ↓
4. Frontend adds to outbox queue
   ↓
5. Frontend shows "Applying..." UI
   ↓
6. When online, frontend syncs: trpc.applications.create.mutate()
   ↓
7. Backend validates application
   ↓
8. Backend generates Z83 PDF with user data
   ↓
9. Backend uploads PDF to S3
   ↓
10. Backend saves application record to MySQL
   ↓
11. Backend sends confirmation email (if configured)
   ↓
12. Frontend shows "Applied!" confirmation
```

### Z83 Auto-Fill Flow
```
1. User uploads Z83 form (PDF)
   ↓
2. Frontend sends to: trpc.documents.upload.mutate()
   ↓
3. Backend extracts text from PDF
   ↓
4. Backend uses LLM to parse Z83 fields
   ↓
5. Backend stores parsed data in database
   ↓
6. Backend uploads original PDF to S3
   ↓
7. When applying to job, backend pre-fills Z83
   ↓
8. Backend generates new PDF with user data
   ↓
9. User downloads or auto-submits
```

---

## 🗄️ Database Schema

### Core Tables

**users**
```sql
- id (PK)
- email (unique)
- password_hash (bcryptjs)
- full_name
- phone
- location
- skills (JSON array)
- role (admin | user)
- created_at
- updated_at
```

**jobs**
```sql
- id (PK)
- title
- company
- location
- salary_min
- salary_max
- employment_type (Full-time, Part-time, Contract, Temporary)
- description
- requirements
- z83_required (boolean)
- government_job (boolean)
- external_id (source tracking)
- source (JSearch, Indeed, LinkedIn, Scraper, Fallback)
- url
- posted_date
- created_at
```

**applications**
```sql
- id (PK)
- user_id (FK)
- job_id (FK)
- status (pending, submitted, rejected, accepted)
- z83_pdf_url (S3 link)
- cover_letter
- applied_at
- updated_at
```

**documents**
```sql
- id (PK)
- user_id (FK)
- type (z83, cv, certificate, etc)
- file_url (S3 link)
- file_key (S3 key)
- uploaded_at
- expires_at
```

**analytics_views**
```sql
- id (PK)
- user_id (FK)
- job_id (FK)
- viewed_at
```

**analytics_swipes**
```sql
- id (PK)
- user_id (FK)
- job_id (FK)
- direction (left | right)
- swiped_at
```

**bookmarks**
```sql
- id (PK)
- user_id (FK)
- job_id (FK)
- bookmarked_at
```

**messages**
```sql
- id (PK)
- conversation_id (FK)
- sender_id (FK)
- content
- sent_at
```

---

## 🔐 Authentication & Security

### Authentication Flow
```
1. User enters email + password
   ↓
2. Backend validates credentials
   ↓
3. Backend hashes provided password with bcryptjs
   ↓
4. Backend compares with stored hash
   ↓
5. If match: Backend generates JWT token
   ↓
6. Backend sets HTTP-only cookie with token
   ↓
7. Frontend stores session state in memory
   ↓
8. All subsequent requests include cookie
   ↓
9. Backend validates token in middleware
   ↓
10. If valid: Request proceeds, if invalid: 401 Unauthorized
```

### Security Layers
- **Password Hashing:** bcryptjs with 10 salt rounds
- **Session Tokens:** JWT with 24-hour expiration
- **HTTP-Only Cookies:** Prevents XSS attacks
- **CSRF Protection:** Token validation on state-changing requests
- **Rate Limiting:** 100 requests per minute per IP
- **SQL Injection Prevention:** Parameterized queries via Drizzle ORM
- **XSS Protection:** React's built-in escaping + Content Security Policy
- **CORS:** Configured to allow only trusted origins

---

## 🌐 API Architecture (tRPC)

### tRPC Router Structure
```
appRouter
├── auth
│   ├── register (POST) - Create new account
│   ├── login (POST) - Authenticate user
│   ├── logout (POST) - Destroy session
│   ├── me (GET) - Get current user
│   └── refreshToken (POST) - Refresh JWT
│
├── jobs
│   ├── searchAll (GET) - Get all jobs with filters
│   ├── getById (GET) - Get single job details
│   ├── search (GET) - Search jobs by query
│   ├── filter (GET) - Advanced filtering
│   └── trending (GET) - Trending jobs
│
├── applications
│   ├── create (POST) - Submit application
│   ├── list (GET) - Get user's applications
│   ├── getById (GET) - Get application details
│   ├── updateStatus (PATCH) - Update status
│   └── delete (DELETE) - Cancel application
│
├── documents
│   ├── upload (POST) - Upload document
│   ├── list (GET) - Get user's documents
│   ├── delete (DELETE) - Delete document
│   └── generateZ83 (POST) - Generate Z83 PDF
│
├── messages
│   ├── send (POST) - Send message
│   ├── list (GET) - Get conversation
│   └── markAsRead (PATCH) - Mark read
│
├── analytics
│   ├── trackView (POST) - Track job view
│   ├── trackSwipe (POST) - Track swipe
│   ├── trackApplication (POST) - Track application
│   ├── getDashboard (GET) - Get user analytics
│   └── getTrending (GET) - Get trending jobs
│
├── bookmarks
│   ├── add (POST) - Bookmark job
│   ├── remove (DELETE) - Remove bookmark
│   └── list (GET) - Get bookmarked jobs
│
└── admin
    ├── getUsers (GET) - List all users
    ├── updateUser (PATCH) - Update user
    ├── deleteUser (DELETE) - Delete user
    ├── getAnalytics (GET) - System analytics
    ├── sendMessage (POST) - Send support message
    ├── toggleFeature (PATCH) - Toggle feature flag
    └── exportData (GET) - Export system data
```

---

## 🔗 External Integrations

### Job Data Sources (Priority Order)
1. **JSearch API** ✅ (Active)
   - Real-time South African jobs
   - 50+ jobs per query
   - Free tier available
   - Fallback when others fail

2. **Python Scraper** ⚠️ (Planned)
   - Crawls DPSA circulars
   - Crawls provincial job portals
   - Scheduled daily ingestion
   - Parses Z83 requirements

3. **Indeed API** ❌ (Stubbed)
   - Via RapidAPI subscription
   - Would require paid plan
   - Deduplication needed

4. **LinkedIn** ❌ (Stubbed)
   - Web scraping or API
   - Terms of service concerns
   - Complex parsing

### Other Integrations
- **Manus Forge API** - LLM for AI suggestions, image generation, voice transcription
- **AWS S3** - Document storage (Z83 PDFs, CVs, certificates)
- **Google Maps** - Location-based job search
- **SendGrid/Mailgun** - Email notifications (not yet integrated)
- **Stripe** - Payment processing (not yet integrated)

---

## 📊 Analytics Architecture

### Tracking Events
```
Job View
├── user_id
├── job_id
├── timestamp
└── source (swipe, search, recommendation)

Job Swipe
├── user_id
├── job_id
├── direction (left | right)
└── timestamp

Application
├── user_id
├── job_id
├── timestamp
└── z83_used (boolean)

Bookmark
├── user_id
├── job_id
├── action (add | remove)
└── timestamp
```

### Analytics Dashboard Shows
- Total jobs viewed
- Swipe-through rate (views → applications)
- Most viewed jobs
- Most applied jobs
- Application success rate
- User engagement metrics
- Trending jobs by views/applications

---

## 🚀 Deployment Architecture

### Current Deployment (Manus Hosting)
```
┌──────────────────────────────────────┐
│     Manus Managed Platform           │
├──────────────────────────────────────┤
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Cloud Run (Express.js Server) │  │
│  │  - Auto-scaling                │  │
│  │  - Serverless                  │  │
│  │  - Port 3000                   │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  MySQL Database (TiDB)         │  │
│  │  - Managed backups             │  │
│  │  - Automatic scaling           │  │
│  │  - Connection pooling          │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  AWS S3 Storage                │  │
│  │  - Document storage            │  │
│  │  - PDF uploads                 │  │
│  │  - Public CDN                  │  │
│  └────────────────────────────────┘  │
│                                      │
│  ┌────────────────────────────────┐  │
│  │  Custom Domain                 │  │
│  │  - smart83.manus.space         │  │
│  │  - Or your own domain          │  │
│  └────────────────────────────────┘  │
│                                      │
└──────────────────────────────────────┘
```

### Environment Variables (Production)
```
DATABASE_URL=mysql://user:pass@host/db
JWT_SECRET=your-secret-key-here
JSEARCH_API_KEY=your-jsearch-key
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_S3_BUCKET=your-bucket-name
VITE_APP_ID=your-app-id
VITE_APP_TITLE=Smart83
VITE_APP_LOGO=https://...
```

---

## 📱 Mobile App Architecture (To Be Built)

### React Native Stack
```
Smart83 Mobile App
├── React Native (Expo)
├── TypeScript
├── Zustand (state management)
├── TanStack Query (server state)
├── React Native Reanimated (animations)
├── Gesture Handler (swipe detection)
├── Secure Store (token storage)
├── AsyncStorage (local state)
└── tRPC Client (API calls)
```

### Mobile Features
- Offline-first job discovery
- Swipe-based application
- Z83 auto-fill
- Push notifications
- Biometric authentication
- Background sync
- Document vault

### Deployment
- **iOS:** App Store (requires Apple Developer account)
- **Android:** Google Play Store (requires Google Play Developer account)
- **Build Tool:** Expo Application Services (EAS)
- **CI/CD:** GitHub Actions

---

## 🔄 Development Workflow

### Local Development
```bash
# Install dependencies
pnpm install

# Run dev server
pnpm dev

# Run tests
pnpm test

# Check TypeScript
npx tsc --noEmit

# Format code
pnpm prettier

# Lint code
pnpm lint
```

### Database Migrations
```bash
# Update schema in drizzle/schema.ts
# Generate migration
pnpm drizzle-kit generate

# Apply migration
# (Via Manus UI: Management → Database → Execute SQL)
```

### Deployment
```bash
# Create checkpoint
git add -A
git commit -m "Feature: ..."

# Push to GitHub
git push origin main

# Deploy via Manus UI
# (Click Publish button)
```

---

## 🎯 Key Design Decisions

### 1. Offline-First Architecture
**Why:** South Africa has unreliable internet in many areas  
**How:** IndexedDB for local storage, outbox pattern for sync  
**Benefit:** App works even without connection

### 2. tRPC Over REST
**Why:** Type-safe API, automatic type inference  
**How:** Single source of truth for API contracts  
**Benefit:** Fewer bugs, better DX

### 3. Swipe-Based UI
**Why:** Reduces friction, increases engagement  
**How:** React Native Reanimated for smooth animations  
**Benefit:** Users apply to more jobs faster

### 4. Z83 Auto-Fill
**Why:** Z83 forms are tedious and repetitive  
**How:** LLM parsing + PDF generation  
**Benefit:** Users can apply in seconds

### 5. Multi-Source Job Aggregation
**Why:** No single job board has all SA government jobs  
**How:** JSearch + Python scraper + fallback data  
**Benefit:** Comprehensive job coverage

---

## 📈 Scalability Considerations

### Current Capacity
- **Users:** 10,000+ monthly visitors
- **Requests:** 100 req/min per IP (rate limited)
- **Database:** Auto-scaling MySQL
- **Storage:** Unlimited S3

### Scaling Strategy
1. **Database:** Add read replicas for analytics queries
2. **Cache:** Add Redis for job listings
3. **CDN:** CloudFront for static assets
4. **Load Balancing:** Automatic via Cloud Run
5. **Monitoring:** Sentry for error tracking

### Performance Targets
- API response time: < 500ms
- Page load time: < 2s
- Swipe animation: 60 FPS
- Database query: < 100ms

---

## 🔮 Future Roadmap

### Phase 1 (Current)
- ✅ Job discovery and application
- ✅ Z83 auto-fill
- ✅ Analytics dashboard
- ✅ Admin panel

### Phase 2 (Next)
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Password reset flow
- [ ] Advanced job matching (AI)

### Phase 3 (Later)
- [ ] Employer dashboard
- [ ] Job posting platform
- [ ] Premium features
- [ ] Payment processing

### Phase 4 (Future)
- [ ] Video interviews
- [ ] Skills assessment
- [ ] Career coaching
- [ ] Job market insights

---

## 🤝 Team & Contributions

**Current Contributors:**
- Backend: Express.js + tRPC
- Frontend: React 19 + Tailwind
- Database: Drizzle ORM + MySQL
- DevOps: Manus managed hosting

**To Contribute:**
1. Clone the repo
2. Create feature branch
3. Make changes
4. Write tests
5. Submit PR

---

## 📞 Support & Questions

**Documentation:**
- Architecture: This file
- Deployment: PRODUCTION.md
- Repository: REPO_GUIDE.md
- Audit: AUDIT_AND_DEPLOYMENT.md

**Quick Links:**
- GitHub: https://github.com/Zenops-AI/smart83-enhanced
- Issues: GitHub Issues
- Discussions: GitHub Discussions

---

**Last Updated:** April 27, 2026  
**Next Review:** May 27, 2026  
**Status:** Production-Ready (Web), MVP-Ready (Mobile)
