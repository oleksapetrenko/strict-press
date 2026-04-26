# Training Log System — Backend Project Specification

**Project Status:** Pre-implementation greenfield. No code exists yet. This document captures the PLANNED tech stack, architecture, and build phases from the specification suite (`CLAUDE.md`, `training_log_architecture_v3.md`, `data-models.dbml`, `openapi.yaml`).

**Last Updated:** 2026-04-26  
**Scope:** MCP server, admin REST API, Cloud Run/Functions services, Firestore schema, and security rules.

---

## 1. Project Type & Scope

- **Type:** Pre-implementation greenfield Node.js + TypeScript monorepo
- **Persona:** Single coach (you) plus invite-only community (≤10 users initially)
- **Goal:** Replace Apple Journal; Claude-mediated fitness training log with Firestore persistence, multi-user isolation, public profile opt-ins, and biometric integration
- **Non-goals:** Leaderboards, coach↔athlete permissions, in-app messaging, native mobile, nutrition tracking, peer-to-peer sharing (public-or-private only)

---

## 2. Planned Tech Stack

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| **Language** | TypeScript | 5.0+ | All backend services |
| **Runtime** | Node.js | 20+ LTS | Cloud Run, Cloud Functions |
| **Package Manager** | npm | 10+ | Workspaces for monorepo |
| **Database** | Firestore (NoSQL) | — | Firebase project; no migration needed at scale |
| **Auth** | Firebase Auth | — | UID = document ID; email + password signup |
| **Compute** | Google Cloud Run | 2nd gen | Stateless containers for MCP server, admin endpoints, biometrics ingest |
| **Functions** | Cloud Functions | 2nd gen | Triggers: onCreate (signup), onChange (sharing mirror) |
| **Storage** | Google Cloud Storage | — | Raw workout uploads at `gs://bucket/uploads/{uid}/{filename}` |
| **Hosting** | Firebase Hosting | — | SvelteKit SPA deployment (UI only; not in this spec) |
| **Config** | environment variables + `.env` | — | Secrets: Firebase project ID, domain, billing account |
| **Testing** | Vitest + @firebase/testing | — | Security rules unit tests, Firestore integration tests |
| **Logging** | Cloud Logging (structured JSON) | — | MCP audit, function errors, ingest status |
| **Monitoring** | Cloud Monitoring + Firestore console | — | Cost tracking, error alerts, quota usage |

### Key Admin SDKs

- **firebase-admin** v12.0.0+
- **firebase-functions** v5.0.0+ (for Cloud Functions)
- **@google-cloud/run** (for structured logging)

---

## 3. Monorepo Structure (Planned)

```
training-log-mcp/
├── packages/
│   ├── types/
│   │   ├── src/
│   │   │   ├── firestore.ts          # Full Firestore schema as TS interfaces
│   │   │   ├── mcp-protocol.ts       # Request/response types for MCP tools
│   │   │   ├── rest-api.ts           # Admin & biometrics API DTOs
│   │   │   └── common.ts             # Shared enums (session_source, rule_status, etc.)
│   │   ├── tsconfig.json
│   │   ├── package.json              # Exported as @training-log/types
│   │   └── README.md
│   │
│   ├── mcp-server/
│   │   ├── src/
│   │   │   ├── index.ts              # Cloud Run entry; MCP + admin endpoint router
│   │   │   ├── mcp/
│   │   │   │   ├── server.ts         # MCP transport + tool dispatch
│   │   │   │   ├── tools/
│   │   │   │   │   ├── read-tools.ts # get_session, list_sessions, etc.
│   │   │   │   │   └── write-tools.ts # log_session, update_lift, etc.
│   │   │   │   └── auth.ts           # Token → uid resolution
│   │   │   ├── admin/
│   │   │   │   ├── endpoints.ts      # Express routes for /admin/*
│   │   │   │   ├── invites.ts        # POST /admin/invites, GET /admin/invites, etc.
│   │   │   │   ├── users.ts          # POST /admin/users/{uid}/mcp_token/rotate, etc.
│   │   │   │   └── auth.ts           # Firebase ID token + /admins/{uid} verification
│   │   │   ├── firestore.ts          # Firestore client init + queries
│   │   │   ├── protocol.ts           # Elite S&C Coach rule enforcement (10/15/20, pain-flag, no-GHD)
│   │   │   ├── parser.ts             # Parse natural-language session descriptions
│   │   │   └── audit.ts              # Log token_id_prefix, uid, tool, ts to /mcp_audit
│   │   ├── tsconfig.json
│   │   ├── package.json              # Depends on @training-log/types
│   │   ├── Dockerfile                # Cloud Run deployment
│   │   └── README.md
│   │
│   └── utils/
│       ├── src/
│       │   ├── firestore-helpers.ts  # batch ops, transactions, queries
│       │   ├── crypto.ts             # Token generation, hashing
│       │   ├── validation.ts         # Username, invite code, lift aliases
│       │   └── time.ts               # Day-number calculation, timestamp handling
│       ├── package.json              # Exported as @training-log/utils
│       └── README.md
│
├── functions/
│   ├── on-signup/
│   │   ├── src/
│   │   │   └── index.ts              # onCreate(user) trigger; creates /users/{uid}, claims username, marks invite used
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   ├── mirror-public-profile/
│   │   ├── src/
│   │   │   └── index.ts              # onChange(/users/{uid}/sharing) trigger; writes /public_profiles/{username}
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── biometrics-process/
│       ├── src/
│       │   └── index.ts              # Processes raw_workouts/*; adapters for suunto, garmin, polar; writes canonical biometrics
│       ├── adapters/
│       │   ├── suunto.ts             # FIT → canonical via `source: suunto`
│       │   ├── garmin.ts             # FIT → canonical via `source: garmin`
│       │   └── polar.ts              # Activity → canonical via `source: polar`
│       ├── tsconfig.json
│       └── package.json
│
├── scripts/
│   ├── seed-security-rules.ts        # Deploy firestore.rules to project
│   ├── migrate-historical.ts         # Import 229 historical sessions; creates /users/{your_uid} skeleton
│   ├── bootstrap-admin.ts            # Hardcode first admin uid into /admins
│   ├── setup-firebase-project.ts     # Initialize Firebase project, collections, indexes
│   └── README.md
│
├── tests/
│   ├── firestore-security.test.ts    # Security rules validation (unit + @firebase/testing)
│   ├── mcp-protocol.test.ts          # Tool invocation, error handling
│   ├── admin-api.test.ts             # Invite creation, token rotation, auth gates
│   └── integration.test.ts           # Full signup flow, session logging, mirror function
│
├── firestore.rules                   # Firestore Security Rules (deploy via scripts/)
├── firestore.indexes.json            # Composite indexes for queries (auto-generated)
├── .env.example                      # Template for environment variables
├── package.json                      # Root workspace config
├── tsconfig.json                     # Root TypeScript config
├── CLAUDE.md                         # High-level guidance (this repository)
├── training_log_architecture_v3.md   # Full architectural spec
├── PROJECT_SPEC.MD                   # This file
├── .sdlc-cgen/
│   └── breakdown/
│       └── F-001_training-log-system/
│           ├── data-models.dbml      # DBML schema definition
│           └── openapi.yaml          # Admin & biometrics API spec
└── .gitignore                        # Exclude .env, node_modules, .firebase/
```

**Key Points:**
- **packages/types** — Single source of truth for schema; shared by all services
- **packages/mcp-server** — Main Cloud Run service; MCP protocol + REST admin endpoints
- **packages/utils** — Crypto, validation, Firestore helpers; dependency for all services
- **functions/** — Cloud Functions for signup, mirror, biometrics ingest
- **scripts/** — One-time setup, migration, deployment
- **firestore.rules** — Security rules; deployed via scripts/

---

## 4. Firestore Collections & Schema

### 4.1 User Data (`/users/{uid}/...`)

All private. UID (Firebase Auth) is document ID.

| Collection | Document ID | Key Fields | Purpose |
|-----------|------------|-----------|---------|
| `/users/{uid}` | `{uid}` | `username`, `display_name`, `email`, `language`, `watch_vendors`, `bio`, `age_group`, `location_country`, `created_at`, `invited_by`, `settings` | User profile; multi-tenant root |
| `/users/{uid}/sessions/{day_num}` | `String(day_num)` | `day_num`, `date`, `warmup`, `wod`, `notes`, `pain_flag`, `spine_flag`, `symptom_notes`, `source`, `lifts` (map), `created_at`, `updated_at` | One doc per training day; lifts nested as `{lift_id: {sets: [{weight_kg, reps}], pain_noted, override}}` |
| `/users/{uid}/lifts/{lift_id}` | Canonical EN ID (e.g. `back_squat`) | `display_name_en`, `aliases`, `weight_kg`, `rep_target` (10\|15\|20), `rule_status` (building\|controlled\|ready_to_progress), `sessions_at_current_weight`, `pr_weight_kg`, `pr_date`, `pr_day_num`, `last_pain_day_num`, `pain_block_remaining` (0\|1\|2), `last_session_day_num`, `created_at`, `updated_at` | Per-lift 10/15/20 progression ledger; tracks pain-block state |
| `/users/{uid}/biometrics/{date}` | `YYYY-MM-DD` | `source` (suunto\|garmin\|polar\|apple_health\|manual), `hrv_rmssd`, `sleep_hours`, `sleep_quality_score`, `recovery_score`, `resting_hr_bpm`, `raw_workout_id`, `created_at` | Canonical biometric record; vendor-agnostic |
| `/users/{uid}/raw_workouts/{id}` | Auto-generated UUID | `vendor`, `file_name`, `storage_path`, `processed`, `created_at` | Original vendor FIT/activity file metadata; processed flag tracks async job status |
| `/users/{uid}/protocol` | Single doc (implicit `protocol`) | `rule_strictness` (strict\|advisory), any user-specific rule overrides | Current training protocol; can override global rules per user |
| `/users/{uid}/sharing` | Single doc (implicit `sharing`) | `username`, `is_public`, `field_*` booleans (display_name, bio, total_sessions, sessions_per_week_avg, current_lifts, all_time_prs, age_group, location, streak_days_since_last_pain), `updated_at` | User's opt-in source of truth for public profile; triggers mirror function on change |

### 4.2 System Collections (Shared, Admin-Only or World-Readable)

| Collection | Document ID | Key Fields | Purpose | Readable |
|-----------|------------|-----------|---------|----------|
| `/usernames/{username}` | Lowercase username (3–20 chars, `[a-z][a-z0-9_-]{1,18}[a-z0-9]`) | `uid` | Global namespace; username → uid lookup; written only by on-signup function | World-readable |
| `/public_profiles/{username}` | Lowercase username | `display_name`, `bio`, `total_sessions`, `sessions_per_week_avg`, `current_lifts` (map: lift_id → {weight_kg, rule_status}), `all_time_prs` (map: lift_id → {weight_kg}), `age_group`, `generated_at` | Published aggregates; mirrors `/users/{uid}` + sharing opt-ins; written exclusively by `mirror_public_profile` function; client writes denied | World-readable |
| `/invite_codes/{code}` | 12-char human-typeable (e.g. `x7k2-9f3p-q1mw`) | `issued_at`, `issued_by`, `note`, `used_by`, `used_at`, `expires_at` (default 14 days) | Invite tokens; pre-generated by admin, consumed at signup | Anonymous get-by-id; admin list/write only |
| `/admins/{uid}` | `{uid}` | `added_at`, `added_by` | Marker collection; presence = admin role | Self-readable or admin-readable; admin-write only |
| `/mcp_tokens/{token}` | 32-byte random base64url (~43 chars) | `uid`, `issued_at`, `last_used_at`, `rotated_at` | Token → uid mapping; admin SDK writes only | Admin SDK only (security rules deny all client access) |
| `/mcp_audit/{doc_id}` | Auto-generated | `token_id_prefix` (first 8 chars only), `uid`, `tool`, `ts` | Audit log of MCP tool invocations; full token never logged | Admin SDK only (query for support/debugging) |

### 4.3 Hard Exclusions from Public Profiles (Architectural)

Regardless of user opt-in, these are NEVER surfaced in `/public_profiles`:
- Individual session content (warmup, WOD, notes, raw text)
- Any date fields beyond month-level aggregates
- `pain_flag` or `spine_flag` for any session, ever
- Symptom notes
- Biometric data (HRV, sleep, recovery, HR)
- Body weight or height
- Any data from `/users/{uid}/raw_workouts/`
- Specific dates (e.g., "trained on 2024-03-15"); only aggregate counts

---

## 5. Admin REST API Surface

**Base URL:** `https://mcp.your-domain.com` (same Cloud Run service as MCP)  
**Auth:** Firebase ID token (`Authorization: Bearer <id_token>`) + `/admins/{uid}` presence check  
**Content-Type:** `application/json`

### 5.1 Invite Management

| Method | Endpoint | Request | Response | Notes |
|--------|----------|---------|----------|-------|
| `POST` | `/admin/invites` | `{note?: string, expires_in_days?: 14}` | `{code, issued_at, issued_by, expires_at}` | Creates invite code; default expiry 14 days (1–90 range) |
| `GET` | `/admin/invites` | — | `[{code, issued_at, issued_by, note, used_by, used_at, expires_at}, ...]` | List all invites with usage status |
| `POST` | `/admin/invites/{code}/revoke` | — | `{}` | Invalidates unused code; fails if already used |

### 5.2 User Management

| Method | Endpoint | Request | Response | Notes |
|--------|----------|---------|----------|-------|
| `POST` | `/admin/users/{uid}/mcp_token/rotate` | — | `{mcp_url: "https://mcp.your-domain.com/u/{new_token}"}` | Revokes old token; issues new one; returns full MCP URL |
| `POST` | `/admin/users/{uid}/disable` | — | `{}` | Disables Firebase Auth account; security rules then deny all reads/writes |

### 5.3 Biometrics Ingest

**Base URL:** `https://ingest.your-domain.com` (separate Cloud Run service)  
**Auth:** Firebase ID token

| Method | Endpoint | Request | Response | Notes |
|--------|----------|---------|----------|-------|
| `POST` | `/biometrics/upload` | multipart/form-data: `{file, vendor: suunto\|garmin\|polar}` | `{raw_workout_id, status: "queued"}` | Accepts FIT files (max 50 MB); stores at `gs://bucket/uploads/{uid}/{filename}`; enqueues async parsing job |
| `GET` | `/biometrics/upload/{raw_workout_id}/status` | — | `{raw_workout_id, processed: bool, biometrics_date?: "YYYY-MM-DD"}` | Polls processing status; returns canonical date once processed |

---

## 6. MCP Server (Cloud Run)

### 6.1 Identity Model: Per-User URL Tokens

Each user gets a unique, unguessable MCP URL:
```
https://mcp.your-domain.com/u/{user_token}
```

- **Token:** 32-byte random, base64url-encoded (~43 chars)
- **Resolution:** On MCP connection, server resolves token → uid from `/mcp_tokens/{token}`
- **Scope:** All tool calls implicitly scoped to that uid
- **Rotation:** User can rotate from web app settings; old token immediately revoked
- **Audit:** All calls logged to `/mcp_audit` with token_id_prefix (first 8 chars only), uid, tool name, timestamp

### 6.2 MCP Tool Surface

All tools now uid-scoped via token resolution. Tool descriptions encode protocol rules (read from tool names/descriptions; model follows):

**Read-Only Tools (Phase 2):**
- `get_session(day_num)` — return session doc + aggregates
- `list_sessions(date_range?, pain_flag?, spine_flag?)` — timeline view with filters
- `get_lift(lift_id)` — current weight, PRs, rule status, pain block state
- `list_lifts()` — all lifts with current weights and rule status
- `get_protocol()` — current training rules (10/15/20, pain-block settings, etc.)
- `get_sharing()` — current public opt-ins (private; for the user viewing their own settings)

**Write Tools (Phase 3):**
- `log_session(date, warmup?, wod?, notes?, lifts: {lift_id: {sets: [{weight_kg, reps}], pain_noted?, override?}}, pain_flag?, spine_flag?, symptom_notes?)` — create new session; enforces 10/15/20 rule, pain-block, no-GHD, day-number collision
- `update_lift(lift_id, weight_kg, rep_target?, override_pain_block?)` — progresses weight; validates rule state
- `update_session(day_num, updates)` — edit existing session; read-only to pain flags (can only escalate, not clear)

### 6.3 Stateless Design

- No in-memory state; all queries to Firestore
- Scales horizontally on Cloud Run
- MCP connection closes after tool invocation; each call is independent
- Logging to Cloud Logging for observability

### 6.4 Express.js Router

The same Cloud Run service runs both MCP and REST:
```typescript
const app = express();
const mcpRouter = createMcpRouter();    // POST /u/{token} (stdio or LLM-transport)
const adminRouter = createAdminRouter(); // /admin/* routes
app.use(mcpRouter);
app.use(adminRouter);
```

---

## 7. Cloud Functions (Serverless)

### 7.1 `on-signup` — onCreate(user)

**Trigger:** `auth.onCreate({uid})`  
**Runs:** When Firebase Auth user is created (signup flow)

**Atomically:**
1. Verify invite code was not already used
2. Mark invite as used: `/invite_codes/{code}` → `{used_by: uid, used_at: now}`
3. Create `/users/{uid}` skeleton with defaults:
   ```
   {
     uid: uid,
     username: (from signup form),
     display_name: (from signup form),
     email: (from auth),
     language: "uk",
     watch_vendors: [],
     created_at: now,
     invited_by: (from invite code),
     settings: {pain_flag_hard_block: true, rule_strictness: "strict"}
   }
   ```
4. Claim username: create `/usernames/{username}` → `{uid}`
5. Initialize `/users/{uid}/sharing` with all fields: false, is_public: false
6. Initialize `/users/{uid}/protocol` with rule defaults
7. Create `/mcp_tokens/{new_token}` → `{uid, issued_at, last_used_at: null}`

**If invite invalid:** Abort before step 3 (no user created); signup fails client-side.

### 7.2 `mirror-public-profile` — onChange(/users/{uid}/sharing)

**Trigger:** `firestore.onChange('users/{uid}/sharing')`  
**Runs:** When user updates sharing preferences

**Steps:**
1. Read `/users/{uid}` (profile)
2. Read `/users/{uid}/lifts/*` (all lift ledger entries)
3. Read `/users/{uid}/sessions/*` (all session docs; count only, never field content)
4. Compute aggregates:
   - `total_sessions` = session count
   - `sessions_per_week_avg` = sessions / weeks since created_at
   - `current_lifts` = map of lift_id → {weight_kg, rule_status} (for opted-in lifts only)
   - `all_time_prs` = map of lift_id → {weight_kg} (if opt-in + field enabled)
5. Filter by `/users/{uid}/sharing` opt-ins; drop any hard-excluded fields (pain flags, dates, biometrics, etc.)
6. Write `/public_profiles/{username}`:
   ```
   {
     username: username,
     display_name: (if opted in),
     bio: (if opted in),
     total_sessions: (if opted in),
     sessions_per_week_avg: (if opted in),
     current_lifts: {...},
     all_time_prs: {...},
     age_group: (if opted in),
     generated_at: now
   }
   ```
   —omit null fields entirely; graceful render on frontend

7. Log to Cloud Logging: `{username, fields_published: [...], timestamp}`

**Error Handling:** Log to Cloud Logging + alert; do not corrupt existing public profile on retry.

### 7.3 `biometrics-process` — Triggered by raw_workouts Upload

**Trigger:** Enqueued by `/biometrics/upload` endpoint; Cloud Tasks or PubSub  
**Runs:** Async job to parse FIT files

**Steps:**
1. Fetch raw workout file from `gs://bucket/uploads/{uid}/{filename}`
2. Route by vendor to adapter:
   - `vendor == "suunto"` → SuuntoAdapter.parse(fit_bytes)
   - `vendor == "garmin"` → GarminAdapter.parse(fit_bytes)
   - `vendor == "polar"` → PolarAdapter.parse(fit_bytes)
3. Adapter returns canonical shape:
   ```
   {
     date: "YYYY-MM-DD",
     source: vendor,
     hrv_rmssd?: number,
     sleep_hours?: number,
     sleep_quality_score?: number,  // 0–100
     recovery_score?: number,       // 0–100
     resting_hr_bpm?: number
   }
   ```
4. Write to `/users/{uid}/biometrics/{date}` (merge if already exists)
5. Update `/users/{uid}/raw_workouts/{id}` → `{processed: true}`
6. Log: `{uid, raw_workout_id, biometrics_date, vendor, timestamp}`

**If parsing fails:** Log error + alert; mark `processed: false` for manual review/retry.

---

## 8. Security Rules (Firestore)

### 8.1 Rules Structure

```typescript
match /users/{uid} {
  allow read, write: if request.auth.uid == uid;
  match /{collection=**}/{document=**} {
    allow read, write: if request.auth.uid == uid;
  }
}

match /public_profiles/{username} {
  allow read: if true;                 // world-readable
  allow write: if false;               // only admin SDK (mirror function)
}

match /usernames/{username} {
  allow read: if true;                 // world-readable for resolution
  allow write: if false;               // only admin SDK (on-signup function)
}

match /invite_codes/{code} {
  allow get: if true;                  // anonymous get-by-id for signup validation
  allow list: if isAdmin();            // prevent code enumeration
  allow write: if isAdmin();           // admin create/revoke
}

match /admins/{uid} {
  allow read: if request.auth.uid == uid || isAdmin();
  allow write: if isAdmin();
}

match /mcp_tokens/{token} {
  allow read, write: if false;         // admin SDK only; client access denied
}

match /mcp_audit/{doc_id} {
  allow read, write: if false;         // admin SDK only
}

// Helper function
function isAdmin() {
  return exists(/databases/$(database)/documents/admins/$(request.auth.uid));
}
```

### 8.2 Security by Isolation

- **No shared read path between private and public.** Private data under `/users/{uid}` is never world-readable. Public data is *copied* to `/public_profiles` by a trusted Cloud Function using the admin SDK.
- **Invite codes are unguessable.** Anonymous get-by-exact-ID is safe; enumeration is blocked.
- **MCP tokens are secret.** Stored in `/mcp_tokens` with admin-SDK-only access; never exposed to client.
- **Biometric uploads are auth-gated.** File landing path includes uid; web app upload endpoints check user matches.

---

## 9. Protocol Enforcement (10/15/20 Rule, Pain-Block, No-GHD)

Implemented in MCP server **tool descriptions and validation logic**, not as data constraints.

### 9.1 10/15/20 Progression Rule

For each lift, track:
- `weight_kg` — current working weight
- `rep_target` — 10, 15, or 20 reps per set
- `rule_status` — building | controlled | ready_to_progress
- `sessions_at_current_weight` — count of sessions at current weight

**Logic (per lift, per session):**
1. If all sets at current weight hit target reps → increment `sessions_at_current_weight`
2. When `sessions_at_current_weight >= rep_target`:
   - Suggest progression to `weight_kg + 2.5kg` (rule-status → `ready_to_progress`)
   - User accepts → update weight, reset counter, rule_status → `controlled`
3. If any set < target reps → decrement counter (regression allowed if user requests)

**Tool validation (in `log_session`):**
- Validate each lift's rep target matches its ledger
- Reject progression suggestions that skip the rule

### 9.2 Pain-Flag Hard Block

When user sets `pain_flag: true` on a session:

1. Identify all lifts in that session
2. For each lift, set `pain_block_remaining: 2` (hard-block for next 2 sessions)
3. On subsequent sessions:
   - If user attempts to log heavy lift (>70% of PR) while `pain_block_remaining > 0`:
     - **Strict mode:** Refuse with error message
     - **Advisory mode:** Warn but allow with `override: true` flag
   - After session, decrement `pain_block_remaining`
4. User can set `override: true` on a specific lift-entry to bypass (preserved in document)

**Hard-block logic in `log_session`:**
```typescript
if (lift.weight_kg > lift.pr_weight_kg * 0.7 && lift.pain_block_remaining > 0) {
  if (ruleSetting === "strict") {
    throw new Error("Pain block active for 2 more sessions");
  } else {
    warn("Pain block active; override recorded");
  }
}
```

### 9.3 No-GHD (Ground-to-Head, aka Toes-to-Bar)

The GHD sit-up is excluded from logging (protocol decision). If user tries to log it:
- Tool rejects with message: "GHD sit-ups are not permitted in this protocol"
- Never creates a document

**Implementation:** Canonical lift IDs list excludes `ghd_situp`. Validation in `log_session` rejects unknown lift IDs.

### 9.4 Tool Description Encoding

Tool descriptions explicitly state rules so Claude reads them on every invocation:
```
log_session(date, lifts: {...}):
  "Log a training session. CRITICAL: 10/15/20 rule enforced.
   - If all sets at current weight hit target reps, next session must be at higher weight.
   - Pain flag blocks heavy lifts (>70% PR) for 2 sessions; override preserved.
   - GHD sit-ups are not permitted. Do not log them."
```

---

## 10. Build Phases (12 Phases, Pre-Implementation)

| Phase | Deliverable | Start Gate | End State |
|-------|------------|-----------|----------|
| **1** | Firestore schema (TS types) + security rules + historical migration (229 sessions) | Firebase project created; owner uid known | All 229 historical sessions in Firestore under your uid; security rules deployed; you read-only your own data |
| **2** | MCP server (read-only tools) + per-user token system | Phase 1 complete | Chat with Claude; `get_session`, `list_sessions`, `get_lift`, `list_lifts`, `get_protocol` work; Claude can query your data via MCP |
| **3** | MCP server (write tools) | Phase 2 complete | Log new sessions via chat; `log_session`, `update_lift` work; 10/15/20, pain-flag, no-GHD enforced |
| **4** | Web app: auth, Today view, Sessions timeline | Phase 3 + SvelteKit scaffold | Sign in to web app; view today's session + session history; read-only |
| **5** | Web app: Lift drill-down | Phase 4 complete | Deep-dive into per-lift progression; PR history, rule status, pain-block state |
| **6** | **Invite system + admin endpoints** | Phase 5 complete | Create invite codes; other users sign up successfully; MCP tokens rotate via admin endpoint |
| **7** | **Sharing settings + public-mirror function** | Phase 6 complete | User controls per-field opt-ins; mirror function publishes to `/public_profiles` |
| **8** | **Public profile page + `/community`** | Phase 7 complete | Anonymous visitors view opt-in profiles; community list (social layer live) |
| **9** | Biometrics ingest + manual FIT upload | Phase 8 complete | Upload FIT files; adapters parse; canonical biometrics written to Firestore |
| **10** | Web app: Biometrics view | Phase 9 complete | HRV, sleep, recovery trends; attach to sessions |
| **11** | (Optional) Partner-program applications | Phase 10 complete | Suunto/Garmin partner-program signup (vendor webhook/pull setup) |
| **12** | (Optional) Scheduled ingest (Garmin only) | Phase 11 complete | `python-garminconnect` puller; daily scheduled Cloud Function |

**MVP Milestones:**
- **Single-user core:** End of Phase 5 (you can log and visualize your own data)
- **Multi-tenant ready + community:** End of Phase 8 (invite others, see public profiles)
- **Biometrics ready:** End of Phase 10

**Decision Points:** Stop at any phase. Phases 11–12 require vendor partnerships.

---

## 11. Pre-Flight Blockers & Configuration

Before Phase 1 begins, confirm these:

| Blocker | Question | Decision |
|---------|----------|----------|
| **Firebase Project ID** | Which GCP project ID? (e.g., `training-log-prod`) | Required for all deployment scripts; env var |
| **Owner Username** | Your preferred username (3–20 chars, lowercase, [a-z][a-z0-9_-]*[a-z0-9])? | Used in migration script; hardcoded as inviter for first invite codes |
| **Owner UID (Firebase)** | Will be assigned on first local Firebase Auth signup; document it here after Phase 1 complete | Required for bootstrap-admin script |
| **Historical Data Format** | What format are the 229 sessions in? (Apple Journal JSON export? CSV? Internal script output?) | Migration script must know format to parse and transform to canonical schema |
| **10/15/20 Rule Confirmation** | Confirm 10 reps, then 15, then 20? Any adjustments per lift? | Bakes into tool descriptions; hard to change later |
| **Pain-Flag Escalation** | Hard-block heavy lifts (>70% PR) for 2 sessions after pain flag? Or advisory only? | Stored in `/users/{uid}/protocol`; can override per user, but document default policy |
| **Invite Expiry Default** | How long before unused invites expire? (Recommendation: 14 days) | Baked into `on-signup` function; can be overridden per invite via REST API |
| **Domain** | What is your MCP domain? (e.g., `mcp.your-domain.com`, `mcp.example-app.com`?) | Used in MCP URLs returned to users; baked into admin endpoints |

**Checklist Before Phase 1:**
- [ ] Firebase project created (GCP console)
- [ ] Firebase Auth enabled
- [ ] Firestore database created (Native mode)
- [ ] Cloud Storage bucket created
- [ ] Cloud Run and Cloud Functions enabled in quota
- [ ] Service account created (for deploy scripts)
- [ ] Historical data exported and validated
- [ ] Owner username chosen and checked for conflicts
- [ ] Domain registered and DNS pointed to Cloud Run
- [ ] .env.example filled in with real values
- [ ] First admin UID documented (will be yours; set during signup)

---

## 12. Key Architectural Constraints

### 12.1 No-GHD Rule

Ground-to-head sit-ups (GHD, toes-to-bar) are structurally prohibited. The canonical lift ID `ghd_situp` does not exist in the schema. Attempting to log it is rejected at tool invocation time.

### 12.2 Pain-Flag 2-Session Block

Any session with `pain_flag: true` blocks heavy (>70% PR) lifting for 2 subsequent sessions. Enforced in MCP tool validation, not data constraints. User can override with flag; override is recorded.

### 12.3 Per-User MCP URL Tokens

Each user's MCP URL is unique and unguessable:
```
https://mcp.your-domain.com/u/{32-byte-random-token}
```
Token resolution is admin-SDK-only; no client-side token management. Rotation revokes old token immediately.

### 12.4 Privacy by Structural Separation

`/users/{uid}` and `/public_profiles/{username}` are entirely separate collections. Public profiles are written exclusively by the `mirror_public_profile` Cloud Function (admin SDK); clients cannot write to `/public_profiles` (security rules deny). Bugs in rules cannot leak private data because they do not share a read path.

### 12.5 Invite-Only Signup

No open registration. Every user must consume an invite code at signup. Codes are pre-generated by admins, single-use, time-bound (default 14 days). Invalid/used codes are rejected before account creation.

---

## 13. Development Workflow & CI/CD (Future)

**Not yet implemented.** Once code exists:

- **Local dev:** `npm run dev` (Firebase emulator, MCP stdio)
- **Testing:** `npm run test` (Vitest + @firebase/testing)
- **Type checking:** `npm run type-check` (tsc)
- **Linting:** `npm run lint` (ESLint)
- **Deploy (manual for now):**
  - `npm run deploy:rules` — Push firestore.rules to project
  - `npm run deploy:functions` — Deploy Cloud Functions
  - `npm run deploy:mcp` — Build Docker, push to Cloud Run
  - `npm run migrate:historical` — One-time import script

**CI/CD Pipeline (recommended future):**
- GitHub Actions on PR: lint, type-check, test, contract tests vs. OpenAPI spec
- Merge to main: deploy to staging, run integration tests
- Manual approval to prod: deploy functions + MCP to prod

---

## 14. Cost Assumptions (≤10 Users, 3 Sessions/Week Each)

| Component | Free Tier | Realistic Monthly Cost |
|-----------|-----------|----------------------|
| Firestore (reads, writes, storage) | 50K reads/day, 20K writes/day, 1 GB | $0 |
| Firebase Auth (MAU) | 50K | $0 |
| Firebase Hosting (transfer) | 10 GB/month | $0 |
| Cloud Run (MCP + admin endpoints) | 2M req/month, 360K CPU-seconds | $0 |
| Cloud Functions (3 functions) | 2M invocations/month | $0 |
| Cloud Storage (raw workouts, exports) | 5 GB free | $0 |
| **Total** | — | **$0/month** |

At scale (100+ users, 10 sessions/week), expect $10–50/month in Firestore + compute.

---

## 15. Glossary

| Term | Definition |
|------|-----------|
| **uid** | Firebase Authentication user ID; 28 hex characters; unique globally |
| **day_num** | Sequential session counter starting at 1; document ID in `/sessions/{day_num}` |
| **lift_id** | Canonical English lift identifier (e.g., `back_squat`, `bench_press`); from `/lifts/{lift_id}` |
| **rule_status** | Lift progression state: `building` (reps below target), `controlled` (reps at target), `ready_to_progress` (ready to increase weight) |
| **rep_target** | Target reps per set for a lift: 10, 15, or 20 |
| **pain_block_remaining** | Counter (0, 1, 2) of sessions remaining in hard-block for heavy lifts after pain flag |
| **session_source** | Origin of session data: `mcp_chat` (logged via Claude), `migration` (imported from history), `manual` (typed in web app) |
| **MCP token** | 32-byte random string, base64url-encoded; user's secret for MCP server auth; part of MCP URL |
| **token_id_prefix** | First 8 chars of MCP token; logged to `/mcp_audit` for traceability without exposing full secret |
| **biometric_source** | Vendor of biometric data: `suunto`, `garmin`, `polar`, `apple_health`, `manual` |
| **public opt-in** | User-controlled per-field boolean in `/users/{uid}/sharing` determining what appears in public profile |
| **hard exclusion** | Data that can NEVER be published in public profiles, regardless of opt-in (pain flags, dates, biometrics, etc.) |
| **mirror function** | Cloud Function that syncs `/users/{uid}/sharing` changes to `/public_profiles/{username}` |
| **invite code** | 12-char human-typeable token (e.g., `x7k2-9f3p-q1mw`); single-use, time-bound; consumed at signup |

---

## 16. References

- **CLAUDE.md** (in repo) — High-level guidance and build order
- **training_log_architecture_v3.md** (in repo) — Full architectural specification, design decisions, open questions
- **data-models.dbml** (in `.sdlc-cgen/breakdown/F-001_training-log-system/`) — DBML schema definition
- **openapi.yaml** (in `.sdlc-cgen/breakdown/F-001_training-log-system/`) — Admin & biometrics REST API spec
- **Firebase Documentation:** https://firebase.google.com/docs
- **Cloud Run Documentation:** https://cloud.google.com/run/docs
- **Cloud Functions Documentation:** https://cloud.google.com/functions/docs
- **Firestore Security Rules Guide:** https://firebase.google.com/docs/firestore/security/start

---

**Generated:** 2026-04-26  
**Status:** Pre-implementation; awaiting Phase 1 kickoff  
**Next Step:** Read CLAUDE.md §Build Order; begin Phase 1 — Firestore types + security rules + historical migration
