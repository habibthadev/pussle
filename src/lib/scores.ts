import type { Difficulty } from '@/types';

export interface ScoreRecord {
  readonly id: string;
  readonly difficulty: Difficulty;
  readonly gridSize: number;
  readonly moves: number;
  readonly elapsedMs: number;
  readonly date: string;
  readonly imageName: string;
}

const KEY = 'pussle:scores:v1';
const MAX_RECORDS = 50;

const sortRecords = (records: ScoreRecord[]): ScoreRecord[] =>
  [...records].sort(
    (a, b) =>
      a.moves - b.moves ||
      a.elapsedMs - b.elapsedMs ||
      a.date.localeCompare(b.date),
  );

const read = (): ScoreRecord[] => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScoreRecord[]) : [];
  } catch {
    return [];
  }
};

const write = (records: ScoreRecord[]): void => {
  try {
    localStorage.setItem(KEY, JSON.stringify(records.slice(0, MAX_RECORDS)));
  } catch {
    // storage blocked or full — ignore
  }
};

export const saveScore = (record: ScoreRecord): ScoreRecord[] => {
  const next = sortRecords([...read(), record]);
  write(next);
  return next;
};

export const getScores = (): ScoreRecord[] => sortRecords(read());

export const getBestForDifficulty = (
  difficulty: Difficulty,
): ScoreRecord | null => getScores().find((s) => s.difficulty === difficulty) ?? null;

export const clearScores = (): void => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};
