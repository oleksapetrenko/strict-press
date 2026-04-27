# Feature Breakdown Checklist: Training Log System

**Feature ID:** `F-001`
**Feature Name:** `training-log-system`

## Description

A Claude-mediated fitness training log that replaces Apple Journal. Athletes describe sessions in natural language via Claude Desktop; Claude normalizes the data and writes it to Firestore via an MCP server. The MCP server is a data gateway — coaching rules and protocol reasoning live in Claude's system prompt, not the application. A SvelteKit web app provides analytics, data verification, and lift history visualization. An invite-only community lets athletes compare public profiles.

## User Stories

### Phase 1 — Firestore Foundation
- [ ] US-1: Define Firestore schema and TypeScript types (`./stories/us-1.md`)
- [ ] US-2: Implement and deploy Firestore security rules (`./stories/us-2.md`)
- [ ] US-3: Migrate 229 historical training sessions (`./stories/us-3.md`)

### Phase 2–3 — MCP Server
- [ ] US-4: Query training data via MCP read tools (`./stories/us-4.md`)
- [ ] US-5: Log a training session via natural language (`./stories/us-5.md`)
- [ ] US-6: Enforce training protocol rules in MCP write tools (`./stories/us-6.md`)

### Phase 4 — Web App: Auth + Sessions
- [ ] US-7: User authentication and sign-in (`./stories/us-7.md`)
- [ ] US-8: View today's training session (`./stories/us-8.md`)
- [ ] US-9: Browse sessions timeline (`./stories/us-9.md`)

### Phase 5 — Web App: Lift Drill-Down
- [ ] US-10: Analyze per-lift progress and history (`./stories/us-10.md`)

### Phase 6 — Invite System
- [ ] US-11: Invite-only user signup flow (`./stories/us-11.md`)
- [ ] US-12: Admin invite management (`./stories/us-12.md`)

### Phase 7 — Sharing & Public Mirror
- [ ] US-13: Configure per-field public sharing preferences (`./stories/us-13.md`)
- [ ] US-14: Public-profile mirror Cloud Function (`./stories/us-14.md`)

### Phase 8 — Public Profiles & Community
- [ ] US-15: View public athlete profile page (`./stories/us-15.md`)
- [ ] US-16: Browse community directory (`./stories/us-16.md`)

### Phase 9–10 — Biometrics
- [ ] US-17: Upload and process biometric FIT files (`./stories/us-17.md`)
- [ ] US-18: View biometrics trends dashboard (`./stories/us-18.md`)

## Story Dependencies

| Story | Blocked by | Blocks |
|---|---|---|
| US-1 | None | US-2, US-3 |
| US-2 | US-1 | US-3, US-4 |
| US-3 | US-1, US-2 | None |
| US-4 | US-2 | US-5 |
| US-5 | US-4 | US-6 |
| US-6 | US-5 | None |
| US-7 | US-2 | US-8, US-9, US-10 |
| US-8 | US-5, US-7 | None |
| US-9 | US-5, US-7 | US-10 |
| US-10 | US-9 | None |
| US-11 | US-2 | US-12 |
| US-12 | US-11 | None |
| US-13 | US-7 | US-14 |
| US-14 | US-13 | US-15, US-16 |
| US-15 | US-14 | US-16 |
| US-16 | US-15 | None |
| US-17 | US-2 | US-18 |
| US-18 | US-17, US-7 | None |

## Functional Requirements

- System MUST store all training data under `/users/{uid}/...` so that no document is readable by anyone other than its owner
- System MUST record training data faithfully as provided; coaching protocol rules are the responsibility of Claude's system prompt, not the application layer
- System MUST store `pain_flag`, `spine_flag`, and `pain_noted` as session/lift metadata for Claude's contextual reasoning — never as application gates that block writes
- System MUST copy opted-in public data to `/public_profiles/{username}` via a Cloud Function and never expose it directly from the private user tree
- System MUST enforce invite-only signup: every new account requires a valid, unexpired, unused invite code
- System MUST resolve MCP connection tokens to a specific user uid, scoping all Firestore operations to that uid
- System MUST log every MCP tool call with `{token_id_prefix, uid, tool, ts}` — the full token must never appear in logs

- User describes sessions in natural language; Claude applies coaching context (pain history, progression state) from previously stored data before calling the MCP write tool
- User MUST explicitly opt in to each public field; new accounts default to `is_public: false`
- User MUST provide a valid invite code during signup
- User CAN rotate their MCP token from the web app settings
- User CAN upload FIT files manually for biometric processing
- User CAN view any public profile without authentication
- User CAN toggle individual sharing fields independently of the master `is_public` switch

## Non-functional Requirements

- Security measured by Firestore security rules test suite MUST cover 100% of collection access patterns with zero rule gaps
- Privacy measured by the public-mirror function MUST hard-exclude `pain_flag`, `spine_flag`, biometrics, individual session content, and body measurements regardless of user opt-in settings
- Data integrity measured by migration script MUST be idempotent: running twice produces identical Firestore state with no duplicates
- Availability measured by Cloud Run MCP service MUST respond within 2 seconds for 95% of tool calls under normal load (≤10 concurrent users)
- Cost measured by monthly GCP bill MUST remain $0 for ≤10 users at 3 sessions/week under the free tier
- Auditability measured by MCP audit log MUST capture every tool call with enough context for incident investigation without ever logging the full token

## Assumptions & Constraints

### Technical Assumptions
- Firebase project exists or will be created before Phase 1 begins
- Historical data (229 sessions) is available in a parseable format (assumed JSON array)
- Node.js 20+ and Firebase CLI 13+ are available in the development environment
- Cloud Run is used for both MCP server and biometrics ingest (stateless, containerized)
- SvelteKit SPA is deployed to Firebase Hosting

### Business Assumptions
- System is invite-only for the foreseeable future (≤10 users)
- The "Elite S&C Coach" protocol document governs all training rules; changes to the protocol propagate through MCP tool descriptions
- All athletes log in Ukrainian or English; the system stores canonical lift IDs in English with bilingual aliases
- The athlete (owner) is also the initial admin; first admin bootstrapped via deployment script

### Out of Scope
- Coach ↔ athlete asymmetric permissions
- Peer-to-peer (per-friend) selective sharing
- Native mobile app
- In-app messaging, social feed, comments, or likes
- Public leaderboards by location or age group
- Nutrition or supplement tracking
- OAuth-based MCP authentication (per-user URL tokens are sufficient for ≤10 users)
