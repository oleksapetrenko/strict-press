import type { Timestamp } from 'firebase-admin/firestore';

export type Language = 'uk' | 'en';
export type AgeGroup = 'open' | 'masters' | 'masters35' | 'masters40' | 'masters45' | 'masters50';
export type RuleStrictness = 'strict' | 'advisory';
export type LLMProvider = 'anthropic' | 'openai' | 'gemini';

export interface UserSettings {
  pain_flag_hard_block: boolean;
  rule_strictness: RuleStrictness;
  llm_provider?: LLMProvider;
}

export interface UserDocument {
  uid: string;
  username: string;
  display_name: string;
  email: string;
  language: Language;
  watch_vendors: string[];
  bio?: string;
  age_group?: AgeGroup;
  location_country?: string;
  invited_by?: string;
  settings: UserSettings;
  created_at: Timestamp;
}
