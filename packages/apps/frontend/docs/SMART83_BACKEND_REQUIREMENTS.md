# Smart83 Backend - Requirements Specification

**Repository:** Zenops-AI/smart83-frontend  
**Frontend Status:** Building UI with mock data  
**Backend Status:** To be implemented  
**Date:** March 16, 2026

---

## 📋 Overview

This document specifies all backend requirements needed to support the frontend features being built. The frontend team is building UI components with mock/placeholder data. Once these backend APIs are ready, the frontend will swap out the mock services with real API calls.

**Backend Responsibilities:**
- Implement all API endpoints
- Manage database schema and migrations
- Handle authentication and authorization
- Process and store data
- Generate reports and analytics
- Send notifications
- Generate PDFs and files

---

## 🔐 Authentication & User Management

### Requirements

#### 1. User Registration Endpoint
**Endpoint:** `POST /api/auth/register`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "createdAt": "2024-03-16T10:00:00Z"
  },
  "tokens": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

**Validations:**
- Email must be unique
- Email must be valid format
- Password must be at least 8 characters
- Password must contain uppercase, lowercase, number, special character
- First name and last name required

**Error Responses:**
- 400: Invalid input
- 409: Email already exists
- 500: Server error

---

#### 2. User Login Endpoint
**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  },
  "tokens": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

**Validations:**
- Email must exist
- Password must match
- Implement rate limiting (max 5 attempts per 15 minutes)
- Lock account after 10 failed attempts

**Error Responses:**
- 401: Invalid credentials
- 429: Too many attempts
- 500: Server error

---

#### 3. Token Refresh Endpoint
**Endpoint:** `POST /api/auth/refresh`

**Request:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:**
```json
{
  "success": true,
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

**Validations:**
- Refresh token must be valid
- Refresh token must not be expired
- Refresh token must not be revoked

**Error Responses:**
- 401: Invalid or expired refresh token
- 500: Server error

---

#### 4. Password Reset Request Endpoint
**Endpoint:** `POST /api/auth/password-reset-request`

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

**Validations:**
- Email must exist
- Send reset link via email
- Reset link must expire in 1 hour
- Implement rate limiting (max 3 requests per hour)

**Error Responses:**
- 400: Invalid email
- 429: Too many requests
- 500: Server error

---

#### 5. Password Reset Endpoint
**Endpoint:** `POST /api/auth/password-reset`

**Request:**
```json
{
  "token": "reset_token_xyz",
  "newPassword": "NewSecurePassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

**Validations:**
- Token must be valid
- Token must not be expired
- New password must meet requirements
- Invalidate all existing sessions

**Error Responses:**
- 400: Invalid token or password
- 401: Token expired
- 500: Server error

---

#### 6. Logout Endpoint
**Endpoint:** `POST /api/auth/logout`

**Request:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Validations:**
- Invalidate refresh token
- Clear session

**Error Responses:**
- 500: Server error

---

### Database Schema

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  profile_picture_url VARCHAR(1024),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  failed_login_attempts INT DEFAULT 0,
  locked_until TIMESTAMP
);

CREATE TABLE sessions (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  refresh_token VARCHAR(1024) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  revoked_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE password_reset_tokens (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 👤 User Profile Management

### Requirements

#### 1. Get User Profile Endpoint
**Endpoint:** `GET /api/profile`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "success": true,
  "profile": {
    "id": "profile_123",
    "userId": "user_123",
    "firstName": "John",
    "lastName": "Doe",
    "email": "user@example.com",
    "phone": "+27123456789",
    "bio": "Software engineer with 5 years experience",
    "profilePicture": "https://cdn.example.com/profile.jpg",
    "education": [
      {
        "institution": "University of Cape Town",
        "degree": "Bachelor of Science",
        "field": "Computer Science",
        "startYear": 2015,
        "endYear": 2019
      }
    ],
    "workExperience": [
      {
        "company": "Tech Corp",
        "position": "Software Engineer",
        "startDate": "2019-01-01",
        "endDate": null,
        "description": "Developed web applications"
      }
    ],
    "skills": ["JavaScript", "React", "Node.js", "TypeScript"],
    "completionPercentage": 85,
    "createdAt": "2024-01-01T10:00:00Z",
    "updatedAt": "2024-03-16T10:00:00Z"
  }
}
```

**Validations:**
- User must be authenticated
- User can only access their own profile

**Error Responses:**
- 401: Unauthorized
- 404: Profile not found
- 500: Server error

---

#### 2. Update User Profile Endpoint
**Endpoint:** `PUT /api/profile`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+27123456789",
  "bio": "Updated bio",
  "education": [...],
  "workExperience": [...],
  "skills": [...]
}
```

**Response:**
```json
{
  "success": true,
  "profile": { ... }
}
```

**Validations:**
- User must be authenticated
- Phone must be valid South African format
- Education dates must be valid
- Work experience dates must be valid
- Skills must not exceed 50 items

**Error Responses:**
- 400: Invalid input
- 401: Unauthorized
- 500: Server error

---

#### 3. Upload Profile Picture Endpoint
**Endpoint:** `POST /api/profile/picture`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: multipart/form-data
```

**Request:**
```
File: profile_picture.jpg (max 5MB)
```

**Response:**
```json
{
  "success": true,
  "profilePicture": "https://cdn.example.com/profile_123.jpg"
}
```

**Validations:**
- User must be authenticated
- File must be image (jpg, png, webp)
- File size must not exceed 5MB
- Image dimensions must be at least 200x200px

**Error Responses:**
- 400: Invalid file
- 401: Unauthorized
- 413: File too large
- 500: Server error

---

#### 4. Get Profile Completion Percentage Endpoint
**Endpoint:** `GET /api/profile/completion`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "success": true,
  "completionPercentage": 85,
  "sections": {
    "personal": { "completed": 100, "required": true },
    "contact": { "completed": 50, "required": true },
    "education": { "completed": 100, "required": false },
    "workExperience": { "completed": 75, "required": false },
    "skills": { "completed": 80, "required": false }
  },
  "missingFields": ["phone", "bio"]
}
```

**Validations:**
- User must be authenticated

**Error Responses:**
- 401: Unauthorized
- 500: Server error

---

### Database Schema

```sql
CREATE TABLE user_profiles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) UNIQUE NOT NULL,
  phone VARCHAR(20),
  bio TEXT,
  profile_picture_url VARCHAR(1024),
  education JSON,
  work_experience JSON,
  skills JSON,
  completion_percentage INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## 📊 Analytics

### Requirements

#### 1. Track Event Endpoint
**Endpoint:** `POST /api/analytics/track`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "eventType": "job_view|job_swipe|job_apply|job_bookmark|search",
  "jobId": "job_123",
  "metadata": {
    "swipeDirection": "left|right",
    "searchQuery": "software engineer",
    "timestamp": "2024-03-16T10:00:00Z"
  }
}
```

**Response:**
```json
{
  "success": true,
  "eventId": "event_123"
}
```

**Validations:**
- User must be authenticated
- Event type must be valid
- Job ID must exist (for job events)

**Error Responses:**
- 400: Invalid input
- 401: Unauthorized
- 500: Server error

---

#### 2. Get Analytics Dashboard Endpoint
**Endpoint:** `GET /api/analytics/dashboard`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Query Parameters:**
```
?startDate=2024-01-01&endDate=2024-03-16&groupBy=day
```

**Response:**
```json
{
  "success": true,
  "metrics": {
    "totalViews": 1234,
    "totalSwipes": 567,
    "totalApplications": 89,
    "totalBookmarks": 234,
    "conversionRate": 0.15
  },
  "trends": [
    {
      "date": "2024-03-16",
      "views": 100,
      "swipes": 50,
      "applications": 10,
      "bookmarks": 25
    }
  ],
  "topJobs": [
    {
      "jobId": "job_123",
      "title": "Software Engineer",
      "views": 150,
      "swipes": 75,
      "applications": 10
    }
  ],
  "recentActivity": [
    {
      "type": "job_view",
      "jobTitle": "Software Engineer",
      "timestamp": "2024-03-16T10:00:00Z"
    }
  ]
}
```

**Validations:**
- User must be authenticated
- Date range must be valid
- Group by must be valid (day, week, month)

**Error Responses:**
- 400: Invalid parameters
- 401: Unauthorized
- 500: Server error

---

#### 3. Export Analytics Endpoint
**Endpoint:** `GET /api/analytics/export`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Query Parameters:**
```
?format=csv&startDate=2024-01-01&endDate=2024-03-16
```

**Response:**
```
CSV file download
```

**Validations:**
- User must be authenticated
- Format must be csv or json
- Date range must be valid

**Error Responses:**
- 400: Invalid parameters
- 401: Unauthorized
- 500: Server error

---

### Database Schema

```sql
CREATE TABLE analytics_events (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  job_id VARCHAR(36),
  metadata JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, created_at),
  INDEX idx_event_type (event_type)
);

CREATE TABLE analytics_aggregates (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_aggregate (user_id, date, event_type)
);
```

---

## 🔖 Bookmarks

### Requirements

#### 1. Add Bookmark Endpoint
**Endpoint:** `POST /api/bookmarks`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "jobId": "job_123"
}
```

**Response:**
```json
{
  "success": true,
  "bookmark": {
    "id": "bookmark_123",
    "userId": "user_123",
    "jobId": "job_123",
    "createdAt": "2024-03-16T10:00:00Z"
  }
}
```

**Validations:**
- User must be authenticated
- Job must exist
- Bookmark must not already exist

**Error Responses:**
- 400: Invalid input
- 401: Unauthorized
- 409: Bookmark already exists
- 500: Server error

---

#### 2. Remove Bookmark Endpoint
**Endpoint:** `DELETE /api/bookmarks/{bookmarkId}`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "success": true,
  "message": "Bookmark deleted"
}
```

**Validations:**
- User must be authenticated
- Bookmark must exist
- User must own bookmark

**Error Responses:**
- 401: Unauthorized
- 404: Bookmark not found
- 500: Server error

---

#### 3. Get Bookmarks Endpoint
**Endpoint:** `GET /api/bookmarks`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Query Parameters:**
```
?page=1&limit=20&sort=newest
```

**Response:**
```json
{
  "success": true,
  "bookmarks": [
    {
      "id": "bookmark_123",
      "jobId": "job_123",
      "job": {
        "id": "job_123",
        "title": "Software Engineer",
        "company": "Tech Corp",
        "location": "Johannesburg",
        "salary": { "min": 50000, "max": 80000 }
      },
      "createdAt": "2024-03-16T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

**Validations:**
- User must be authenticated
- Page must be valid
- Limit must be between 1 and 100

**Error Responses:**
- 400: Invalid parameters
- 401: Unauthorized
- 500: Server error

---

#### 4. Check Bookmark Endpoint
**Endpoint:** `GET /api/bookmarks/check/{jobId}`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "success": true,
  "isBookmarked": true,
  "bookmarkId": "bookmark_123"
}
```

**Validations:**
- User must be authenticated
- Job must exist

**Error Responses:**
- 401: Unauthorized
- 404: Job not found
- 500: Server error

---

### Database Schema

```sql
CREATE TABLE bookmarks (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  job_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_bookmark (user_id, job_id),
  INDEX idx_user_date (user_id, created_at)
);
```

---

## 📄 Z83 Forms

### Requirements

#### 1. Generate Z83 Form Endpoint
**Endpoint:** `POST /api/z83/generate`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "jobId": "job_123",
  "formData": {
    "sectionA": { ... },
    "sectionB": { ... },
    "sectionH": { ... }
  }
}
```

**Response:**
```json
{
  "success": true,
  "form": {
    "id": "form_123",
    "jobId": "job_123",
    "userId": "user_123",
    "pdfUrl": "https://cdn.example.com/z83_123.pdf",
    "status": "generated",
    "createdAt": "2024-03-16T10:00:00Z"
  }
}
```

**Validations:**
- User must be authenticated
- Job must exist
- Form data must be complete
- All required fields must be present

**Error Responses:**
- 400: Invalid or incomplete form data
- 401: Unauthorized
- 404: Job not found
- 500: Server error

---

#### 2. Get Z83 Forms Endpoint
**Endpoint:** `GET /api/z83`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Query Parameters:**
```
?page=1&limit=20&status=generated&sort=newest
```

**Response:**
```json
{
  "success": true,
  "forms": [
    {
      "id": "form_123",
      "jobId": "job_123",
      "jobTitle": "Software Engineer",
      "status": "generated",
      "pdfUrl": "https://cdn.example.com/z83_123.pdf",
      "createdAt": "2024-03-16T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 15,
    "pages": 1
  }
}
```

**Validations:**
- User must be authenticated
- Status must be valid
- Page and limit must be valid

**Error Responses:**
- 400: Invalid parameters
- 401: Unauthorized
- 500: Server error

---

#### 3. Download Z83 Form Endpoint
**Endpoint:** `GET /api/z83/{formId}/download`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response:**
```
PDF file download
```

**Validations:**
- User must be authenticated
- Form must exist
- User must own form

**Error Responses:**
- 401: Unauthorized
- 404: Form not found
- 500: Server error

---

#### 4. Submit Z83 Form Endpoint
**Endpoint:** `POST /api/z83/{formId}/submit`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "declaration": true,
  "timestamp": "2024-03-16T10:00:00Z",
  "ipAddress": "192.168.1.1"
}
```

**Response:**
```json
{
  "success": true,
  "form": {
    "id": "form_123",
    "status": "submitted",
    "submittedAt": "2024-03-16T10:00:00Z"
  }
}
```

**Validations:**
- User must be authenticated
- Form must exist
- User must own form
- Declaration must be true
- Form must not already be submitted

**Error Responses:**
- 400: Invalid input
- 401: Unauthorized
- 404: Form not found
- 409: Form already submitted
- 500: Server error

---

### Database Schema

```sql
CREATE TABLE z83_forms (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  job_id VARCHAR(36) NOT NULL,
  form_data JSON NOT NULL,
  pdf_url VARCHAR(1024),
  status ENUM('draft', 'generated', 'submitted', 'rejected') DEFAULT 'draft',
  submitted_at TIMESTAMP,
  declaration_accepted BOOLEAN DEFAULT FALSE,
  declaration_timestamp TIMESTAMP,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, created_at),
  INDEX idx_status (status)
);
```

---

## 🔔 Notifications

### Requirements

#### 1. Request Notification Permission Endpoint
**Endpoint:** `POST /api/notifications/permission`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "permission": "granted|denied"
}
```

**Response:**
```json
{
  "success": true,
  "permission": "granted"
}
```

**Validations:**
- User must be authenticated
- Permission must be valid

**Error Responses:**
- 400: Invalid input
- 401: Unauthorized
- 500: Server error

---

#### 2. Get Notification Preferences Endpoint
**Endpoint:** `GET /api/notifications/preferences`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Response:**
```json
{
  "success": true,
  "preferences": {
    "jobAlerts": true,
    "applicationUpdates": true,
    "messages": true,
    "recommendations": false,
    "newsletter": true
  }
}
```

**Validations:**
- User must be authenticated

**Error Responses:**
- 401: Unauthorized
- 500: Server error

---

#### 3. Update Notification Preferences Endpoint
**Endpoint:** `PUT /api/notifications/preferences`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "jobAlerts": true,
  "applicationUpdates": true,
  "messages": true,
  "recommendations": false,
  "newsletter": true
}
```

**Response:**
```json
{
  "success": true,
  "preferences": { ... }
}
```

**Validations:**
- User must be authenticated

**Error Responses:**
- 400: Invalid input
- 401: Unauthorized
- 500: Server error

---

#### 4. Get Notification History Endpoint
**Endpoint:** `GET /api/notifications`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Query Parameters:**
```
?page=1&limit=20&read=false
```

**Response:**
```json
{
  "success": true,
  "notifications": [
    {
      "id": "notif_123",
      "title": "New job matching your profile",
      "body": "Software Engineer role at Tech Corp",
      "type": "job_alert",
      "read": false,
      "createdAt": "2024-03-16T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

**Validations:**
- User must be authenticated
- Page and limit must be valid

**Error Responses:**
- 400: Invalid parameters
- 401: Unauthorized
- 500: Server error

---

### Database Schema

```sql
CREATE TABLE notification_preferences (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) UNIQUE NOT NULL,
  job_alerts BOOLEAN DEFAULT TRUE,
  application_updates BOOLEAN DEFAULT TRUE,
  messages BOOLEAN DEFAULT TRUE,
  recommendations BOOLEAN DEFAULT FALSE,
  newsletter BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT,
  type VARCHAR(50),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_read (user_id, read),
  INDEX idx_created_at (created_at)
);
```

---

## 💬 Messaging (Optional)

### Requirements

#### 1. Send Message Endpoint
**Endpoint:** `POST /api/messages`

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Request:**
```json
{
  "recipientId": "user_456",
  "content": "Hello, I'm interested in the Software Engineer role",
  "jobId": "job_123"
}
```

**Response:**
```json
{
  "success": true,
  "message": {
    "id": "msg_123",
    "senderId": "user_123",
    "recipientId": "user_456",
    "content": "Hello, I'm interested in the Software Engineer role",
    "jobId": "job_123",
    "createdAt": "2024-03-16T10:00:00Z"
  }
}
```

**Validations:**
- User must be authenticated
- Recipient must exist
- Content must not be empty

**Error Responses:**
- 400: Invalid input
- 401: Unauthorized
- 404: Recipient not found
- 500: Server error

---

#### 2. Get Messages Endpoint
**Endpoint:** `GET /api/messages`

**Headers:**
```
Authorization: Bearer {accessToken}
```

**Query Parameters:**
```
?conversationId=conv_123&page=1&limit=50
```

**Response:**
```json
{
  "success": true,
  "messages": [
    {
      "id": "msg_123",
      "senderId": "user_123",
      "recipientId": "user_456",
      "content": "Hello, I'm interested in the Software Engineer role",
      "createdAt": "2024-03-16T10:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

**Validations:**
- User must be authenticated
- Conversation must exist
- User must be participant

**Error Responses:**
- 400: Invalid parameters
- 401: Unauthorized
- 404: Conversation not found
- 500: Server error

---

### Database Schema

```sql
CREATE TABLE messages (
  id VARCHAR(36) PRIMARY KEY,
  sender_id VARCHAR(36) NOT NULL,
  recipient_id VARCHAR(36) NOT NULL,
  content TEXT NOT NULL,
  job_id VARCHAR(36),
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_recipient_read (recipient_id, read),
  INDEX idx_created_at (created_at)
);
```

---

## 🎯 Implementation Priority

### Phase 1: Critical (Weeks 1-2)
1. Authentication endpoints (register, login, refresh, logout)
2. User profile endpoints (get, update, upload picture)
3. Bookmark endpoints (add, remove, get, check)

### Phase 2: Important (Weeks 3-4)
1. Analytics endpoints (track, dashboard, export)
2. Z83 form endpoints (generate, get, download, submit)
3. Notification endpoints (preferences, history)

### Phase 3: Enhancement (Weeks 5-6)
1. Messaging endpoints (send, get)
2. Additional analytics features
3. Advanced filtering and search

---

## 🔒 Security Requirements

### Authentication & Authorization
- [ ] Use JWT tokens for authentication
- [ ] Implement refresh token rotation
- [ ] Validate all inputs server-side
- [ ] Use HTTPS for all endpoints
- [ ] Implement CORS properly
- [ ] Add rate limiting to all endpoints
- [ ] Implement account lockout after failed attempts

### Data Protection
- [ ] Hash passwords with bcryptjs (min 10 rounds)
- [ ] Encrypt sensitive data at rest
- [ ] Use parameterized queries to prevent SQL injection
- [ ] Validate file uploads
- [ ] Implement proper access control
- [ ] Log all authentication events
- [ ] Implement audit trails

### API Security
- [ ] Validate all request payloads
- [ ] Implement request size limits
- [ ] Add request timeout limits
- [ ] Implement API versioning
- [ ] Add API documentation
- [ ] Implement error handling without leaking info

---

## 📊 Performance Requirements

### Response Times
- [ ] Login: < 500ms
- [ ] Profile fetch: < 200ms
- [ ] Analytics dashboard: < 1000ms
- [ ] Bookmark operations: < 300ms
- [ ] Z83 generation: < 2000ms

### Scalability
- [ ] Support 10,000+ concurrent users
- [ ] Database queries optimized with indexes
- [ ] Implement caching where appropriate
- [ ] Use connection pooling
- [ ] Implement pagination for large datasets

### Monitoring
- [ ] Log all errors
- [ ] Monitor response times
- [ ] Track error rates
- [ ] Monitor database performance
- [ ] Set up alerts for anomalies

---

## 📝 API Documentation

### Required Documentation
- [ ] OpenAPI/Swagger specification
- [ ] Endpoint descriptions
- [ ] Request/response examples
- [ ] Error codes and meanings
- [ ] Rate limiting information
- [ ] Authentication requirements
- [ ] Pagination information

---

## ✅ Testing Requirements

### Unit Tests
- [ ] All authentication functions
- [ ] All validation functions
- [ ] All database queries
- [ ] Error handling

### Integration Tests
- [ ] Complete auth flow
- [ ] Profile CRUD operations
- [ ] Bookmark operations
- [ ] Analytics tracking
- [ ] Z83 form generation

### E2E Tests
- [ ] User registration and login
- [ ] Complete job application flow
- [ ] Profile management flow
- [ ] Z83 form submission flow

### Security Tests
- [ ] SQL injection attempts
- [ ] XSS attempts
- [ ] CSRF protection
- [ ] Rate limiting
- [ ] Authentication bypass attempts

---

## 🚀 Deployment Requirements

### Environment Setup
- [ ] Development environment
- [ ] Staging environment
- [ ] Production environment
- [ ] Database backups
- [ ] Error logging service
- [ ] Monitoring service
- [ ] CDN for file storage

### CI/CD Pipeline
- [ ] Automated testing on commits
- [ ] Automated deployments
- [ ] Database migrations
- [ ] Rollback procedures
- [ ] Health checks

---

## 📞 Communication Protocol

### Frontend to Backend Communication
1. Frontend sends request to backend API
2. Backend validates request
3. Backend processes request
4. Backend returns response with status code
5. Frontend handles response or error

### Error Handling
- All errors must include status code and message
- Sensitive information must not be leaked
- Frontend must handle all error codes gracefully

### Data Format
- All requests/responses use JSON
- Dates use ISO 8601 format
- IDs use UUID v4 format
- Pagination uses standard format (page, limit, total, pages)

---

## 📅 Timeline

- **Week 1-2:** Phase 1 (Auth, Profile, Bookmarks)
- **Week 3-4:** Phase 2 (Analytics, Z83, Notifications)
- **Week 5-6:** Phase 3 (Messaging, Advanced features)

---

**Document Version:** 1.0  
**Last Updated:** March 16, 2026  
**Status:** Ready for backend implementation
