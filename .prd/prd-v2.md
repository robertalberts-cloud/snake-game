---
version: 2
status: draft
date: 2026-05-19
previous: prd-snake.md
---

# PRD v2: Snake Game — Browser Tab Fix

Seed from `/localhost` test session on 2026-05-19.

---

## What was tested

Full game loop: name entry → difficulty selection → game → game over → leaderboard → play again.

---

## Issues found

### 1. Browser tab title shows "Pub Night" instead of "Snake"

**Observed:** When opening `/snake`, the browser tab reads "Pub Night" (the quiz app's title from the root layout metadata).

**Expected:** The tab should read "Snake" (or "Snake · Pub Night") so players can identify the tab.

**Fix area:** `src/app/snake/` — add a `metadata` export or override the page title via Next.js segment metadata API.

---

## Scope for next build

| # | What | Where | Priority |
|---|------|--------|----------|
| 1 | Set correct page title for `/snake` | `src/app/snake/page.tsx` or new `src/app/snake/layout.tsx` | Must |

---

## Out of scope

Everything else tested and passed. No changes to game logic, scoring, leaderboard, or difficulty levels.
