import { z } from 'zod';
import { Timestamp } from 'firebase-admin/firestore';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getDb } from '../firebase.js';
import { writeAudit } from '../audit.js';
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

export const SessionLiftEntrySchema = z.object({
  sets: z.array(LiftSetSchema).min(1),
  pain_noted: z.boolean().optional().default(false),
  override: z.boolean().optional().default(false),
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
  lifts: z.record(z.string(), SessionLiftEntrySchema),
  force_overwrite: z.boolean().optional().default(false),
});

export type LogSessionInput = z.infer<typeof LogSessionSchema>;

// ── Result types ──────────────────────────────────────────────────────────────

export type LogSessionResult =
  | { ok: true; day_num: number; lifts_updated: string[]; pr_achieved: string[] }
  | { ok: false; error_code: 'DAY_NUM_COLLISION'; message: string };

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
  const tokenPrefix = token.slice(0, 8);

  server.registerTool('log_session', {
    description: `Write a new training session to Firestore. Records all training data faithfully — pain flags, notes, and lift metadata are stored as context for the AI, not enforced as application rules.

**Required fields**: day_num (integer ≥ 1), date (YYYY-MM-DD), pain_flag (boolean), spine_flag (boolean), lifts (object keyed by lift name).

**Lift keys**: Use canonical English IDs (e.g. "back_squat") or any alias in English or Ukrainian. The server resolves aliases automatically. Examples: "присідання", "squat", "станова", "bench", "ohp", "жим стоячи".

**pain_flag / spine_flag**: Recorded as session metadata. Use pain_noted on individual lift entries to flag which lifts were affected; use override to capture intent to continue despite pain. These fields are context for future AI reasoning — not enforced at write time.

**Collision**: if day_num already exists, returns DAY_NUM_COLLISION error. Re-submit with force_overwrite: true to overwrite.

After a successful write, each referenced LiftDocument is updated: weight_kg, rep_target, rule_status, sessions_at_current_weight, PR fields, pain state, and last_session_day_num.`,
    inputSchema: {
      ...LogSessionSchema.shape,
      source: z.literal('mcp_chat'),
    },
  }, async (input) => {
    const result = await logSession(uid, tokenPrefix, input, 'mcp_chat');
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      isError: !result.ok,
    };
  });
}
