# Training Log System — Architectural Plan (v3)

**Goal:** Replace Apple Journal with a Claude-mediated logging system. Conversations write to Firestore, a web app visualizes the data, biometric data from a wearable enriches each session, and a small invite-only community can compare public profiles.

**Core principle:** The system is a **data collection layer**. It records training sessions exactly as provided and exposes the data to Claude for AI-mediated reasoning. Coaching rules — progression decisions, pain-flag interpretation, GHD avoidance, protocol adherence — belong in Claude's reasoning layer (the Elite S&C Coach system prompt), not in the application. The MCP server writes faithfully; Claude decides what to write.

**Three foundational design choices flow from this:**

1. **The MCP server is the data gateway, not a policy enforcer.** Tool descriptions describe what data to provide; Claude applies the coaching rules in its own reasoning before calling the tool. `pain_flag`, `spine_flag`, and `pain_noted` are stored as metadata that Claude reads on subsequent sessions — not as application gates that block writes. This keeps coaching logic in the one place it belongs: Claude's system prompt.

2. **Biometrics are vendor-agnostic.** A `source` field on every biometric record identifies the vendor; the canonical schema is the same shape regardless. Swap watches later without migration; run two watches in parallel without conflict.

3. **Privacy is the default; public is opt-in per field, never inferred.** Public profiles live in a separate mirror collection populated only by the fields a user explicitly publishes. The main `/users/{uid}/...` tree is world-readable-never. This separation is structural, not rule-based — bugs in security rules can't accidentally expose private data because there is no shared collection to leak from.

---

## 1. System Overview

```
┌─────────────────┐
│  Claude chat    │   You log a session in natural language (UK or EN)
│  (Desktop / Web)│   Claude parses, validates against protocol, asks for missing fields
└────────┬────────┘
         │ MCP protocol (tool calls)
         │ User identified by per-user URL token at connection
         ▼
┌─────────────────┐
│  MCP server     │   Stateless TypeScript service on Cloud Run
│  (Cloud Run)    │   Resolves token → uid; all queries scoped to that uid
└────────┬────────┘
         │ Firebase Admin SDK
         ▼
┌──────────────────┐         ┌──────────────────────┐
│  Firestore       │ ◄──────►│  Biometrics ingest   │  Vendor-agnostic;
│  /users/{uid}/.. │         │  (Cloud Run / Func.) │  pluggable adapters
│  /public_profiles│◄┐       └──────────────────────┘
│  /invite_codes   │ │                ▲
│  /usernames      │ │                │   Phase 1: manual FIT upload
└────────┬─────────┘ │                │   Phase 2: vendor webhook OR pull
         │           │                │
         │           │       ┌────────┴───────────┐
         │           │       │ Public-mirror      │
         │           │       │ Cloud Function     │
         │           └───────┤ (uid → public)     │
         │                   └────────────────────┘
         │ Security rules: per-collection world-readable / uid-scoped
         ▼
┌─────────────────┐
│  Web app        │   SvelteKit SPA on Firebase Hosting
│  (Hosting)      │   Auth-gated for own data; public profile pages unauthenticated
└─────────────────┘
```

Four distinct services (MCP server, biometrics ingest, public-mirror function, web app), one shared Firestore database, Firebase Auth as the identity provider. No App Engine.

---

## 2. Identity, Tenancy, and Access Control

### 2.1 Multi-tenant isolation

Every user has a Firebase Auth identity (`uid`). Every piece of their data lives under `/users/{uid}/...`. Security rules enforce that **no document under `/users/{uid}` is readable by anyone other than that uid** — not by other authenticated users, not by anonymous traffic, not by the public profile system at read time.

This rule is non-negotiable and is the structural backbone of the privacy model. Public data isn't filtered out of `/users/{uid}` — it's *copied* to a separate world-readable collection by a trusted Cloud Function. The two collections never share read paths.

### 2.2 Top-level collections

```
/users/{uid}                          ← profile (private)
/users/{uid}/sessions/{day_num}       ← one document per training day (private)
/users/{uid}/lifts/{lift_id}          ← per-lift ledger (private)
/users/{uid}/biometrics/{date}        ← canonical biometric record (private)
/users/{uid}/raw_workouts/{id}        ← original vendor payloads (private)
/users/{uid}/protocol                 ← single doc; current protocol rules (private)
/users/{uid}/sharing                  ← user's public-field opt-ins (private; read by mirror function)

/usernames/{username}                 ← {uid: ...} — uniqueness + lookup (world-readable)
/public_profiles/{username}           ← published aggregates (world-readable)
/invite_codes/{code}                  ← {issued_at, used_by, used_at, note} (admin-only)
/admins/{uid}                         ← marker; presence = admin (admin self-readable)
```

Three new collections relative to v2:

- `/usernames` — global namespace, uniqueness check at signup, `username → uid` lookup. World-readable so unauthenticated users can resolve `/profile/skopcheniuk` to a uid for the public mirror lookup. Contains nothing sensitive.
- `/public_profiles` — the world-readable mirror. Documents written exclusively by the public-mirror Cloud Function; security rules forbid client writes entirely.
- `/invite_codes` — admin-managed. Pre-generated codes consumed at signup. Empty by default, populated by you when you want to invite someone.

### 2.3 The public-profile mirror pattern

The user controls what's published via `/users/{uid}/sharing`:

```typescript
// /users/{uid}/sharing
{
  username: "skopcheniuk",
  is_public: true,                    // master switch
  fields: {
    display_name: true,
    bio: true,
    total_sessions: true,
    sessions_per_week_avg: true,
    current_lifts: true,              // current working weights, not history
    all_time_prs: false,              // PRs are personal; opt-in separately
    age_group: false,                 // "masters athlete" without revealing year
    location: false,
    streak_days_since_last_pain: false  // if true, exposes pain-flag adjacency!
  },
  updated_at: <Timestamp>
}
```

When this document changes, a Cloud Function (`mirror_public_profile`) reads:
- `/users/{uid}` (profile)
- `/users/{uid}/lifts/*` (for current_lifts and PRs)
- `/users/{uid}/sessions/*` (aggregate counts only — never field content)

…filters by the user's `fields` opt-ins, and writes a fresh `/public_profiles/{username}` document. **Nothing else can write to `/public_profiles`** — security rules deny client writes.

```typescript
// /public_profiles/{username}
{
  username: "skopcheniuk",
  display_name: "Oleksandr",
  bio: "Masters athlete, CrossFit 3x/week",
  total_sessions: 286,
  sessions_per_week_avg: 2.75,
  current_lifts: {
    back_squat: { weight_kg: 75, rule_status: "controlled" },
    deadlift: { weight_kg: 105, rule_status: "ready_to_progress" }
    // bench_press absent — not in `fields` opt-in OR field is empty
  },
  // all_time_prs absent — opt-in is false
  // No date fields. No session data. No pain flags. Period.
  generated_at: <Timestamp>
}
```

### 2.4 What can NEVER be public

Encoded in the mirror function as hard exclusions, regardless of opt-ins:

- Individual session content (warmup, WOD, notes, raw text)
- Any date fields beyond month-level granularity for aggregates
- `pain_flag` or `spine_flag` for any session, ever
- Symptom notes
- Biometric data (HRV, sleep, recovery, raw HR)
- Body weight or height
- Any data from `/users/{uid}/raw_workouts/`

The reasoning: these fields either reveal medical history (pain flags, symptoms, biometrics), enable stalker-style timeline reconstruction (specific dates of training or rest), or constitute personal physical data (weight, height). The architecture refuses to surface them, full stop. If a user requests "publish my pain flag streak" the answer is no — at the structural level, not a UI level.

The `streak_days_since_last_pain` field shown in §2.3 with `false` as default is illustrative: even though it sounds like a fun gamification stat, exposing it leaks the timing of the most recent injury. The opt-in is preserved for transparency but the recommendation is to keep it false.

### 2.5 Invite-only signup

```typescript
// /invite_codes/{code}
{
  code: "x7k2-9f3p-q1mw",              // human-typeable, 12 chars
  issued_at: <Timestamp>,
  issued_by: "<your_uid>",
  note: "for Andriy — coaching colleague",
  used_by: null,                       // uid once consumed
  used_at: null,
  expires_at: <Timestamp>              // optional, 30 days default
}
```

Signup flow:

1. User visits `/signup` with a code in URL or pastes it.
2. Frontend reads `/invite_codes/{code}` — security rule allows authenticated read of own-issued codes only, but **anonymous read by exact-document-id is permitted** (so the signup page can validate). This is safe because codes are unguessable.
3. If valid (`used_by` is null and not expired), Firebase Auth creates the user.
4. Cloud Function (`onCreate` user trigger) atomically:
   - Marks the invite as used (`used_by`, `used_at`)
   - Creates `/users/{uid}` skeleton
   - Reserves the chosen username in `/usernames/{username}`
5. If invite was already used or expired, signup fails before account creation.

You issue codes by either: (a) writing directly to `/invite_codes` from the Firestore console, or (b) hitting a small admin endpoint on the MCP server (`POST /admin/invite` with admin token). The admin endpoint is more convenient once you have more than 2-3 invites to manage.

Bootstrapping yourself: the first uid added to `/admins/{uid}` is hardcoded in a deployment script. Subsequent admins are added by existing admins via the admin endpoint.

### 2.6 Security rules, in shape

```
match /users/{uid} {
  allow read, write: if request.auth.uid == uid;
  match /{collection}/{docId=**} {
    allow read, write: if request.auth.uid == uid;
  }
}

match /public_profiles/{username} {
  allow read: if true;                 // world-readable
  allow write: if false;               // only the mirror Function (admin SDK) writes
}

match /usernames/{username} {
  allow read: if true;                 // world-readable for resolution
  allow write: if false;               // only the user-creation Function writes
}

match /invite_codes/{code} {
  allow get: if true;                  // anonymous get-by-id for signup validation
  allow list: if isAdmin();            // can't list all codes
  allow write: if isAdmin();           // admins create/revoke
}

match /admins/{uid} {
  allow read: if request.auth.uid == uid || isAdmin();
  allow write: if isAdmin();
}
```

`isAdmin()` checks for an existence of `/admins/{request.auth.uid}` doc. The first admin is created via deployment script; every subsequent admin via existing-admin write.

---

## 3. Data Model (private, per user)

Largely unchanged from v2, with two additions noted:

### 3.1 Session document

(unchanged from v2; see §2.2 of v2 for full shape)

### 3.2 Lift ledger

(unchanged from v2; see §2.3 of v2 for full shape)

### 3.3 Canonical biometrics

(unchanged from v2; see §2.4 of v2 for full shape)

### 3.4 New: User profile document

```typescript
// /users/{uid}
{
  uid: "abc123",
  username: "skopcheniuk",             // matches /usernames/{username}
  display_name: "Oleksandr",
  email: "[email protected]",        // private; never published
  language: "uk",
  watch_vendors: ["suunto"],           // for biometrics adapter routing
  
  // Profile metadata (mostly private)
  bio: "Masters athlete, CrossFit 3x/week",
  age_group: "masters",                // birth year private; only the bucket
  location_country: "UA",              // optional, never auto-populated
  
  created_at: <Timestamp>,
  invited_by: "<inviter_uid>",         // for the social graph if ever needed
  
  // Settings
  settings: {
    pain_flag_hard_block: true,        // §11 open question, default to safer answer
    rule_strictness: "strict"          // strict | advisory
  }
}
```

### 3.5 New: Sharing preferences document

(See §2.3 above for full shape — this is the user-controlled opt-in source of truth)

---

## 4. Biometrics Integration

(largely unchanged from v2 §3 — adapter pattern, vendor-specific access paths, manual upload as Phase 1)

**One change for multi-tenancy:** the biometrics ingest service receives uploads tagged with the uploading user's uid (from a signed Cloud Storage URL or authenticated upload token). Files always land under `/users/{uid}/raw_workouts/`. The adapter never needs to know the uid; it just emits canonical records, and the calling code writes them to the right path.

---

## 5. Phase 1: Manual Upload

(largely unchanged from v2 §4 — drop FIT files into Cloud Storage, function processes by vendor, attaches to nearest session)

**Multi-tenancy change:** Storage path is now `gs://bucket/uploads/{uid}/{filename}`. The Cloud Function trigger extracts `uid` from the path. Upload endpoints in the web app are auth-gated to ensure users can only write under their own `uid` prefix.

---

## 6. The MCP Server

### 6.1 Identity model — per-user URL tokens

In single-user v2, the MCP server held a single long-lived token mapping to one Firebase user. With multi-user, every user needs their own connection.

**The chosen pattern: per-user MCP URL.** When you issue an invite and the user signs up, the system mints a long-lived MCP token unique to them. The user's MCP server URL is:

```
https://mcp.your-domain.com/u/{user_token}
```

The user pastes this URL once into their Claude Desktop config. The MCP server resolves `{user_token}` → `uid` on connection, and every tool call thereafter is implicitly scoped to that uid.

**Why this over OAuth:** for ≤10 known users, OAuth's complexity isn't justified. Per-user URLs are equivalent to per-user API keys, which is the standard pattern for personal-use developer tools. The server-side mapping (`/mcp_tokens/{token} → {uid, issued_at, last_used_at}`) is a single Firestore collection, admin-only writes.

**Security model:**

- The token is unguessable (32-byte random, base64url-encoded → ~43 chars).
- Tokens are revocable: delete from `/mcp_tokens` invalidates immediately.
- Tokens are rotatable: user can request a new one from the web app's settings, old one revoked.
- All MCP calls log `{token_id_prefix, uid, tool, ts}` to a `/mcp_audit` collection for traceability. Full token never logged.

### 6.2 Tool surface (unchanged)

(same eight tools as v2 §5.2; each is now implicitly uid-scoped via the resolved token)

### 6.3 Admin endpoints (new, not MCP)

A small REST surface on the same Cloud Run service, separate from MCP, gated by admin auth:

- `POST /admin/invite` — issue a new invite code, returns the code string
- `GET /admin/invites` — list all invites with usage status
- `POST /admin/invites/{code}/revoke` — invalidate before use
- `POST /admin/users/{uid}/mcp_token/rotate` — force-rotate a user's MCP token
- `POST /admin/users/{uid}/disable` — disables a user's auth (security rules then deny everything)

Authenticated by Firebase ID token + `/admins/{uid}` membership check.

---

## 7. The Web App

### 7.1 Auth-gated views (own data)

(same six views as v2 §6.2 — Today, Sessions, Lift drill-down, Biometrics, Protocol, Upload)

### 7.2 New: Public profile views (unauthenticated)

- **`/profile/{username}`** — read-only public profile. Shows whatever fields the user has opted in to publish. Renders gracefully when fields are absent (no skeleton placeholders for fields that aren't shared — they simply don't appear).
- **`/community`** — list of public profiles (only shows users with `is_public: true`). Sortable by total sessions, weeks active, etc. Aggregate stats only, no individual session leaks.

The public profile page is intentionally simple. No charts of personal trends, no biometrics, no calendar. A name, a bio, current working weights, optionally PRs, optionally aggregate counts. The vibe is closer to an athlete's static "card" than a social profile.

### 7.3 New: Settings — sharing controls

A Settings → Sharing tab where the user toggles per-field opt-ins from §2.3. UI shows a live preview of what the public profile would look like with the current settings. Toggling any switch dirty-marks the document; saving writes `/users/{uid}/sharing`, the mirror function fires, the public profile updates within seconds.

The page also displays the explicit "what can never be made public" list (from §2.4) so users understand the architectural boundaries, not just the UI choices.

### 7.4 New: Invite management (admin-only)

A `/admin` tab visible only to users with admin status. Issues invites, revokes them, sees usage. Three buttons and a list — no need to overbuild this.

---

## 8. Historical Migration

(unchanged from v2 §7 — 229 sessions imported under your uid, idempotent, deterministic doc IDs)

One addition: the migration also creates `/users/{your_uid}` with reasonable defaults, claims your username in `/usernames`, sets `/admins/{your_uid}` so you can issue invites, and creates an empty `/users/{your_uid}/sharing` (everything off by default — your data stays private until you explicitly opt in).

---

## 9. Build Order

| Phase | Deliverable | End state |
|---|---|---|
| 1. | Firestore schema + security rules + migration script | All 229 sessions in Firestore under your uid; rules deployed; you can read your own data, no one else's |
| 2. | MCP server (read-only tools) + per-user token system | Chat with Claude about your data via MCP |
| 3. | MCP server (write tools) | Log new sessions via chat; journal app becomes optional |
| 4. | Web app: auth, Today + Sessions timeline | Visual confirmation; you can sign in |
| 5. | Web app: Lift drill-down | Live analysis dashboards |
| 6. | **Invite system + admin endpoints** | You can invite others; they sign up successfully |
| 7. | **Sharing settings + public-mirror function** | Sharing tab works; public profile reflects opt-ins |
| 8. | **Public profile page + /community** | Anonymous visitors can view opt-in profiles |
| 9. | Biometrics ingest + manual upload (Phase 1) | FIT files attach to sessions on upload |
| 10. | Web app: Biometrics view | HRV/sleep/recovery trends |
| 11. | (Optional) Path C application(s) | Submit Suunto/Garmin partner-program applications |
| 12. | (Optional) Path D for Garmin only | Scheduled puller using `python-garminconnect` |

Phases 1–5 deliver the single-user core. Phases 6–8 add the multi-tenant + public-profile layer. Phases 9–12 add biometrics. **Stop at any point.**

A defensible MVP for inviting your first additional user is end of Phase 6 (they can sign up, log sessions, see their own data). End of Phase 8 is when the social comparison angle becomes real.

---

## 10. Cost & Operational Notes

For ≤10 invite-only users, 3 sessions/week each:

| Component | Free tier | Realistic monthly cost |
|---|---|---|
| Firestore | 50K reads/day, 20K writes/day, 1 GB storage | $0 |
| Firebase Auth | 50K MAU | $0 |
| Firebase Hosting | 10 GB transfer/month | $0 |
| Cloud Run (MCP server, admin endpoints) | 2M requests/month | $0 |
| Cloud Run / Functions (biometrics, mirror) | 2M invocations/month | $0 |
| Cloud Storage (raw workout files) | 5 GB free | $0 |

Total: $0/month. Free tier accommodates dozens of users at this usage level.

Operational risks worth naming:

- **Public-mirror staleness.** If the mirror function fails silently, public profiles drift from reality. Mitigation: function logs structured errors to Cloud Logging; a daily scheduled function audits `/public_profiles` against `/users/{uid}/sharing` to detect drift; alert on mismatch.
- **Invite-code leakage.** If a code is shared publicly (forum, Twitter), anyone with it can sign up. Mitigation: short expiry (default 30 days), single-use enforcement at the function level, easy revocation via admin endpoint. For high-trust invitees, a longer expiry is fine; the default should be conservative.
- **Username squatting.** A user could claim "anthropic" or "garmin" before the rightful owner. Mitigation: maintain a small `/reserved_usernames` collection checked at signup, or moderate post-hoc by claiming unused usernames as admin and reassigning.
- **MCP token compromise.** If a user's URL leaks, all their data is exposed (read+write). Mitigation: easy rotation via web UI, audit log shows recent activity so a leak is detectable, no PII in the URL itself.
- **Single point of failure on auth.** Lose Firebase project → lose data. Mitigation: weekly Firestore export to Cloud Storage, 90-day retention. Critical for multi-user since you're now responsible for *other people's* data.

---

## 11. What This Plan Doesn't Include

- **Coach ↔ athlete asymmetric permissions.** Explicitly out of scope — could be added later but requires a real permissions graph.
- **Peer-to-peer sharing (selective per-friend).** Out of scope — public-or-private only, no granularity in between.
- **Native mobile app.** Web app is responsive; native is a separate project.
- **In-app messaging or social feed.** No comments, likes, follows. The social shape is "look at someone's static card," not "talk to them."
- **Public leaderboards by location, age, etc.** Could derive from public profiles, but not built. Would require careful PII review.
- **Coach-mode.** Not built; would require the asymmetric permission model.
- **Nutrition / supplement tracking.** Not in scope.

---

## 12. Open Questions

1. **Day-number authority on collision.** Recommendation: reject and ask, per v2.
2. **Pain-flag escalation.** Recommendation: hard-block heavy lifts (>70% PR) for 2 sessions after any 💢, override flag preserved.
3. **Bilingual canonical names.** Recommendation: aliases in lift document; parser maps to canonical EN id.
4. **(New) Public profile defaults at signup.** Should new users land with `is_public: false` (must opt-in to be visible at all) or `is_public: true` with all `fields: false` (visible as a name, but no data)? Recommendation: **`is_public: false`** — the user must take an explicit action to appear on `/community`.
5. **(New) Invite expiry default.** 7, 14, or 30 days. Recommendation: 14 days. Long enough that the recipient won't feel rushed; short enough that an accidentally-shared code becomes useless quickly.
6. **(New) Username constraints.** Length 3–20, alphanumeric + dash + underscore, lowercase only, must start with letter. Recommendation: lock these in at schema level so they can't drift.

---

**Next step:** Phase 1 — Firestore schema as TypeScript types, the security rules document, and the migration script that imports your 229 historical sessions. End of Phase 1 you'll be able to open the Firestore console, see your data in canonical shape, see the security rules deny anyone but you from reading it, and have the foundation for the MCP server to plug into in Phase 2.
