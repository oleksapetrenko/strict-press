# Strict Press — Feature Extensions Design
**Date:** 2026-04-27  
**Status:** Approved  
**Topics:** Web chat (non-MCP entry), scheme vocabulary, accessory lifts, program tracking, landing page

---

## 1. Web Chat — LLM-Agnostic Orchestration

### Problem
The current architecture requires Claude Desktop + MCP configuration. Invited users need a zero-setup path to log sessions from the web app.

### Decision
Add a `POST /chat` REST endpoint to the existing MCP server Cloud Run service. The endpoint is the orchestration layer: it receives a natural language message, loads user context from Firestore, calls the configured LLM, executes tool calls using the existing MCP tool implementations, and streams the response back to the web chat UI.

### Endpoint contract
```
POST /chat
Authorization: Bearer <firebase_id_token>

Body: {
  message: string,
  history: { role: "user" | "assistant", content: string }[]
}

Response: Server-Sent Events stream
  data: { type: "delta", text: string }
  data: { type: "tool_call", tool: string, result: unknown }
  data: { type: "done" }
```

User identity is resolved from the Firebase ID token (not from an MCP URL token — the web chat is auth-gated via normal Firebase Auth).

### LLM adapter pattern
A thin adapter per provider normalises the provider's native function-calling format to/from the shared internal tool call interface. Each adapter is ~50 lines.

```typescript
interface LLMAdapter {
  chat(params: {
    system: string;
    messages: Message[];
    tools: ToolDefinition[];
    stream: boolean;
  }): AsyncIterable<LLMEvent>;
}

// Implementations:
class AnthropicAdapter implements LLMAdapter { ... }
class OpenAIAdapter    implements LLMAdapter { ... }
class GeminiAdapter    implements LLMAdapter { ... }
```

Provider is selected per-user via `/users/{uid}/settings.llm_provider` (`"anthropic" | "openai" | "gemini"`). API keys are stored in Cloud Run environment variables (one per provider); the user's setting selects which key is used. Default: `"anthropic"`.

### Context injection
Before calling the LLM, the endpoint reads:
- `/users/{uid}/protocol` — coaching rules
- `/users/{uid}/programs/*` where `status: "active"` — current training plans
- Last 5 sessions from `/users/{uid}/sessions` — recent history
- `/users/{uid}/lifts` — current weights and rule status

This becomes the system prompt context block. Same information Claude Desktop has via the `get_context` MCP tool, now fetched server-side automatically.

### Web app chat UI
A new `/log` route in the SvelteKit app: a minimal chat interface. Message input at the bottom, conversation thread above. Tool call results (session logged, lift updated) shown as structured cards inline in the thread, not raw JSON. Mobile-first layout — athletes log on their phone after training.

---

## 2. Workout Scheme Vocabulary

### Problem
CrossFit-style schemes (EMOM, AMRAP, ladders) and powerlifting sets are currently stored as free text in notes. This makes them unsearchable and forces the LLM to parse them each time.

### Decision
Add `scheme` as a first-class field on exercise entries. Fixed vocabulary — no Firestore collection needed.

### TypeScript types (in `@strict-press/types`)
```typescript
type SchemeType =
  | "straight_sets"   // 3×5, 5-4-4 — standard sets × reps
  | "emom"            // EMOM 12×5 — every-minute-on-the-minute
  | "amrap"           // AMRAP 10 min
  | "ladder"          // 9-8-7-5 — descending/ascending rep ladder
  | "for_time"        // 21-15-9 for time
  | "every_x_min"     // E3MOM, E2MOM — every N minutes

interface SchemeParams {
  interval_sec?: number;   // EMOM / every_x_min interval
  time_cap_sec?: number;   // AMRAP / for_time cap
  rounds?: number;         // EMOM rounds
  target_reps?: number[];  // ladder rungs or for_time rep scheme [21, 15, 9]
}

interface ExerciseEntry {
  lift_id: string;
  scheme: SchemeType;
  scheme_params?: SchemeParams;
  sets?: SetEntry[];        // for straight_sets; null for time-domain schemes
  weight_kg: number | null; // null = body weight
  notes?: string;
  pain_noted?: string;
  pain_flag?: boolean;
  spine_flag?: boolean;
}
```

### Bilingual + CrossFit lift alias resolution
The existing alias system (per-lift-doc aliases array) is extended to cover:
- Ukrainian ↔ English: `"присідання" → "back_squat"`
- CrossFit movement names: `"thruster"`, `"kipping pull-up"`, `"CTB"` (chest-to-bar) → canonical IDs
- Powerlifting variants: `"comp squat"`, `"pause deadlift"`, `"TNG deadlift"` → canonical IDs with `variant` sub-field

New `variant` optional field on `ExerciseEntry` captures meaningful sub-variants without creating separate lift IDs for each:
```typescript
variant?: "paused" | "tempo" | "competition" | "touch_and_go" | "deficit" | "banded"
```

---

## 3. Accessory Lifts

### Problem
Exercises like dips and pull-ups don't fit the main lift model cleanly: they default to body weight, have their own progression logic, and are attached to specific days rather than being the main session focus.

### Decision
Accessory lifts use the **same `/users/{uid}/lifts/{lift_id}` document structure** as main lifts. Two additions:

```typescript
// additions to the existing lift document
{
  type: "main" | "accessory",           // new — default "main"
  progression_rule: "10_15_20" | "volume_pr" | "none",  // new — default depends on type
  default_weight: "bw" | number,        // new — "bw" for bodyweight lifts
}
```

- `type: "accessory"` — no protocol enforcement from the coaching layer by default; Claude can still reason about it
- `progression_rule: "volume_pr"` — simpler tracking: a volume PR is a new maximum for `total_reps = sum(sets[i].reps)` in a single session; Claude celebrates and notes these, no weight-based rule applied; suitable for pull-ups and dips
- `progression_rule: "10_15_20"` — opt-in; applies the full Elite S&C Coach rule (useful if weighted dips become a primary focus)
- `default_weight: "bw"` — when `weight_kg` is null on an exercise entry, the UI and LLM render it as "BW"; body weight can optionally be logged on the session for absolute calculation

### Body weight tracking
`/users/{uid}/biometrics/{date}` already has a `body_weight_kg` field. The web app can optionally display `BW + Xkg` for weighted accessories when body weight for that date is available.

---

## 4. Program / Plan Documents

### Problem
Claude composes training programs (e.g., 8-week pull-up progression) in conversation but there is nowhere in the system to store them. Each new conversation starts without the plan, breaking continuity.

### Decision
New collection: `/users/{uid}/programs/{program_id}`

```typescript
interface Program {
  id: string;
  name: string;                        // "Pull-up progression wk 6–8"
  lift_id: string;                     // which lift this program is for
  status: "active" | "completed" | "paused";
  created_at: Timestamp;
  created_by: "claude" | "user";
  current_week: number;

  weeks: ProgramWeek[];
}

interface ProgramWeek {
  week_num: number;                    // 1-based
  days: {
    [weekday: string]: ProgramDay;     // "mon" | "wed" | "sat" | "sun" | etc.
  };
}

interface ProgramDay {
  scheme: SchemeType;
  scheme_params?: SchemeParams;
  target_reps: number[];               // e.g. [9, 8, 7, 5] for a ladder
  target_sets?: number;
  notes?: string;                      // "легкий" (light week indicator)
}
```

### Linking sessions to programs
Sessions gain two optional fields:
```typescript
program_ref?: {
  program_id: string;
  week_num: number;
}
```

When a session is logged against a program, the MCP `log_session` tool (and the `/chat` endpoint) sets this ref. The web app uses it to show **actual vs planned** for each exercise.

### Program lifecycle
- Claude creates a program via a new MCP write tool: `create_program`
- The web app shows active programs on the Today view (what's planned for today)
- Claude calls `update_program_week` explicitly at the end of each week's last session — it increments `current_week` and optionally marks `completed` when `current_week > weeks.length`. The app never auto-advances; Claude decides when a week is done.
- Completed programs are archived, visible in history

### Context injection
Active programs are included in the system prompt context block (§1 above). Claude always knows what week the athlete is on and what today's planned work is.

---

## 5. Landing Page

### Direction: Data First

The public landing page (`/`) is the face of Strict Press to potential invitees. It leads with proof — real numbers — before explaining what the system is.

### Structure (single page, no scroll sections)

```
┌─────────────────────────────────────┐
│  STRICT PRESS          [nav: Login] │
├─────────────────────────────────────┤
│                                     │
│   229      4.1      7               │
│  Sessions  Years   Athletes         │
│                                     │
│  A training log built for athletes  │
│  who take data as seriously as      │
│  their training.                    │
│                                     │
│  [REQUEST INVITE]                   │
│                                     │
├─────────────────────────────────────┤
│  Back Squat    102.5 kg  ↑ ready    │
│  Deadlift      140 kg    controlled │
│  Pull-ups      EMOM 12×5            │
│  (public opt-in lifts from owner)   │
└─────────────────────────────────────┘
```

### Key decisions
- Stats (229 / 4.1 / 7) are **live from Firestore** — pulled from the owner's public profile at build time (SSG) or on-demand with a short cache. They update automatically as sessions are logged.
- Working weights section shows only lifts the owner has opted in to share — renders gracefully with fewer or more entries.
- "Request Invite" links to a simple form: name + email + "why you train" → writes to `/invite_requests/{id}` (`{ name, email, reason, submitted_at, status: "pending" | "approved" | "rejected" }`); admin reviews and approves/rejects in the `/admin` web app tab, which then issues a real invite code.
- No authentication required. No JS framework dependency for the landing page itself — can be a static SvelteKit prerendered route.
- `/community` link in the nav shows public athlete cards (Phase 8).

### What the landing page does NOT have
- No charts, no session history, no biometric data
- No social feed or activity stream
- No pricing or feature list (this is not a SaaS product)
- No login wall on the landing page itself

---

## 6. New Firestore Collections / Fields Summary

| Addition | Location | Notes |
|---|---|---|
| `programs` subcollection | `/users/{uid}/programs/{id}` | Plan documents |
| `program_ref` on sessions | `/users/{uid}/sessions/{day}` | Links session to program week |
| `type` on lifts | `/users/{uid}/lifts/{id}` | `"main"` or `"accessory"` |
| `progression_rule` on lifts | `/users/{uid}/lifts/{id}` | `"10_15_20"`, `"volume_pr"`, `"none"` |
| `default_weight` on lifts | `/users/{uid}/lifts/{id}` | `"bw"` or number |
| `scheme` + `scheme_params` on exercise entries | Inside session doc | First-class scheme fields |
| `variant` on exercise entries | Inside session doc | Lift variant sub-field |
| `settings.llm_provider` on user profile | `/users/{uid}` | `"anthropic"` \| `"openai"` \| `"gemini"` |
| `/invite_requests/{id}` | Top-level collection | Landing page invite requests |

## 7. New MCP Tools

| Tool | Description |
|---|---|
| `create_program` | Write a new program document with weeks/days structure |
| `update_program_week` | Advance `current_week`, mark completed |
| `get_programs` | Read active programs (already covered by context injection, but explicit tool for Claude to query) |

## 8. Build Order Impact

These features slot into the existing build phases as follows:

| Phase | Addition |
|---|---|
| Phase 1 (types + rules) | Add `SchemeType`, `SchemeParams`, accessory lift fields, program collection type |
| Phase 2 (MCP read tools) | Add `get_programs` tool |
| Phase 3 (MCP write tools) | Add `create_program`, `update_program_week`; update `log_session` to accept `program_ref` and scheme fields |
| Phase 4 (web app) | Add `/log` chat route; LLM adapter layer; `POST /chat` endpoint |
| Phase 4 (web app) | Add prerendered `/` landing page with live stats |
| Phase 5 (lift drill-down) | Show actual vs planned for program-linked sessions |

---

## Open Questions Resolved

| # | Question | Decision |
|---|---|---|
| Q1 | Terminology: unified dictionary? | TypeScript enum in code; lift doc aliases extended for CrossFit + PL variants |
| Q2 | Accessory work model? | Full lift model + `type`, `progression_rule`, `default_weight: "bw"` |
| Q3 | Pull-up / program tracking? | `/users/{uid}/programs/{id}` flat doc; sessions reference program+week |
| Q4 | Landing page direction? | Data First — live stats hero, real lift weights, single CTA |
| Q5 | Non-MCP entry point? | `POST /chat` on MCP server; LLM-agnostic adapter; Firebase ID token auth |
