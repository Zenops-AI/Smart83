# Smart83 Mobile App

> **MVP Version 1.0.0** - Government Job Application Platform for South Africa

Smart83 is a mobile application that simplifies the process of finding and applying for South African government jobs. Swipe through job listings, auto-generate Z83 forms, and track your applications—all in one place.

---

## 🎯 Features

### Phase 1: MVP (Complete)

- **Swipe-Based Job Discovery** - Tinder-style interface for browsing government jobs
- **Offline-First Architecture** - Continue using the app without internet; syncs when reconnected
- **Auto-Generated Z83 Forms** - Complete your profile once, generate Z83 forms automatically
- **Application Tracking** - Monitor all applications with real-time status updates
- **Profile Management** - Canonical vault for personal info, documents, education, and experience
- **Document Upload** - Upload ID, CV, and qualifications directly from your device
- **Push Notifications** - Get notified when employers view your applications
- **Deep Linking** - Share job listings via links
- **Search & Filters** - Find jobs by location, salary, and requirements
- **Network Status Monitoring** - Visual indicator when offline

---

## 🏗️ Architecture

### Z-Stack Pattern

- **Zustand** - Local state management (swipe outbox, session, UI state)
- **TanStack Query** - Server state management (jobs, applications, profile)
- **Outbox Pattern** - Queue swipe actions offline, sync when online

### Tech Stack

- **React Native** (Expo)
- **TypeScript**
- **React Navigation** (Bottom tabs + Stack)
- **Reanimated** (Animations)
- **Gesture Handler** (Swipe gestures)
- **AsyncStorage** (Persistence)
- **Expo Notifications** (Push notifications)
- **Expo Document Picker** (File uploads)
- **NetInfo** (Network monitoring)

---

## 📦 Installation

### Prerequisites

- Node.js 18+
- npm or pnpm
- Expo CLI
- iOS Simulator (macOS) or Android Emulator

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

---

## 📱 Screens

### Authentication
- **LoginScreen** - Email/password login
- **RegisterScreen** - New user registration
- **OnboardingScreen** - First-time user tutorial

### Main App
- **FeedScreen** - Swipe through job listings
- **ApplicationsScreen** - Track submitted applications
- **ProfileScreen** - Manage personal information and documents
- **SettingsScreen** - App preferences and account management

---

## 🗂️ Project Structure

```
mobile/
├── src/
│   ├── components/      # Reusable UI components
│   │   ├── SwipeDeck.tsx
│   │   ├── JobCard.tsx
│   │   ├── AnimatedButton.tsx
│   │   ├── SkeletonLoader.tsx
│   │   ├── ErrorBoundary.tsx
│   │   └── ...
│   ├── screens/         # Screen components
│   │   ├── LoginScreen.tsx
│   │   ├── FeedScreen.tsx
│   │   ├── ApplicationsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/        # API clients and utilities
│   │   ├── mockApiClient.ts
│   │   ├── queryClient.ts
│   │   ├── syncService.ts
│   │   ├── z83Generator.ts
│   │   └── notificationService.ts
│   ├── store/           # Zustand stores
│   │   └── localStore.ts
│   ├── types/           # TypeScript types
│   │   └── api.ts
│   ├── hooks/           # Custom React hooks
│   │   └── useNetworkStatus.ts
│   ├── utils/           # Helper functions
│   │   └── toast.ts
│   └── navigation/      # Deep linking config
│       └── linking.ts
├── App.tsx              # Root component
├── app.json             # Expo configuration
└── package.json
```

---

## 🔄 Data Flow

### Swipe Action Flow

1. User swipes right (APPLY) or left (DISMISS)
2. Action added to **swipe outbox** (Zustand)
3. **SyncService** runs in background every 10 seconds
4. Attempts to sync with backend
5. On success: Mark as synced, remove from outbox
6. On failure: Retry with exponential backoff
7. If user input needed: Show **NeedsAttentionSheet**

### Offline-First

- All actions work offline
- Data persisted to AsyncStorage
- Auto-sync when connection restored
- Network status banner shows when offline

---

## 🧪 Testing

### Type Checking

```bash
npm run check
```

### Manual Testing Checklist

- [ ] Login/Register flow
- [ ] Swipe gestures (left/right)
- [ ] Job card flip animation
- [ ] Profile form auto-save
- [ ] Document upload
- [ ] Application status tracking
- [ ] Filters (location, salary, Z83)
- [ ] Offline mode (airplane mode)
- [ ] Push notifications
- [ ] Deep links

---

## 🚀 Deployment

### Build for Production

```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

### App Store Submission

1. Update version in `app.json`
2. Create production build
3. Submit to App Store Connect (iOS) or Google Play Console (Android)

---

## 📋 Roadmap

### Phase 2: Production Hardening (Prompts 26-45)

- [ ] Real API integration
- [ ] Biometric authentication
- [ ] Certificate pinning
- [ ] Server-side Z83 PDF generation
- [ ] Sentry error tracking
- [ ] Analytics (Mixpanel/Amplitude)
- [ ] Unit & integration tests
- [ ] Accessibility (screen reader support)
- [ ] CI/CD pipeline
- [ ] App Store optimization

### Phase 3: Post-Launch (Prompts 46-50)

- [ ] A/B testing
- [ ] Gamification (streaks, achievements)
- [ ] AI-powered job recommendations
- [ ] Resume builder
- [ ] Interview prep resources

---

## 🤝 Contributing

This is a frontend-only MVP. Backend integration will be handled by a separate backend engineer.

### Development Workflow

1. Create feature branch
2. Implement changes
3. Run type checking: `npm run check`
4. Test on iOS/Android
5. Submit pull request

---

## 📄 License

Proprietary - Smart83 Team

---

## 📞 Support

For issues or questions:
- Email: support@smart83.app
- GitHub Issues: [Zenops-AI/Smart83](https://github.com/Zenops-AI/Smart83)

---

**Built with ❤️ for South African job seekers**
