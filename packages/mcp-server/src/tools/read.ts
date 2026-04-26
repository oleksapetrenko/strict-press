import { z } from 'zod';
import { Timestamp } from 'firebase-admin/firestore';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { getDb } from '../firebase.js';
import { writeAudit } from '../audit.js';
import type { SessionDocument, LiftDocument } from '@strict-press/types';

// Canonical lift alias map — mirrors scripts/src/aliases.ts
const ALIAS_MAP: Record<string, string> = {
  'присідання спина': 'back_squat', 'присідання зі штангою': 'back_squat',
  'присідання': 'back_squat', 'back squat': 'back_squat', 'back-squat': 'back_squat', 'squat': 'back_squat',
  'станова': 'deadlift', 'станова тяга': 'deadlift', 'deadlift': 'deadlift', 'dead lift': 'deadlift', 'тяга': 'deadlift',
  'жим на лавці': 'bench_press', 'жим лежачи': 'bench_press', 'жим штанги на лавці': 'bench_press',
  'bench press': 'bench_press', 'bench': 'bench_press', 'жим': 'bench_press',
  'жим стоячи': 'overhead_press', 'жим над головою': 'overhead_press', 'shoulder press': 'overhead_press',
  'overhead press': 'overhead_press', 'ohp': 'overhead_press', 'strict press': 'overhead_press', 'press': 'overhead_press',
  'фронтальні присідання': 'front_squat', 'фронтальне присідання': 'front_squat',
  'присідання зі штангою на грудях': 'front_squat', 'front squat': 'front_squat', 'front-squat': 'front_squat',
  'присідання над головою': 'overhead_squat', 'overhead squat': 'overhead_squat', 'ovh': 'overhead_squat', 'ohs': 'overhead_squat',
  'підтягування': 'pull_up', 'pull-up': 'pull_up', 'pull up': 'pull_up', 'pullup': 'pull_up',
  'chin-up': 'pull_up', 'muscle-up': 'pull_up', 'muscle up': 'pull_up',
  'поштовх': 'clean', 'clean': 'clean', 'power clean': 'clean', 'hang clean': 'clean',
  'ривок': 'snatch', 'snatch': 'snatch', 'power snatch': 'snatch', 'hang snatch': 'snatch',
  'румунська тяга': 'romanian_deadlift', 'rdl': 'romanian_deadlift', 'romanian deadlift': 'romanian_deadlift',
};

function resolveAlias(name: string): string {
  const key = name.toLowerCase().trim();
  return ALIAS_MAP[key] ?? key.replace(/[\s\-–—]+/g, '_').replace(/[^a-z0-9_]/g, '');
}

function tsToIso(ts: Timestamp): string {
  return ts.toDate().toISOString();
}

export function registerReadTools(server: McpServer, uid: string, token: string): void {
  const tokenPrefix = token.slice(0, 8);
  const db = getDb();
  const sessionsRef = db.collection('users').doc(uid).collection('sessions');
  const liftsRef = db.collection('users').doc(uid).collection('lifts');

  // ── get_session ────────────────────────────────────────────────────────────

  server.registerTool('get_session', {
    description: `Retrieve a single training session by its day number.
Returns the full session document including lifts and sets.
By default, the warmup, wod, and notes text fields are omitted to save tokens — pass include_content: true to include them.
Use this when the athlete asks about a specific session: "what did I do on day 145?", "show me session 200".`,
    inputSchema: {
      day_num: z.number().int().min(1).describe('The training day number (document ID in Firestore)'),
      include_content: z.boolean().optional().default(false).describe('Include warmup/wod/notes text fields'),
    },
  }, async ({ day_num, include_content }) => {
    writeAudit(tokenPrefix, uid, 'get_session');
    const snap = await sessionsRef.doc(String(day_num)).get();
    if (!snap.exists) {
      return { content: [{ type: 'text', text: `Session day ${day_num} not found.` }], isError: true };
    }
    const d = snap.data() as SessionDocument;
    const result: Record<string, unknown> = {
      day_num: d.day_num,
      date: tsToIso(d.date),
      pain_flag: d.pain_flag,
      spine_flag: d.spine_flag,
      lifts: d.lifts,
      source: d.source,
      created_at: tsToIso(d.created_at),
      updated_at: tsToIso(d.updated_at),
    };
    if (include_content) {
      result.warmup = d.warmup ?? null;
      result.wod = d.wod ?? null;
      result.notes = d.notes ?? null;
    }
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  });

  // ── list_sessions ──────────────────────────────────────────────────────────

  server.registerTool('list_sessions', {
    description: `List training session summaries. Returns day_num, date, pain_flag, and lift IDs — not full content.
Supports optional date range, pain_flag filter, and pagination (limit/offset).
Use this to answer questions like: "how many sessions in March?", "show me all pain-flagged sessions", "what were my last 10 sessions?".
For full content of a session, follow up with get_session.`,
    inputSchema: {
      from_date: z.string().date().optional().describe('Filter sessions on or after this date (YYYY-MM-DD)'),
      to_date: z.string().date().optional().describe('Filter sessions on or before this date (YYYY-MM-DD)'),
      pain_flag_only: z.boolean().optional().default(false).describe('Return only sessions flagged with pain (💢)'),
      limit: z.number().int().min(1).max(100).optional().default(20),
      offset: z.number().int().min(0).optional().default(0),
    },
  }, async ({ from_date, to_date, pain_flag_only, limit, offset }) => {
    writeAudit(tokenPrefix, uid, 'list_sessions');

    let query = sessionsRef.orderBy('day_num', 'asc') as FirebaseFirestore.Query;

    if (from_date) {
      query = query.where('date', '>=', Timestamp.fromDate(new Date(from_date)));
    }
    if (to_date) {
      const end = new Date(to_date);
      end.setDate(end.getDate() + 1);
      query = query.where('date', '<', Timestamp.fromDate(end));
    }
    if (pain_flag_only) {
      query = query.where('pain_flag', '==', true);
    }

    const snapshot = await query.get();
    const all = snapshot.docs.map(doc => {
      const d = doc.data() as SessionDocument;
      return {
        day_num: d.day_num,
        date: tsToIso(d.date),
        pain_flag: d.pain_flag,
        spine_flag: d.spine_flag,
        lift_ids: Object.keys(d.lifts ?? {}),
      };
    });

    const total = all.length;
    const page = all.slice(offset, offset + limit);

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({ total, offset, limit, sessions: page }, null, 2),
      }],
    };
  });

  // ── get_lift ───────────────────────────────────────────────────────────────

  server.registerTool('get_lift', {
    description: `Retrieve the current state of a specific lift — weight, rep target, rule status, PR, pain block.
Accepts both canonical English IDs (e.g. "back_squat") and any registered alias in English or Ukrainian
(e.g. "squat", "присідання", "станова", "bench", "ohp").
Rule status values: building = working towards rep target; controlled = hitting rep target; ready_to_progress = max reps ≥ 20, increase weight next session.
pain_block_remaining: 0 = no block; 1–2 = heavy lifts (>70% PR) blocked for that many sessions after a 💢 pain flag.
Use this when the athlete asks: "what's my current squat?", "am I ready to progress on deadlift?", "what's my bench press PR?".`,
    inputSchema: {
      lift_name: z.string().describe('Canonical English ID or any alias (Ukrainian or English). E.g. "back_squat", "squat", "присідання", "станова"'),
    },
  }, async ({ lift_name }) => {
    writeAudit(tokenPrefix, uid, 'get_lift');
    const canonicalId = resolveAlias(lift_name);
    const snap = await liftsRef.doc(canonicalId).get();
    if (!snap.exists) {
      return {
        content: [{ type: 'text', text: `Lift "${lift_name}" (resolved to "${canonicalId}") not found.` }],
        isError: true,
      };
    }
    const d = snap.data() as LiftDocument;
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          lift_id: d.lift_id,
          display_name_en: d.display_name_en,
          aliases: d.aliases,
          weight_kg: d.weight_kg,
          rep_target: d.rep_target,
          rule_status: d.rule_status,
          sessions_at_current_weight: d.sessions_at_current_weight,
          pr_weight_kg: d.pr_weight_kg,
          pr_day_num: d.pr_day_num,
          pr_date: tsToIso(d.pr_date),
          last_pain_day_num: d.last_pain_day_num,
          pain_block_remaining: d.pain_block_remaining,
          last_session_day_num: d.last_session_day_num,
        }, null, 2),
      }],
    };
  });

  // ── list_lifts ─────────────────────────────────────────────────────────────

  server.registerTool('list_lifts', {
    description: `List all lifts tracked for this athlete with their current state.
Returns weight_kg, rep_target, rule_status, pr_weight_kg, and pain_block_remaining for each lift.
Use this to give an overview: "show me all my current lifts", "what lifts am I tracking?", "where am I on each movement?".`,
    inputSchema: {},
  }, async () => {
    writeAudit(tokenPrefix, uid, 'list_lifts');
    const snapshot = await liftsRef.get();
    const lifts = snapshot.docs.map(doc => {
      const d = doc.data() as LiftDocument;
      return {
        lift_id: d.lift_id,
        display_name_en: d.display_name_en,
        weight_kg: d.weight_kg,
        rep_target: d.rep_target,
        rule_status: d.rule_status,
        pr_weight_kg: d.pr_weight_kg,
        pain_block_remaining: d.pain_block_remaining,
        last_session_day_num: d.last_session_day_num,
      };
    });
    return { content: [{ type: 'text', text: JSON.stringify(lifts, null, 2) }] };
  });
}
