import type { Timestamp } from 'firebase-admin/firestore';

export type BiometricSource = 'suunto' | 'garmin' | 'polar' | 'apple_health' | 'manual';

export interface BiometricsDocument {
  date: string;
  source: BiometricSource;
  hrv_rmssd?: number;
  sleep_hours?: number;
  sleep_quality_score?: number;
  recovery_score?: number;
  resting_hr_bpm?: number;
  raw_workout_id?: string;
  created_at: Timestamp;
}
