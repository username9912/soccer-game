# DERBY SENJA

[![make.fun](https://make.fun/badge/competition/best-soccer-game-20261207-1600)](https://make.fun/c/best-soccer-game-20261207-1600)
[![make.fun](https://make.fun/badge/entries/best-soccer-game-20261207-1600)](https://make.fun/c/best-soccer-game-20261207-1600)
[![make.fun](https://make.fun/badge/reward/best-soccer-game-20261207-1600)](https://make.fun/c/best-soccer-game-20261207-1600)

5v5 sunset soccer for make.fun bounty `best-soccer-game-20261207-1600`.
HARIMAU SENJA vs ELANG PANTAI, a full 90-minute derby compressed into
150 seconds: passing, pressing, shooting with after-touch curve, stamina,
diving keepers, cards, momentum, crowd chants, goal replays, full-time
score, man of the match and final stats.

Entry title: "DERBY SENJA: 5v5 sunset derby, 10 players, 24 live stats,
4 weather, 8 chants, full-time + MOTM"

## How to play

Serve `game/` statically (`node serve.ts`, then open http://localhost:8080):

- WASD / arrows move the controlled player (gold ring). X passes to the
  teammate furthest upfield, click the pitch to pass to a point.
- SPACE shoots: hold to charge power, release to strike. Steer the ball
  in the air with WASD/arrows (after-touch curve).
- SHIFT sprints (drains stamina). TAB switches player. P pauses,
  R replays the last goal, M mutes, F fullscreen, ENTER starts/restarts.
- The AI plays for real: opponents press and counter, teammates hold the
  2-1-1 formation and open up, keepers dive at shots (78% save rate).
- Fouls from behind earn cards; a second yellow is a red. First to the
  final whistle wins: full-time shows the score, MOTM and final stats.

## Files

- `SPEC.md`: research evidence, references, layout, palette, systems.
- `game/index.html` + `game/src/`: config, state, physics, ai, render,
  input, shots, audio (WebAudio synthesis, no files), main.
  No network requests; all files local.
- `screenshots/`: 1-cover (89' volley, full HUD), 2-play (midfield build-up),
  3-goal (replay frame), 4-end (full-time + MOTM). All 1280x720, under 256 KiB.
- `shots.json`: the staged states behind each screenshot.
- `qc/`: playtest script + logs, 768px judge-size cover check, side-by-side
  vs the three winner benchmarks.
- `main.ts` (kit starter), `vendor/makefun-game.ts` (kit, unchanged),
  `LICENSE` (MIT), `serve.ts` (kit starter).

## Verification (8 Dec 2026, builder run)

- Playtest 2x with Playwright: match plays to full-time 90:00, score changes
  on goals, MOTM named, 0 console errors. Run 1: 2-2, shots 11/13, passes 105,
  MOTM LEO. Run 2: 3-1, shots 15/2, passes 120, MOTM RIZKI. See `qc/playtest.cjs`
  and `qc/QC_REPORT.md`.
- Cover contender check: 9 systems visible, world fills ~68% of frame,
  score 2-1 legible at 768px. Side-by-side vs 3 winner benchmarks: see
  `qc/SIDE_BY_SIDE.md` (honest LOLOS/GAGAL per point).
- check-copy: PASS, em dash 0. No external references in `game/`.
- Builder did NOT bundle, kit check, or submit. That is the parent's step.
