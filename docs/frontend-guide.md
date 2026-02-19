# Smart83 Frontend Guide

## 1. The Frontend Mandate

In the Smart83 ecosystem, the frontend is a state machine. It does not decide eligibility or generate documents; it captures gestures and resolves data gaps.

* **Capture Intent:** Convert swipes into persistent, queued transactions.
* **Offline-First:** All primary actions (swipes, profile edits) must work without a heartbeat.
* **Zero Latency:** Advance the UI before the API responds.
* **Single-Prompt UI:** Never ask for the same data point twice.

---

## 2. Technical Stack & State Strategy

We use a Dual-Store Architecture to separate server truth from local intent.

### 2.1 The “Z-Stack” (Zustand + TanStack Query)

* **Server State (TanStack Query):** Handles the “Job Feed” and “Profile Truth” from the backend.
* **Local Intent (Zustand):** Manages the SwipeOutbox and the current ActiveSession.
* **Persistence:** Local state is mirrored to SQLite (Mobile) or IndexedDB (Web) via `zustand/middleware/persist`.

---

## 3. The Swipe Engine (UX Invariants)

The Swipe Engine is the primary input method. It must be deterministic and fast.

### 3.1 Gesture Semantics

| Gesture     | Meaning               | Frontend Action                                  |
| ----------- | --------------------- | ------------------------------------------------ |
| Swipe Right | Authorize Application | Enqueue APPLY intent + Pop card from stack.      |
| Swipe Left  | Permanent Dismissal   | Enqueue DISMISS intent + Pop card from stack.    |
| Tap Card    | Inspect Details       | Expand view; no state change.                    |

### 3.2 Performance Thresholds

* **First Interaction:** < 300ms from launch.
* **Frame Rate:** Constant 60fps during card transitions (use Reanimated 3).
* **Batching:** Do not pre-fetch more than 10 jobs to keep payload size < 100KB.

---

## 4. The “Outbox” Pattern & Sync Logic

Every “Swipe Right” is a local-first transaction.

* **Intent Capture:** User swipes; data is written to the local `sync_queue`.
* **Optimistic UI:** The card is removed from the UI stack immediately.
* **Background Sync:** The SyncService attempts to flush the queue.
* **Reconciliation:** If the backend returns `needs_user_input`, the frontend triggers the `NeedsAttentionSheet`.

---

## 5. Component Inventory: The UI Library

These components are optimized for high-volume interaction.

### 5.1 Discovery Engine

* **SwipeDeck:** Manages z-index and gesture physics for the card stack.
* **JobCard:** Displays the “Core Triad”: Salary, Location, and Compliance Badges (e.g., Z83 REQUIRED).
* **IntentOverlay:** High-contrast labels (APPLY / PASS) that scale opacity with swipe distance.

### 5.2 Canonical Vault (Data Capture)

* **DocumentSlot:** Visual container for IDs or Certificates. Handles “Uploading,” “Verified,” and “Expired” states.
* **VaultProgress:** A deterministic checklist showing what is missing for a complete Z83.

### 5.3 Transactional Review

* **NeedsAttentionSheet:** A bottom-sheet that surfaces only when a swipe requires immediate data resolution (e.g., “Confirm your ID number”).
* **SubmissionSeal:** An immutable success state shown once the backend locks the application.

---

## 6. Implementation Rules

* **No Blocking Spinners:** Never lock the UI while waiting for a network response.
* **Atomic Edits:** Profile updates are saved field-by-field. No “Save Profile” buttons.
* **JWT Safety:** Never store PII or tokens in unencrypted local storage.
* **Minimal Payloads:** Swipe events only send `job_id` and timestamp. The server already has the `user_id`.

---

## 7. Frontend Mental Model

The UI is a Queue. User swipes are entries in the queue. The frontend’s job is to keep that queue moving, regardless of connectivity.
