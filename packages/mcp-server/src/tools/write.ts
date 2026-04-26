import { z } from 'zod';
import { Timestamp } from 'firebase-admin/firestore';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getDb } from '../firebase.js';
import { writeAudit } from '../audit.js';
import {
  resolveAlias,
  isGhdBlocked,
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
  PainBlockRemaining,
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
    pain_block_remaining: doc.pain_block_remaining,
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
    pain_block_remaining: update.pain_block_remaining as PainBlockRemaining,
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
  | { ok: true; day_num: number; lifts_updated: string[]; pr_achieved: string[]; advisories: string[] }
  | { ok: false; error_code: 'GHD_BLOCKED'; message: string; blocked_lifts: { lift_id: string; reason: string }[] }
  | { ok: false; error_code: 'PAIN_BLOCK_ACTIVE'; message: string; blocked_lifts: { lift_id: string; reason: string; pain_block_remaining: number }[] }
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
  const userRef = db.collection('users').doc(uid);
  const sessionsRef = db.collection('users').doc(uid).collection('sessions');
  const liftsRef = db.collection('users').doc(uid).collection('lifts');

  const { day_num, date, warmup, wod, notes, pain_flag, spine_flag, symptom_notes, lifts, force_overwrite } = input;

  // ── 1. Resolve lift aliases and check GHD ───────────────────────────────
  const resolvedLifts: Record<string, typeof lifts[string]> = {};
  const ghdViolations: string[] = [];

  for (const [rawName, entry] of Object.entries(lifts)) {
    const canonicalId = resolveAlias(rawName);
    if (isGhdBlocked(canonicalId)) {
      ghdViolations.push(rawName);
      continue;
    }
    resolvedLifts[canonicalId] = entry;
  }

  if (ghdViolations.length > 0) {
    return {
      ok: false,
      error_code: 'GHD_BLOCKED',
      message: `GHD exercises are not logged per protocol. Blocked: ${ghdViolations.join(', ')}. Do not retry with force.`,
      blocked_lifts: ghdViolations.map(name => ({ lift_id: resolveAlias(name), reason: 'GHD is excluded by protocol' })),
    };
  }

  // ── 2. Load user settings and existing lift docs ─────────────────────────
  const liftIds = Object.keys(resolvedLifts);

  const [userSnap, ...liftSnaps] = await Promise.all([
    userRef.get(),
    ...liftIds.map(id => liftsRef.doc(id).get()),
  ]);

  const painFlagHardBlock: boolean =
    (userSnap.data()?.settings?.pain_flag_hard_block as boolean | undefined) ?? true;

  const existingLifts = new Map<string, LiftDocument | null>();
  liftIds.forEach((id, i) => {
    existingLifts.set(id, liftSnaps[i].exists ? (liftSnaps[i].data() as LiftDocument) : null);
  });

  // ── 3. Pain block check ──────────────────────────────────────────────────
  const painBlockedLifts: Array<{ lift_id: string; reason: string; pain_block_remaining: number }> = [];
  const advisories: string[] = [];

  for (const [canonicalId, entry] of Object.entries(resolvedLifts)) {
    const existing = existingLifts.get(canonicalId);
    if (!existing || existing.pain_block_remaining === 0) continue;

    const sessionMaxWeight = Math.max(...entry.sets.map(s => s.weight_kg));
    const threshold = existing.pr_weight_kg > 0 ? 0.70 * existing.pr_weight_kg : Infinity;

    if (sessionMaxWeight > threshold && !entry.override) {
      if (painFlagHardBlock) {
        painBlockedLifts.push({
          lift_id: canonicalId,
          reason: `Pain block active (${existing.pain_block_remaining} session(s) remaining). Weight ${sessionMaxWeight}kg exceeds 70% of PR (${existing.pr_weight_kg}kg = ${threshold.toFixed(1)}kg limit). Re-submit with override: true to proceed.`,
          pain_block_remaining: existing.pain_block_remaining,
        });
      } else {
        advisories.push(`${canonicalId}: pain block advisory — ${existing.pain_block_remaining} session(s) remaining after last 💢. Proceeding (pain_flag_hard_block is off).`);
      }
    }
  }

  if (painBlockedLifts.length > 0) {
    return {
      ok: false,
      error_code: 'PAIN_BLOCK_ACTIVE',
      message: 'One or more lifts are blocked due to a recent pain flag. See blocked_lifts for details.',
      blocked_lifts: painBlockedLifts,
    };
  }

  // ── 4. ready_to_progress advisories ─────────────────────────────────────
  for (const [canonicalId, entry] of Object.entries(resolvedLifts)) {
    const existing = existingLifts.get(canonicalId);
    if (!existing || existing.rule_status !== 'ready_to_progress') continue;
    const sessionMaxWeight = Math.max(...entry.sets.map(s => s.weight_kg));
    if (sessionMaxWeight <= existing.weight_kg) {
      advisories.push(`${canonicalId}: rule status is ready_to_progress — consider increasing weight from ${existing.weight_kg}kg next session.`);
    }
  }

  // ── 5. Compute lift updates ──────────────────────────────────────────────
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

  // ── 6. Build session document ────────────────────────────────────────────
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

  // ── 7. Atomic transaction ────────────────────────────────────────────────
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

  // ── 8. Return result ─────────────────────────────────────────────────────
  const liftsUpdated = [...liftUpdateMap.keys()];
  const prAchieved = liftsUpdated.filter(id => liftUpdateMap.get(id)!.prAchieved);

  return { ok: true, day_num, lifts_updated: liftsUpdated, pr_achieved: prAchieved, advisories };
}

// ── MCP tool registration ─────────────────────────────────────────────────────

export function registerWriteTools(server: McpServer, uid: string, token: string): void {
  const tokenPrefix = token.slice(0, 8);

  server.registerTool('log_session', {
    description: `Write a new training session to Firestore.

**Required fields**: day_num (integer ≥ 1), date (YYYY-MM-DD), pain_flag (boolean), spine_flag (boolean), lifts (object keyed by lift name), source ("mcp_chat").

**Lift keys**: Use canonical English IDs (e.g. "back_squat") or any alias in English or Ukrainian. The server resolves aliases automatically. Example: "присідання", "squat", "станова", "bench", "ohp".

**Protocol rules enforced at write time**:
1. GHD (Glute-Ham Developer) exercises are NEVER logged per protocol. Any lift resolving to a GHD canonical ID returns a hard error — do not retry with force.
2. Pain block: if a lift has pain_block_remaining ≥ 1 and the attempted weight exceeds 70% of the lift's PR, the session is blocked. To override, re-submit with override: true on the blocked lift entry. override: true is stored in Firestore for audit.
3. If pain_flag_hard_block is false in user settings, pain-block violations return an advisory warning but the session still writes.

**Advisories** (non-blocking): if a lift has rule_status "ready_to_progress" and is logged at the same weight, an advisory is returned in the response. This is informational — the session still writes.

**Collision**: if day_num already exists, returns an error. Re-submit with force_overwrite: true to overwrite.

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
