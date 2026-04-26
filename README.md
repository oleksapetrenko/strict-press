# Strict Press

A Claude-mediated strength training log. You describe a session in natural language; Claude parses it, enforces the coaching protocol, and writes structured data to Firestore. A SvelteKit web app visualises your history. An invite-only community lets you compare public profiles.

## How it works

```
Claude Desktop  →  MCP server (Cloud Run)  →  Firestore /users/{uid}/...
                                               ↑
                               Biometrics ingest (Cloud Run / Functions)
                                               ↓
                       Public-mirror Cloud Function  →  /public_profiles/{username}
                                               ↓
                           Web app (SvelteKit, Firebase Hosting)
```

You get a personal MCP URL (`https://mcp.your-domain.com/u/<token>`). Claude connects to it and gets tools scoped exclusively to your data. Nothing is shared between users at the data layer.

## Monorepo layout

```
packages/
  types/          TypeScript interfaces for all Firestore documents
  protocol/       Pure business logic — alias resolution, 10/15/20 rule,
                  pain-block state machine (71 Vitest unit tests, no Firebase dep)
  mcp-server/     Stateless Cloud Run service — MCP read + write tools
  web/            SvelteKit SPA — auth, Today view, Sessions, Lift drill-down

scripts/
  src/migrate.ts      Apple Journal HTML export → Firestore (229 sessions)
  src/mint-token.ts   Mint a per-user MCP token and print Claude Desktop config
  tests/              html-parser unit tests (26 tests)

tests/
  security-rules/     Firestore security rules tests (requires emulator)
```

## Protocol rules enforced at the data boundary

The MCP server — not the chat prompt — enforces these:

| Rule | Behaviour |
|---|---|
| **GHD block** | Any lift resolving to `glute_ham_raise` returns a hard error. No override. |
| **Pain block** | After a 💢 session, lifts above 70% of PR are blocked for 2 clean sessions. Pass `override: true` to proceed (stored in Firestore for audit). |
| **ready_to_progress** | Advisory (non-blocking) when a lift hits 20 reps at current weight. |

The 10/15/20 rep-target rule is analytics — tracked in `LiftDocument.rule_status`, surfaced on the dashboard, but not blocking writes.

## Prerequisites

- Node.js 20+
- [Firebase CLI](https://firebase.google.com/docs/cli) — `npm install -g firebase-tools`
- [Google Cloud CLI](https://cloud.google.com/sdk/docs/install) — for Cloud Run deployment

## Setup

```bash
git clone <repo>
cd strict-press
npm install
```

Copy and fill in the web app environment file:

```bash
cp packages/web/.env.example packages/web/.env
# Set VITE_FIREBASE_API_KEY and VITE_FIREBASE_APP_ID
# (Firebase Console → Project Settings → Your apps)
```

Enable **Google sign-in** in Firebase Console → Authentication → Sign-in method.

## Running tests

```bash
# Protocol unit tests (45 tests, no Firebase needed)
npm run test --workspace=@strict-press/protocol

# HTML parser tests (26 tests)
npm run test --workspace=@strict-press/scripts

# Security rules tests (requires Firebase emulator)
firebase emulators:start --only firestore &
npm run test:rules
```

## Deployment

```bash
# Deploy everything
./deploy.sh

# Deploy individual components
./deploy.sh --only rules      # Firestore rules + indexes
./deploy.sh --only web        # SvelteKit → Firebase Hosting
./deploy.sh --only mcp        # MCP server → Cloud Run

# Preview commands without executing
./deploy.sh --dry-run
```

## First-time user setup

After signing in to the web app once:

1. Get your Firebase UID from Firebase Console → Authentication → Users
2. Mint your MCP token:

```bash
npm run mint-token --workspace=@strict-press/scripts -- \
  --project training-log-dev-1e0a4 \
  --key /path/to/service-account.json \
  --uid YOUR_UID
```

This prints a `mcpServers` config block to paste into `~/Library/Application Support/Claude/claude_desktop_config.json`.

3. *(Optional)* Migrate historical data from an Apple Journal HTML export:

```bash
npm run migrate --workspace=@strict-press/scripts -- \
  --project training-log-dev-1e0a4 \
  --key /path/to/service-account.json \
  --input-dir /path/to/AppleJournalEntries/Entries \
  --uid YOUR_UID \
  --username YOUR_USERNAME \
  --dry-run
```

Remove `--dry-run` to write to Firestore.

## Firebase project

| | |
|---|---|
| Project ID | `training-log-dev-1e0a4` |
| Public name | strict-press |
| Hosting | `training-log-dev-1e0a4.web.app` |
| Cloud Run | `strict-press-mcp` (europe-west1) |
