import type { BuildItem, ChoiceItem, GameMode, Level, SequenceItem } from "@kayclass/content";

export type { GameMode, Level };

/** Serialisable question bank handed to the runtime. Built from ONE lesson definition (see @kayclass/render). */
export interface Bank {
  lessonId: string;
  lessonTitle: string;
  /** lessonId@version#hash, shown in the game footer so a teacher can tell which version they have. */
  stamp: string;
  reviewLabel: string;
  locale: "en-GB" | "en-US";
  modes: GameMode[];
  vocab: { id: string; word: string; image: string }[];
  objectives: { id: string; studentText: string }[];
  items: (ChoiceItem | BuildItem | SequenceItem)[];
  /** All art used by the bank, inlined as SVG strings so the export has zero external dependencies. */
  art: Record<string, string>;
  alt: Record<string, string>;
}

export interface MemoryItem {
  kind: "memory";
  id: string;
  objectiveId: string;
  level: Level;
  prompt: string;
  pairs: { id: string; word: string; image: string }[];
}
export type ChoiceItemT = ChoiceItem;
export type BuildItemT = BuildItem;
export type SequenceItemT = SequenceItem;
export type RunItem = ChoiceItem | BuildItem | SequenceItem | MemoryItem;

export interface Settings {
  mode: GameMode;
  difficulty: Level;
  questionCount: number;
  /** seconds per question; 0 = no timer */
  timerSeconds: number;
  sound: boolean;
  speech: boolean;
  teams: number; // 1..4 (1 = whole class / individual)
  showScores: boolean;
  scene: "garden" | "library" | "seaside";
  coop: boolean; // teams share one class total instead of competing
}

export const STATES = [
  "loading", "welcome", "instructions", "settings", "ready", "question", "submitted",
  "feedback", "progress", "roundComplete", "results", "replay", "exit",
] as const;
export type StateName = (typeof STATES)[number];

export type Answer =
  | { kind: "choice"; choiceId: string }
  | { kind: "build"; tiles: string[] }
  | { kind: "sequence"; order: string[] }
  | { kind: "memory"; pairs: number; turns: number };

export type Outcome = "correct" | "retry" | "revealed" | "timeout";

export interface Feedback {
  outcome: Outcome;
  attempt: number;
  points: number;
  message: string;
  explanation: string;
  /** Text form of the right answer, shown when revealed. */
  correctText: string;
  canRetry: boolean;
}

export interface ItemResult {
  itemId: string;
  objectiveId: string;
  team: number;
  points: number;
  firstTry: boolean;
  revealed: boolean;
}

export interface Round {
  items: RunItem[];
  index: number;
  attempt: number; // 1 or 2
  results: ItemResult[];
  teamScores: number[];
  wrongChoiceIds: string[];
  pending: { outcome: Outcome; answer: Answer | null } | null;
}

export interface Ctx {
  state: StateName;
  bank: Bank;
  settings: Settings;
  round: Round | null;
  feedback: Feedback | null;
  /** The previous settings are reused for "play again". */
  ignored: number; // count of illegal events ignored (observable in tests)
}

export type Event =
  | { type: "LOADED" }
  | { type: "SELECT_MODE"; mode: GameMode }
  | { type: "CONTINUE" }
  | { type: "BACK" }
  | { type: "CONFIRM"; settings: Partial<Settings> }
  | { type: "START" }
  | { type: "SUBMIT"; answer: Answer }
  | { type: "TIMEOUT" }
  | { type: "RESOLVE" }
  | { type: "RETRY" }
  | { type: "NEXT" }
  | { type: "ADVANCE" }
  | { type: "SHOW_RESULTS" }
  | { type: "REPLAY" }
  | { type: "REPLAY_SAME" }
  | { type: "REPLAY_SETTINGS" }
  | { type: "REPLAY_MODE" }
  | { type: "EXIT" }
  | { type: "RESTART" };
