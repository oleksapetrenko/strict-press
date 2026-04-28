# Strict Press

An open-source strength training log with Gemini-assisted ingestion and optional MCP access. You describe workouts in natural language (Ukrainian or English); the app normalizes them into a draft, validates the structure, and only then commits canonical session data to Firestore. Claude Desktop and other MCP-capable clients can still read your history and work with structured drafts, but they are no longer the primary ingestion path.

**Component responsibilities:**
- **Web app** — primary logging and review interface. Streams chat responses, shows draft status, and lets you commit a validated session.
- **Genkit + Gemini** — normalization layer. Turns messy workout notes into a structured draft plus clarification signals.
- **Domain core** — deterministic validation and commit layer. Owns draft rules, canonical session writes, and lift-state updates.
- **MCP server** — optional assistant adapter. Exposes read tools plus explicit draft/commit tools over the same domain logic.

## How it works

```
Web app chat  →  Genkit/Gemini  →  session draft  →  domain validation  →  Firestore /users/{uid}/...
     ↓                                                                                          ↑
Draft review + explicit commit                                                                    │
     ↓                                                                                 MCP tools / REST
Claude Desktop / other MCP clients  →  MCP server (Cloud Run)  →  same domain draft + commit flow
```

Canonical sessions and lift state live under `/users/{uid}/sessions` and `/users/{uid}/lifts`. Uncommitted ingestion candidates live under `/users/{uid}/session_drafts`.

## Ingestion flow

The app now uses a draft-before-commit workflow:

1. User enters free-form workout text in the web app.
2. Gemini normalizes it into a structured session draft.
3. Deterministic validation marks the draft `ready` or `needs_clarification`.
4. The user reviews the draft and explicitly commits it.
5. The domain layer writes the canonical session and updates lift state.

---

## MCP Configuration Guide

MCP is now a secondary interface for assistant integrations. Use it for read access, structured draft creation, and explicit draft commits. Use the web app for the main logging experience.

Choose **Production** (Cloud Run) or **Local dev** (emulator).

---

### Production setup

#### Step 1 — Deploy the MCP server

```bash
./deploy.sh --only mcp
```

Note the Cloud Run URL from the output (e.g. `https://strict-press-mcp-xxxx-ew.a.run.app`).

#### Step 2 — Find your Firebase UID

Open Firebase Console → Authentication → Users, and copy your UID. Or sign in with the web app and run:

```javascript
// browser console on the web app
firebase.auth().currentUser.uid
```

#### Step 3 — Mint your personal MCP token

```bash
npx ts-node --project scripts/tsconfig.json scripts/src/mint-token.ts \
  --project training-log-dev-1e0a4 \
  --key /path/to/training-log-dev-1e0a4-firebase-adminsdk-*.json \
  --uid YOUR_FIREBASE_UID \
  --base-url https://strict-press-mcp-xxxx-ew.a.run.app
```

This mints a 32-byte random token, writes it to `/mcp_tokens/{token}`, and prints a `mcpServers` config block to the console.

#### Step 4 — Configure Claude Desktop

Paste the output into `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "strict-press": {
      "url": "https://strict-press-mcp-xxxx-ew.a.run.app/u/YOUR_TOKEN"
    }
  }
}
```

Restart Claude Desktop. The `strict-press` server will appear in the tools panel.

---

### Local development setup

#### Step 1 — Start the full stack

```bash
./start.sh
```

This starts the Firestore emulator (port 8080), the MCP server (port 3000), and the web dev server.

#### Step 2 — Mint a token against the emulator

```bash
FIRESTORE_EMULATOR_HOST=localhost:8080 \
npx ts-node --project scripts/tsconfig.json scripts/src/mint-token.ts \
  --project training-log-dev-1e0a4 \
  --uid YOUR_FIREBASE_UID \
  --base-url http://localhost:3000
```

When `FIRESTORE_EMULATOR_HOST` is set the script writes the token to the local emulator instead of production Firestore. No service-account key needed for the emulator.

#### Step 3 — Configure Claude Desktop

```json
{
  "mcpServers": {
    "strict-press-local": {
      "url": "http://localhost:3000/u/YOUR_TOKEN"
    }
  }
}
```

Restart Claude Desktop. Use `strict-press-local` for local testing alongside the production server.

---

### Available MCP tools

| Tool | Description |
|---|---|
| `log_session` | Create or update a structured session draft from normalized fields |
| `create_session_draft` | Save a draft explicitly without committing a canonical session |
| `commit_session_draft` | Commit a previously saved ready-state draft |
| `get_session` | Retrieve a single session by day number |
| `list_sessions` | List sessions with optional date range and pain-flag filter |
| `get_lift` | Get current state of a lift (accepts canonical IDs or aliases in EN/UK) |
| `list_lifts` | List all tracked lifts with weight, rep target, rule status, and PR |

Lift names are resolved via alias — `присідання`, `squat`, and `back_squat` all address the same lift document. MCP writes are draft-first; canonical session writes happen only after a successful draft commit.

---

### Step — Log a session

The preferred path is the web app chat UI. Describe your session there, review the generated draft, and commit it once the structure looks right.

If you are using MCP directly, first create a draft and then commit it once the draft status is `ready`. Example free-form inputs that the app can normalize:

```
Back squat 3×5 @ 100kg, pain flag today — spine tight after warmup.
Присідання 100 кг 3×5, станова 120 кг (5-4-4)
Day 230: squat 102.5kg 5-5-5, bench 80kg (8-6-4), OHP 55kg 5×3
```

The normalization flow resolves lift names to canonical IDs and stores draft metadata such as confidence, missing fields, and validation errors. `pain_flag`, `spine_flag`, and `pain_noted` on individual lifts are stored as metadata — they are context for coaching and analysis, not application-enforced gates.

### Token rotation

From the web app: Settings → Rotate MCP token. Or re-run `mint-token.ts` and update `claude_desktop_config.json`.

---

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

---

## Monorepo layout

```
packages/
  domain/         Shared draft validation, commit planning, and Firestore persistence
  types/          TypeScript interfaces for all Firestore documents
  protocol/       Alias resolution, 10/15/20 rule logic, lift state computation
  mcp-server/     Cloud Run service — MCP adapter, web chat endpoint, draft commit endpoint
  web/            SvelteKit SPA — auth, chat logging, draft review, sessions, lifts

scripts/
  src/export-sessions.ts   HTML archive → sessions-raw.json
  src/load-dump.ts         sessions-normalized.json → Firestore
  src/migrate.ts           Static alias migration (legacy; use AI workflow instead)
  src/mint-token.ts        Mint a per-user MCP token and print Claude Desktop config
  NORMALIZATION_PROMPT.md  Prompt for Claude to normalize sessions-raw.json
  tests/                   html-parser unit tests (34 tests)

tests/
  security-rules/     Firestore security rules tests (requires emulator)
```

---

## Historical data migration (AI re-normalization)

The 3-step workflow for loading historical Apple Journal sessions with AI-normalized lift data:

**Step 1** — Export raw session data:
```bash
./export-sessions.sh
# → produces sessions-raw.json
```

**Step 2** — Ask Claude to normalize the data (in this Claude Code session or Claude Desktop):
> Read `sessions-raw.json`. Follow the rules in `scripts/NORMALIZATION_PROMPT.md`.
> Produce `sessions-normalized.json`.

**Step 3** — Load to Firestore:
```bash
./load-dump.sh --local --dry-run   # verify first
./load-dump.sh --local             # write to emulator
./load-dump.sh --prod              # write to production
```

---

## Running tests

```bash
# Protocol unit tests (no Firebase needed)
npm run test --workspace=@strict-press/protocol

# HTML parser tests (34 tests)
npm run test --workspace=@strict-press/scripts

# Security rules tests (requires Firebase emulator)
firebase emulators:start --only firestore &
npm run test:rules
```

---

## Local development

```bash
./start.sh    # starts Firestore emulator + MCP server + web dev server
./stop.sh     # stops all

# Load historical data into local emulator
./load-dump.sh --local --dry-run
./load-dump.sh --local
```

---

## Deployment

```bash
./deploy.sh                   # deploy everything
./deploy.sh --only rules      # Firestore rules + indexes
./deploy.sh --only web        # SvelteKit → Firebase Hosting
./deploy.sh --only mcp        # MCP server → Cloud Run
./deploy.sh --dry-run         # preview commands without executing
```

---

## Firebase project

| | |
|---|---|
| Project ID | `training-log-dev-1e0a4` |
| Hosting | `training-log-dev-1e0a4.web.app` |
| Cloud Run | `strict-press-mcp` (europe-west1) |
