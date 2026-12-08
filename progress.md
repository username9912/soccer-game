Original prompt: Build the make.fun soccer bounty entry (best-soccer-game-20261207-1600) per BRIEF_SOCCER_BUILD.md: 5v5 top-down sunset derby, cover = goal moment, 7+ systems visible, match can end with full-time + MOTM, Playwright playtest 2x, 0 console errors, screenshots 3-4, SPEC.md first, no bundle/check/submit.

## Progress log
- 2026-12-08 ~09:35 WIB: Read brief, RULES.txt (gate + judge), STANDAR_ENTRY.md, references/game-web.md, lessons 05 + 09, skills develop-web-game / makefun-frameworks / cover-qc / universal-qc / improvement-loop. Viewed 3 winner benchmarks full-size (Salt Clock, OLD LIGHT, A PART) + Sensible Soccer references (Wikipedia, Retro Gamer, MobyGames).
- ~09:45 WIB: Repo cloned (empty, created 8 Des 02:5x UTC). SPEC.md written with research + links + directed decisions. Kit files copied byte-identical (vendor/makefun-game.ts, main.ts, serve.ts, LICENSE).
- ~10:15 WIB: Game written: game/index.html + game/src/{config,random,state,physics,ai,render,input,audio,shots,main}.js. All 10 files pass node --check.
- ~11:00 WIB: Playwright shots 4x jadi (1280x720, semua UNDER CAP 256KiB), 0 console error.
  Inspeksi visual menemukan 5 bug (skor ketimpa nama tim, SKILL terpotong, label tribun
  ketutup dot, banner nutupin gol, LAST GOAL salah di shot play) - semua diperbaiki + re-shoot.
- ~11:30 WIB: Playtest menemukan 3 bug serius (z bola negatif crash, gol re-trigger tiap
  frame skor 3-0/detik, AI terlalu sering nembak) - semua diperbaiki. Playtest 2x PASS:
  run 1 full-time 2-2 (shots 11/13, passes 105, MOTM LEO), run 2 full-time 3-1
  (shots 15/2, passes 120, MOTM RIZKI), 0 console error.
- ~11:45 WIB: check-copy PASS (em dash 0). Cover 768px terbaca. Side-by-side tertulis
  vs 3 pemenang di qc/SIDE_BY_SIDE.md (jujur: angka kunci = GAGAL parsial, sisanya LOLOS).
  QC report di qc/QC_REPORT.md. Skor top bar dibesarkan 40 ke 52px.
- SELESAI builder: push ke repo. TIDAK bundle / TIDAK kit check / TIDAK submit (urusan parent).
