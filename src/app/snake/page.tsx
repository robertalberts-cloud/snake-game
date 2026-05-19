"use client";

import { useState, useEffect, useRef, useReducer } from "react";
import { saveScore, getTopN, getPlayerRank, type ScoreEntry } from "@/lib/snake-scores";

type Phase = "entry" | "playing" | "gameover" | "leaderboard";
type Dir = "up" | "down" | "left" | "right";
type Pos = { x: number; y: number };

type GameState = {
  snake: Pos[];
  food: Pos;
  score: number;
  dir: Dir;
  pendingDir: Dir;
};

const GRID = 20;
const NAME_KEY = "snake_player_name";
const LEVEL_KEY = "snake_level";

type Level = "easy" | "medium" | "hard";

const LEVELS: Record<Level, { label: string; tickMs: number; hint: string }> = {
  easy:   { label: "Easy",   tickMs: 200, hint: "Chill" },
  medium: { label: "Medium", tickMs: 150, hint: "Classic" },
  hard:   { label: "Hard",   tickMs: 90,  hint: "Sweat" },
};

const OPPOSITE: Record<Dir, Dir> = {
  up: "down", down: "up", left: "right", right: "left",
};
const DELTA: Record<Dir, Pos> = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
};

function initSnake(): Pos[] {
  const c = Math.floor(GRID / 2);
  return [{ x: c, y: c }, { x: c - 1, y: c }, { x: c - 2, y: c }];
}

function randomFood(snake: Pos[]): Pos {
  let pos: Pos;
  do {
    pos = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  return pos;
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function SnakePage() {
  const [phase, setPhase] = useState<Phase>("entry");
  const [playerName, setPlayerName] = useState("");
  const [score, setScore] = useState(0);
  const [gameId, setGameId] = useState(0);
  const [level, setLevel] = useState<Level>("medium");
  const transitionRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const savedName = localStorage.getItem(NAME_KEY);
    if (savedName) setPlayerName(savedName);
    const savedLevel = localStorage.getItem(LEVEL_KEY) as Level | null;
    if (savedLevel && savedLevel in LEVELS) setLevel(savedLevel);
    return () => {
      if (transitionRef.current) clearTimeout(transitionRef.current);
    };
  }, []);

  function handleLevelChange(l: Level) {
    setLevel(l);
    localStorage.setItem(LEVEL_KEY, l);
  }

  function startGame() {
    localStorage.setItem(NAME_KEY, playerName.trim());
    setScore(0);
    setGameId((n) => n + 1);
    setPhase("playing");
  }

  function handleGameOver(finalScore: number) {
    saveScore(playerName.trim(), finalScore);
    setScore(finalScore);
    setPhase("gameover");
    transitionRef.current = setTimeout(() => setPhase("leaderboard"), 1400);
  }

  return (
    <main className="flex min-h-screen flex-col px-6 py-16 sm:px-10 sm:py-24">
      <div className="mx-auto w-full max-w-5xl flex-1 flex flex-col">
        <header className="flex items-center justify-between text-xs uppercase tracking-[0.28em] text-[color:var(--color-muted)]">
          <span className="font-[family-name:var(--font-display)] font-medium text-[color:var(--color-accent)]">
            ◆ Snake
          </span>
          <span>{phase === "playing" ? playerName : `${LEVELS[level].label} · ${LEVELS[level].hint}`}</span>
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          {phase === "entry" && (
            <NameEntry
              name={playerName}
              onChange={setPlayerName}
              level={level}
              onLevelChange={handleLevelChange}
              onStart={startGame}
            />
          )}
          {phase === "playing" && (
            <SnakeGame key={gameId} tickMs={LEVELS[level].tickMs} onGameOver={handleGameOver} />
          )}
          {phase === "gameover" && (
            <GameOver score={score} />
          )}
          {phase === "leaderboard" && (
            <Leaderboard
              playerName={playerName.trim()}
              playerScore={score}
              onRestart={() => setPhase("entry")}
            />
          )}
        </div>

        <footer className="flex items-center justify-between text-xs uppercase tracking-[0.28em] text-[color:var(--color-muted)]">
          <span>Arrow keys · WASD</span>
          <span className="text-[color:var(--color-accent)]">v 0.1</span>
        </footer>
      </div>
    </main>
  );
}

// ─── Name entry ───────────────────────────────────────────────────────────────

function NameEntry({
  name,
  onChange,
  level,
  onLevelChange,
  onStart,
}: {
  name: string;
  onChange: (v: string) => void;
  level: Level;
  onLevelChange: (l: Level) => void;
  onStart: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const canStart = name.trim().length > 0;

  useEffect(() => { inputRef.current?.focus(); }, []);

  return (
    <section className="w-full max-w-xl">
      <p className="text-xs uppercase tracking-[0.32em] text-[color:var(--color-accent)]">
        Before we begin
      </p>
      <h1 className="mt-6 font-[family-name:var(--font-display)] text-[clamp(2.8rem,8vw,5.5rem)] font-extrabold leading-[0.95] tracking-tight">
        What&apos;s your<br />
        <span className="text-[color:var(--color-accent)]">name?</span>
      </h1>
      <p className="mt-6 max-w-[55ch] text-lg leading-relaxed text-[color:var(--color-text)]/70">
        Your score will be saved to the leaderboard. Make it count.
      </p>

      <div className="mt-10 flex flex-col gap-3">
        <p className="text-xs uppercase tracking-[0.28em] text-[color:var(--color-muted)]">Difficulty</p>
        <div className="flex gap-3" role="radiogroup" aria-label="Difficulty">
          {(Object.entries(LEVELS) as [Level, typeof LEVELS[Level]][]).map(([key, cfg]) => {
            const active = level === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onLevelChange(key)}
                className="flex flex-col items-start rounded-xl border px-4 py-3 transition"
                style={{
                  backgroundColor: active ? "color-mix(in srgb, var(--color-accent) 15%, var(--color-surface))" : "var(--color-surface)",
                  borderColor: active ? "var(--color-accent)" : "var(--color-border)",
                  boxShadow: active ? "0 0 10px color-mix(in srgb, var(--color-accent) 20%, transparent)" : "none",
                }}
              >
                <span
                  className="font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-[0.1em]"
                  style={{ color: active ? "var(--color-accent)" : "var(--color-text)" }}
                >
                  {cfg.label}
                </span>
                <span className="mt-0.5 text-xs" style={{ color: "var(--color-muted)" }}>
                  {cfg.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-stretch">
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && canStart && onStart()}
          placeholder="Your name…"
          maxLength={24}
          className="flex-1 rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)] px-6 py-5 font-[family-name:var(--font-display)] text-lg font-bold text-[color:var(--color-text)] placeholder-[color:var(--color-muted)] outline-none transition focus:border-[color:var(--color-accent)] focus:ring-2 focus:ring-[color:var(--color-accent)]/25"
        />
        <button
          type="button"
          onClick={onStart}
          disabled={!canStart}
          className="group inline-flex items-center justify-center gap-3 rounded-full bg-[color:var(--color-accent)] px-9 py-5 font-[family-name:var(--font-display)] text-base font-bold uppercase tracking-[0.18em] text-[color:var(--color-primary-deep)] transition hover:scale-[1.02] hover:bg-[color:var(--color-accent-hot)] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:scale-100 disabled:hover:bg-[color:var(--color-accent)]"
        >
          Start
          <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
        </button>
      </div>
    </section>
  );
}

// ─── Snake game ───────────────────────────────────────────────────────────────

function SnakeGame({ tickMs, onGameOver }: { tickMs: number; onGameOver: (score: number) => void }) {
  const gsRef = useRef<GameState | null>(null);
  if (!gsRef.current) {
    const snake = initSnake();
    gsRef.current = { snake, food: randomFood(snake), score: 0, dir: "right", pendingDir: "right" };
  }

  const onGameOverRef = useRef(onGameOver);
  onGameOverRef.current = onGameOver;

  const [, rerender] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const map: Record<string, Dir> = {
        ArrowUp: "up", w: "up", W: "up",
        ArrowDown: "down", s: "down", S: "down",
        ArrowLeft: "left", a: "left", A: "left",
        ArrowRight: "right", d: "right", D: "right",
      };
      const dir = map[e.key];
      if (dir) { e.preventDefault(); gsRef.current!.pendingDir = dir; }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      const g = gsRef.current!;

      if (g.pendingDir !== OPPOSITE[g.dir]) g.dir = g.pendingDir;

      const d = DELTA[g.dir];
      const head = { x: g.snake[0].x + d.x, y: g.snake[0].y + d.y };

      if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
        clearInterval(id);
        rerender();
        setTimeout(() => onGameOverRef.current(g.score), 300);
        return;
      }

      if (g.snake.some((s) => s.x === head.x && s.y === head.y)) {
        clearInterval(id);
        rerender();
        setTimeout(() => onGameOverRef.current(g.score), 300);
        return;
      }

      if (head.x === g.food.x && head.y === g.food.y) {
        g.snake = [head, ...g.snake];
        g.score += 1;
        g.food = randomFood(g.snake);
      } else {
        g.snake = [head, ...g.snake.slice(0, -1)];
      }

      rerender();
    }, tickMs);

    return () => clearInterval(id);
  }, []);

  const g = gsRef.current;
  const snakeSet = new Set(g.snake.map((s) => `${s.x},${s.y}`));

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-baseline gap-3">
        <span className="text-xs uppercase tracking-[0.28em] text-[color:var(--color-muted)]">Score</span>
        <span className="font-[family-name:var(--font-display)] text-4xl font-bold text-[color:var(--color-accent)]">
          {g.score}
        </span>
      </div>

      <div
        className="grid border border-[color:var(--color-border)] rounded-lg overflow-hidden"
        style={{
          gridTemplateColumns: `repeat(${GRID}, 1fr)`,
          width: "min(420px, 90vw)",
          height: "min(420px, 90vw)",
        }}
      >
        {Array.from({ length: GRID * GRID }, (_, i) => {
          const x = i % GRID;
          const y = Math.floor(i / GRID);
          const isHead = g.snake[0].x === x && g.snake[0].y === y;
          const isBody = !isHead && snakeSet.has(`${x},${y}`);
          const isFood = g.food.x === x && g.food.y === y;

          return (
            <div
              key={i}
              className="relative border-[0.5px] border-[color:var(--color-border)]/20 flex items-center justify-center"
              style={
                isHead
                  ? { backgroundColor: "var(--color-accent-hot)", borderRadius: "3px" }
                  : isBody
                  ? { backgroundColor: "var(--color-accent)", borderRadius: "2px" }
                  : undefined
              }
            >
              {isFood && (
                <div
                  className="rounded-full"
                  style={{ width: "45%", height: "45%", backgroundColor: "var(--color-text)" }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Game over (interstitial) ─────────────────────────────────────────────────

function GameOver({ score }: { score: number }) {
  const rank =
    score >= 20 ? "Snake Master" :
    score >= 10 ? "Cold Blooded" :
    score >= 5  ? "Getting There" :
                  "Hissed Off";

  return (
    <section className="flex flex-col items-center gap-4 text-center">
      <p className="text-xs uppercase tracking-[0.32em] text-[color:var(--color-accent)]">Game over</p>
      <h2 className="font-[family-name:var(--font-display)] text-[clamp(3rem,10vw,6rem)] font-extrabold leading-[0.95]">
        {rank}.
      </h2>
      <p className="text-lg text-[color:var(--color-text)]/70">
        Score:{" "}
        <span className="font-bold text-[color:var(--color-accent)]">{score}</span>
      </p>
      <p className="mt-2 text-sm text-[color:var(--color-muted)] animate-pulse">
        Loading leaderboard…
      </p>
    </section>
  );
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────

function Leaderboard({
  playerName,
  playerScore,
  onRestart,
}: {
  playerName: string;
  playerScore: number;
  onRestart: () => void;
}) {
  const top10: ScoreEntry[] = getTopN(10);
  const rank = getPlayerRank(playerName, playerScore);
  const inTop10 = rank <= 10;

  return (
    <section className="w-full max-w-xl">
      <p className="text-xs uppercase tracking-[0.32em] text-[color:var(--color-accent)]">
        Leaderboard
      </p>
      <h2 className="mt-4 font-[family-name:var(--font-display)] text-[clamp(2rem,6vw,3.5rem)] font-extrabold leading-[0.95]">
        {inTop10 ? `You're #${rank}.` : "Keep practising."}
      </h2>

      <div className="mt-8 flex flex-col gap-2">
        {top10.map((entry, i) => {
          const isCurrentPlayer = entry.name === playerName && entry.score === playerScore && i + 1 === rank;
          return (
            <div
              key={i}
              className="animate-fade-in-up flex items-center gap-4 rounded-xl px-4 py-3 transition-colors"
              style={{
                animationDelay: `${i * 55}ms`,
                opacity: 0,
                backgroundColor: isCurrentPlayer
                  ? "color-mix(in srgb, var(--color-accent) 12%, var(--color-surface))"
                  : "var(--color-surface)",
                border: isCurrentPlayer
                  ? "1px solid color-mix(in srgb, var(--color-accent) 50%, transparent)"
                  : "1px solid var(--color-border)",
                boxShadow: isCurrentPlayer
                  ? "0 0 12px color-mix(in srgb, var(--color-accent) 20%, transparent)"
                  : "none",
              }}
            >
              <span
                className="w-7 shrink-0 font-[family-name:var(--font-display)] text-sm font-bold"
                style={{ color: i === 0 ? "var(--color-accent)" : "var(--color-muted)" }}
              >
                {i + 1}
              </span>
              <span className="flex-1 truncate font-[family-name:var(--font-display)] text-sm font-bold">
                {entry.name}
              </span>
              <span
                className="font-[family-name:var(--font-display)] text-lg font-bold"
                style={{ color: isCurrentPlayer ? "var(--color-accent)" : "var(--color-text)" }}
              >
                {entry.score}
              </span>
            </div>
          );
        })}

        {!inTop10 && (
          <div
            className="animate-fade-in-up mt-3 flex items-center gap-4 rounded-xl border border-[color:var(--color-border)] px-4 py-3"
            style={{
              animationDelay: `${top10.length * 55 + 80}ms`,
              opacity: 0,
              borderStyle: "dashed",
            }}
          >
            <span className="w-7 shrink-0 font-[family-name:var(--font-display)] text-sm font-bold text-[color:var(--color-muted)]">
              {rank}
            </span>
            <span className="flex-1 truncate font-[family-name:var(--font-display)] text-sm font-bold text-[color:var(--color-accent)]">
              {playerName}
            </span>
            <span className="font-[family-name:var(--font-display)] text-lg font-bold text-[color:var(--color-accent)]">
              {playerScore}
            </span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="mt-10 inline-flex items-center gap-3 rounded-full border border-[color:var(--color-accent)] px-9 py-5 font-[family-name:var(--font-display)] text-base font-bold uppercase tracking-[0.18em] text-[color:var(--color-accent)] transition hover:bg-[color:var(--color-accent)] hover:text-[color:var(--color-primary-deep)]"
      >
        Play again ↻
      </button>
    </section>
  );
}
