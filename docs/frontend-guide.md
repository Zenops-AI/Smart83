# Smart83

## Frontend Responsibilities & Architecture Guide

Mobile and web engineers (React Native / PWA).

This document defines **frontend responsibilities, architecture, state management, offline behaviour, and UX invariants**. It is intentionally strict: the frontend captures intent and renders state; **the backend enforces truth and security**.

---

## 1. Frontend Mandate (Read First)

The frontend is responsible for:

* Capturing **candidate intent** (swipes)
* Providing a **fast, offline-first** experience
* Rendering job discovery and application states
* Collecting missing data **once** (never repeatedly)

The frontend must NEVER:

* Enforce access control or eligibility
* Decide who can see what
* Generate or modify application artifacts
* Bypass backend validation

---

## 2. Supported Clients & Stack

### Clients

* **Mobile:** React Native (Expo recommended)
* **Web:** React (PWA-capable)

### Core Libraries (Recommended)

* **Networking / Server State:** TanStack Query
* **Local State:** Zustand (or equivalent minimal store)
* **Gestures:** Reanimated + Gesture Handler
* **Navigation:** Expo Router / React Navigation
* **Local Persistence:** SQLite (mobile), IndexedDB (web)
* **Realtime:** Supabase Realtime

---

## 3. UX Invariants (Non‑Negotiable)

* **Swipe Right = Commit** (no confirmations)
* **One card at a time** (queue, not list)
* **Optimistic UI** (advance immediately)
* **Offline-safe** (never block on network)
* **Low data** (<1MB per application)

---

## 4. Swipe Engine

### 4.1 Gesture Semantics

| Gesture     | Meaning               | Frontend Action             |
| ----------- | --------------------- | --------------------------- |
| Swipe Right | Authorise application | Enqueue intent + advance    |
| Swipe Left  | Permanent dismissal   | Persist dismissal + advance |
| Tap         | View details          | No state change             |

**No modal confirmations. No undo.**

---

### 4.2 Card Lifecycle

1. Render job card
2. Capture gesture
3. Emit intent event
4. Optimistically show next card
5. Reconcile with backend asynchronously

---

### 4.3 Swipe Right Payload (Client → API)

Minimal payload:

* `job_id`
* `device_id`
* `client_timestamp`

**Rule:** Never send documents or PII with swipe events.

---

### 4.4 Offline Queue

All swipe-right events MUST be queueable.

Queue characteristics:

* Persistent (survives app restarts)
* FIFO
* Idempotent (dedupe by `job_id` + user)

On reconnect:

* Replay queue
* Handle partial failures gracefully

---

## 5. Job Feed Behaviour

* Feed endpoint returns **one job card** per request
* Ordering is backend-owned

Frontend responsibilities:

* Render card
* Handle swipe
* Request next card

Frontend must NOT:

* Sort or rank jobs
* Prefetch large batches

---

## 6. Candidate Profile & Documents

### Responsibilities

* Upload documents **once**
* Display upload state and errors
* Prompt for missing or low-confidence fields

### Rules

* Never ask for re-upload unless explicitly invalid
* Never re-prompt confirmed fields
* Never expose document URLs

---

## 7. Auto‑Fill Prompts (UX Rules)

When backend returns `needs_user_input`:

* Ask **only for missing fields**
* Ask **once**
* Persist immediately

No multi-step forms. No repetition.

---

## 8. Application Tracking UI

### States to Render

* Submitted
* Viewed
* Shortlisted
* Rejected

### Behaviour

* Subscribe to realtime updates
* Update UI immediately on change
* No polling storms

---

## 9. Authentication & Sessions

* Anonymous sessions allowed
* Soft signup gate when persisting intent
* Seamless merge: guest → authenticated

Frontend must:

* Store tokens securely
* Never log tokens or PII

---

## 10. Error Handling

Principles:

* Errors are **non-blocking**
* Show retry banners, not modals
* Never lose swipe intent

---

## 11. Performance Targets

* First interaction < 300ms
* Smooth swipe on low-end Android
* Minimal re-renders

---

## 12. Security Rules (Frontend)

* Do not cache JWTs insecurely
* Do not log PII
* Do not expose signed URLs
* Do not bypass backend responses

---

## 13. Frontend Mental Model

> The frontend captures intent, survives poor networks, and renders state — **it never decides truth or access**.

---

## 14. UI Component Inventory (Build Library)

To build Smart83, we need a component library that prioritises **speed, state visibility, and zero friction**. The components below are the minimum inventory required to ship the system as defined.

### 14.1 The Discovery Engine (Feed & Swipe)

These components handle the primary **Intent** phase. They must be optimised for performance to preserve the deterministic “fast” feel.

| Component         | Responsibility                   | Key Features                                                                 |
| ----------------- | -------------------------------- | ---------------------------------------------------------------------------- |
| `SwipeDeck`       | Parent container for swipe cards | Stack depth, z-index, gesture coordination, immediate card advance           |
| `JobCard`         | The unit of intent               | Title, salary, location, requirements, compliance badges, Z83 required badge |
| `IntentOverlay`   | Visual feedback during swipe     | APPLY/DISMISS labels; scales with swipe distance; no blocking                |
| `SyncIndicator`   | Global sync state icon           | Pulsing = syncing; offline/error state; tap opens Sync Status view           |
| `SkeletonJobCard` | Prevent layout shift             | Grey placeholders; used during low bandwidth loads                           |

**Invariant:** Swipe Right unmounts the card immediately. Network reconciliation happens in the background.

---

### 14.2 The Canonical Vault (Profile & Documents)

This is the candidate’s source of truth. It must feel like a secure document management tool.

| Component         | Responsibility         | Key Features                                                                |
| ----------------- | ---------------------- | --------------------------------------------------------------------------- |
| `VaultProgress`   | Completeness indicator | Percentage + checklist; drives “Z83 readiness” state                        |
| `DocumentSlot`    | Document container     | States: empty, uploading, uploaded, verified, expired, failed; retry action |
| `ProfileFieldRow` | Canonical field editor | High-contrast verified indicator; local-first edits + background sync       |
| `AutoFillPreview` | Read-only snapshot     | Shows how data will appear on selected template (Z83/other)                 |
| `DocTypePicker`   | Select document type   | Enforces controlled document taxonomy (ID, CV, Matric, etc.)                |

**Invariant:** Confirmed fields are never re-prompted.

---

### 14.3 Transactional Review (Verification Engine)

These components appear only when backend returns `needs_user_input` or `blocked_missing_documents`.

| Component             | Responsibility                    | Key Features                                                                                   |
| --------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| `NeedsAttentionSheet` | Bottom sheet prompt               | Appears immediately after Swipe Right when action cannot complete; no full-screen interruption |
| `FieldCorrectionCard` | Single-question correction        | Minimal typing; confirm buttons; one field at a time                                           |
| `MissingDocumentCard` | Document requirement prompt       | Shows required doc + upload shortcut; supports offline queueing                                |
| `SubmissionSeal`      | Immutable submission confirmation | High-impact success state; reinforces “submitted is locked”                                    |
| `Z83MicroPreview`     | “Official” visual proof           | Zoomed signature/identity area for trust; optional to open full PDF view                       |

**Invariant:** No multi-step forms. The user resolves the minimum input required and returns to the feed.

---

### 14.4 Application Management (History & Outcomes)

| Component         | Responsibility          | Key Features                                                                   |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------ |
| `ApplicationList` | History feed            | Paginated; supports offline cached view                                        |
| `JobSnapshotCard` | Non-swipe job card      | Displays the job as applied; immutable summary                                 |
| `StatusBadge`     | Deterministic labels    | Draft, Pending Sync, Submitted, Viewed, Shortlisted, Rejected, Action Required |
| `TimelineRow`     | Audit-friendly timeline | Shows date/time of key state changes                                           |

---

### 14.5 System & Utility Components

| Component        | Responsibility             | Key Features                                                    |
| ---------------- | -------------------------- | --------------------------------------------------------------- |
| `SoftSignupGate` | Convert guest to user      | Trigger after value event (e.g., first apply); minimal friction |
| `OfflineBanner`  | Subtle connectivity notice | Top bar; non-blocking; indicates queueing                       |
| `ToastQueue`     | Non-blocking notifications | Success/failure messages without halting flow                   |
| `RetryBanner`    | Recoverable errors         | One-tap retry; no modal lock                                    |

---

## 15. Component Hierarchy (Recommended Repo Structure)

```text
/src
  /components
    /swipe
      SwipeDeck.tsx
      JobCard.tsx
      IntentOverlay.tsx
      SkeletonJobCard.tsx
      SyncIndicator.tsx
    /vault
      VaultProgress.tsx
      DocumentSlot.tsx
      DocTypePicker.tsx
      ProfileFieldRow.tsx
      AutoFillPreview.tsx
    /review
      NeedsAttentionSheet.tsx
      FieldCorrectionCard.tsx
      MissingDocumentCard.tsx
      SubmissionSeal.tsx
      Z83MicroPreview.tsx
    /applications
      ApplicationList.tsx
      JobSnapshotCard.tsx
      StatusBadge.tsx
      TimelineRow.tsx
    /shared
      Button.tsx
      Badge.tsx
      Skeleton.tsx
      Icon.tsx
      ModalSheet.tsx
      TextField.tsx

  /screens
    FeedScreen.tsx
    JobDetailScreen.tsx
    VaultScreen.tsx
    ApplicationsScreen.tsx
    OnboardingScreen.tsx

  /services
    apiClient.ts
    realtime.ts
    offlineQueue.ts
    uploads.ts

  /store
    sessionStore.ts
    syncStore.ts
    profileStore.ts
```

---

## 16. Technical Note: No Blocking Spinners

None of these components should wait for a network response to update their visual state.

* Swipe Right → `JobCard` unmounts immediately
* Upload doc → `DocumentSlot` shows local progress immediately
* Edit profile → `ProfileFieldRow` updates locally; syncs in background
