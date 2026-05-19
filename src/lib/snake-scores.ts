export type ScoreEntry = {
  name: string;
  score: number;
  date: string;
};

const STORAGE_KEY = "snake_scores";
const MAX_ENTRIES = 50;

export function saveScore(name: string, score: number): void {
  const entries = getScores();
  entries.push({ name, score, date: new Date().toISOString() });
  entries.sort((a, b) => b.score - a.score);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
}

export function getScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ScoreEntry[];
  } catch {
    return [];
  }
}

export function getTopN(n: number): ScoreEntry[] {
  return getScores().slice(0, n);
}

export function getPlayerRank(name: string, score: number): number {
  const scores = getScores();
  const idx = scores.findIndex((e) => e.name === name && e.score === score);
  return idx === -1 ? scores.length + 1 : idx + 1;
}
