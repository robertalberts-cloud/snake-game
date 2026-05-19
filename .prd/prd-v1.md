---
version: 1
status: deferred
date: 2026-05-19
author: /review
previous: prd-snake.md
---

# Deferred Findings

Review findings that scored 50-79 — real but below the noise threshold. These inform the next planning cycle.

## PR #10 — Add difficulty levels (Easy / Medium / Hard) (2026-05-19)

### Pattern: type-safety (2 findings)

| Score | File | Finding | Suggestion |
|-------|------|---------|------------|
| 75 | src/app/snake/page.tsx | `as Level \| null` cast applied before `in LEVELS` runtime guard — TypeScript considers value typed before validation | Move cast to after the guard: `if (savedLevel && savedLevel in LEVELS) setLevel(savedLevel as Level)` |
| 65 | src/app/snake/page.tsx | `tickMs` captured at mount in `useEffect` with empty dep array — stale closure if level is ever changed mid-game | Add `tickMsRef` pattern matching `onGameOverRef`, or document the constraint |

### Pattern: iteration-safety (1 finding)

| Score | File | Finding | Suggestion |
|-------|------|---------|------------|
| 55 | src/app/snake/page.tsx | `Object.entries(LEVELS)` insertion-order assumption — button order silently changes if object is reordered | Use `(Object.keys(LEVELS) as Level[]).map(key => ...)` or explicit `LEVEL_ORDER` array |
