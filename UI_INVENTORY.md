# Smart83 Enhanced - UI & Landing Page Inventory

## Summary
**Total Pages: 12 main pages + 5 component-based sections**  
**Total Stakeholders: 4 (Job Seekers, Employers, Admins, Government)**

---

## 1. PUBLIC PAGES (No Login Required)

### 1.1 Home / Landing Page
- **File:** `client/src/pages/Home.tsx`
- **Route:** `/` or `/home`
- **Stakeholder:** Job Seekers, Visitors
- **Purpose:** Landing page, feature overview, call-to-action
- **Features:**
  - Hero section with value proposition
  - Feature highlights
  - Call-to-action buttons (Sign Up, Login)
  - Social proof/testimonials
  - FAQ section

### 1.2 Login Page
- **File:** `client/src/pages/Login.tsx`
- **Route:** `/login`
- **Stakeholder:** Existing Users (Job Seekers, Employers, Admins)
- **Purpose:** Manus OAuth authentication
- **Features:**
  - Manus OAuth login button
  - Email/password option (if configured)
  - "Forgot password" link
  - "Sign up" redirect

### 1.3 Sign Up Page
- **File:** `client/src/pages/SignUp.tsx`
- **Route:** `/signup`
- **Stakeholder:** New Job Seekers
- **Purpose:** User registration
- **Features:**
  - Registration form (email, password, name)
  - Terms & Conditions acceptance
  - Privacy policy link
  - Login redirect for existing users

### 1.4 Security & Privacy Page
- **File:** `client/src/pages/SecurityPrivacy.tsx`
- **Route:** `/security`
- **Stakeholder:** All Users (compliance)
- **Purpose:** Legal and security information
- **Features:**
  - Privacy policy
  - Data protection information
  - Security practices
  - GDPR/POPIA compliance info
  - Cookie policy

### 1.5 Support & Help Page
- **File:** `client/src/pages/SupportHelp.tsx`
- **Route:** `/support`
- **Stakeholder:** All Users
- **Purpose:** Customer support resources
- **Features:**
  - FAQ section
  - Contact form
  - Help articles
  - Troubleshooting guides
  - Live chat (optional)

### 1.6 Not Found Page
- **File:** `client/src/pages/NotFound.tsx`
- **Route:** `/*` (catch-all)
- **Stakeholder:** All Users
- **Purpose:** Handle invalid routes
- **Features:**
  - 404 error message
  - Navigation back to home
  - Suggested links

---

## 2. AUTHENTICATED PAGES (Login Required)

### 2.1 Job Discovery / Main Dashboard
- **File:** `client/src/pages/JobDiscovery.tsx`
- **Route:** `/discovery` (default after login)
- **Stakeholder:** Job Seekers (Primary)
- **Purpose:** Core job search and discovery experience
- **Features:**
  - Job search bar (title, location, remote filter)
  - Job listing cards with:
    - Job title, company, location
    - Salary range (if available)
    - Quick apply button
    - Save/bookmark button
    - Job details modal
  - Filters (job type, experience level, salary range)
  - Sort options (relevance, date posted, salary)
  - Pagination
  - No results handling

### 2.2 Saved Jobs / Bookmarks
- **File:** Part of main app (sidebar navigation)
- **Route:** `/saved-jobs`
- **Stakeholder:** Job Seekers
- **Purpose:** View and manage bookmarked jobs
- **Features:**
  - List of saved jobs
  - Remove from saved
  - Quick apply from saved
  - Filter by date saved
  - Search within saved jobs

### 2.3 Job Applications Tracker
- **File:** `client/src/components/ApplicationTracker.tsx`
- **Route:** `/applications`
- **Stakeholder:** Job Seekers
- **Purpose:** Track job applications and follow-ups
- **Features:**
  - Application history table
  - Status tracking (applied, shortlisted, interviewed, rejected, offered)
  - Timeline view
  - Notes per application
  - Follow-up reminders
  - Export applications

### 2.4 User Profile / Settings
- **File:** `client/src/pages/Settings.tsx`
- **Route:** `/settings`
- **Stakeholder:** Job Seekers
- **Purpose:** User account and preference management
- **Features:**
  - Profile information (name, email, phone)
  - Preferred locations
  - Job preferences (job type, salary range, experience level)
  - Notification preferences
  - Language preference
  - Theme preference (dark/light)
  - Privacy settings
  - Account deletion option

### 2.5 Z83 Profile Vault
- **File:** `client/src/components/Z83ProfileEditor.tsx`
- **Route:** `/profile`
- **Stakeholder:** Job Seekers (Government Jobs)
- **Purpose:** Create and manage Z83 government employment form
- **Features:**
  - Personal information section
  - Contact details
  - Language proficiency
  - Qualifications/Education
  - Work experience
  - References
  - Declaration section
  - PDF export
  - Biometric security (optional)
  - Progress indicator

### 2.6 Document Vault
- **File:** `client/src/components/DocumentVault.tsx`
- **Route:** `/documents`
- **Stakeholder:** Job Seekers
- **Purpose:** Store and manage job application documents
- **Features:**
  - Upload CV/Resume
  - Upload cover letters
  - Upload certificates
  - Upload portfolio
  - Document preview
  - Version history
  - Share with employers
  - Organize by category

### 2.7 Analytics Dashboard
- **File:** `client/src/pages/AnalyticsDashboard.tsx`
- **Route:** `/analytics`
- **Stakeholder:** Job Seekers (Premium), Employers
- **Purpose:** View job search and application analytics
- **Features:**
  - Jobs viewed (chart)
  - Jobs swiped/bookmarked (chart)
  - Applications submitted (chart)
  - Success rate metrics
  - Most viewed job titles
  - Most viewed employers
  - Preferred locations
  - Application success rate
  - Trends over time

### 2.8 Analytics (Alternative View)
- **File:** `client/src/pages/Analytics.tsx`
- **Route:** `/analytics-alt` (alternative view)
- **Stakeholder:** Job Seekers, Employers
- **Purpose:** Detailed analytics and insights
- **Features:**
  - Advanced filtering
  - Custom date ranges
  - Export reports
  - Comparison views

---

## 3. ADMIN PAGES (Admin Role Required)

### 3.1 Admin Dashboard
- **File:** `client/src/pages/AdminDashboard.tsx`
- **Route:** `/admin`
- **Stakeholder:** Admins, System Operators
- **Purpose:** System administration and monitoring
- **Features:**
  - System health status
  - Job ingestion status
  - User statistics
  - Database statistics
  - Error logs
  - Trigger manual job ingestion button
  - View scraper status
  - User management (view, promote to admin, deactivate)
  - System configuration
  - Scheduled tasks status

---

## 4. COMPONENT-BASED SECTIONS (Embedded in Pages)

### 4.1 Notification Center
- **File:** `client/src/components/NotificationCenter.tsx`
- **Location:** Header/Sidebar
- **Stakeholder:** All Authenticated Users
- **Purpose:** View and manage notifications
- **Features:**
  - Notification bell with unread count
  - Notification modal/dropdown
  - Mark as read/unread
  - Delete notifications
  - Filter by type (all, unread, job-related, system)
  - Notification history

### 4.2 Toast Notifications
- **File:** `client/src/components/Toast.tsx`
- **Location:** Bottom-right corner
- **Stakeholder:** All Users
- **Purpose:** Temporary feedback messages
- **Features:**
  - Success messages
  - Error messages
  - Info messages
  - Warning messages
  - Auto-dismiss
  - Action buttons (undo, retry, dismiss)

### 4.3 Collapsible Sidebar
- **File:** `client/src/components/CollapsibleSidebar.tsx`
- **Location:** Left side of main app
- **Stakeholder:** All Authenticated Users
- **Purpose:** Main navigation
- **Features:**
  - Navigation links
  - User profile menu
  - Logout button
  - Collapse/expand toggle
  - Active page indicator
  - Notification bell
  - Settings quick access

### 4.4 Dashboard Layout
- **File:** `client/src/components/DashboardLayout.tsx`
- **Location:** Wrapper for authenticated pages
- **Stakeholder:** All Authenticated Users
- **Purpose:** Consistent layout for authenticated experience
- **Features:**
  - Sidebar navigation
  - Header with user info
  - Main content area
  - Footer (optional)
  - Responsive design

### 4.5 Component Showcase (Dev/Testing)
- **File:** `client/src/pages/ComponentShowcase.tsx`
- **Route:** `/components` (development only)
- **Stakeholder:** Developers
- **Purpose:** Display all UI components for testing
- **Features:**
  - Button variants
  - Card layouts
  - Form inputs
  - Modal examples
  - Toast examples
  - Notification examples

---

## 5. STAKEHOLDER MATRIX

| Stakeholder | Pages | Purpose |
|-------------|-------|---------|
| **Job Seekers** | Home, Login, SignUp, Job Discovery, Saved Jobs, Applications, Profile, Z83 Vault, Documents, Analytics | Find jobs, apply, track applications, manage profile |
| **Employers** | Login, Job Discovery (view applicants), Analytics | Post jobs, view applicants, manage postings |
| **Admins** | Admin Dashboard, All other pages | Monitor system, manage jobs, manage users |
| **Government** | Security/Privacy, Support, Z83 Vault | Compliance, job listings, Z83 forms |
| **Visitors** | Home, Login, SignUp, Security/Privacy, Support | Learn about platform, register |

---

## 6. LANDING PAGE BREAKDOWN

### Public Landing Pages (Before Login)
1. **Home/Landing** - Main entry point
2. **Login** - Authentication
3. **SignUp** - Registration
4. **Security & Privacy** - Compliance
5. **Support & Help** - Customer support
6. **Not Found** - Error handling

**Total Public Pages: 6**

### Authenticated Landing Pages (After Login)
1. **Job Discovery** - Main dashboard
2. **Saved Jobs** - Bookmarks
3. **Applications** - Tracker
4. **Profile/Settings** - Account management
5. **Z83 Vault** - Government form
6. **Documents** - File storage
7. **Analytics** - Insights
8. **Admin Dashboard** - System management

**Total Authenticated Pages: 8**

### Component-Based Sections (Embedded)
1. Notification Center
2. Toast Notifications
3. Sidebar Navigation
4. Dashboard Layout
5. Component Showcase (dev)

**Total Component Sections: 5**

---

## 7. TOTAL UI COUNT

| Category | Count |
|----------|-------|
| **Public Pages** | 6 |
| **Authenticated Pages** | 8 |
| **Component Sections** | 5 |
| **Total** | **19** |

---

## 8. DESIGN CONSISTENCY

All pages use:
- **Design System:** Civic Minimalism (from smart83-frontend)
- **Component Library:** shadcn/ui
- **Styling:** Tailwind CSS 4
- **Theme:** Dark/Light mode support
- **Responsive:** Mobile-first design
- **Accessibility:** WCAG 2.1 AA compliant

---

## 9. MISSING/TODO PAGES

### For Job Seekers
- [ ] Job Details Page (full job description)
- [ ] Employer Profile Page
- [ ] Interview Preparation Guide
- [ ] Resume Builder

### For Employers
- [ ] Job Posting Form
- [ ] Applicant Management
- [ ] Company Profile
- [ ] Employer Analytics

### For Government
- [ ] Government Jobs Listing (dedicated view)
- [ ] Z83 Submission Status
- [ ] Government Job Requirements

### For Admins
- [ ] User Management Page
- [ ] Job Moderation Page
- [ ] System Logs Page
- [ ] Configuration Page

---

## 10. NEXT STEPS

1. **Implement Missing Pages** - Add employer and government-specific pages
2. **Enhance Job Details** - Create dedicated job detail page
3. **Add Employer Portal** - Full employer management interface
4. **Implement Resume Builder** - AI-powered resume creation
5. **Add Interview Prep** - Interview preparation resources
6. **Implement Messaging** - Real-time employer-candidate messaging
