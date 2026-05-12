# Smart83 Frontend - Frontend-Only Implementation Plan

**Repository:** Zenops-AI/smart83-frontend  
**Scope:** Frontend components, UI, and logic ONLY  
**Data:** Mock/placeholder data for all features  
**Backend:** Documented separately for backend team  
**Date:** March 16, 2026

---

## 🎯 Scope Definition

### What This Plan Covers
- ✅ React components and UI
- ✅ Form validation and display logic
- ✅ Local state management (Zustand)
- ✅ Mock data and placeholder APIs
- ✅ User interactions and gestures
- ✅ Responsive design
- ✅ PWA features (service worker, offline)
- ✅ Frontend testing

### What This Plan DOES NOT Cover
- ❌ Database design (backend team)
- ❌ API endpoint implementation (backend team)
- ❌ Authentication logic (backend team)
- ❌ Data persistence (backend team)
- ❌ Email services (backend team)
- ❌ PDF generation (backend team)
- ❌ Push notifications backend (backend team)

---

## 📋 Frontend-Only Feature Implementation

### TIER 1: Critical Frontend Features

#### 1.1 Authentication UI (Login/Signup Forms)
**What Frontend Does:**
- Create login form component with email/password fields
- Create signup form component with validation
- Display error messages
- Show loading states
- Redirect after "successful" login (mock)
- Store mock user in localStorage (temporary)

**What Backend Will Do:**
- Validate credentials
- Hash passwords
- Create user in database
- Generate JWT tokens
- Manage sessions

**Frontend Implementation:**
```typescript
// Mock auth service (frontend only)
export const mockAuthService = {
  login: async (email: string, password: string) => {
    // Simulate API delay
    await new Promise(r => setTimeout(r, 1000));
    
    // Mock validation
    if (!email.includes('@')) throw new Error('Invalid email');
    if (password.length < 6) throw new Error('Password too short');
    
    // Mock user creation
    const mockUser = {
      id: '1',
      email,
      name: email.split('@')[0],
      createdAt: new Date(),
    };
    
    // Store in localStorage (temporary)
    localStorage.setItem('mockUser', JSON.stringify(mockUser));
    return mockUser;
  },
  
  signup: async (email: string, password: string, name: string) => {
    // Similar mock implementation
  },
};
```

**Components to Create:**
- [ ] LoginPage.tsx
- [ ] SignupPage.tsx
- [ ] PasswordResetPage.tsx
- [ ] AuthContext.tsx (for mock auth state)

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 1.2 Analytics Dashboard with Mock Data
**What Frontend Does:**
- Display analytics metrics (views, swipes, applies, bookmarks)
- Show charts and trends
- Display recent activity
- Filter by date range
- Export data as CSV (mock)

**What Backend Will Do:**
- Collect analytics events
- Store in database
- Provide aggregated data via API
- Calculate trends

**Frontend Implementation:**
```typescript
// Mock analytics data
export const mockAnalyticsData = {
  metrics: {
    totalViews: 1234,
    totalSwipes: 567,
    totalApplications: 89,
    totalBookmarks: 234,
  },
  trends: [
    { date: '2024-01-01', views: 100, swipes: 50, applications: 10 },
    { date: '2024-01-02', views: 120, swipes: 60, applications: 12 },
    // ... more data
  ],
  recentActivity: [
    { type: 'view', jobTitle: 'Software Engineer', timestamp: new Date() },
    { type: 'swipe', jobTitle: 'Data Analyst', direction: 'right', timestamp: new Date() },
    // ... more activity
  ],
};
```

**Components to Create/Update:**
- [ ] AnalyticsDashboard.tsx (update with mock data)
- [ ] AnalyticsChart.tsx (new component for charts)
- [ ] RecentActivityList.tsx (new component)
- [ ] AnalyticsExport.tsx (new component for CSV export)

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 1.3 Bookmarks/Save Jobs Feature
**What Frontend Does:**
- Add heart icon to job cards
- Toggle bookmark state
- Show bookmarked jobs count
- Create saved jobs page
- Display saved jobs list
- Filter saved jobs
- Delete bookmarks

**What Backend Will Do:**
- Store bookmarks in database
- Provide bookmark API endpoints
- Sync bookmarks across devices

**Frontend Implementation:**
```typescript
// Mock bookmarks store (Zustand)
export const useBookmarksStore = create((set) => ({
  bookmarks: new Set<string>(), // job IDs
  
  toggleBookmark: (jobId: string) => set((state) => {
    const newBookmarks = new Set(state.bookmarks);
    if (newBookmarks.has(jobId)) {
      newBookmarks.delete(jobId);
    } else {
      newBookmarks.add(jobId);
    }
    return { bookmarks: newBookmarks };
  }),
  
  isBookmarked: (jobId: string) => (state) => 
    state.bookmarks.has(jobId),
}));
```

**Components to Create/Update:**
- [ ] BookmarkButton.tsx (new component)
- [ ] SavedJobsPage.tsx (new page)
- [ ] SavedJobsList.tsx (new component)
- [ ] Update JobCard.tsx with bookmark icon

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 1.4 User Profile Management UI
**What Frontend Does:**
- Create profile editing forms
- Display profile sections (personal, education, work, skills)
- Show profile picture upload UI
- Display profile completion percentage
- Validate form inputs
- Show loading states

**What Backend Will Do:**
- Store profile data in database
- Handle file uploads
- Provide profile API endpoints
- Calculate completion percentage

**Frontend Implementation:**
```typescript
// Mock profile store (Zustand)
export const useProfileStore = create((set) => ({
  profile: {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    profilePicture: null,
    bio: '',
    education: [],
    workExperience: [],
    skills: [],
  },
  
  updateProfile: (updates) => set((state) => ({
    profile: { ...state.profile, ...updates }
  })),
  
  getCompletionPercentage: () => {
    // Calculate based on filled fields
  },
}));
```

**Components to Create/Update:**
- [ ] ProfilePage.tsx (new page)
- [ ] PersonalInfoForm.tsx (new component)
- [ ] EducationForm.tsx (new component)
- [ ] WorkExperienceForm.tsx (new component)
- [ ] SkillsForm.tsx (new component)
- [ ] ProfilePictureUpload.tsx (new component)
- [ ] ProfileCompletionBar.tsx (new component)

**Effort:** 3-4 days | **Resources:** 1 frontend dev

---

#### 1.5 Z83 Form UI & PDF Preview
**What Frontend Does:**
- Create Z83 form component with all sections
- Display form preview
- Validate form data
- Show download button
- Display form submission status

**What Backend Will Do:**
- Generate PDF from form data
- Store form submissions
- Provide download endpoint

**Frontend Implementation:**
```typescript
// Mock Z83 form data
export const mockZ83FormData = {
  sectionA: {
    surname: '',
    firstName: '',
    dateOfBirth: '',
    idNumber: '',
  },
  sectionB: {
    position: '',
    department: '',
    dateOfApplication: new Date(),
  },
  // ... more sections
};

// Mock PDF generation
export const generateZ83PDF = async (formData) => {
  // In real app, backend generates PDF
  // For now, just create a mock download
  const mockPDF = new Blob(['Mock PDF content'], { type: 'application/pdf' });
  const url = URL.createObjectURL(mockPDF);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Z83_form.pdf';
  a.click();
};
```

**Components to Create/Update:**
- [ ] Z83FormPage.tsx (new page)
- [ ] Z83SectionA.tsx (new component)
- [ ] Z83SectionB.tsx (new component)
- [ ] Z83SectionH.tsx (declaration section)
- [ ] Z83Preview.tsx (new component)
- [ ] Z83DownloadButton.tsx (new component)

**Effort:** 3-4 days | **Resources:** 1 frontend dev

---

### TIER 2: Important Frontend Features

#### 2.1 Mobile Responsive Design
**What Frontend Does:**
- Audit and fix responsive breakpoints
- Optimize filter panel for mobile (drawer)
- Optimize job cards for small screens
- Implement mobile navigation (hamburger menu)
- Ensure touch targets are 44px minimum

**Components to Update:**
- [ ] Update JobCard.tsx for mobile
- [ ] Update JobFilterPanel.tsx (mobile drawer)
- [ ] Update CollapsibleSidebar.tsx (hamburger menu)
- [ ] Update all pages for mobile layout

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 2.2 Touch Gestures
**What Frontend Does:**
- Add swipe left/right for job navigation
- Add tap-to-expand job details
- Add pull-to-refresh
- Add long-press actions

**Components to Update:**
- [ ] Update SwipeDeck.tsx with touch gestures
- [ ] Update JobCard.tsx with tap handlers
- [ ] Add pull-to-refresh to feed

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 2.3 PWA Features - Service Worker & Offline
**What Frontend Does:**
- Create service worker
- Implement cache strategies
- Create offline fallback page
- Add install prompt
- Create app manifest

**What Backend Will Do:**
- Provide cache headers
- Support background sync

**Frontend Implementation:**
```typescript
// Mock service worker registration
export const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('/sw.js');
    } catch (error) {
      console.error('SW registration failed:', error);
    }
  }
};

// Mock offline detection
export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(true);
  
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  return isOnline;
};
```

**Files to Create:**
- [ ] public/sw.js (service worker)
- [ ] public/manifest.json (app manifest)
- [ ] hooks/useOnlineStatus.ts (offline detection)
- [ ] components/OfflineFallback.tsx (offline page)

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 2.4 Advanced Filtering UI
**What Frontend Does:**
- Add employment type filter
- Add Z83 requirement filter
- Add skills filter
- Create saved searches UI
- Display search history

**What Backend Will Do:**
- Filter jobs based on criteria
- Store saved searches
- Store search history

**Frontend Implementation:**
```typescript
// Mock filters store
export const useFiltersStore = create((set) => ({
  filters: {
    location: '',
    salaryMin: 0,
    salaryMax: 100000,
    employmentType: [],
    z83Required: false,
    skills: [],
  },
  
  updateFilters: (updates) => set((state) => ({
    filters: { ...state.filters, ...updates }
  })),
  
  savedSearches: [],
  
  saveSearch: (name) => set((state) => ({
    savedSearches: [
      ...state.savedSearches,
      { name, filters: state.filters, id: nanoid() }
    ]
  })),
}));
```

**Components to Update:**
- [ ] Update JobFilterPanel.tsx with new filters
- [ ] Create SavedSearches.tsx (new component)
- [ ] Create SearchHistory.tsx (new component)

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 2.5 Push Notifications UI
**What Frontend Does:**
- Request notification permission
- Display notification permission prompt
- Show notification preferences UI
- Display notification history

**What Backend Will Do:**
- Send push notifications
- Store notification preferences
- Track notification delivery

**Frontend Implementation:**
```typescript
// Mock notification service
export const mockNotificationService = {
  requestPermission: async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  },
  
  showNotification: (title: string, options?: NotificationOptions) => {
    if (Notification.permission === 'granted') {
      new Notification(title, options);
    }
  },
};
```

**Components to Create:**
- [ ] NotificationPermissionPrompt.tsx (new component)
- [ ] NotificationPreferences.tsx (new component)
- [ ] NotificationHistory.tsx (new component)

**Effort:** 1-2 days | **Resources:** 1 frontend dev

---

### TIER 3: Enhancement Frontend Features

#### 3.1 Job Recommendations Display
**What Frontend Does:**
- Display recommended jobs
- Show recommendation reason
- Allow dismissing recommendations
- Show recommendation feedback UI

**What Backend Will Do:**
- Calculate recommendations
- Track recommendation feedback

**Components to Create:**
- [ ] RecommendedJobsSection.tsx (new component)
- [ ] RecommendationCard.tsx (new component)
- [ ] RecommendationFeedback.tsx (new component)

**Effort:** 1-2 days | **Resources:** 1 frontend dev

---

#### 3.2 Messaging UI (Frontend Only)
**What Frontend Does:**
- Create chat UI component
- Display message list
- Create message input form
- Show typing indicators (mock)
- Display message timestamps

**What Backend Will Do:**
- Store messages
- Provide real-time messaging (WebSocket)
- Send message notifications

**Components to Create:**
- [ ] ChatPage.tsx (new page)
- [ ] ChatList.tsx (new component)
- [ ] ChatWindow.tsx (new component)
- [ ] MessageInput.tsx (new component)

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 3.3 Interview Prep Module UI
**What Frontend Does:**
- Display interview tips
- Show practice questions
- Create video recording UI (mock)
- Display interview schedule

**What Backend Will Do:**
- Store interview tips
- Store practice questions
- Handle video uploads
- Manage interview scheduling

**Components to Create:**
- [ ] InterviewPrepPage.tsx (new page)
- [ ] InterviewTips.tsx (new component)
- [ ] PracticeQuestions.tsx (new component)
- [ ] VideoRecorder.tsx (new component - mock)

**Effort:** 2-3 days | **Resources:** 1 frontend dev

---

#### 3.4 Application Status Tracking UI
**What Frontend Does:**
- Display application status
- Show status timeline
- Display status updates
- Show rejection/acceptance messages

**What Backend Will Do:**
- Update application status
- Send status notifications
- Store status history

**Components to Update:**
- [ ] Update ApplicationTracker.tsx with status timeline
- [ ] Create ApplicationTimeline.tsx (new component)
- [ ] Create ApplicationStatusBadge.tsx (new component)

**Effort:** 1-2 days | **Resources:** 1 frontend dev

---

#### 3.5 Skills Management UI
**What Frontend Does:**
- Display skills list
- Add/remove skills
- Show skill endorsements
- Display skill-based job matches

**What Backend Will Do:**
- Store skills
- Handle skill endorsements
- Calculate skill-based matches

**Components to Create:**
- [ ] SkillsManagement.tsx (new component)
- [ ] SkillBadge.tsx (new component)
- [ ] SkillEndorsements.tsx (new component)

**Effort:** 1-2 days | **Resources:** 1 frontend dev

---

## 📋 Implementation Sequence (Frontend Only)

### Week 1: Authentication & Profile UI
- **Day 1-2:** Login/Signup forms
- **Day 3-4:** Profile management forms
- **Day 5:** Testing and integration

**Checkpoint:** Auth and profile UI complete

---

### Week 2: Analytics & Bookmarks
- **Day 1-2:** Analytics dashboard with mock data
- **Day 3-4:** Bookmarks feature
- **Day 5:** Testing and integration

**Checkpoint:** Analytics and bookmarks UI complete

---

### Week 3: Z83 & Mobile
- **Day 1-2:** Z83 form UI
- **Day 3-4:** Mobile responsive design
- **Day 5:** Testing and optimization

**Checkpoint:** Z83 and mobile UI complete

---

### Week 4: PWA & Advanced Features
- **Day 1-2:** Service worker and offline UI
- **Day 3-4:** Advanced filtering UI
- **Day 5:** Testing and optimization

**Checkpoint:** PWA and advanced features UI complete

---

### Week 5: Polish & Testing
- **Day 1-2:** Push notifications UI
- **Day 3-4:** Comprehensive testing
- **Day 5:** Documentation and cleanup

**Checkpoint:** All frontend features complete

---

## 🛠️ Frontend Tech Stack & Libraries

### Already Installed
- React 19
- Tailwind CSS 4
- TypeScript
- Zustand (state management)
- React Hook Form (forms)
- Zod (validation)
- Framer Motion (animations)
- Recharts (charts)
- Sonner (toasts)

### Additional Libraries to Consider
```json
{
  "react-hot-toast": "^2.4.1",
  "date-fns": "^3.0.0",
  "clsx": "^2.0.0",
  "uuid": "^9.0.0"
}
```

---

## 📁 Frontend File Structure

```
client/src/
├── pages/
│   ├── LoginPage.tsx (new)
│   ├── SignupPage.tsx (new)
│   ├── PasswordResetPage.tsx (new)
│   ├── ProfilePage.tsx (new)
│   ├── SavedJobsPage.tsx (new)
│   ├── Z83FormPage.tsx (new)
│   ├── ChatPage.tsx (new)
│   ├── InterviewPrepPage.tsx (new)
│   └── ... existing pages
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx (new)
│   │   ├── SignupForm.tsx (new)
│   │   └── PasswordResetForm.tsx (new)
│   ├── profile/
│   │   ├── PersonalInfoForm.tsx (new)
│   │   ├── EducationForm.tsx (new)
│   │   ├── WorkExperienceForm.tsx (new)
│   │   ├── SkillsForm.tsx (new)
│   │   └── ProfileCompletionBar.tsx (new)
│   ├── bookmarks/
│   │   ├── BookmarkButton.tsx (new)
│   │   └── SavedJobsList.tsx (new)
│   ├── analytics/
│   │   ├── AnalyticsChart.tsx (new)
│   │   ├── RecentActivityList.tsx (new)
│   │   └── AnalyticsExport.tsx (new)
│   ├── z83/
│   │   ├── Z83SectionA.tsx (new)
│   │   ├── Z83SectionB.tsx (new)
│   │   ├── Z83SectionH.tsx (new)
│   │   ├── Z83Preview.tsx (new)
│   │   └── Z83DownloadButton.tsx (new)
│   ├── messaging/
│   │   ├── ChatWindow.tsx (new)
│   │   ├── MessageInput.tsx (new)
│   │   └── ChatList.tsx (new)
│   └── ... existing components
├── hooks/
│   ├── useOnlineStatus.ts (new)
│   ├── useAuth.ts (update with mock)
│   └── ... existing hooks
├── stores/
│   ├── authStore.ts (new - mock)
│   ├── profileStore.ts (new - mock)
│   ├── bookmarksStore.ts (new - mock)
│   ├── filtersStore.ts (new - mock)
│   └── ... existing stores
├── services/
│   ├── mockAuthService.ts (new)
│   ├── mockAnalyticsService.ts (new)
│   ├── mockNotificationService.ts (new)
│   └── ... existing services
└── lib/
    └── ... existing utilities
```

---

## ✅ Frontend Testing Strategy

### Unit Tests (Vitest)
```typescript
// Example: BookmarkButton.tsx test
describe('BookmarkButton', () => {
  it('should toggle bookmark state', () => {
    const { getByRole } = render(<BookmarkButton jobId="123" />);
    const button = getByRole('button');
    
    expect(button).toHaveClass('not-bookmarked');
    fireEvent.click(button);
    expect(button).toHaveClass('bookmarked');
  });
});
```

### Component Tests
- [ ] LoginForm validation
- [ ] ProfileForm validation
- [ ] BookmarkButton toggle
- [ ] AnalyticsChart rendering
- [ ] Z83Form validation
- [ ] ChatWindow message display

### Integration Tests
- [ ] Auth flow (login → redirect)
- [ ] Profile update flow
- [ ] Bookmark save/delete flow
- [ ] Z83 form submission flow

### E2E Tests (Optional)
- [ ] Complete user journey
- [ ] Cross-page navigation
- [ ] Form submissions
- [ ] Mobile responsiveness

---

## 📊 Success Criteria (Frontend Only)

### Week 1
- [ ] Login/signup forms working with mock auth
- [ ] Profile forms displaying and validating
- [ ] Mock user data persisting in localStorage
- [ ] All auth tests passing

### Week 2
- [ ] Analytics dashboard showing mock data
- [ ] Bookmarks feature working (toggle, list, delete)
- [ ] Bookmark count displaying correctly
- [ ] All analytics/bookmark tests passing

### Week 3
- [ ] Z83 form displaying all sections
- [ ] Form validation working
- [ ] Mobile responsive on all pages
- [ ] All Z83/mobile tests passing

### Week 4
- [ ] Service worker registered
- [ ] Offline page displaying when offline
- [ ] Advanced filters displaying
- [ ] All PWA/filter tests passing

### Week 5
- [ ] Push notification prompt working
- [ ] All UI components complete
- [ ] 80%+ test coverage
- [ ] Zero TypeScript errors
- [ ] Lighthouse score 90+

---

## 🔄 Mock Data Strategy

### Mock User
```typescript
const mockUser = {
  id: '1',
  email: 'user@example.com',
  name: 'John Doe',
  profilePicture: null,
  createdAt: new Date('2024-01-01'),
};
```

### Mock Jobs
```typescript
const mockJobs = [
  {
    id: '1',
    title: 'Software Engineer',
    company: 'Tech Corp',
    location: 'Johannesburg',
    salary: { min: 50000, max: 80000 },
    description: 'We are looking for...',
    z83Required: true,
  },
  // ... more jobs
];
```

### Mock Analytics
```typescript
const mockAnalytics = {
  totalViews: 1234,
  totalSwipes: 567,
  totalApplications: 89,
  trends: [...],
};
```

---

## 📝 Notes for Frontend Team

1. **Mock Data is Temporary** - All mock data will be replaced with real API calls once backend is ready
2. **localStorage Usage** - Don't rely on localStorage for production; it's just for demo purposes
3. **API Integration Points** - Each mock service has comments showing where to swap in real API calls
4. **Component Reusability** - Build components to be easily connected to real APIs later
5. **Error Handling** - Include error states in all components for when backend fails
6. **Loading States** - Show loading indicators for all async operations
7. **Accessibility** - Ensure all forms are accessible (labels, ARIA attributes, etc.)

---

## 🚀 Next Steps

1. [ ] Review this plan with frontend team
2. [ ] Set up mock data files
3. [ ] Create component structure
4. [ ] Start Week 1 implementation
5. [ ] Write tests as you go

---

**Document Version:** 1.0  
**Last Updated:** March 16, 2026  
**Status:** Ready for frontend implementation
