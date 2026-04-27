# Strict Press

A Claude-mediated strength training log. You describe workouts in natural language (Ukrainian or English); Claude normalizes the data and writes it to Firestore via MCP. A SvelteKit web app lets you verify data quality, review analytics, and compare public profiles with invited teammates.

**Component responsibilities:**
- **Claude** — intelligence layer. Normalizes lift names, parses natural language, provides coaching context from your history.
- **MCP server** — data gateway. Accepts structured tool calls, resolves lift aliases, writes to Firestore faithfully. No application-level coaching enforcement.
- **Web app** — analytics and verification layer. Read-only view into Firestore — use it to check that sessions were recorded correctly, browse lift progress charts, and spot normalization issues to fix.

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

You get a personal MCP URL (`https://mcp.your-domain.com/u/<token>`). Claude connects to it and gets tools scoped exclusively to your data.

---

## MCP Configuration Guide

This is the main entry point for day-to-day use.

### Step 1 — Deploy the MCP server

```bash
./deploy.sh --only mcp
```

Note the Cloud Run URL from the output (e.g. `https://strict-press-mcp-xxxx-ew.a.run.app`).

### Step 2 — Mint your personal MCP token

```bash
npx ts-node --project scripts/tsconfig.json scripts/src/mint-token.ts \
  --project training-log-dev-1e0a4 \
  --key /path/to/training-log-dev-1e0a4-firebase-adminsdk-*.json \
  --uid YOUR_FIREBASE_UID \
  --base-url https://strict-press-mcp-xxxx-ew.a.run.app
```

This mints a 32-byte random token, writes it to `/mcp_tokens/{token}`, and prints a `mcpServers` config block to the console.

### Step 3 — Configure Claude Desktop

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

### Step 4 — Log a session

Just describe your session in Claude Desktop. Examples:

```
Back squat 3×5 @ 100kg, pain flag today — spine tight after warmup.
Присідання 100 кг 3×5, станова 120 кг (5-4-4)
Day 230: squat 102.5kg 5-5-5, bench 80kg (8-6-4), OHP 55kg 5×3
```

Claude reads the session, normalizes lift names to canonical IDs, and calls the `log_session` tool to write to Firestore. `pain_flag`, `spine_flag`, and `pain_noted` on individual lifts are stored as metadata — they are context for Claude's coaching reasoning, not application-enforced gates.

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
  types/          TypeScript interfaces for all Firestore documents
  protocol/       Alias resolution, 10/15/20 rule logic, lift state computation
  mcp-server/     Stateless Cloud Run service — MCP read + write tools
  web/            SvelteKit SPA — auth, Today view, Sessions, Lift drill-down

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
