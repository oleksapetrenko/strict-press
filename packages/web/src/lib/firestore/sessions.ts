import {
  collection, doc, getDoc, getDocs,
  query, orderBy, where, limit,
  type Timestamp, type QueryConstraint,
} from 'firebase/firestore';
import { db } from '$lib/firebase';

export interface LiftSet {
  weight_kg: number;
  reps: number;
}

export interface SessionLiftEntry {
  sets: LiftSet[];
  pain_noted?: boolean;
  override?: boolean;
}

export interface Session {
  day_num: number;
  date: Date;
  warmup?: string;
  wod?: string;
  notes?: string;
  pain_flag: boolean;
  spine_flag: boolean;
  symptom_notes?: string;
  lifts: Record<string, SessionLiftEntry>;
  source: string;
  created_at: Date;
  updated_at: Date;
}

function toSession(data: Record<string, unknown>, dayNum: number): Session {
  return {
    day_num: dayNum,
    date: (data.date as Timestamp).toDate(),
    warmup: data.warmup as string | undefined,
    wod: data.wod as string | undefined,
    notes: data.notes as string | undefined,
    pain_flag: data.pain_flag as boolean,
    spine_flag: data.spine_flag as boolean,
    symptom_notes: data.symptom_notes as string | undefined,
    lifts: (data.lifts as Record<string, SessionLiftEntry>) ?? {},
    source: data.source as string,
    created_at: (data.created_at as Timestamp).toDate(),
    updated_at: (data.updated_at as Timestamp).toDate(),
  };
}

export async function getSession(uid: string, dayNum: number): Promise<Session | null> {
  const snap = await getDoc(doc(db, 'users', uid, 'sessions', String(dayNum)));
  if (!snap.exists()) return null;
  return toSession(snap.data(), dayNum);
}

export interface SessionSummary {
  day_num: number;
  date: Date;
  pain_flag: boolean;
  spine_flag: boolean;
  lift_ids: string[];
}

export async function listSessions(
  uid: string,
  opts: { fromDate?: Date; toDate?: Date; painOnly?: boolean } = {},
): Promise<SessionSummary[]> {
  const ref = collection(db, 'users', uid, 'sessions');
  const constraints: QueryConstraint[] = [orderBy('day_num', 'desc')];

  if (opts.fromDate) {
    constraints.push(where('date', '>=', opts.fromDate));
  }
  if (opts.toDate) {
    const end = new Date(opts.toDate);
    end.setDate(end.getDate() + 1);
    constraints.push(where('date', '<', end));
  }
  if (opts.painOnly) {
    constraints.push(where('pain_flag', '==', true));
  }

  const snap = await getDocs(query(ref, ...constraints));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      day_num: data.day_num as number,
      date: (data.date as Timestamp).toDate(),
      pain_flag: data.pain_flag as boolean,
      spine_flag: data.spine_flag as boolean,
      lift_ids: Object.keys((data.lifts as Record<string, unknown>) ?? {}),
    };
  });
}

export async function getLatestSession(uid: string): Promise<Session | null> {
  const ref = collection(db, 'users', uid, 'sessions');
  const snap = await getDocs(query(ref, orderBy('day_num', 'desc'), limit(1)));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return toSession(d.data(), d.data().day_num as number);
}

export async function getTodaySession(uid: string): Promise<{ session: Session; isToday: boolean } | null> {
  const todayStr = new Date().toLocaleDateString('sv'); // sv locale gives YYYY-MM-DD
  const todayStart = new Date(todayStr);
  const todayEnd = new Date(todayStr);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const ref = collection(db, 'users', uid, 'sessions');
  const snap = await getDocs(
    query(ref, where('date', '>=', todayStart), where('date', '<', todayEnd), limit(1)),
  );

  if (!snap.empty) {
    const d = snap.docs[0];
    return { session: toSession(d.data(), d.data().day_num as number), isToday: true };
  }

  // Fall back to most recent
  const latest = await getLatestSession(uid);
  if (!latest) return null;
  return { session: latest, isToday: false };
}

export interface LiftHistoryPoint {
  day_num: number;
  date: Date;
  weight_kg: number;
  max_reps: number;
  pain_flag: boolean;
}

export async function getLiftHistory(uid: string, liftId: string): Promise<LiftHistoryPoint[]> {
  const ref = collection(db, 'users', uid, 'sessions');
  const snap = await getDocs(query(ref, orderBy('day_num', 'asc')));
  const points: LiftHistoryPoint[] = [];
  for (const d of snap.docs) {
    const data = d.data();
    const lifts = data.lifts as Record<string, SessionLiftEntry> | undefined;
    const entry = lifts?.[liftId];
    if (!entry) continue;
    const maxWeight = Math.max(0, ...entry.sets.map((s) => s.weight_kg));
    const maxReps = Math.max(0, ...entry.sets.map((s) => s.reps));
    points.push({
      day_num: data.day_num as number,
      date: (data.date as Timestamp).toDate(),
      weight_kg: maxWeight,
      max_reps: maxReps,
      pain_flag: data.pain_flag as boolean,
    });
  }
  return points;
}
