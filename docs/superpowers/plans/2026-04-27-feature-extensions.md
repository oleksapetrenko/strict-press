# Feature Extensions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend Strict Press with scheme vocabulary, accessory lift support, program tracking, LLM-agnostic web chat, and a Data First landing page.

**Architecture:** Two phases — Phase 1 (Tasks 1–8) adds data model + MCP tool extensions and can be shipped/tested independently. Phase 2 (Tasks 9–14) adds the /chat orchestration endpoint and SvelteKit UI, which depend on Phase 1. Each phase ends with working, testable software.

**Tech Stack:** TypeScript, Firebase Admin SDK, Express, `@anthropic-ai/sdk`, `openai`, `@google/generative-ai`, SvelteKit, Vitest.

---

## File Map

**Phase 1 — Data model + MCP**

| File | Action | Purpose |
|---|---|---|
| `packages/types/src/scheme.ts` | Create | `SchemeType`, `SchemeParams`, `LiftVariant` |
| `packages/types/src/program.ts` | Create | `ProgramDocument`, `ProgramWeek`, `ProgramDay` |
| `packages/types/src/invite-request.ts` | Create | `InviteRequestDocument` |
| `packages/types/src/lift.ts` | Modify | Add `type`, `progression_rule`, `default_weight` |
| `packages/types/src/session.ts` | Modify | Add `scheme`, `variant`, `weight_kg`, `program_ref` to entries |
| `packages/types/src/user.ts` | Modify | Add `llm_provider` to `UserSettings` |
| `packages/types/src/index.ts` | Modify | Re-export new types |
| `packages/protocol/src/aliases.ts` | Modify | Add CrossFit + PL variant aliases, `dip`, `thruster` |
| `packages/protocol/src/volume-pr.ts` | Create | `computeVolumePR` logic |
| `packages/protocol/src/volume-pr.test.ts` | Create | Unit tests |
| `packages/protocol/src/index.ts` | Modify | Re-export `computeVolumePR` |
| `packages/mcp-server/src/tools/programs.ts` | Create | `createProgram`, `getPrograms`, `updateProgramWeek` functions + MCP registration |
| `packages/mcp-server/src/tools/write.ts` | Modify | Accept `scheme`, `variant`, `weight_kg`, `program_ref` in `log_session` |
| `packages/mcp-server/src/index.ts` | Modify | Register program tools |

**Phase 2 — Web chat + Landing page**

| File | Action | Purpose |
|---|---|---|
| `packages/mcp-server/src/chat/adapter.ts` | Create | `LLMAdapter` interface + shared types |
| `packages/mcp-server/src/chat/anthropic.ts` | Create | `AnthropicAdapter` |
| `packages/mcp-server/src/chat/openai.ts` | Create | `OpenAIAdapter` |
| `packages/mcp-server/src/chat/gemini.ts` | Create | `GeminiAdapter` |
| `packages/mcp-server/src/chat/context.ts` | Create | `buildSystemPrompt` — reads Firestore, returns context string |
| `packages/mcp-server/src/chat/orchestrate.ts` | Create | Agentic loop — adapter → tool execution → SSE events |
| `packages/mcp-server/src/index.ts` | Modify | Add `POST /chat` route |
| `packages/mcp-server/package.json` | Modify | Add LLM SDK dependencies |
| `packages/web/src/lib/api/chat.ts` | Create | SSE client — `streamChat()` async generator |
| `packages/web/src/lib/components/ChatMessage.svelte` | Create | Message bubble |
| `packages/web/src/lib/components/ToolCallCard.svelte` | Create | Structured tool result card |
| `packages/web/src/routes/log/+page.svelte` | Create | Chat UI route |
| `packages/web/src/routes/+page.svelte` | Modify | Data First landing page |

---

## Phase 1 — Data Model + MCP Tools

---

### Task 1: Add scheme vocabulary types

**Files:**
- Create: `packages/types/src/scheme.ts`
- Modify: `packages/types/src/index.ts`

- [ ] **Step 1: Create scheme.ts**

```typescript
// packages/types/src/scheme.ts

export type SchemeType =
  | 'straight_sets'
  | 'emom'
  | 'amrap'
  | 'ladder'
  | 'for_time'
  | 'every_x_min';

export interface SchemeParams {
  interval_sec?: number;
  time_cap_sec?: number;
  rounds?: number;
  target_reps?: number[];
}

export type LiftVariant =
  | 'paused'
  | 'tempo'
  | 'competition'
  | 'touch_and_go'
  | 'deficit'
  | 'banded';
```

- [ ] **Step 2: Add export to index.ts**

Add the following line to `packages/types/src/index.ts` (after the existing exports):

```typescript
export * from './scheme.js';
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/types
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/types/src/scheme.ts packages/types/src/index.ts
git commit -m "feat(types): add SchemeType, SchemeParams, LiftVariant"
```

---

### Task 2: Add program document types

**Files:**
- Create: `packages/types/src/program.ts`
- Modify: `packages/types/src/index.ts`

- [ ] **Step 1: Create program.ts**

```typescript
// packages/types/src/program.ts
import type { Timestamp } from 'firebase-admin/firestore';
import type { SchemeType, SchemeParams } from './scheme.js';

export interface ProgramDay {
  scheme: SchemeType;
  scheme_params?: SchemeParams;
  target_reps: number[];
  target_sets?: number;
  notes?: string;
}

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface ProgramWeek {
  week_num: number;
  days: Partial<Record<Weekday, ProgramDay>>;
}

export interface ProgramDocument {
  id: string;
  name: string;
  lift_id: string;
  status: 'active' | 'completed' | 'paused';
  created_at: Timestamp;
  created_by: 'claude' | 'user';
  current_week: number;
  weeks: ProgramWeek[];
}
```

- [ ] **Step 2: Export from index.ts**

Add to `packages/types/src/index.ts`:

```typescript
export * from './program.js';
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/types
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/types/src/program.ts packages/types/src/index.ts
git commit -m "feat(types): add ProgramDocument, ProgramWeek, ProgramDay"
```

---

### Task 3: Add invite-request type

**Files:**
- Create: `packages/types/src/invite-request.ts`
- Modify: `packages/types/src/index.ts`

- [ ] **Step 1: Create invite-request.ts**

```typescript
// packages/types/src/invite-request.ts
import type { Timestamp } from 'firebase-admin/firestore';

export interface InviteRequestDocument {
  name: string;
  email: string;
  reason: string;
  submitted_at: Timestamp;
  status: 'pending' | 'approved' | 'rejected';
}
```

- [ ] **Step 2: Export from index.ts**

Add to `packages/types/src/index.ts`:

```typescript
export * from './invite-request.js';
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/types
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/types/src/invite-request.ts packages/types/src/index.ts
git commit -m "feat(types): add InviteRequestDocument"
```

---

### Task 4: Extend LiftDocument, SessionLiftEntry, UserSettings

**Files:**
- Modify: `packages/types/src/lift.ts`
- Modify: `packages/types/src/session.ts`
- Modify: `packages/types/src/user.ts`

- [ ] **Step 1: Extend lift.ts**

Replace the contents of `packages/types/src/lift.ts` with:

```typescript
// packages/types/src/lift.ts
import type { Timestamp } from 'firebase-admin/firestore';

export type RepTarget = 10 | 15 | 20;
export type RuleStatus = 'building' | 'controlled' | 'ready_to_progress';
export type LiftType = 'main' | 'accessory';
export type ProgressionRule = '10_15_20' | 'volume_pr' | 'none';
export type DefaultWeight = 'bw' | number;

export interface LiftDocument {
  lift_id: string;
  display_name_en: string;
  aliases: string[];
  weight_kg: number;
  rep_target: RepTarget;
  rule_status: RuleStatus;
  sessions_at_current_weight: number;
  pr_weight_kg: number;
  pr_date: Timestamp;
  pr_day_num: number;
  last_pain_day_num: number | null;
  last_session_day_num: number;
  created_at: Timestamp;
  updated_at: Timestamp;
  // New fields — optional for backward compat with migrated data
  type?: LiftType;
  progression_rule?: ProgressionRule;
  default_weight?: DefaultWeight;
}
```

- [ ] **Step 2: Extend session.ts**

Replace the contents of `packages/types/src/session.ts` with:

```typescript
// packages/types/src/session.ts
import type { Timestamp } from 'firebase-admin/firestore';
import type { SchemeType, SchemeParams, LiftVariant } from './scheme.js';

export interface LiftSet {
  weight_kg: number;
  reps: number;
}

export interface SessionLiftEntry {
  sets: LiftSet[];
  pain_noted?: boolean;
  override?: boolean;
  // New fields — optional for backward compat with migrated data
  scheme?: SchemeType;
  scheme_params?: SchemeParams;
  variant?: LiftVariant;
  weight_kg?: number | null;  // null = body weight; overrides lift.default_weight
}

export interface ProgramRef {
  program_id: string;
  week_num: number;
}

export type SessionSource = 'mcp_chat' | 'migration' | 'ai_migration' | 'manual' | 'rest_api' | 'web_chat';

export interface SessionDocument {
  day_num: number;
  date: Timestamp;
  warmup?: string;
  wod?: string;
  notes?: string;
  pain_flag: boolean;
  spine_flag: boolean;
  symptom_notes?: string;
  lifts: Record<string, SessionLiftEntry>;
  source: SessionSource;
  created_at: Timestamp;
  updated_at: Timestamp;
  // New field
  program_ref?: ProgramRef;
}
```

- [ ] **Step 3: Extend user.ts**

Replace the contents of `packages/types/src/user.ts` with:

```typescript
// packages/types/src/user.ts
import type { Timestamp } from 'firebase-admin/firestore';

export type Language = 'uk' | 'en';
export type AgeGroup = 'open' | 'masters' | 'masters35' | 'masters40' | 'masters45' | 'masters50';
export type RuleStrictness = 'strict' | 'advisory';
export type LLMProvider = 'anthropic' | 'openai' | 'gemini';

export interface UserSettings {
  pain_flag_hard_block: boolean;
  rule_strictness: RuleStrictness;
  llm_provider?: LLMProvider;
}

export interface UserDocument {
  uid: string;
  username: string;
  display_name: string;
  email: string;
  language: Language;
  watch_vendors: string[];
  bio?: string;
  age_group?: AgeGroup;
  location_country?: string;
  invited_by?: string;
  settings: UserSettings;
  created_at: Timestamp;
}
```

- [ ] **Step 4: Typecheck the full types package**

```bash
npm run typecheck --workspace=@strict-press/types
```

Expected: no errors.

- [ ] **Step 5: Typecheck dependent packages**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors (all new fields are optional).

- [ ] **Step 6: Commit**

```bash
git add packages/types/src/lift.ts packages/types/src/session.ts packages/types/src/user.ts
git commit -m "feat(types): extend LiftDocument, SessionLiftEntry, UserSettings with new fields"
```

---

### Task 5: Extend protocol aliases — CrossFit + PL + accessory lifts

**Files:**
- Modify: `packages/protocol/src/aliases.ts`

- [ ] **Step 1: Add new canonical lifts and aliases**

In `packages/protocol/src/aliases.ts`, extend `LIFT_DISPLAY_NAMES` and `LIFT_ALIASES` as follows. Add the new entries shown — do not remove existing ones.

```typescript
// Add to LIFT_DISPLAY_NAMES:
  dip: 'Dip',
  thruster: 'Thruster',
  ring_muscle_up: 'Ring Muscle-up',
  bar_muscle_up: 'Bar Muscle-up',
  toes_to_bar: 'Toes-to-Bar',
  wall_ball: 'Wall Ball',
  box_jump: 'Box Jump',
  double_under: 'Double Under',
  burpee: 'Burpee',
  kettlebell_swing: 'Kettlebell Swing',
  row: 'Row (Erg)',
```

```typescript
// Add to LIFT_ALIASES:
  dip: [
    'діп', 'бруся', 'на брусах', 'брусся', 'dip', 'dips',
    'chest dip', 'tricep dip',
  ],
  thruster: [
    'трастер', 'thruster', 'thrusters',
  ],
  ring_muscle_up: [
    'виходи на кільцях', 'ring muscle-up', 'ring muscle up', 'rmu',
  ],
  bar_muscle_up: [
    'виходи на перекладині', 'bar muscle-up', 'bar muscle up', 'bmu',
  ],
  toes_to_bar: [
    'ноги до перекладини', 'toes-to-bar', 'toes to bar', 't2b', 'ttb',
  ],
  wall_ball: [
    'вол-бол', 'волбол', 'wall ball', 'wall balls', 'wb',
  ],
  box_jump: [
    'стрибки на ящик', 'box jump', 'box jumps', 'bj',
  ],
  double_under: [
    'подвійні', 'подвійне', 'double under', 'double-under', 'double unders', 'du', 'dus',
  ],
  burpee: [
    'бурпі', 'burpee', 'burpees',
  ],
  kettlebell_swing: [
    'махи гирею', 'kettlebell swing', 'kb swing', 'swing', 'american swing', 'russian swing',
  ],
  row: [
    'веслування', 'row', 'rowing', 'erg', 'ergometer', 'concept2',
  ],
```

Also add CrossFit variants as aliases on existing lifts:

```typescript
// Add to pull_up aliases:
  'kipping pull-up', 'kipping', 'kipping pull up',
  'chest-to-bar', 'chest to bar', 'ctb', 'c2b',
  'strict pull-up', 'strict pull up',
  'weighted pull-up', 'weighted pullup',

// Add to back_squat aliases:
  'comp squat', 'competition squat', 'low bar squat', 'high bar squat',

// Add to deadlift aliases:
  'pause deadlift', 'paused deadlift',
  'tng deadlift', 'touch and go deadlift', 'touch-and-go deadlift',
  'sumo deadlift', 'sumo',
  'deficit deadlift',

// Add to clean aliases:
  'squat clean', 'full clean',

// Add to snatch aliases:
  'squat snatch', 'full snatch',
```

- [ ] **Step 2: Typecheck protocol**

```bash
npm run typecheck --workspace=@strict-press/protocol
```

Expected: no errors.

- [ ] **Step 3: Run existing protocol tests**

```bash
npm run test --workspace=@strict-press/protocol
```

Expected: all pass (aliases tests should still cover the existing entries).

- [ ] **Step 4: Commit**

```bash
git add packages/protocol/src/aliases.ts
git commit -m "feat(protocol): add CrossFit, PL variant, and accessory lift aliases"
```

---

### Task 6: Add volume PR logic to protocol

**Files:**
- Create: `packages/protocol/src/volume-pr.ts`
- Create: `packages/protocol/src/volume-pr.test.ts`
- Modify: `packages/protocol/src/index.ts`

- [ ] **Step 1: Write the failing test first**

```typescript
// packages/protocol/src/volume-pr.test.ts
import { describe, it, expect } from 'vitest';
import { computeVolumePR } from './volume-pr.js';

describe('computeVolumePR', () => {
  it('treats first session as a PR when no prior history', () => {
    const result = computeVolumePR([{ reps: 7 }, { reps: 7 }, { reps: 7 }, { reps: 7 }], null);
    expect(result.total_reps).toBe(28);
    expect(result.is_pr).toBe(true);
    expect(result.previous_pr).toBeUndefined();
  });

  it('returns is_pr true when total reps exceeds previous best', () => {
    const result = computeVolumePR([{ reps: 9 }, { reps: 8 }, { reps: 7 }, { reps: 5 }], 25);
    expect(result.total_reps).toBe(29);
    expect(result.is_pr).toBe(true);
    expect(result.previous_pr).toBe(25);
  });

  it('returns is_pr false when total reps equals previous best', () => {
    const result = computeVolumePR([{ reps: 5 }, { reps: 5 }], 10);
    expect(result.total_reps).toBe(10);
    expect(result.is_pr).toBe(false);
  });

  it('returns is_pr false when total reps is less than previous best', () => {
    const result = computeVolumePR([{ reps: 4 }, { reps: 4 }, { reps: 4 }], 20);
    expect(result.total_reps).toBe(12);
    expect(result.is_pr).toBe(false);
  });

  it('handles empty sets gracefully', () => {
    const result = computeVolumePR([], null);
    expect(result.total_reps).toBe(0);
    expect(result.is_pr).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to confirm it fails**

```bash
npm run test --workspace=@strict-press/protocol -- --reporter=verbose volume-pr
```

Expected: FAIL — `computeVolumePR` not found.

- [ ] **Step 3: Implement volume-pr.ts**

```typescript
// packages/protocol/src/volume-pr.ts

export interface VolumePRResult {
  total_reps: number;
  is_pr: boolean;
  previous_pr?: number;
}

export function computeVolumePR(
  sets: { reps: number }[],
  previousBestReps: number | null,
): VolumePRResult {
  const total_reps = sets.reduce((sum, s) => sum + s.reps, 0);
  if (sets.length === 0) {
    return { total_reps: 0, is_pr: false };
  }
  const previous_pr = previousBestReps ?? undefined;
  const is_pr = previousBestReps === null || total_reps > previousBestReps;
  return { total_reps, is_pr, previous_pr };
}
```

- [ ] **Step 4: Run test to confirm it passes**

```bash
npm run test --workspace=@strict-press/protocol -- --reporter=verbose volume-pr
```

Expected: all 5 tests PASS.

- [ ] **Step 5: Export from protocol index.ts**

Add to `packages/protocol/src/index.ts`:

```typescript
export * from './volume-pr.js';
```

- [ ] **Step 6: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/protocol
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add packages/protocol/src/volume-pr.ts packages/protocol/src/volume-pr.test.ts packages/protocol/src/index.ts
git commit -m "feat(protocol): add computeVolumePR for accessory lift tracking"
```

---

### Task 7: Add MCP program tools

**Files:**
- Create: `packages/mcp-server/src/tools/programs.ts`
- Modify: `packages/mcp-server/src/index.ts`

- [ ] **Step 1: Create programs.ts**

```typescript
// packages/mcp-server/src/tools/programs.ts
import { z } from 'zod';
import { Timestamp } from 'firebase-admin/firestore';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getDb } from '../firebase.js';
import { writeAudit } from '../audit.js';
import type { ProgramDocument, ProgramWeek, Weekday } from '@strict-press/types';

// ── Zod schemas ───────────────────────────────────────────────────────────────

const SchemeTypeSchema = z.enum([
  'straight_sets', 'emom', 'amrap', 'ladder', 'for_time', 'every_x_min',
]);

const ProgramDaySchema = z.object({
  scheme: SchemeTypeSchema,
  scheme_params: z.object({
    interval_sec: z.number().optional(),
    time_cap_sec: z.number().optional(),
    rounds: z.number().optional(),
    target_reps: z.array(z.number()).optional(),
  }).optional(),
  target_reps: z.array(z.number()),
  target_sets: z.number().optional(),
  notes: z.string().optional(),
});

const WeekdaySchema = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);

const ProgramWeekSchema = z.object({
  week_num: z.number().int().min(1),
  days: z.record(WeekdaySchema, ProgramDaySchema),
});

const CreateProgramSchema = z.object({
  name: z.string().min(1).describe('Human-readable name, e.g. "Pull-up progression wk 6–8"'),
  lift_id: z.string().min(1).describe('Canonical lift ID this program is for, e.g. "pull_up"'),
  weeks: z.array(ProgramWeekSchema).min(1).describe('Array of weekly plans, 1-indexed'),
});

// ── Core functions (exported for use by orchestrate.ts) ───────────────────────

export async function createProgram(
  uid: string,
  tokenPrefix: string,
  input: z.infer<typeof CreateProgramSchema>,
): Promise<{ ok: true; program_id: string }> {
  writeAudit(tokenPrefix, uid, 'create_program');
  const db = getDb();
  const docRef = db.collection('users').doc(uid).collection('programs').doc();
  const program: ProgramDocument = {
    id: docRef.id,
    name: input.name,
    lift_id: input.lift_id,
    status: 'active',
    created_at: Timestamp.now(),
    created_by: 'claude',
    current_week: 1,
    weeks: input.weeks as ProgramWeek[],
  };
  await docRef.set(program);
  return { ok: true, program_id: docRef.id };
}

export async function getPrograms(
  uid: string,
  tokenPrefix: string,
  status: 'active' | 'completed' | 'paused' | 'all' = 'active',
): Promise<ProgramDocument[]> {
  writeAudit(tokenPrefix, uid, 'get_programs');
  const db = getDb();
  const ref = db.collection('users').doc(uid).collection('programs');
  const query = status === 'all' ? ref : ref.where('status', '==', status);
  const snap = await query.get();
  return snap.docs.map(d => d.data() as ProgramDocument);
}

export async function updateProgramWeek(
  uid: string,
  tokenPrefix: string,
  program_id: string,
  action: 'advance_week' | 'complete' | 'pause' | 'resume',
): Promise<{ ok: true; status?: string; current_week?: number }> {
  writeAudit(tokenPrefix, uid, 'update_program_week');
  const db = getDb();
  const docRef = db.collection('users').doc(uid).collection('programs').doc(program_id);
  const snap = await docRef.get();
  if (!snap.exists) throw new Error(`Program ${program_id} not found`);

  const program = snap.data() as ProgramDocument;
  let update: Partial<Pick<ProgramDocument, 'status' | 'current_week'>> = {};

  if (action === 'advance_week') {
    const next = program.current_week + 1;
    update = next > program.weeks.length
      ? { status: 'completed' }
      : { current_week: next };
  } else if (action === 'complete') {
    update = { status: 'completed' };
  } else if (action === 'pause') {
    update = { status: 'paused' };
  } else if (action === 'resume') {
    update = { status: 'active' };
  }

  await docRef.update(update);
  return { ok: true, ...update };
}

// ── MCP tool registration ─────────────────────────────────────────────────────

export function registerProgramTools(server: McpServer, uid: string, token: string): void {
  const tokenPrefix = token.slice(0, 8);

  server.registerTool('create_program', {
    description: `Store a Claude-composed training program. Use this when the athlete wants to save a training cycle for a specific lift (e.g. an 8-week pull-up progression). The program is immediately set as active with current_week = 1.`,
    inputSchema: CreateProgramSchema.shape,
  }, async (input) => {
    const result = await createProgram(uid, tokenPrefix, input);
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  });

  server.registerTool('get_programs', {
    description: `List training programs. Returns active programs by default. Use status: "all" to see completed and paused programs too.`,
    inputSchema: {
      status: z.enum(['active', 'completed', 'paused', 'all']).optional().default('active'),
    },
  }, async ({ status }) => {
    const programs = await getPrograms(uid, tokenPrefix, status);
    return { content: [{ type: 'text', text: JSON.stringify(programs, null, 2) }] };
  });

  server.registerTool('update_program_week', {
    description: `Advance the current week of a program, or change its status. Call advance_week at the end of the final session in each week — the system auto-marks the program completed when current_week exceeds total weeks.`,
    inputSchema: {
      program_id: z.string().describe('The program document ID returned by create_program'),
      action: z.enum(['advance_week', 'complete', 'pause', 'resume']),
    },
  }, async ({ program_id, action }) => {
    try {
      const result = await updateProgramWeek(uid, tokenPrefix, program_id, action);
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
    } catch (err) {
      return { content: [{ type: 'text', text: (err as Error).message }], isError: true };
    }
  });
}
```

- [ ] **Step 2: Register program tools in index.ts**

In `packages/mcp-server/src/index.ts`, add the import and registration call:

```typescript
// Add to imports (line 6, after registerWriteTools import):
import { registerProgramTools } from './tools/programs.js';
```

```typescript
// Add inside the app.all('/u/:token', ...) handler, after registerWriteTools:
registerProgramTools(server, uid, token);
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/mcp-server/src/tools/programs.ts packages/mcp-server/src/index.ts
git commit -m "feat(mcp): add create_program, get_programs, update_program_week tools"
```

---

### Task 8: Update log_session for scheme fields and program_ref

**Files:**
- Modify: `packages/mcp-server/src/tools/write.ts`

- [ ] **Step 1: Update SessionLiftEntrySchema in write.ts**

In `packages/mcp-server/src/tools/write.ts`, replace the `SessionLiftEntrySchema` definition:

```typescript
// Replace the existing SessionLiftEntrySchema:
const SchemeTypeSchema = z.enum([
  'straight_sets', 'emom', 'amrap', 'ladder', 'for_time', 'every_x_min',
]);

export const SessionLiftEntrySchema = z.object({
  sets: z.array(LiftSetSchema).min(1),
  pain_noted: z.boolean().optional().default(false),
  override: z.boolean().optional().default(false),
  scheme: SchemeTypeSchema.optional(),
  scheme_params: z.object({
    interval_sec: z.number().optional(),
    time_cap_sec: z.number().optional(),
    rounds: z.number().optional(),
    target_reps: z.array(z.number()).optional(),
  }).optional(),
  variant: z.enum(['paused', 'tempo', 'competition', 'touch_and_go', 'deficit', 'banded']).optional(),
  weight_kg: z.number().nullable().optional(),
});
```

- [ ] **Step 2: Update LogSessionSchema to accept program_ref**

In `packages/mcp-server/src/tools/write.ts`, add `program_ref` to `LogSessionSchema`:

```typescript
// Add to LogSessionSchema (after symptom_notes line):
  program_ref: z.object({
    program_id: z.string(),
    week_num: z.number().int().min(1),
  }).optional(),
```

- [ ] **Step 3: Update sessionDoc construction in logSession**

In the `logSession` function in `write.ts`, update the `sessionDoc` construction to include `program_ref`:

```typescript
// In the sessionDoc building block, replace:
  const sessionDoc: SessionDocument = {
    day_num,
    date: Timestamp.fromDate(sessionDate),
    warmup,
    wod,
    notes,
    pain_flag,
    spine_flag,
    symptom_notes,
    lifts: sessionLifts,
    source,
    created_at: serverNow,
    updated_at: serverNow,
  };

// With:
  const sessionDoc: SessionDocument = {
    day_num,
    date: Timestamp.fromDate(sessionDate),
    warmup,
    wod,
    notes,
    pain_flag,
    spine_flag,
    symptom_notes,
    lifts: sessionLifts,
    source,
    created_at: serverNow,
    updated_at: serverNow,
    ...(input.program_ref ? { program_ref: input.program_ref } : {}),
  };
```

- [ ] **Step 4: Update sessionLifts construction to carry new fields**

In the loop that builds `sessionLifts`, update it to pass through the new fields:

```typescript
// Replace the existing sessionLifts loop:
  for (const [canonicalId, entry] of Object.entries(resolvedLifts)) {
    sessionLifts[canonicalId] = {
      sets: entry.sets,
      pain_noted: entry.pain_noted ?? false,
      override: entry.override ?? false,
      ...(entry.scheme ? { scheme: entry.scheme } : {}),
      ...(entry.scheme_params ? { scheme_params: entry.scheme_params } : {}),
      ...(entry.variant ? { variant: entry.variant } : {}),
      ...(entry.weight_kg !== undefined ? { weight_kg: entry.weight_kg } : {}),
    };
  }
```

- [ ] **Step 5: Update the MCP tool registration description**

In `registerWriteTools`, update the `log_session` description to mention scheme fields:

```typescript
// Add to the end of the description string:
`
**Scheme fields (optional)**: Each lift entry can include scheme (straight_sets | emom | amrap | ladder | for_time | every_x_min) and scheme_params (interval_sec, time_cap_sec, rounds, target_reps). Useful for CrossFit-style workouts.
**Variant (optional)**: paused | tempo | competition | touch_and_go | deficit | banded — captures meaningful sub-variants without creating a new canonical lift ID.
**weight_kg on lift entry (optional)**: Overrides the lift's default_weight. Use null for bodyweight exercises.
**program_ref (optional)**: { program_id, week_num } — links this session to a program week for actual-vs-planned tracking.`
```

- [ ] **Step 6: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add packages/mcp-server/src/tools/write.ts
git commit -m "feat(mcp): update log_session to accept scheme fields, variant, program_ref"
```

---

## Phase 2 — Web Chat + Landing Page

---

### Task 9: Install LLM SDK dependencies

**Files:**
- Modify: `packages/mcp-server/package.json`

- [ ] **Step 1: Install dependencies**

```bash
npm install @anthropic-ai/sdk openai @google/generative-ai --workspace=@strict-press/mcp-server
```

- [ ] **Step 2: Verify package.json**

```bash
grep -E "anthropic|openai|generative" packages/mcp-server/package.json
```

Expected: all three packages appear in `dependencies`.

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/mcp-server/package.json packages/mcp-server/package-lock.json
git commit -m "chore(mcp-server): add Anthropic, OpenAI, Gemini SDK dependencies"
```

---

### Task 10: LLM adapter interface and Anthropic adapter

**Files:**
- Create: `packages/mcp-server/src/chat/adapter.ts`
- Create: `packages/mcp-server/src/chat/anthropic.ts`

- [ ] **Step 1: Create adapter.ts**

```typescript
// packages/mcp-server/src/chat/adapter.ts

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface ToolCall {
  id: string;
  name: string;
  args: unknown;
}

export interface LLMResponse {
  text: string;
  tool_calls: ToolCall[];
  stop_reason: 'end_turn' | 'tool_use' | 'max_tokens';
}

export interface LLMAdapter {
  complete(params: {
    system: string;
    messages: ChatMessage[];
    tools: ToolDefinition[];
  }): Promise<LLMResponse>;
}
```

- [ ] **Step 2: Create anthropic.ts**

```typescript
// packages/mcp-server/src/chat/anthropic.ts
import Anthropic from '@anthropic-ai/sdk';
import type { LLMAdapter, ChatMessage, ToolDefinition, LLMResponse } from './adapter.js';

export class AnthropicAdapter implements LLMAdapter {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async complete({ system, messages, tools }: {
    system: string;
    messages: ChatMessage[];
    tools: ToolDefinition[];
  }): Promise<LLMResponse> {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system,
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      tools: tools.map(t => ({
        name: t.name,
        description: t.description,
        input_schema: t.parameters,
      })),
    });

    const textBlocks = response.content
      .filter(b => b.type === 'text')
      .map(b => (b as { type: 'text'; text: string }).text)
      .join('');

    const tool_calls = response.content
      .filter(b => b.type === 'tool_use')
      .map(b => {
        const block = b as { type: 'tool_use'; id: string; name: string; input: unknown };
        return { id: block.id, name: block.name, args: block.input };
      });

    const stop_reason = response.stop_reason === 'tool_use' ? 'tool_use'
      : response.stop_reason === 'max_tokens' ? 'max_tokens'
      : 'end_turn';

    return { text: textBlocks, tool_calls, stop_reason };
  }
}
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/mcp-server/src/chat/adapter.ts packages/mcp-server/src/chat/anthropic.ts
git commit -m "feat(mcp): add LLMAdapter interface and AnthropicAdapter"
```

---

### Task 11: OpenAI and Gemini adapters

**Files:**
- Create: `packages/mcp-server/src/chat/openai.ts`
- Create: `packages/mcp-server/src/chat/gemini.ts`

- [ ] **Step 1: Create openai.ts**

```typescript
// packages/mcp-server/src/chat/openai.ts
import OpenAI from 'openai';
import type { LLMAdapter, ChatMessage, ToolDefinition, LLMResponse, ToolCall } from './adapter.js';

export class OpenAIAdapter implements LLMAdapter {
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async complete({ system, messages, tools }: {
    system: string;
    messages: ChatMessage[];
    tools: ToolDefinition[];
  }): Promise<LLMResponse> {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: system },
        ...messages.map(m => ({ role: m.role, content: m.content })),
      ],
      tools: tools.map(t => ({
        type: 'function' as const,
        function: {
          name: t.name,
          description: t.description,
          parameters: t.parameters,
        },
      })),
      tool_choice: 'auto',
    });

    const choice = response.choices[0];
    const text = choice.message.content ?? '';
    const tool_calls: ToolCall[] = (choice.message.tool_calls ?? []).map(tc => ({
      id: tc.id,
      name: tc.function.name,
      args: JSON.parse(tc.function.arguments),
    }));

    const stop_reason = choice.finish_reason === 'tool_calls' ? 'tool_use'
      : choice.finish_reason === 'length' ? 'max_tokens'
      : 'end_turn';

    return { text, tool_calls, stop_reason };
  }
}
```

- [ ] **Step 2: Create gemini.ts**

```typescript
// packages/mcp-server/src/chat/gemini.ts
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { LLMAdapter, ChatMessage, ToolDefinition, LLMResponse, ToolCall } from './adapter.js';

export class GeminiAdapter implements LLMAdapter {
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async complete({ system, messages, tools }: {
    system: string;
    messages: ChatMessage[];
    tools: ToolDefinition[];
  }): Promise<LLMResponse> {
    const model = this.genAI.getGenerativeModel({
      model: 'gemini-1.5-pro',
      systemInstruction: system,
      tools: [{
        functionDeclarations: tools.map(t => ({
          name: t.name,
          description: t.description,
          parameters: t.parameters,
        })),
      }],
    });

    const history = messages.slice(0, -1).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1]?.content ?? '';
    const chat = model.startChat({ history });
    const result = await chat.sendMessage(lastMessage);
    const response = result.response;

    const textParts = response.candidates?.[0]?.content?.parts ?? [];
    const text = textParts.filter(p => 'text' in p).map(p => (p as { text: string }).text).join('');

    const tool_calls: ToolCall[] = textParts
      .filter(p => 'functionCall' in p)
      .map((p, i) => {
        const fc = (p as { functionCall: { name: string; args: unknown } }).functionCall;
        return { id: `gemini-call-${i}`, name: fc.name, args: fc.args };
      });

    const finishReason = response.candidates?.[0]?.finishReason;
    const stop_reason = tool_calls.length > 0 ? 'tool_use'
      : finishReason === 'MAX_TOKENS' ? 'max_tokens'
      : 'end_turn';

    return { text, tool_calls, stop_reason };
  }
}
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add packages/mcp-server/src/chat/openai.ts packages/mcp-server/src/chat/gemini.ts
git commit -m "feat(mcp): add OpenAIAdapter and GeminiAdapter"
```

---

### Task 12: Context builder

**Files:**
- Create: `packages/mcp-server/src/chat/context.ts`

- [ ] **Step 1: Create context.ts**

```typescript
// packages/mcp-server/src/chat/context.ts
import type { Firestore } from 'firebase-admin/firestore';
import type { ProgramDocument, LiftDocument, SessionDocument, UserDocument } from '@strict-press/types';

const BASE_SYSTEM_PROMPT = `You are an Elite S&C Coach assistant for Strict Press — a personal strength training log.

Your role:
- Help the athlete log training sessions in natural language (Ukrainian or English)
- Reason about progression using the 10/15/20 rule for main lifts, volume PR tracking for accessories
- Reference the athlete's full context (recent sessions, active programs, lift states) before giving advice
- Call tools to write or read data — never hallucinate session data

When logging a session, always call log_session with complete data. When the athlete describes program work, reference the active program context below and set program_ref accordingly.

Pain flags: store faithfully as metadata. Never block a write based on pain state — that's the coach's decision in conversation, not the app's job.`;

export async function buildSystemPrompt(db: Firestore, uid: string): Promise<string> {
  const userRef = db.collection('users').doc(uid);

  const [userSnap, programsSnap, sessionsSnap, liftsSnap] = await Promise.all([
    userRef.get(),
    userRef.collection('programs').where('status', '==', 'active').get(),
    userRef.collection('sessions').orderBy('day_num', 'desc').limit(5).get(),
    userRef.collection('lifts').get(),
  ]);

  const parts: string[] = [BASE_SYSTEM_PROMPT];

  if (userSnap.exists) {
    const user = userSnap.data() as UserDocument;
    parts.push(`## Athlete\nUsername: ${user.username}\nLanguage preference: ${user.language}`);
  }

  if (!programsSnap.empty) {
    const programs = programsSnap.docs.map(d => d.data() as ProgramDocument);
    parts.push(`## Active Training Programs\n${JSON.stringify(programs, null, 2)}`);
  }

  if (!sessionsSnap.empty) {
    const sessions = sessionsSnap.docs.map(d => {
      const s = d.data() as SessionDocument;
      return {
        day_num: s.day_num,
        date: s.date.toDate().toISOString().slice(0, 10),
        pain_flag: s.pain_flag,
        spine_flag: s.spine_flag,
        lift_ids: Object.keys(s.lifts),
        program_ref: s.program_ref,
      };
    });
    parts.push(`## Recent Sessions (last ${sessions.length}, newest first)\n${JSON.stringify(sessions, null, 2)}`);
  }

  if (!liftsSnap.empty) {
    const lifts = liftsSnap.docs.map(d => {
      const l = d.data() as LiftDocument;
      return {
        lift_id: l.lift_id,
        display_name_en: l.display_name_en,
        weight_kg: l.weight_kg,
        rep_target: l.rep_target,
        rule_status: l.rule_status,
        pr_weight_kg: l.pr_weight_kg,
        type: l.type ?? 'main',
        progression_rule: l.progression_rule ?? '10_15_20',
        default_weight: l.default_weight,
      };
    });
    parts.push(`## Current Lifts\n${JSON.stringify(lifts, null, 2)}`);
  }

  return parts.join('\n\n---\n\n');
}
```

- [ ] **Step 2: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add packages/mcp-server/src/chat/context.ts
git commit -m "feat(mcp): add buildSystemPrompt for chat context injection"
```

---

### Task 13: Chat orchestration + /chat endpoint

**Files:**
- Create: `packages/mcp-server/src/chat/orchestrate.ts`
- Modify: `packages/mcp-server/src/index.ts`

- [ ] **Step 1: Create orchestrate.ts**

```typescript
// packages/mcp-server/src/chat/orchestrate.ts
import { getDb } from '../firebase.js';
import { getAuth } from 'firebase-admin/auth';
import { buildSystemPrompt } from './context.js';
import { AnthropicAdapter } from './anthropic.js';
import { OpenAIAdapter } from './openai.js';
import { GeminiAdapter } from './gemini.js';
import { logSession, LogSessionSchema } from '../tools/write.js';
import { createProgram, getPrograms, updateProgramWeek } from '../tools/programs.js';
import type { LLMAdapter, ChatMessage, ToolDefinition, ToolCall } from './adapter.js';
import type { UserDocument } from '@strict-press/types';
import { z } from 'zod';

// ── Firebase ID token resolution ──────────────────────────────────────────────

export async function resolveFirebaseToken(authHeader: string | undefined): Promise<string | null> {
  if (!authHeader?.startsWith('Bearer ')) return null;
  try {
    const decoded = await getAuth().verifyIdToken(authHeader.slice(7));
    return decoded.uid;
  } catch {
    return null;
  }
}

// ── Adapter factory ───────────────────────────────────────────────────────────

function makeAdapter(provider: string): LLMAdapter {
  if (provider === 'openai') {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('OPENAI_API_KEY not set');
    return new OpenAIAdapter(key);
  }
  if (provider === 'gemini') {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('GEMINI_API_KEY not set');
    return new GeminiAdapter(key);
  }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY not set');
  return new AnthropicAdapter(key);
}

// ── Tool definitions (JSON Schema for LLMs) ───────────────────────────────────

const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    name: 'log_session',
    description: 'Write a training session to Firestore. Call this when the athlete describes a completed workout.',
    parameters: {
      type: 'object',
      properties: {
        day_num: { type: 'number', description: 'Training day number (integer ≥ 1)' },
        date: { type: 'string', description: 'YYYY-MM-DD' },
        pain_flag: { type: 'boolean' },
        spine_flag: { type: 'boolean' },
        symptom_notes: { type: 'string' },
        warmup: { type: 'string' },
        wod: { type: 'string' },
        notes: { type: 'string' },
        lifts: { type: 'object', description: 'Keyed by lift name or alias; each value has sets[]' },
        program_ref: {
          type: 'object',
          properties: {
            program_id: { type: 'string' },
            week_num: { type: 'number' },
          },
          required: ['program_id', 'week_num'],
        },
        force_overwrite: { type: 'boolean' },
      },
      required: ['day_num', 'date', 'pain_flag', 'spine_flag', 'lifts'],
    },
  },
  {
    name: 'get_programs',
    description: 'List training programs for this athlete.',
    parameters: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['active', 'completed', 'paused', 'all'] },
      },
    },
  },
  {
    name: 'create_program',
    description: 'Store a new training program with weekly plan.',
    parameters: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        lift_id: { type: 'string' },
        weeks: { type: 'array', items: { type: 'object' } },
      },
      required: ['name', 'lift_id', 'weeks'],
    },
  },
  {
    name: 'update_program_week',
    description: 'Advance, complete, pause, or resume a program.',
    parameters: {
      type: 'object',
      properties: {
        program_id: { type: 'string' },
        action: { type: 'string', enum: ['advance_week', 'complete', 'pause', 'resume'] },
      },
      required: ['program_id', 'action'],
    },
  },
];

// ── Tool execution ────────────────────────────────────────────────────────────

async function executeTool(uid: string, tc: ToolCall): Promise<unknown> {
  const prefix = `chat:${uid.slice(0, 8)}`;

  if (tc.name === 'log_session') {
    const parsed = LogSessionSchema.safeParse(tc.args);
    if (!parsed.success) return { error: parsed.error.flatten() };
    return logSession(uid, prefix, parsed.data, 'web_chat');
  }

  if (tc.name === 'get_programs') {
    const args = tc.args as { status?: 'active' | 'completed' | 'paused' | 'all' };
    return getPrograms(uid, prefix, args.status ?? 'active');
  }

  if (tc.name === 'create_program') {
    const args = tc.args as { name: string; lift_id: string; weeks: unknown[] };
    return createProgram(uid, prefix, args as Parameters<typeof createProgram>[2]);
  }

  if (tc.name === 'update_program_week') {
    const args = tc.args as { program_id: string; action: 'advance_week' | 'complete' | 'pause' | 'resume' };
    return updateProgramWeek(uid, prefix, args.program_id, args.action);
  }

  return { error: `Unknown tool: ${tc.name}` };
}

// ── SSE event types ───────────────────────────────────────────────────────────

export type SSEEvent =
  | { type: 'delta'; text: string }
  | { type: 'tool_call'; tool: string; result: unknown }
  | { type: 'done' };

// ── Orchestration loop ────────────────────────────────────────────────────────

export async function* orchestrateChat(
  uid: string,
  provider: string,
  incomingMessage: string,
  history: ChatMessage[],
): AsyncGenerator<SSEEvent> {
  const db = getDb();
  const system = await buildSystemPrompt(db, uid);
  const adapter = makeAdapter(provider);

  const messages: ChatMessage[] = [
    ...history,
    { role: 'user', content: incomingMessage },
  ];

  let iterations = 0;
  const MAX_ITERATIONS = 6;

  while (iterations < MAX_ITERATIONS) {
    iterations++;
    const response = await adapter.complete({ system, messages, tools: TOOL_DEFINITIONS });

    if (response.text) {
      yield { type: 'delta', text: response.text };
    }

    if (response.stop_reason === 'end_turn' || response.tool_calls.length === 0) {
      break;
    }

    for (const tc of response.tool_calls) {
      const result = await executeTool(uid, tc);
      yield { type: 'tool_call', tool: tc.name, result };
      messages.push({ role: 'assistant', content: response.text || '' });
      messages.push({
        role: 'user',
        content: `Tool result for ${tc.name} (id: ${tc.id}): ${JSON.stringify(result)}`,
      });
    }
  }

  yield { type: 'done' };
}
```

- [ ] **Step 2: Add /chat route to index.ts**

In `packages/mcp-server/src/index.ts`, add the import and route:

```typescript
// Add import (after existing imports):
import { resolveFirebaseToken, orchestrateChat, type SSEEvent } from './chat/orchestrate.js';
import type { UserDocument } from '@strict-press/types';
```

```typescript
// Add before the health check route:

// ── Web chat endpoint ─────────────────────────────────────────────────────────
//
// POST /chat
// Authorization: Bearer <firebase_id_token>
// Body: { message: string, history: { role: "user"|"assistant", content: string }[] }
// Response: SSE stream of { type: "delta"|"tool_call"|"done", ... }

app.post('/chat', async (req, res) => {
  const uid = await resolveFirebaseToken(req.headers.authorization);
  if (!uid) {
    res.status(401).json({ error: 'Firebase ID token required' });
    return;
  }

  const { message, history = [] } = req.body as {
    message: string;
    history?: { role: 'user' | 'assistant'; content: string }[];
  };

  if (!message || typeof message !== 'string') {
    res.status(400).json({ error: 'message field required' });
    return;
  }

  const db = getDb();
  const userSnap = await db.collection('users').doc(uid).get();
  const user = userSnap.data() as UserDocument | undefined;
  const provider = user?.settings?.llm_provider ?? 'anthropic';

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    for await (const event of orchestrateChat(uid, provider, message, history)) {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    }
  } catch (err) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: (err as Error).message })}\n\n`);
  } finally {
    res.end();
  }
});
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck --workspace=@strict-press/mcp-server
```

Expected: no errors.

- [ ] **Step 4: Smoke test locally (requires emulator + ANTHROPIC_API_KEY)**

```bash
ANTHROPIC_API_KEY=your_key npm run dev --workspace=@strict-press/mcp-server
```

In another terminal, with a valid Firebase ID token:
```bash
curl -X POST http://localhost:8080/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ID_TOKEN" \
  -d '{"message": "what lifts am I tracking?", "history": []}' \
  --no-buffer
```

Expected: SSE stream with `delta` events containing text, then `done`.

- [ ] **Step 5: Commit**

```bash
git add packages/mcp-server/src/chat/orchestrate.ts packages/mcp-server/src/index.ts
git commit -m "feat(mcp): add /chat SSE endpoint with LLM-agnostic orchestration loop"
```

---

### Task 14: Web chat UI

**Files:**
- Create: `packages/web/src/lib/api/chat.ts`
- Create: `packages/web/src/lib/components/ChatMessage.svelte`
- Create: `packages/web/src/lib/components/ToolCallCard.svelte`
- Create: `packages/web/src/routes/log/+page.svelte`

- [ ] **Step 1: Create chat.ts SSE client**

```typescript
// packages/web/src/lib/api/chat.ts

export type ChatSSEEvent =
  | { type: 'delta'; text: string }
  | { type: 'tool_call'; tool: string; result: unknown }
  | { type: 'done' }
  | { type: 'error'; message: string };

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export async function* streamChat(
  message: string,
  history: ChatMessage[],
  idToken: string,
  baseUrl = '',
): AsyncGenerator<ChatSSEEvent> {
  const response = await fetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ message, history }),
  });

  if (!response.ok) {
    yield { type: 'error', message: `HTTP ${response.status}` };
    return;
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          yield JSON.parse(line.slice(6)) as ChatSSEEvent;
        } catch {
          // malformed line — skip
        }
      }
    }
  }
}
```

- [ ] **Step 2: Create ChatMessage.svelte**

```svelte
<!-- packages/web/src/lib/components/ChatMessage.svelte -->
<script lang="ts">
  export let role: 'user' | 'assistant';
  export let content: string;
</script>

<div class="message {role}">
  <div class="bubble">
    {#if role === 'assistant'}
      <span class="label">Coach</span>
    {/if}
    <p>{content}</p>
  </div>
</div>

<style>
  .message { display: flex; margin: 8px 16px; }
  .message.user { justify-content: flex-end; }
  .message.assistant { justify-content: flex-start; }
  .bubble { max-width: 75%; }
  .bubble p {
    margin: 0;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.5;
    white-space: pre-wrap;
  }
  .message.user .bubble p { background: #1a1a2e; color: #e8e8e8; }
  .message.assistant .bubble p { background: #1e1e1e; color: #e8e8e8; }
  .label { font-size: 10px; color: #666; margin-bottom: 4px; display: block; }
</style>
```

- [ ] **Step 3: Create ToolCallCard.svelte**

```svelte
<!-- packages/web/src/lib/components/ToolCallCard.svelte -->
<script lang="ts">
  export let tool: string;
  export let result: unknown;

  const TOOL_LABELS: Record<string, string> = {
    log_session: 'Session logged',
    create_program: 'Program created',
    update_program_week: 'Program updated',
    get_programs: 'Programs loaded',
  };

  $: label = TOOL_LABELS[tool] ?? tool;
  $: isOk = result && typeof result === 'object' && 'ok' in (result as object)
    ? (result as { ok: boolean }).ok
    : true;
</script>

<div class="card {isOk ? 'ok' : 'err'}">
  <span class="icon">{isOk ? '✓' : '✗'}</span>
  <span class="label">{label}</span>
</div>

<style>
  .card {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 4px 16px;
    padding: 5px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
  }
  .card.ok { background: #0d1f0d; color: #4caf50; border: 1px solid #2a4a2a; }
  .card.err { background: #1f0d0d; color: #ef5350; border: 1px solid #4a2a2a; }
  .icon { font-style: normal; }
</style>
```

- [ ] **Step 4: Create log/+page.svelte**

```svelte
<!-- packages/web/src/routes/log/+page.svelte -->
<script lang="ts">
  import { auth, user } from '$lib/stores/auth';
  import { goto } from '$app/navigation';
  import { onMount, tick } from 'svelte';
  import { streamChat, type ChatMessage, type ChatSSEEvent } from '$lib/api/chat';
  import ChatMessage from '$lib/components/ChatMessage.svelte';
  import ToolCallCard from '$lib/components/ToolCallCard.svelte';

  const MCP_BASE = import.meta.env.VITE_MCP_BASE_URL ?? '';

  type ThreadItem =
    | { kind: 'message'; role: 'user' | 'assistant'; content: string }
    | { kind: 'tool'; tool: string; result: unknown };

  let thread: ThreadItem[] = [];
  let history: ChatMessage[] = [];
  let input = '';
  let loading = false;
  let threadEl: HTMLElement;

  async function scrollToBottom() {
    await tick();
    threadEl?.scrollTo({ top: threadEl.scrollHeight, behavior: 'smooth' });
  }

  async function send() {
    if (!input.trim() || loading || !$user) return;
    const msg = input.trim();
    input = '';
    thread = [...thread, { kind: 'message', role: 'user', content: msg }];
    history = [...history, { role: 'user', content: msg }];
    loading = true;
    await scrollToBottom();

    const idToken = await $user.getIdToken();
    let assistantText = '';

    for await (const event of streamChat(msg, history.slice(0, -1), idToken, MCP_BASE)) {
      if (event.type === 'delta') {
        assistantText += event.text;
        // Update the last assistant message in thread (or add new one)
        const last = thread[thread.length - 1];
        if (last?.kind === 'message' && last.role === 'assistant') {
          thread = [...thread.slice(0, -1), { kind: 'message', role: 'assistant', content: assistantText }];
        } else {
          thread = [...thread, { kind: 'message', role: 'assistant', content: assistantText }];
        }
        await scrollToBottom();
      } else if (event.type === 'tool_call') {
        thread = [...thread, { kind: 'tool', tool: event.tool, result: event.result }];
        await scrollToBottom();
      } else if (event.type === 'done') {
        if (assistantText) {
          history = [...history, { role: 'assistant', content: assistantText }];
        }
      }
    }

    loading = false;
  }

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  onMount(() => {
    if (!$user) goto('/login');
  });
</script>

<div class="layout">
  <header>
    <a href="/today" class="back">← Today</a>
    <h1>Log Session</h1>
  </header>

  <div class="thread" bind:this={threadEl}>
    {#if thread.length === 0}
      <div class="empty">
        <p>Describe your session — Ukrainian or English.</p>
        <p class="hint">e.g. "присідання 100 кг 3×5, станова 130 кг 5-4-4"</p>
      </div>
    {/if}
    {#each thread as item}
      {#if item.kind === 'message'}
        <ChatMessage role={item.role} content={item.content} />
      {:else}
        <ToolCallCard tool={item.tool} result={item.result} />
      {/if}
    {/each}
    {#if loading && thread[thread.length - 1]?.kind !== 'message'}
      <div class="typing">···</div>
    {/if}
  </div>

  <div class="input-bar">
    <textarea
      bind:value={input}
      on:keydown={handleKey}
      placeholder="Describe your session..."
      rows="2"
      disabled={loading}
    ></textarea>
    <button on:click={send} disabled={loading || !input.trim()}>Send</button>
  </div>
</div>

<style>
  .layout {
    display: flex;
    flex-direction: column;
    height: 100dvh;
    background: #0a0a0a;
    color: #e8e8e8;
  }
  header {
    padding: 12px 16px;
    border-bottom: 1px solid #1e1e1e;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  h1 { font-size: 16px; font-weight: 600; margin: 0; }
  .back { color: #666; font-size: 13px; text-decoration: none; }
  .thread { flex: 1; overflow-y: auto; padding: 12px 0; }
  .empty { text-align: center; padding: 40px 24px; color: #555; }
  .empty p { margin: 4px 0; font-size: 14px; }
  .empty .hint { font-size: 12px; color: #444; }
  .typing { padding: 8px 16px; color: #555; font-size: 20px; letter-spacing: 2px; }
  .input-bar {
    display: flex;
    gap: 8px;
    padding: 12px;
    border-top: 1px solid #1e1e1e;
  }
  textarea {
    flex: 1;
    background: #141414;
    border: 1px solid #2a2a2a;
    border-radius: 8px;
    color: #e8e8e8;
    font-size: 14px;
    padding: 10px 12px;
    resize: none;
    font-family: inherit;
    line-height: 1.4;
  }
  textarea:disabled { opacity: 0.5; }
  button {
    background: #7c6fff;
    color: #fff;
    border: none;
    border-radius: 8px;
    padding: 0 18px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    align-self: flex-end;
    height: 42px;
  }
  button:disabled { opacity: 0.4; cursor: default; }
</style>
```

- [ ] **Step 5: Add VITE_MCP_BASE_URL to .env.example**

In `packages/web/.env.example`, add:

```
VITE_MCP_BASE_URL=https://your-mcp-server-url
```

- [ ] **Step 6: Typecheck web**

```bash
npm run typecheck --workspace=@strict-press/web
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add packages/web/src/lib/api/chat.ts \
        packages/web/src/lib/components/ChatMessage.svelte \
        packages/web/src/lib/components/ToolCallCard.svelte \
        packages/web/src/routes/log/+page.svelte \
        packages/web/.env.example
git commit -m "feat(web): add /log chat UI with SSE streaming"
```

---

### Task 15: Data First landing page

**Files:**
- Modify: `packages/web/src/routes/+page.svelte`

- [ ] **Step 1: Replace the redirect stub with the landing page**

Replace the full contents of `packages/web/src/routes/+page.svelte`:

```svelte
<!-- packages/web/src/routes/+page.svelte -->
<script lang="ts">
  import { onMount } from 'svelte';
  import { authReady, user } from '$lib/stores/auth';
  import { goto } from '$app/navigation';
  import { db } from '$lib/firebase';
  import { collection, getDocs, query, where, limit } from 'firebase/firestore';

  let name = '';
  let email = '';
  let reason = '';
  let formState: 'idle' | 'sending' | 'sent' | 'error' = 'idle';

  let ownerStats = { sessions: 0, years: 0, athletes: 0 };
  let publicLifts: { lift_id: string; display_name_en: string; weight_kg: number; rule_status: string }[] = [];

  // If already logged in, redirect to app
  $: if ($authReady && $user) goto('/today', { replaceState: true });

  onMount(async () => {
    // Load public stats from /public_profiles/skopcheniuk (owner's username)
    // This uses the world-readable public_profiles collection
    try {
      const profilesSnap = await getDocs(
        query(collection(db, 'public_profiles'), where('is_public', '==', true), limit(20))
      );
      ownerStats.athletes = profilesSnap.size;

      // Load owner profile for sessions + years
      const ownerDoc = profilesSnap.docs.find(d => d.id === 'skopcheniuk');
      if (ownerDoc) {
        const data = ownerDoc.data();
        ownerStats.sessions = data.total_sessions ?? 229;
        ownerStats.years = data.years_active ?? 4.1;
        publicLifts = Object.entries(data.current_lifts ?? {}).map(([lift_id, v]) => {
          const lv = v as { weight_kg: number; rule_status: string };
          return { lift_id, display_name_en: lift_id.replace(/_/g, ' '), weight_kg: lv.weight_kg, rule_status: lv.rule_status };
        });
      }
    } catch {
      // Firestore not available or no public profiles yet — use hardcoded defaults
      ownerStats = { sessions: 229, years: 4.1, athletes: 1 };
    }
  });

  async function submitRequest() {
    if (!name || !email || !reason) return;
    formState = 'sending';
    try {
      const { addDoc, collection: col, serverTimestamp } = await import('firebase/firestore');
      await addDoc(col(db, 'invite_requests'), {
        name, email, reason,
        submitted_at: serverTimestamp(),
        status: 'pending',
      });
      formState = 'sent';
    } catch {
      formState = 'error';
    }
  }

  let showForm = false;

  const STATUS_LABELS: Record<string, string> = {
    ready_to_progress: '↑ ready',
    controlled: 'controlled',
    building: 'building',
  };
</script>

<svelte:head>
  <title>Strict Press — Training Log</title>
</svelte:head>

<div class="page">
  <nav>
    <span class="brand">STRICT PRESS</span>
    <a href="/login" class="login-link">Login</a>
  </nav>

  <main>
    <div class="stats">
      <div class="stat">
        <div class="num">{ownerStats.sessions}</div>
        <div class="lbl">Sessions</div>
      </div>
      <div class="divider"></div>
      <div class="stat">
        <div class="num">{ownerStats.years}</div>
        <div class="lbl">Years</div>
      </div>
      <div class="divider"></div>
      <div class="stat">
        <div class="num">{ownerStats.athletes}</div>
        <div class="lbl">Athletes</div>
      </div>
    </div>

    <p class="tagline">
      A training log built for athletes who take their data as seriously as their training.
    </p>

    {#if !showForm}
      <button class="cta" on:click={() => showForm = true}>Request Invite</button>
    {:else if formState === 'sent'}
      <p class="success">Request received — we'll be in touch.</p>
    {:else}
      <form on:submit|preventDefault={submitRequest} class="invite-form">
        <input bind:value={name} placeholder="Your name" required disabled={formState === 'sending'} />
        <input bind:value={email} type="email" placeholder="Email" required disabled={formState === 'sending'} />
        <textarea bind:value={reason} placeholder="Why you train" rows="3" required disabled={formState === 'sending'}></textarea>
        {#if formState === 'error'}
          <p class="err">Something went wrong — try again.</p>
        {/if}
        <button type="submit" disabled={formState === 'sending'}>
          {formState === 'sending' ? 'Sending…' : 'Submit Request'}
        </button>
      </form>
    {/if}

    {#if publicLifts.length > 0}
      <div class="lifts">
        {#each publicLifts as lift}
          <div class="lift-row">
            <span class="lift-name">{lift.display_name_en}</span>
            <span class="lift-val">{lift.weight_kg} kg</span>
            <span class="lift-status">{STATUS_LABELS[lift.rule_status] ?? lift.rule_status}</span>
          </div>
        {/each}
      </div>
    {/if}
  </main>
</div>

<style>
  .page {
    min-height: 100dvh;
    background: #0a0a0a;
    color: #e8e8e8;
    display: flex;
    flex-direction: column;
  }
  nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    border-bottom: 1px solid #1a1a1a;
  }
  .brand {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 3px;
    color: #7c6fff;
  }
  .login-link { color: #555; font-size: 13px; text-decoration: none; }
  .login-link:hover { color: #aaa; }
  main {
    flex: 1;
    max-width: 420px;
    margin: 0 auto;
    padding: 48px 24px 32px;
    width: 100%;
  }
  .stats {
    display: flex;
    gap: 24px;
    align-items: center;
    margin-bottom: 28px;
  }
  .stat { text-align: center; }
  .num { font-size: 44px; font-weight: 800; color: #fff; line-height: 1; letter-spacing: -2px; }
  .lbl { font-size: 10px; color: #555; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 6px; }
  .divider { width: 1px; height: 48px; background: #222; flex-shrink: 0; }
  .tagline { font-size: 14px; color: #666; line-height: 1.6; margin-bottom: 28px; }
  .cta {
    background: #7c6fff;
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 12px 24px;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    cursor: pointer;
    margin-bottom: 32px;
  }
  .invite-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 32px;
  }
  .invite-form input, .invite-form textarea {
    background: #141414;
    border: 1px solid #2a2a2a;
    border-radius: 6px;
    color: #e8e8e8;
    font-size: 14px;
    padding: 10px 12px;
    font-family: inherit;
  }
  .invite-form textarea { resize: none; }
  .invite-form button {
    background: #7c6fff;
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 10px;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .invite-form button:disabled { opacity: 0.5; }
  .success { color: #4caf50; font-size: 14px; margin-bottom: 32px; }
  .err { color: #ef5350; font-size: 12px; }
  .lifts {
    border-top: 1px solid #1a1a1a;
    padding-top: 20px;
  }
  .lift-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    padding: 8px 0;
    border-bottom: 1px solid #141414;
    font-size: 13px;
  }
  .lift-name { color: #aaa; text-transform: capitalize; }
  .lift-val { color: #e8e8e8; font-weight: 600; }
  .lift-status { color: #7c6fff; font-size: 11px; }
</style>
```

- [ ] **Step 2: Typecheck web**

```bash
npm run typecheck --workspace=@strict-press/web
```

Expected: no errors.

- [ ] **Step 3: Add invite_requests security rule**

In `firestore.rules`, add before the closing `}`:

```
match /invite_requests/{id} {
  allow create: if true;                   // anonymous public submission
  allow read, update: if isAdmin();        // admin reviews and approves/rejects
}
```

- [ ] **Step 4: Commit**

```bash
git add packages/web/src/routes/+page.svelte firestore.rules
git commit -m "feat(web): add Data First landing page with invite request form"
```

---

## Self-Review Checklist (completed inline)

- [x] **Spec coverage**: All 5 features covered (scheme vocab → Task 1–2; program types → Task 2,7; accessory lift fields → Task 4; LLM chat → Tasks 9–13; landing page → Task 15). `invite_requests` security rule added in Task 15.
- [x] **Placeholder scan**: No TBDs. All steps contain exact code.
- [x] **Type consistency**: `SchemeType` defined in Task 1, imported by `program.ts` (Task 2) and `session.ts` (Task 4). `LLMAdapter` defined in Task 10, used in Tasks 11, 13. `createProgram`, `getPrograms`, `updateProgramWeek` exported in Task 7 and imported in Task 13. All names match.
- [x] **`web_chat`** added to `SessionSource` union in Task 4 and used in Task 13 `executeTool`.
