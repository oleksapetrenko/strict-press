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

export const CreateProgramSchema = z.object({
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
      ? { current_week: next, status: 'completed' }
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
