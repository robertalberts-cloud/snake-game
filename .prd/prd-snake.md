# PRD: Snake Game + Leaderboard

**Project:** Pub Night Snake  
**Stack:** Next.js (client-side) · Tailwind CSS 4 · localStorage  
**Date:** 2026-05-19  
**Status:** Draft

---

## Step 1: Existing System Inventory

| Component | Status | Location | Relevant? |
|---|---|---|---|
| Root layout + fonts (Unbounded, Manrope) | Live | `src/app/layout.tsx` | Yes — reuse |
| Design tokens (colors, CSS vars) | Live | `src/app/globals.css` | Yes — reuse |
| Tailwind 4 config | Live | `src/app/globals.css` | Yes — reuse |
| Quiz app (intro/playing/done) | Live | `src/app/page.tsx` | No |
| Questions data | Live | `src/data/questions.ts` | No |
| `/snake` route | **Missing** | — | Build |
| Snake game engine | **Missing** | — | Build |
| Name entry form | **Missing** | — | Build |
| Score storage | **Missing** | — | Build |
| Leaderboard view | **Missing** | — | Build |

---

## Step 2: User Flow

```
[/snake] → Name entry → [Start] → Game running → Game over → Score saved → Leaderboard shown → [Play again]
```

### Per step:

| Step | User sees | User does | Feedback | Unlocks |
|---|---|---|---|---|
| 1. Name entry | Full-screen intro + name input | Types name, clicks Start | Button disabled until name ≥ 1 char | Game screen |
| 2. Game running | Snake grid, score counter, controls hint | Steers snake with arrow keys / WASD | Snake grows on food, score increments | Game over (wall or self-collision) |
| 3. Game over | "Game over" overlay on grid, final score | — (auto) | Brief pause, then leaderboard animates in | Leaderboard |
| 4. Leaderboard | Top 10 ranked list with name + score, player's own row highlighted | Clicks "Play again" | Own row glows | Back to step 2 (name pre-filled) |

---

## Step 3: Delta (what to build)

| Flow step | Status | Action |
|---|---|---|
| `/snake` route | Missing | **BUILD** |
| Name entry UI | Missing | **BUILD** |
| Game canvas/grid | Missing | **BUILD** |
| Score counter | Missing | **BUILD** |
| Collision detection | Missing | **BUILD** |
| Food spawning | Missing | **BUILD** |
| Game-over overlay | Missing | **BUILD** |
| Score persistence (localStorage) | Missing | **BUILD** |
| Leaderboard UI | Missing | **BUILD** |
| Design tokens / layout | Live | **REUSE** |

---

## Step 4: Epics

- **E1: Name Entry** — player identifies themselves before playing
- **E2: Snake Game Engine** — the playable game loop
- **E3: Game Over + Score Save** — end state + writing to localStorage
- **E4: Leaderboard** — reading scores and displaying the ranking

---

## Step 5: Tickets

### E1.1: Snake route + name entry screen

**What:** A new `/snake` page with a name input that gates access to the game.

**Why:** Scores need a name attached; entry point for the entire flow.

**Builds on:** NEW route. Reuses layout from `src/app/layout.tsx` and design tokens from `src/app/globals.css`.

**Route:** `/snake`

**Frontend:**
- Component: `NameEntry` (inline in `src/app/snake/page.tsx`)
- Location: `src/app/snake/page.tsx`
- Behavior:
  - Full-height centered layout
  - Heading: "What's your name?" in `--font-display`
  - Single text input, autofocused, placeholder "Your name…"
  - "Start game" button — disabled + visually muted while input is empty
  - On submit: store name in component state, transition to game phase
  - Name is pre-filled on subsequent plays (read from `localStorage.getItem("snake_player_name")`)

**Backend:** None — name stored in component state and localStorage.

**Acceptance Criteria:**
- [ ] `/snake` renders without errors
- [ ] Button is disabled when input is empty
- [ ] Pressing Enter in the input triggers start
- [ ] Name persists via localStorage so it's pre-filled on next visit
- [ ] Uses `--font-display`, `--color-accent`, `--color-surface` — no off-brand styles

**Out of scope:** Validation beyond minimum 1 character. No auth, no user accounts.

---

### E2.1: Snake game canvas + game loop

**What:** A canvas-based (or CSS grid-based) playable Snake game with keyboard controls, food, and score.

**Why:** The core experience — without this there's nothing to score.

**Builds on:** `src/app/snake/page.tsx` — extends the phase state from E1.1.

**Route:** `/snake` (same page, `phase === "playing"`)

**Frontend:**
- Component: `SnakeGame` (inline in `src/app/snake/page.tsx`)
- Location: `src/app/snake/page.tsx`
- Behavior:
  - 20×20 grid rendered as a CSS grid (400px × 400px, responsive with `max-w`)
  - Snake starts at center, 3 cells long, moving right
  - Tick speed: 150ms per step
  - Controls: Arrow keys + WASD; ignore reverse direction
  - Food: single cell, random empty position, respawns on eat
  - Score: +1 per food eaten, displayed above grid
  - Grid cells: snake body = `--color-accent`, snake head = `--color-accent-hot`, food = white dot, empty = transparent with `--color-border` grid lines

**Acceptance Criteria:**
- [ ] Snake moves continuously without user input
- [ ] Direction changes on Arrow/WASD keys
- [ ] Snake grows by 1 cell on food eaten
- [ ] Score increments by 1 per food
- [ ] Wall collision → game over
- [ ] Self collision → game over
- [ ] No reverse-direction bug (pressing opposite direction ignored)
- [ ] Grid is visible and styled on-brand

**Out of scope:** Levels, speed increase, power-ups, touch/swipe controls.

---

### E3.1: Game-over overlay + score save

**What:** When the snake collides, show a brief overlay and save the score to localStorage.

**Why:** Transitions the user from game to leaderboard, and persists the score.

**Builds on:** `src/app/snake/page.tsx` — reads `score` and `playerName` from state.

**Frontend:**
- Component: inline `GameOverOverlay` inside `SnakeGame`
- Location: `src/app/snake/page.tsx`
- Behavior:
  - On collision: set `phase = "gameover"`
  - Overlay appears over the grid: "Game Over" heading + final score
  - After 1500ms auto-transitions to `phase = "leaderboard"`

**Backend (localStorage):**
- Key: `"snake_scores"`
- Value: `JSON.stringify(ScoreEntry[])` where `ScoreEntry = { name: string; score: number; date: string }`
- On game over: read existing array, push new entry, sort descending by score, keep top 50, write back
- Helper: `saveScore(name: string, score: number): void` — extracted to `src/lib/snake-scores.ts`

**Acceptance Criteria:**
- [ ] Overlay appears immediately on collision
- [ ] Score is written to `localStorage["snake_scores"]` before leaderboard renders
- [ ] Existing scores are preserved (not overwritten)
- [ ] List is sorted and capped at 50 entries
- [ ] Auto-transitions to leaderboard after 1500ms

**Out of scope:** Server-side persistence. Scores are browser-local.

---

### E4.1: Leaderboard screen

**What:** A ranked top-10 list showing player names and scores, with the current player's entry highlighted.

**Why:** The reward loop — players want to see where they landed.

**Builds on:** `src/app/snake/page.tsx` · `src/lib/snake-scores.ts` from E3.1.

**Frontend:**
- Component: `Leaderboard` (inline in `src/app/snake/page.tsx`)
- Location: `src/app/snake/page.tsx`
- Behavior:
  - Reads scores from `localStorage["snake_scores"]`, takes top 10
  - Renders a ranked list: position number · name · score
  - Current player's row: highlighted with `--color-accent` border + subtle glow
  - If player is not in top 10, show their actual rank below the list ("You: #14 — 7 pts")
  - "Play again" button → sets `phase = "playing"`, resets game state, keeps name
  - Staggered entrance animation: rows slide in 60ms apart

**Acceptance Criteria:**
- [ ] Top 10 scores shown, sorted highest first
- [ ] Current player's row is visually distinct
- [ ] Player's rank shown even if outside top 10
- [ ] "Play again" resets game without clearing name
- [ ] Works correctly when fewer than 10 scores exist
- [ ] Stagger animation respects `prefers-reduced-motion`

**Out of scope:** Clearing the leaderboard, sharing, pagination beyond top 10 + own rank.

---

## Step 6: Schema (localStorage)

```typescript
// src/lib/snake-scores.ts

type ScoreEntry = {
  name: string;   // player name from input
  score: number;  // food eaten
  date: string;   // ISO timestamp, e.g. new Date().toISOString()
};

const STORAGE_KEY = "snake_scores";
const MAX_ENTRIES = 50;

// saveScore — call on game over
export function saveScore(name: string, score: number): void

// getScores — returns all stored scores, sorted desc
export function getScores(): ScoreEntry[]

// getTopN — returns top N entries
export function getTopN(n: number): ScoreEntry[]
```

No database migrations needed — localStorage is schema-free. Reset by clearing `localStorage.removeItem("snake_scores")`.

---

## Step 7: Waves

| Wave | Tickets | Why this order | Ships independently? |
|---|---|---|---|
| 1 | E1.1 | Name entry must exist before anything can be scored | Yes — page loads, name can be entered |
| 2 | E2.1 | Game needs name to already exist in state | Yes — game playable, score not yet saved |
| 3 | E3.1 + E4.1 | Save + display are tightly coupled — no point saving without showing | Yes — complete game loop |

---

## Step 8: Open Questions

1. **Shared leaderboard across devices?** — Currently localStorage = per-browser only. If multiple players play on different machines, they each have their own leaderboard. Options: (A) keep localStorage (simple, works for solo play or a shared screen), (B) add Convex to store scores in a database (real multi-player leaderboard, requires backend setup). **Recommendation:** Start with localStorage. Add Convex later if you want to show a shared ranking during the workshop.

2. **Speed increase over time?** — Snake gets more interesting when tick speed decreases as score grows. Options: (A) fixed 150ms, (B) speed up by 5ms per food eaten. **Recommendation:** Add speed ramp in E2.1 — it makes the game dramatically more fun with two lines of code.

3. **Mobile / touch controls?** — Arrow keys don't work on mobile. Options: (A) desktop-only (fine for a workshop demo), (B) add swipe gesture detection. **Recommendation:** Explicitly call it desktop-only in the UI ("Use arrow keys").

---

## Quality Checklist

- [x] Every ticket references what it builds on
- [x] Every ticket has testable acceptance criteria
- [x] New route `/snake` listed
- [x] Schema in one place (`src/lib/snake-scores.ts`)
- [x] Epics ordered by user flow
- [x] Each wave ships independently
- [x] Out of scope explicit per ticket
- [x] No ticket requires a follow-up question
