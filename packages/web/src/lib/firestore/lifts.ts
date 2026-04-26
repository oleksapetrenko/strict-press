import { collection, doc, getDoc, getDocs, type Timestamp } from 'firebase/firestore';
import { db } from '$lib/firebase';

export interface Lift {
  lift_id: string;
  display_name_en: string;
  aliases: string[];
  weight_kg: number;
  rep_target: 10 | 15 | 20;
  rule_status: 'building' | 'controlled' | 'ready_to_progress';
  sessions_at_current_weight: number;
  pr_weight_kg: number;
  pr_date: Date;
  pr_day_num: number;
  last_pain_day_num: number | null;
  pain_block_remaining: 0 | 1 | 2;
  last_session_day_num: number;
  created_at: Date;
  updated_at: Date;
}

function toLift(data: Record<string, unknown>): Lift {
  return {
    lift_id: data.lift_id as string,
    display_name_en: data.display_name_en as string,
    aliases: (data.aliases as string[]) ?? [],
    weight_kg: data.weight_kg as number,
    rep_target: data.rep_target as 10 | 15 | 20,
    rule_status: data.rule_status as Lift['rule_status'],
    sessions_at_current_weight: data.sessions_at_current_weight as number,
    pr_weight_kg: data.pr_weight_kg as number,
    pr_date: (data.pr_date as Timestamp).toDate(),
    pr_day_num: data.pr_day_num as number,
    last_pain_day_num: (data.last_pain_day_num as number | null) ?? null,
    pain_block_remaining: data.pain_block_remaining as 0 | 1 | 2,
    last_session_day_num: data.last_session_day_num as number,
    created_at: (data.created_at as Timestamp).toDate(),
    updated_at: (data.updated_at as Timestamp).toDate(),
  };
}

export async function getLift(uid: string, liftId: string): Promise<Lift | null> {
  const snap = await getDoc(doc(db, 'users', uid, 'lifts', liftId));
  if (!snap.exists()) return null;
  return toLift(snap.data());
}

export async function listLifts(uid: string): Promise<Lift[]> {
  const snap = await getDocs(collection(db, 'users', uid, 'lifts'));
  return snap.docs
    .map((d) => toLift(d.data()))
    .sort((a, b) => a.display_name_en.localeCompare(b.display_name_en));
}
