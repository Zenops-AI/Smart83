# Smart83 Deployment Guide

## Prerequisites

Before deploying, ensure you have:
- Node.js 18+ installed
- Expo CLI installed (`npm install -g expo-cli`)
- iOS development environment (Xcode 14+) for iOS builds
- Android development environment (Android Studio) for Android builds
- Apple Developer Account for iOS App Store
- Google Play Developer Account for Android Play Store

## Environment Setup

### 1. Create .env File

Copy `.env.example` to `.env` and fill in production values:

```bash
cp .env.example .env
```

Update the following variables:
- `API_BASE_URL`: Production API endpoint
- `SENTRY_DSN`: Sentry error tracking DSN
- `MIXPANEL_TOKEN`: Analytics token (if using Mixpanel)
- `APP_VERSION`: Current app version

### 2. Configure App Signing

**iOS:**
1. Generate provisioning profiles in Apple Developer Portal
2. Download and install certificates
3. Update `app.json` with bundle identifier and team ID

**Android:**
1. Generate keystore: `keytool -genkey -v -keystore smart83.keystore -keyalg RSA -keysize 2048 -validity 10000 -alias smart83`
2. Store keystore securely (backup to encrypted storage)
3. Update `app.json` with keystore path and alias

## Building for Production

### iOS Build

```bash
# Build for App Store
expo build:ios --release-channel production

# Or using EAS Build (recommended)
eas build --platform ios --auto-submit
```

This will:
1. Build the app for iOS
2. Sign with production certificate
3. Submit to App Store
4. Notify when review is complete

### Android Build

```bash
# Build for Google Play
expo build:android --release-channel production

# Or using EAS Build (recommended)
eas build --platform android --auto-submit
```

This will:
1. Build the app for Android
2. Sign with release keystore
3. Submit to Google Play
4. Notify when review is complete

## Submitting to App Stores

### iOS App Store

1. **Prepare Metadata**
   - App name, description, keywords
   - Screenshots for all device sizes
   - App preview video (optional)
   - Privacy policy URL
   - Support URL

2. **Create App Record**
   - Go to App Store Connect
   - Create new app
   - Fill in app information
   - Configure pricing and availability

3. **Submit Build**
   - Upload build via Xcode or App Store Connect
   - Fill in release notes
   - Select build for submission
   - Submit for review

4. **Monitor Review**
   - Check App Store Connect for review status
   - Respond to any review questions
   - App typically reviewed within 24-48 hours

### Google Play Store

1. **Prepare Metadata**
   - App name, description, keywords
   - Screenshots for all device sizes
   - Feature graphic (1024x500)
   - Promo video (optional)
   - Privacy policy URL
   - Support URL

2. **Create App Listing**
   - Go to Google Play Console
   - Create new app
   - Fill in app information
   - Configure pricing and availability

3. **Submit Build**
   - Upload signed APK/AAB via Play Console
   - Fill in release notes
   - Select build for submission
   - Submit for review

4. **Monitor Review**
   - Check Play Console for review status
   - App typically reviewed within 2-4 hours
   - May be rejected for policy violations

## Post-Deployment

### 1. Monitor Crashes

```bash
# View Sentry dashboard
# https://sentry.io/organizations/smart83/issues/
```

- Monitor crash rate (should be < 0.1%)
- Investigate critical crashes
- Create hotfixes if needed

### 2. Monitor Analytics

```bash
# View analytics dashboard
# https://mixpanel.com/report/smart83
```

- Track user engagement
- Monitor feature usage
- Identify user drop-off points

### 3. Monitor User Reviews

- Respond to user reviews
- Address common complaints
- Plan improvements based on feedback

### 4. Monitor Performance

- Check app startup time (< 5 seconds)
- Monitor memory usage
- Check battery consumption
- Monitor network requests

## Hotfix Deployment

If critical bugs are found after release:

### 1. Create Hotfix Branch

```bash
git checkout -b hotfix/critical-bug
```

### 2. Fix the Issue

- Apply minimal changes
- Test thoroughly
- Increment patch version (e.g., 1.0.1)

### 3. Build and Submit

```bash
# iOS
eas build --platform ios --auto-submit

# Android
eas build --platform android --auto-submit
```

### 4. Communicate

- Post status update
- Provide workaround if available
- Announce fix timeline

## Rollback Plan

If deployment fails or critical issues occur:

### 1. Disable Feature Flag

Use feature flags to disable problematic features:

```typescript
if (config.enableNewFeature) {
  // New feature code
}
```

### 2. Revert Build

If feature flag doesn't work:

```bash
# Revert to previous version
git revert <commit-hash>
git push origin main
```

### 3. Rebuild and Resubmit

```bash
eas build --platform ios,android --auto-submit
```

## Version Management

### Semantic Versioning

- **Major**: Breaking changes (1.0.0 → 2.0.0)
- **Minor**: New features (1.0.0 → 1.1.0)
- **Patch**: Bug fixes (1.0.0 → 1.0.1)

### Update Version

```bash
# Update in app.json
{
  "expo": {
    "version": "1.0.0",
    "ios": { "buildNumber": "1" },
    "android": { "versionCode": 1 }
  }
}
```

## CI/CD Integration

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to App Stores
on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - run: eas build --platform ios,android --auto-submit
```

## Troubleshooting

### Build Fails

1. Check Node.js version: `node --version`
2. Clear cache: `npm cache clean --force`
3. Reinstall dependencies: `rm -rf node_modules && npm install`
4. Check Expo status: `expo doctor`

### Submission Fails

1. Check certificate validity
2. Verify bundle identifier
3. Check app store credentials
4. Review app store policies

### App Crashes

1. Check Sentry dashboard for error details
2. Review crash logs
3. Create hotfix
4. Resubmit build

## Support

For issues or questions:
- Email: support@smart83.app
- GitHub Issues: https://github.com/Zenops-AI/Smart83/issues
- Documentation: https://smart83.app/docs
