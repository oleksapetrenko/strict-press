import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { Timestamp } from 'firebase-admin/firestore';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getDb } from '../firebase.js';
import { writeAudit } from '../audit.js';
import {
  SessionDraftPayloadSchema,
  getDomainDb,
  loadSessionDraft,
  saveSessionDraftIfNotCommitted,
  validateSessionDraft,
  type SessionDraft
} from '@strict-press/domain';
import {
  resolveAlias,
  LIFT_DISPLAY_NAMES,
  getAliasesForLift,
  computeLiftUpdate,
  type LiftState,
  type LiftStateUpdate,
} from '@strict-press/protocol';
import type {
  SessionDocument,
  SessionLiftEntry,
  SessionSource,
  LiftDocument,
} from '@strict-press/types';

// ── Timestamp ↔ Date adapters ─────────────────────────────────────────────────

function liftDocToState(doc: LiftDocument): LiftState {
  return {
    weight_kg: doc.weight_kg,
    rep_target: doc.rep_target,
    rule_status: doc.rule_status,
    sessions_at_current_weight: doc.sessions_at_current_weight,
    pr_weight_kg: doc.pr_weight_kg,
    pr_date: doc.pr_date.toDate(),
    pr_day_num: doc.pr_day_num,
    last_pain_day_num: doc.last_pain_day_num,
    last_session_day_num: doc.last_session_day_num,
    created_at: doc.created_at.toDate(),
  };
}

function stateUpdateToDoc(
  update: LiftStateUpdate,
  canonicalId: string,
  serverNow: Timestamp,
): Omit<LiftDocument, 'created_at'> & { created_at: Timestamp } {
  return {
    lift_id: canonicalId,
    display_name_en: LIFT_DISPLAY_NAMES[canonicalId] ?? canonicalId.replace(/_/g, ' '),
    aliases: getAliasesForLift(canonicalId),
    weight_kg: update.weight_kg,
    rep_target: update.rep_target,
    rule_status: update.rule_status,
    sessions_at_current_weight: update.sessions_at_current_weight,
    pr_weight_kg: update.pr_weight_kg,
    pr_date: Timestamp.fromDate(update.pr_date),
    pr_day_num: update.pr_day_num,
    last_pain_day_num: update.last_pain_day_num,
    last_session_day_num: update.last_session_day_num,
    created_at: Timestamp.fromDate(update.created_at),
    updated_at: serverNow,
  };
}

// ── Zod schemas ───────────────────────────────────────────────────────────────

export const LiftSetSchema = z.object({
  weight_kg: z.number().min(0),
  reps: z.number().int().min(0),
});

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

export const LogSessionSchema = z.object({
  day_num: z.number().int().min(1),
  date: z.string().date().describe('YYYY-MM-DD'),
  warmup: z.string().optional(),
  wod: z.string().optional(),
  notes: z.string().optional(),
  pain_flag: z.boolean(),
  spine_flag: z.boolean(),
  symptom_notes: z.string().optional(),
  program_ref: z.object({
    program_id: z.string(),
    week_num: z.number().int().min(1),
  }).optional(),
  lifts: z.record(z.string(), SessionLiftEntrySchema),
  force_overwrite: z.boolean().optional().default(false),
});

export type LogSessionInput = z.infer<typeof LogSessionSchema>;

// ── Result types ──────────────────────────────────────────────────────────────

export type LogSessionResult =
  | { ok: true; day_num: number; lifts_updated: string[]; pr_achieved: string[] }
  | { ok: false; error_code: 'DAY_NUM_COLLISION'; message: string };

const CREATE_SESSION_DRAFT_PROMPT_VERSION = 'mcp-draft-v1';

const CreateDraftFromLogSessionSchema = z.object({
  draft_id: z.string().min(1).optional(),
  raw_inputs: z.array(z.string().min(1)).min(1).optional()
}).extend(LogSessionSchema.partial().shape);

// ── Core logic ────────────────────────────────────────────────────────────────

export async function logSession(
  uid: string,
  tokenPrefix: string,
  input: LogSessionInput,
  source: SessionSource,
): Promise<LogSessionResult> {
  writeAudit(tokenPrefix, uid, 'log_session');

  const db = getDb();
  const sessionsRef = db.collection('users').doc(uid).collection('sessions');
  const liftsRef = db.collection('users').doc(uid).collection('lifts');

  const { day_num, date, warmup, wod, notes, pain_flag, spine_flag, symptom_notes, lifts, force_overwrite } = input;

  // ── 1. Resolve lift aliases ──────────────────────────────────────────────
  const resolvedLifts: Record<string, typeof lifts[string]> = {};
  for (const [rawName, entry] of Object.entries(lifts)) {
    resolvedLifts[resolveAlias(rawName)] = entry;
  }

  // ── 2. Load existing lift docs ───────────────────────────────────────────
  const liftIds = Object.keys(resolvedLifts);
  const liftSnaps = await Promise.all(liftIds.map(id => liftsRef.doc(id).get()));
  const existingLifts = new Map<string, LiftDocument | null>();
  liftIds.forEach((id, i) => {
    existingLifts.set(id, liftSnaps[i].exists ? (liftSnaps[i].data() as LiftDocument) : null);
  });

  // ── 3. Compute lift updates ──────────────────────────────────────────────
  const serverNow = Timestamp.now();
  const sessionDate = new Date(date);

  const liftUpdateMap = new Map<string, { isNew: boolean; doc: ReturnType<typeof stateUpdateToDoc>; prAchieved: boolean }>();

  for (const [canonicalId, entry] of Object.entries(resolvedLifts)) {
    const existingDoc = existingLifts.get(canonicalId) ?? null;
    const existingState = existingDoc ? liftDocToState(existingDoc) : null;
    const update = computeLiftUpdate(existingState, { sets: entry.sets }, day_num, sessionDate, pain_flag);
    liftUpdateMap.set(canonicalId, {
      isNew: update.isNew,
      doc: stateUpdateToDoc(update, canonicalId, serverNow),
      prAchieved: update.prAchieved,
    });
  }

  // ── 4. Build session document ────────────────────────────────────────────
  const sessionLifts: Record<string, SessionLiftEntry> = {};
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

  // ── 5. Atomic transaction ────────────────────────────────────────────────
  const sessionRef = sessionsRef.doc(String(day_num));

  try {
    await db.runTransaction(async (txn) => {
      const snap = await txn.get(sessionRef);
      if (snap.exists && !force_overwrite) {
        throw Object.assign(new Error('COLLISION'), { code: 'COLLISION' });
      }
      txn.set(sessionRef, sessionDoc);
      for (const [canonicalId, liftUpdate] of liftUpdateMap.entries()) {
        const ref = liftsRef.doc(canonicalId);
        if (liftUpdate.isNew) {
          txn.set(ref, liftUpdate.doc);
        } else {
          txn.set(ref, liftUpdate.doc, { merge: true });
        }
      }
    });
  } catch (err: unknown) {
    if ((err as { code?: string }).code === 'COLLISION') {
      return {
        ok: false,
        error_code: 'DAY_NUM_COLLISION',
        message: `Session day ${day_num} already exists. Re-submit with force_overwrite: true to overwrite.`,
      };
    }
    throw err;
  }

  // ── 6. Return result ─────────────────────────────────────────────────────
  const liftsUpdated = [...liftUpdateMap.keys()];
  const prAchieved = liftsUpdated.filter(id => liftUpdateMap.get(id)!.prAchieved);

  return { ok: true, day_num, lifts_updated: liftsUpdated, pr_achieved: prAchieved };
}

// ── MCP tool registration ─────────────────────────────────────────────────────

export function registerWriteTools(server: McpServer, uid: string, token: string): void {
  server.registerTool('log_session', {
    description: `Create or update a structured training-session draft.

This MCP entry point no longer writes the canonical session directly. It validates and saves a draft using the shared draft-first flow, then returns the draft status and validation details.`,
    inputSchema: CreateDraftFromLogSessionSchema.shape,
  }, async (input) => {
    const result = await upsertMcpSessionDraft({
      uid,
      draftId: input.draft_id,
      rawInputs: input.raw_inputs,
      normalizedPayload: extractDraftPayload(input),
    });

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      isError: !result.ok,
    };
  });

  void token;
}

export async function upsertMcpSessionDraft({
  uid,
  draftId,
  rawInputs,
  normalizedPayload
}: {
  uid: string;
  draftId?: string;
  rawInputs?: string[];
  normalizedPayload: z.infer<typeof SessionDraftPayloadSchema>;
}): Promise<
  | {
      ok: true;
      draft_id: string;
      status: SessionDraft['status'];
      requires_review: boolean;
      confidence: number;
      missing_fields: string[];
      validation_errors: string[];
    }
  | {
      ok: false;
      error_code: 'DRAFT_ALREADY_COMMITTED';
      message: string;
    }
> {
  const domainDb = getDomainDb();
  const nextDraftId = draftId ?? randomUUID();
  const existingDraft = await loadSessionDraft(domainDb, uid, nextDraftId);

  if (existingDraft?.status === 'committed') {
    return {
      ok: false,
      error_code: 'DRAFT_ALREADY_COMMITTED',
      message: `Draft ${nextDraftId} has already been committed and cannot be updated.`
    };
  }

  const validation = validateSessionDraft(normalizedPayload);
  const draft = buildStructuredDraft({
    uid,
    draftId: nextDraftId,
    normalizedPayload,
    rawInputs,
    existingDraft,
    validation
  });

  try {
    await saveSessionDraftIfNotCommitted(domainDb, nextDraftId, draft);
  } catch (error) {
    if (error instanceof Error && error.message.includes('already been committed')) {
      return {
        ok: false,
        error_code: 'DRAFT_ALREADY_COMMITTED',
        message: `Draft ${nextDraftId} has already been committed and cannot be updated.`
      };
    }
    throw error;
  }

  return {
    ok: true,
    draft_id: nextDraftId,
    status: draft.status,
    requires_review: draft.requires_review,
    confidence: draft.confidence,
    missing_fields: draft.missing_fields,
    validation_errors: draft.validation_errors
  };
}

function extractDraftPayload(
  input: z.infer<typeof CreateDraftFromLogSessionSchema>
): z.infer<typeof SessionDraftPayloadSchema> {
  const { draft_id: _draftId, raw_inputs: _rawInputs, ...normalizedPayload } = input;
  return SessionDraftPayloadSchema.parse(normalizedPayload);
}

function buildStructuredDraft({
  uid,
  draftId,
  normalizedPayload,
  rawInputs,
  existingDraft,
  validation
}: {
  uid: string;
  draftId: string;
  normalizedPayload: z.infer<typeof SessionDraftPayloadSchema>;
  rawInputs: string[] | undefined;
  existingDraft: SessionDraft | null;
  validation: ReturnType<typeof validateSessionDraft>;
}): SessionDraft {
  return {
    uid,
    thread_id: existingDraft?.thread_id ?? draftId,
    raw_inputs: rawInputs ?? existingDraft?.raw_inputs ?? [`Structured MCP draft ${draftId}`],
    normalized_payload: normalizedPayload,
    missing_fields: validation.missing_fields,
    validation_errors: validation.validation_errors,
    confidence: 1,
    requires_review: validation.status !== 'ready',
    status: validation.status,
    model_provider: 'mcp',
    model_name: 'structured-draft-tool',
    prompt_version: CREATE_SESSION_DRAFT_PROMPT_VERSION
  };
}
