# Smart83 Feature Roadmap

## Phase 1: Core Foundation (Current)
- [x] Swipe Engine with gesture detection
- [x] Job Discovery feed with filtering
- [x] Left sidebar navigation
- [x] Editable Z83 profile vault
- [x] Card hover effects with shadows
- [x] Offline-first with Outbox Pattern
- [x] Application tracking
- [x] Document vault

---

## Phase 2: Architectural Consolidation & Profile Completion
### Architectural Fixes (High Priority)
- [ ] **Unified API Layer (tRPC)**
  - Expose tRPC router from `smart83-frontend` to be consumable by `Smart83/mobile`
  - Replace `mockApiClient` in mobile with typed tRPC client
  - Share Zod schemas between Web and Mobile for consistent validation
- [ ] **URL-based Routing (Web)**
  - Migrate `App.tsx` from `useState` routing to `wouter`
  - Implement deep-linking support for job details and profile sections
- [ ] **Database Schema Expansion**
  - Implement `jobs`, `applications`, and `documents` tables in Drizzle
  - Migrate mock data to real database records

### Profile Validation & Completion
- [ ] **Real-time Field Validation**
  - ID number format validation (13 digits, checksum)
  - Email format validation with domain checks
  - Phone number format validation (+27 format)
  - Date of birth validation (age >= 18)
  - Work permit status conditional validation
  - Display inline error messages with red borders

- [ ] **Profile Completion Scoring**
  - Section-by-section completion percentage
  - Visual progress indicators per section
  - "Ready to Submit" badge when profile is 100% complete
  - Highlight missing required fields in red
  - Show estimated time to complete profile

- [ ] **Z83 Form Generation & Export**
  - Generate immutable Z83 PDF snapshot
  - Export profile as JSON for backend submission
  - Include declaration timestamp and IP address
  - Create application_snapshot for audit trail
  - One-click download of completed Z83

- [ ] **Declaration Section (Section H)**
  - Mandatory checkbox: "I declare that all information is complete and correct"
  - Timestamp capture on acceptance
  - IP address logging for compliance
  - Cannot proceed to submission without acceptance
  - Display declaration text from Z83 specification

### ID Number Intelligence
- [ ] **ID Number Parsing**
  - Auto-extract date of birth from ID number
  - Auto-detect gender from ID number
  - Auto-detect citizenship from ID number
  - Validate checksum digit
  - Show parsed information for user confirmation

- [ ] **ID Number Security**
  - Partial masking by default (850101 **** 083)
  - Reveal toggle with eye icon
  - No logging of full ID numbers
  - Secure local storage only

### Language Proficiency Matrix
- [ ] **Language Management**
  - Pre-populated list of South African languages
  - Add custom languages
  - Drag-to-reorder languages (mother tongue first)
  - Bulk import from template
  - Show language proficiency matrix preview

---

## Phase 3: Job Discovery & Matching
### Advanced Filtering
- [ ] **Employment Type Filter**
  - Government vs. Private sector toggle
  - Z83 Required / Not Required filter
  - Verified vs. Unverified positions
  - Full-time, Contract, Temporary options
  - Remote, Hybrid, On-site work arrangements

- [ ] **Eligibility Matching**
  - Show eligibility score for each job (0-100%)
  - Highlight missing qualifications
  - Show "You meet X of Y requirements"
  - Auto-flag jobs matching profile skills
  - Suggest profile improvements to increase eligibility

- [ ] **Saved Searches**
  - Save filter combinations as named searches
  - Quick-access menu in sidebar
  - Edit/delete saved searches
  - Set search alerts (email notifications)
  - Share saved searches with others

- [ ] **Search History**
  - Track recent searches
  - Show trending searches in your location
  - "Jobs similar to X" recommendations
  - Search analytics dashboard

### Job Details & Application Flow
- [ ] **Job Detail Modal**
  - Full job description with rich text
  - Required qualifications checklist
  - Salary breakdown (gross, net estimate)
  - Application deadline countdown
  - "Apply Now" vs "Save for Later" buttons
  - Share job link with others

- [ ] **Application Preview**
  - Show which Z83 sections will be submitted
  - Preview of profile data that will be sent
  - Confirm all required fields are complete
  - Show application fee (if any)
  - Final confirmation before submission

- [ ] **Bulk Actions**
  - Apply to multiple jobs at once
  - Save multiple jobs for later
  - Batch update filters across saved jobs

---

## Phase 4: Application Management
### Application Tracking
- [ ] **Rich Status Timeline**
  - Submitted → Received → Under Review → Shortlisted → Interviewed → Offered
  - Rejected → Reason for rejection
  - Action Required (missing documents, etc.)
  - Show date/time for each status change
  - Email notifications on status updates

- [ ] **Application Analytics**
  - Total applications submitted
  - Success rate (shortlisted / submitted)
  - Average time from submission to first response
  - Jobs by status breakdown (pie chart)
  - Employer response time comparison

- [ ] **Application Insights**
  - "You're in top 10 candidates" badge
  - Show how many people applied
  - Your ranking among applicants
  - Suggested next steps

- [ ] **Withdrawal & Reapplication**
  - Withdraw application with reason
  - Reapply to same job (if allowed)
  - Track reapplication history

### Document Management
- [ ] **Smart Document Verification**
  - Show document expiry dates
  - Alert when documents are expiring (30 days)
  - Suggest document updates
  - Version control for uploaded documents
  - Show which jobs require which documents

- [ ] **Document Templates**
  - Downloadable CV templates
  - Cover letter templates
  - Reference letter request form
  - Document checklist per job

- [ ] **Bulk Document Upload**
  - Drag-and-drop multiple files
  - Auto-categorize documents by type
  - Batch processing with progress bar

---

## Phase 5: User Experience & Accessibility
### Onboarding & Tutorials
- [ ] **Interactive Onboarding**
  - Welcome tour on first login
  - Step-by-step Z83 profile completion guide
  - Video tutorials for each section
  - Contextual help tooltips
  - "Skip" option for experienced users

- [ ] **Help & Support**
  - In-app FAQ section
  - Live chat support (if backend available)
  - Email support with ticket tracking
  - Knowledge base articles
  - Video tutorials library

### Accessibility
- [ ] **WCAG 2.1 AA Compliance**
  - Screen reader support
  - Keyboard navigation (Tab, Enter, Escape)
  - High contrast mode toggle
  - Font size adjustment
  - Dyslexia-friendly font option

- [ ] **Mobile Optimization**
  - Touch-friendly tap targets (48px minimum)
  - Swipe gestures for card navigation
  - Bottom sheet for filters on mobile
  - Responsive sidebar (collapse on mobile)
  - Mobile-optimized forms

- [ ] **Internationalization (i18n)**
  - Support for multiple languages
  - Right-to-left (RTL) support
  - Localized date/currency formats
  - Language switcher in settings

### Settings & Preferences
- [ ] **User Settings**
  - Email notification preferences
  - SMS notification preferences
  - Privacy settings (data sharing)
  - Account security (2FA, password change)
  - Data export/deletion (GDPR compliance)

- [ ] **Profile Settings**
  - Change email address
  - Update phone number
  - Privacy level (public/private profile)
  - Visibility to employers

---

## Phase 6: Intelligence & Automation
### AI-Powered Features
- [ ] **Profile Suggestions**
  - "You should add X qualification"
  - "Consider highlighting Y skill"
  - "Update Z experience description"
  - Tone and clarity improvements

- [ ] **Job Recommendations**
  - ML-based job matching
  - "Jobs similar to X you liked"
  - "Trending jobs in your field"
  - Personalized daily digest
  - Predictive success scoring

- [ ] **Cover Letter Generation**
  - Auto-generate cover letters from profile
  - Customize per job
  - Tone adjustment (formal, casual, etc.)
  - Grammar and spell check

- [ ] **Interview Preparation**
  - Common interview questions for role
  - Suggested answers based on profile
  - Video interview practice mode
  - Interview tips and best practices

### Automation
- [ ] **Auto-Apply Feature**
  - Set criteria for automatic applications
  - Daily auto-apply to matching jobs
  - Confirmation before submission
  - Disable/enable toggle

- [ ] **Smart Reminders**
  - Application deadline reminders
  - Document expiry reminders
  - Follow-up reminders
  - Interview preparation reminders

---

## Phase 7: Employer Integration
### Employer Portal Features
- [ ] **Employer Dashboard**
  - View applications received
  - Shortlist candidates
  - Send messages to candidates
  - Schedule interviews
  - Download candidate profiles

- [ ] **Candidate Messaging**
  - In-app messaging between employer and candidate
  - Message history
  - Read receipts
  - Typing indicators

- [ ] **Interview Scheduling**
  - Calendar integration
  - Automated interview invitations
  - Candidate availability slots
  - Video interview links (Zoom, Teams)
  - Interview reminders

---

## Phase 8: Advanced Features
### Analytics & Insights
- [ ] **Personal Analytics Dashboard**
  - Application submission trends
  - Response rate by employer
  - Time-to-response statistics
  - Success rate by job type
  - Salary trends in your field

- [ ] **Market Intelligence**
  - Average salary by location/role
  - In-demand skills in your area
  - Job market trends
  - Employer ratings and reviews

### Networking
- [ ] **Professional Network**
  - Connect with other job seekers
  - Share job opportunities
  - Referral tracking
  - Networking events calendar
  - Professional groups/communities

- [ ] **Referral Program**
  - Refer a friend feature
  - Track referral status
  - Rewards for successful referrals
  - Referral leaderboard

### Compliance & Audit
- [ ] **Application Audit Trail**
  - Track all changes to profile
  - Show submission timestamps
  - IP address logging
  - Device information
  - Immutable application snapshots

- [ ] **Compliance Reporting**
  - POPIA compliance (South African data protection)
  - Employment Equity reporting
  - Application statistics for compliance
  - Data retention policies

---

## Phase 9: Backend Integration (Requires web-db-user upgrade)
### API Integration
- [ ] **Backend Sync**
  - Real-time profile sync
  - Application submission API
  - Document upload to cloud storage (S3)
  - Push notifications
  - WebSocket for live updates

- [ ] **Authentication**
  - Manus OAuth integration
  - Email/password authentication
  - Social login (Google, LinkedIn)
  - Multi-factor authentication (2FA)
  - Session management

- [ ] **Database Features**
  - User accounts and profiles
  - Application history
  - Document storage
  - Search history
  - Saved searches

### Payment Processing (Stripe)
- [ ] **Premium Features**
  - Subscription tiers (Free, Pro, Premium)
  - Application fee handling
  - Resume review service
  - Interview coaching
  - Priority support

---

## Phase 10: Performance & Optimization
### Performance
- [ ] **Caching Strategy**
  - Service Worker for offline support
  - IndexedDB for local data persistence
  - Image lazy loading
  - Code splitting by route

- [ ] **Performance Monitoring**
  - Core Web Vitals tracking
  - Error tracking and reporting
  - User session analytics
  - Performance dashboard

### SEO & Discovery
- [ ] **SEO Optimization**
  - Meta tags for job listings
  - Structured data (Schema.org)
  - Sitemap generation
  - Open Graph for sharing
  - Canonical URLs

---

## Priority Matrix

### High Priority (MVP)
1. Profile validation & completion scoring
2. Z83 form generation & export
3. ID number parsing and security
4. Job detail modal
5. Application preview
6. Real-time status updates
7. Document expiry alerts
8. Mobile optimization

### Medium Priority
1. Saved searches
2. Employment type filters
3. Eligibility matching
4. Application analytics
5. Onboarding tour
6. Settings & preferences
7. Auto-apply feature
8. Interview scheduling

### Low Priority (Nice to Have)
1. AI-powered recommendations
2. Employer portal
3. Networking features
4. Market intelligence
5. Referral program
6. Premium features
7. Video interview practice

---

## Technical Considerations

### Frontend Stack
- React 19 with TypeScript
- Tailwind CSS 4 for styling
- Zustand for state management (Z-Stack)
- TanStack Query for server state
- Framer Motion for animations
- IndexedDB for local persistence
- Service Worker for offline support

### Backend Requirements (Future)
- Node.js/Express or similar
- PostgreSQL for user data
- S3 for document storage
- Redis for caching
- WebSocket for real-time updates
- Stripe for payments

### Security & Compliance
- POPIA (South African data protection)
- GDPR compliance
- PCI DSS for payment processing
- Data encryption at rest and in transit
- Regular security audits

---

## Success Metrics

- User retention rate (target: 70% after 30 days)
- Application submission rate (target: 5+ per user per week)
- Profile completion rate (target: 90% of users)
- Z83 generation success rate (target: 99%)
- Average time to complete profile (target: < 15 minutes)
- Customer support response time (target: < 2 hours)
- System uptime (target: 99.9%)
