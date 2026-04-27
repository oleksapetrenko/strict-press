# Implementation Plan: AI Re-Normalizer Script

## Status
- Phase 1: Implementation [x] Complete
- Phase 2: Validation [x] Complete
- Phase 3: Deliverable [x] Complete

## Note on implementation approach
The plan originally described a `renormalize.ts` that calls the Anthropic API directly.
The actual implementation uses a 3-step workflow instead:
1. `export-sessions.sh` → `sessions-raw.json` (HTML parser, no API)
2. Claude (interactively in Claude Code/Desktop) reads `sessions-raw.json` + `scripts/NORMALIZATION_PROMPT.md` → produces `sessions-normalized.json`
3. `load-dump.sh` → loads `sessions-normalized.json` into Firestore

This keeps API calls in the AI layer (Claude's reasoning) rather than scripted automation,
which is consistent with the data-collection architecture.

## Overview
The 229 historical training sessions were imported using a static alias table (`migrate.ts`), which bypasses the Claude-mediated normalization pipeline that all new sessions use. This plan replaces that approach by introducing `renormalize.ts` + `renormalize.sh`: a script that re-parses each session's raw strength text through the Claude API (`claude-sonnet-4-6`) using a forced `record_lifts` tool call, then overwrites all session and lift documents in Firestore with AI-normalized data. The application is a **data collection system** — protocol enforcement and coaching rules belong in the AI layer (Claude's reasoning), not the application layer; accordingly, `logSession()` is simplified to remove all business-rule blocking, and the re-normalizer writes data faithfully without enforcement filters.

## Requirements

### logSession() simplification (prerequisite)
- [ ] Remove `PAIN_BLOCK_ACTIVE` error path from `logSession()` in `packages/mcp-server/src/tools/write.ts`
- [ ] Remove `GHD_BLOCKED` hard-block from `logSession()`
- [ ] Remove `ready_to_progress` advisory logic from `logSession()`
- [ ] Simplify `LogSessionResult` type to only `ok: true` success and `DAY_NUM_COLLISION` error
- [ ] Remove `pain_block_remaining`, `override`, and `pain_noted` fields from `SessionLiftEntry` in `packages/types/src/session.ts` if they become unused — OR keep as plain metadata fields (no enforcement semantics)
- [ ] Update MCP tool description in `registerWriteTools()` to remove protocol-enforcement language
- [ ] `tsc --noEmit` passes across all packages after simplification

### re-normalizer script
- [ ] `SessionSource` union type extended to include `'ai_migration'` in `packages/types/src/session.ts`
- [ ] `@anthropic-ai/sdk` added as a runtime dependency in `scripts/package.json`
- [ ] CLI accepts `--project`, `--key`, `--input-dir`, `--uid`, `--username`, `--display-name`, `--dry-run` flags; all of `--project`, `--key`, `--input-dir`, `--uid`, `--username` are required; process exits with error if `ANTHROPIC_API_KEY` is absent from environment
- [ ] HTML files are processed in chronological (sorted filename) order via `isTrainingEntry()` + `parseJournalEntry()`
- [ ] For each session where `strength_raw` is non-empty, a Claude API call is made using `tool_use` with `tool_choice: { type: "tool", name: "record_lifts" }`
- [ ] Claude system prompt encodes all Ukrainian-to-canonical-ID mappings and multi-weight format rules; GHD is NOT excluded — it is real training data
- [ ] Claude output is validated for data quality only: only IDs present in `LIFT_DISPLAY_NAMES` are accepted (prevents hallucinated IDs); sets with `weight_kg <= 0` are discarded (meaningless data)
- [ ] On any Claude API failure, the script falls back to `extractLifts()` (static parser) and logs a warning; processing continues
- [ ] A 200 ms delay is enforced between consecutive Claude API calls
- [ ] All session documents are written with `source: 'ai_migration'`; no enforcement fields (`override`, pain block) set on lift entries
- [ ] After all sessions are processed, lift state documents are rebuilt from scratch using `buildLiftDocument()` / `LiftAccumulator` and written to Firestore
- [ ] User profile, username reservation, and admin marker are written (merge for user profile)
- [ ] Firestore client initialized with `db.settings({ ignoreUndefinedProperties: true })`
- [ ] Batch writes use `BATCH_LIMIT = 400`; batches are flushed and reset when limit is reached
- [ ] `renormalize.sh` supports `--local`, `--prod`, and `--dry-run` flags; `--local` sets `FIRESTORE_EMULATOR_HOST=localhost:8080` and checks emulator reachability; all hardcoded values match `load-history.sh`
- [ ] `--dry-run`: no Firestore writes, no Claude API calls; only parsing summary logged
- [ ] Summary output: sessions processed, Claude calls made, fallback count, lift IDs written, uid

## Implementation Steps

### Phase 1: Implementation

1. [ ] **Simplify `logSession()` — remove all business-rule blocking**
   - Action: In `packages/mcp-server/src/tools/write.ts`: delete the GHD-blocked check and `ghdViolations` array; delete the pain-block check and `painBlockedLifts` array; delete the `ready_to_progress` advisories loop; simplify `LogSessionResult` to `{ ok: true; day_num: number; lifts_updated: string[]; pr_achieved: string[] } | { ok: false; error_code: 'DAY_NUM_COLLISION'; message: string }`. In `packages/types/src/session.ts`: keep `pain_noted` and `override` as plain optional metadata fields (no enforcement meaning). Update `registerWriteTools()` tool description to reflect pure data-collection purpose.
   - Why: The application records training data faithfully. Pain flags, GHD history, and progression state are context for the AI model — not gates the application should enforce.
   - Dependencies: None
   - Risk: Low — additive simplification; removes error paths that should not exist

2. [ ] **Extend `SessionSource` type and install SDK**
   - Action: Add `'ai_migration'` to `SessionSource` union in `packages/types/src/session.ts`. Add `"@anthropic-ai/sdk"` (latest) to `dependencies` in `scripts/package.json`; run `npm install` from workspace root.
   - Why: Re-normalizer sessions must be distinguishable from static-migration and live MCP sessions.
   - Dependencies: Requires step 1 (type file already open)
   - Risk: Low

3. [ ] **Implement `renormalize.ts` — scaffold, arg parsing, Firestore init, file collection**
   - Action: Mirror `migrate.ts` for CLI arg parsing (`--project`, `--key`, `--input-dir`, `--uid`, `--username`, `--display-name`, `--dry-run`); add `ANTHROPIC_API_KEY` env read with hard error if absent; initialize Firebase Admin SDK + Firestore with `ignoreUndefinedProperties: true`; collect and sort HTML files with `isTrainingEntry()`.
   - Dependencies: Requires step 2
   - Risk: Low

4. [ ] **Implement Claude normalization function**
   - Action: Async function `normalizeStrength(client, strengthRaw, dayNum, date)` → `Record<string, SessionLiftEntry>`. Uses `tool_choice: { type: "tool", name: "record_lifts" }` on `claude-sonnet-4-6`. System prompt maps all canonical IDs to Ukrainian/English aliases; explains multi-weight format (`88 кг (3) :: 92 кг (2) :: 96 кг (1)` → 3 sets, `N кг (a-b-c)` → N kg for reps a, b, c); instructs to skip WOD/bodyweight/timed/cardio without a kg weight. Validates response: only `LIFT_DISPLAY_NAMES` keys accepted; drops sets with `weight_kg <= 0`. On error: logs warning, returns `extractLifts()` static fallback converted to `SessionLiftEntry` format.
   - Dependencies: Requires step 3
   - Risk: Medium — model output quality; allowlist validation is the guard

5. [ ] **Implement main loop with batched Firestore writes**
   - Action: For each file: `parseJournalEntry()` → if `strength_raw` call `normalizeStrength()` (with 200 ms delay); else use `extractLifts()` fallback; accumulate `LiftAccumulator`; build `SessionDocument` with `source: 'ai_migration'`; `batch.set()` with `BATCH_LIMIT = 400` flush logic. After loop: iterate accumulators → `buildLiftDocument()` → `batch.set()`. Write user profile (merge), username, admin. Final flush. Print summary.
   - Dependencies: Requires steps 3, 4
   - Risk: Medium — production overwrite; mitigated by `--dry-run` and emulator-first workflow

6. [ ] **Create `renormalize.sh` shell wrapper**
   - Action: Mirror `load-history.sh` exactly — same hardcoded constants, same flag parsing, same emulator check for `--local`, invoke `npx ts-node --project scripts/tsconfig.json scripts/src/renormalize.ts`; `chmod +x`.
   - Dependencies: Requires step 5
   - Risk: Low

### Phase 2: Validation
- [ ] `tsc --noEmit` passes across all packages
- [ ] `./renormalize.sh --local --dry-run` exits 0, logs 229 sessions, no writes
- [ ] `./renormalize.sh --local` writes 229 session docs with `source: 'ai_migration'` to emulator
- [ ] No enforcement errors returned by simplified `logSession()` for pain-flag sessions
- [ ] Peer code review completed

### Phase 3: Deliverable
- [ ] Final summary provided (what changed, how to verify, any known limitations)

## Testing Strategy
- Type-check: `tsc --noEmit` across all packages after step 1 (catches broken consumers of removed LogSessionResult variants)
- Unit: normalization function — Ukrainian alias mapping (all canonical IDs), multi-weight format, `N кг (a-b-c)` expansion, invalid-ID filtering, `weight_kg <= 0` filtering, fallback path on API error
- E2E: `./renormalize.sh --local --dry-run` exits 0; `./renormalize.sh --local` writes exactly 229 docs with correct source field to emulator

## Risks & Mitigations

- **Risk**: Claude returns IDs not in `LIFT_DISPLAY_NAMES`
  - Mitigation: Allowlist validation drops unknown IDs; summary reports them; fallback used if result is empty

- **Risk**: Claude misidentifies WOD/bodyweight as weighted barbell lifts
  - Mitigation: System prompt explicitly constrains scope to kg-weighted exercises; `weight_kg <= 0` guard; summary flags sessions where AI and static parser disagree

- **Risk**: Claude API rate limits or transient failures
  - Mitigation: 200 ms between calls; per-session fallback continues the run; final summary counts fallback sessions

- **Risk**: Irreversible production overwrite
  - Mitigation: `--dry-run` + `--local` emulator workflow; `load-history.sh` can re-seed from source

- **Risk**: Removing `LogSessionResult` GHD/pain error variants breaks existing consumers
  - Mitigation: Compile-time catch via `tsc --noEmit` after step 1; REST endpoint response codes updated

## Success Criteria
- [ ] `tsc --noEmit` passes across all packages
- [ ] `./renormalize.sh --local --dry-run` exits 0, no writes, 229 sessions logged
- [ ] `./renormalize.sh --local` writes 229 docs with `source: 'ai_migration'` to emulator
- [ ] Lift state documents rebuilt correctly; all known canonical IDs present
- [ ] `logSession()` returns no PAIN_BLOCK or GHD errors for any input
- [ ] Missing `ANTHROPIC_API_KEY` exits non-zero with clear message
- [ ] Fallback path logged correctly when Claude fails (unit test)
