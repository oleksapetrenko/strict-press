# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Status

This is a **pre-implementation** project. The only current artifact is `training_log_architecture_v3.md`, which contains the full architectural specification. No code, build system, or configuration exists yet.

**Next step per the spec:** Phase 1 — write Firestore TypeScript types, deploy security rules, run the historical migration script (229 sessions).

---

## What This System Is

A Claude-mediated fitness training log. Users describe sessions in natural language via Claude Desktop; Claude parses, validates against a protocol (Elite S&C Coach rules), and writes structured data to Firestore via an MCP server. A SvelteKit web app visualizes the data. An invite-only community can compare public profiles.

---

## Planned Stack

| Layer | Technology |
|---|---|
| MCP server | TypeScript, Cloud Run (stateless) |
| Web app | SvelteKit SPA, Firebase Hosting |
| Database | Firestore (NoSQL) |
| Auth | Firebase Auth |
| Functions | Cloud Functions (public-mirror, on-signup) |
| Biometrics ingest | Cloud Run or Cloud Functions |
| Storage | Cloud Storage (`gs://bucket/uploads/{uid}/{filename}`) |

---

## Architecture — The Big Picture

### Three non-negotiable design choices

1. **MCP server is the data gateway, not a policy enforcer.** The application records training data faithfully. `pain_flag`, `spine_flag`, and `pain_noted` on lift entries are stored as metadata — they are context for Claude's coaching reasoning, not application gates. Coaching rules (progression, pain interpretation, GHD avoidance) live in Claude's system prompt, not the application code.

2. **Biometrics are vendor-agnostic.** Every biometric record has a `source` field; canonical schema is identical regardless of vendor. Swap or combine watches without migration.

3. **Privacy is structural, not rule-based.** `/users/{uid}/...` is never world-readable. Public data is *copied* to a separate `/public_profiles/{username}` collection by a trusted Cloud Function — bugs in security rules can't leak private data because the collections are entirely separate.

### Data flow

```
Claude Desktop → MCP server (Cloud Run) → Firestore /users/{uid}/...
                                         ↑
                          Biometrics ingest (Cloud Run/Functions)
                                         ↓
                          Public-mirror Cloud Function → /public_profiles/{username}
                                         ↓
                          Web app (SvelteKit, Firebase Hosting)
```

### Firestore collection layout

```
/users/{uid}                          ← profile (private)
/users/{uid}/sessions/{day_num}       ← one doc per training day
/users/{uid}/lifts/{lift_id}          ← per-lift ledger; tracks 10/15/20 rule status
/users/{uid}/biometrics/{date}        ← canonical HRV/sleep/recovery (vendor-agnostic)
/users/{uid}/raw_workouts/{id}        ← original vendor FIT file payloads
/users/{uid}/protocol                 ← current training protocol rules
/users/{uid}/sharing                  ← user's per-field public opt-ins

/usernames/{username}                 ← {uid} lookup; world-readable
/public_profiles/{username}           ← published aggregates; world-readable; function-written only
/invite_codes/{code}                  ← admin-managed invite codes
/admins/{uid}                         ← presence = admin
/mcp_tokens/{token}                   ← token → uid mapping; admin-only writes
/mcp_audit                            ← {token_id_prefix, uid, tool, ts}; never logs full token
```

### MCP server identity model

Each user gets a unique MCP URL: `https://mcp.your-domain.com/u/{user_token}`. The server resolves token → uid on connection; all Firestore queries are scoped to that uid. Token is 32-byte random, base64url-encoded. Rotatable from the web app settings.

Admin REST endpoints live on the same Cloud Run service, separate from MCP, gated by Firebase ID token + `/admins/{uid}` membership:
- `POST /admin/invite`, `GET /admin/invites`, `POST /admin/invites/{code}/revoke`
- `POST /admin/users/{uid}/mcp_token/rotate`, `POST /admin/users/{uid}/disable`

### Security rules shape

```
/users/{uid}/**           → read/write: uid == request.auth.uid only
/public_profiles/{username} → read: true; write: false (admin SDK only)
/usernames/{username}     → read: true; write: false (admin SDK only)
/invite_codes/{code}      → get: true (anonymous, for signup validation); list/write: isAdmin()
/admins/{uid}             → read: self or admin; write: isAdmin()
```

### Public-profile mirror pattern

User controls what's published via `/users/{uid}/sharing` (per-field booleans + master `is_public` switch). When that document changes, the `mirror_public_profile` Cloud Function reads the user's profile, lifts, and session aggregates, filters by opt-ins, and writes `/public_profiles/{username}`. Client writes to `/public_profiles` are security-rule denied.

**Hard exclusions from public profiles — never publishable regardless of opt-in:**
- Individual session content (notes, warmup, WOD, raw text)
- `pain_flag` or `spine_flag` for any session
- Biometric data (HRV, sleep, recovery, HR)
- Body weight or height
- Specific dates beyond month-level aggregates
- Any raw workout data

### Invite-only signup flow

1. User visits `/signup` with code → frontend reads `/invite_codes/{code}` (anonymous get permitted)
2. If valid (unused, not expired), Firebase Auth creates the user
3. `onCreate` Cloud Function atomically: marks code used, creates `/users/{uid}` skeleton, reserves username in `/usernames/{username}`

First admin uid is hardcoded in the deployment script. Subsequent admins added by existing admins.

---

## Build Order (from spec)

| Phase | Deliverable |
|---|---|
| 1 | Firestore TypeScript types + security rules + historical migration (229 sessions) |
| 2 | MCP server — read-only tools + per-user token system |
| 3 | MCP server — write tools |
| 4 | Web app: auth, Today view, Sessions timeline |
| 5 | Web app: Lift drill-down |
| 6 | Invite system + admin endpoints |
| 7 | Sharing settings + public-mirror Cloud Function |
| 8 | Public profile page + `/community` |
| 9 | Biometrics ingest + manual FIT upload |
| 10 | Web app: Biometrics view |
| 11–12 | (Optional) Suunto/Garmin partner-program integrations |

MVP for inviting the first other user: end of Phase 6. Public social comparison: end of Phase 8.

---

## Key Decisions Already Made

- New users default to `is_public: false` — must opt-in explicitly to appear on `/community`
- Invite expiry default: 14 days
- Username constraints: 3–20 chars, alphanumeric + dash + underscore, lowercase, must start with a letter
- Pain-flag: stored as session metadata (`pain_flag`, `spine_flag`, `pain_noted` per lift); Claude uses this context when reasoning about subsequent sessions — the application never blocks writes based on pain state
- Bilingual lift names: aliases in lift document; parser maps to canonical EN id

---

## Detailed Spec

Full schema shapes, security rule details, biometrics adapter pattern, cost analysis, and open questions are in `training_log_architecture_v3.md`.
