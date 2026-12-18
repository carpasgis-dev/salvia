import type { MoodValue } from "../content/moods";
import type { CryptoParams } from "../crypto/keys";

export type EmotionSelection = {
  id: string;
  intensity: number;
};

export type Sealed = {
  iv: string;
  secret: string;
};

export type ThemeChoice = "system" | "light" | "dark";

export type Vault = {
  phrases: string[];
  questions: string[] | null;
  tags: string[];
  hiddenEmotions: string[];
};

export type Settings = {
  id: "main";
  onboarded: boolean;
  installHintDismissed: boolean;
  accompanyPhrases: string[];
  lockMinutes?: number;
  theme?: ThemeChoice;
  crypto?: CryptoParams | null;
  vault?: Sealed | Vault | null;
};

export type CheckinPayload = {
  mood: MoodValue;
  emotions: EmotionSelection[];
  note: string;
  tags?: string[];
};

export type JournalPhoto = {
  id: string;
  blob: Blob;
};

export type FreewritePayload = {
  text: string;
  tags?: string[];
  photos?: JournalPhoto[];
};

export type AccompanyPayload = {
  after: number | null;
  finished: boolean;
  tags?: string[];
};

export type AnswerValue = string | number | string[] | EmotionSelection[];

export type FlowPayload = {
  flowId: string;
  title: string;
  lines: { label: string; value: string }[];
  answers: Record<string, AnswerValue>;
  tags?: string[];
};

type EntryBase = {
  id: string;
  date: string;
  createdAt: number;
  updatedAt: number;
};

export type CheckinEntry = EntryBase & { type: "checkin"; payload: CheckinPayload };
export type FreewriteEntry = EntryBase & { type: "freewrite"; payload: FreewritePayload };
export type AccompanyEntry = EntryBase & { type: "accompany"; payload: AccompanyPayload };

export const flowTypes = [
  "thought",
  "gratitude",
  "achievement",
  "activation",
  "demand",
  "flexibility",
  "experiment",
  "weekly",
  "boundary",
  "grounding",
  "breath",
  "compassion",
  "worry",
  "facts",
  "belief",
  "safety",
] as const;

export type FlowType = (typeof flowTypes)[number];
export type FlowEntry = EntryBase & { type: FlowType; payload: FlowPayload };
export type Entry = CheckinEntry | FreewriteEntry | AccompanyEntry | FlowEntry;
export type EntryType = Entry["type"];

export type Contact = {
  id: string;
  name: string;
  phone: string;
  createdAt: number;
};

export type StoredEntry = {
  id: string;
  type: string;
  date: string;
  createdAt: number;
  updatedAt: number;
  iv?: string;
  secret?: string;
  payload?: unknown;
};

export type StoredContact = {
  id: string;
  createdAt: number;
  iv?: string;
  secret?: string;
  name?: string;
  phone?: string;
};

export type RecordBucket = "habit" | "habitLog" | "goal" | "value" | "rule" | "worry" | "rest";

export type StoredRecord = {
  id: string;
  bucket: RecordBucket;
  type: string;
  date: string;
  createdAt: number;
  updatedAt: number;
  iv?: string;
  secret?: string;
  payload?: unknown;
};

export type Habit = {
  id: string;
  createdAt: number;
  updatedAt: number;
  name: string;
  days: number[];
  icon: string;
  archived: boolean;
};

export type Goal = {
  id: string;
  createdAt: number;
  updatedAt: number;
  title: string;
  why: string;
  valueName: string;
  steps: { id: string; text: string; done: boolean }[];
};

export type ValueSet = {
  id: string;
  items: { name: string; importance: number; living: number }[];
};

export type Rule = {
  id: string;
  createdAt: number;
  updatedAt: number;
  text: string;
  flexible: string;
  origin: string;
  weight: number | null;
  history: { date: string; weight: number }[];
  archived: boolean;
  source: string;
};

export type Worry = {
  id: string;
  createdAt: number;
  updatedAt: number;
  text: string;
  status: "parked" | "act" | "accept" | "done";
  note: string;
};

export type PlainRecord = {
  id: string;
  bucket: RecordBucket;
  type: string;
  date: string;
  createdAt: number;
  updatedAt: number;
  payload: unknown;
};
