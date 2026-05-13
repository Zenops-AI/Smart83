# SAS Security Audit (Smart83)

Date: 2026-05-13
Scope: Static audit of authentication/session handling and API boundary controls in `packages/services/api-gateway` (plus mirrored auth implementation in `packages/libs/auth`).

## Executive summary

Overall posture is **moderate risk**: core auth primitives (bcrypt password hashing, JWT signature verification, protected/admin middleware) are present, but there are several configuration and protocol validation gaps that could become high-impact in production.

## Findings

### 1) Empty-default secrets and critical env vars (High)

- `ENV.cookieSecret`, `ENV.appId`, and other critical settings default to empty strings when env vars are missing.
- Session signing derives the JWT HMAC key directly from `ENV.cookieSecret`, so an empty secret can silently produce trivially forgeable sessions.

**Evidence**
- `cookieSecret` defaults to `""`.  
- JWT signing/verification uses this derived secret key.

**Impact**
- If misconfigured deployment omits `JWT_SECRET`, attackers may forge valid session tokens.

**Recommendation**
- Fail fast at process startup for required secrets (`JWT_SECRET`, `VITE_APP_ID`, `OAUTH_SERVER_URL`, DB URL).
- Enforce minimum secret entropy/length.

### 2) OAuth callback does not validate `state` integrity beyond presence (High)

- OAuth callback only checks that `code` and `state` are present.
- State is base64-decoded and used as redirect URI in token exchange, but there is no anti-CSRF nonce/session binding check.

**Impact**
- Susceptible to OAuth login CSRF/session confusion attacks if attacker can initiate crafted authorization responses.

**Recommendation**
- Generate and store cryptographically random state server-side (or signed/encrypted state), bind to user session, and verify on callback.
- Add expiration and one-time use semantics.

### 3) Cookie policy inconsistency: `SameSite=None` with runtime `secure` toggle (Medium)

- Session cookies are always set with `sameSite: "none"`.
- `secure` depends on request protocol / `x-forwarded-proto`; in non-HTTPS paths it may be false.

**Impact**
- Modern browsers can reject `SameSite=None` cookies unless `Secure=true`, causing unstable auth behavior.
- If accepted in edge cases, non-secure transport increases interception risk.

**Recommendation**
- In production enforce `Secure=true` unconditionally and prefer `SameSite=Lax` unless cross-site embedding is strictly required.
- Add trusted proxy hardening and explicit production guardrails.

### 4) Long-lived session token lifetime (Medium)

- OAuth callback creates session tokens with a one-year expiration and sets cookie max-age to one year.

**Impact**
- Increased risk window for stolen-token replay.

**Recommendation**
- Use shorter access-session lifetimes (e.g., 8–24h) with refresh-token rotation and revocation tracking.

### 5) Password reset flow is placeholder/non-production (Medium)

- Auth service includes placeholder reset-token behavior comments and does not demonstrate hardened end-to-end reset controls (out-of-band delivery, token hashing-at-rest, single-use revocation).

**Impact**
- Incomplete recovery flow can lead to insecure ad-hoc implementations later.

**Recommendation**
- Implement full reset flow with opaque random tokens, hashed storage, strict expiry, throttling, and audit logging.

## Positive controls observed

- Passwords are hashed with bcrypt (`bcryptjs`) before persistence.
- Password verification uses constant-time bcrypt compare path.
- Protected/admin TRPC middleware enforces authentication and role checks.
- JWT verification enforces explicit algorithm allowlist (`HS256`).

## Suggested remediation order

1. **Immediate**: enforce required env vars & non-empty strong JWT secret at startup.
2. **Immediate**: add robust OAuth state nonce validation.
3. **Near-term**: tighten cookie policy and transport assumptions for production.
4. **Near-term**: reduce session TTL and introduce refresh/revocation model.
5. **Backlog**: production-grade password reset lifecycle.

## Notes

This is a static code audit and does not include dynamic testing, dependency CVE scanning, or infrastructure/runtime validation.
