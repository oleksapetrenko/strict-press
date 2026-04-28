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
