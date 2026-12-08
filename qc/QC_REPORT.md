# QC Report - DERBY SENJA (builder, 8 Des 2026)

## Playtest (Playwright, `qc/playtest.cjs`, 2x run)
- Run 1: title -> Enter -> play -> move (D) -> pass X (passes 0->1, owner RIZKI->AGUS)
  -> shoot SPACE (shots 1, score 0-0 -> 1-0) -> click pass -> pause/resume ->
  advanceTime(160000) -> fulltime clock 90, score 2-2, shots 11/13, passes 105,
  MOTM LEO. PLAYTEST PASS.
- Run 2: sama. Fulltime clock 90, score 3-1, shots 15/2, passes 120, MOTM RIZKI.
  PLAYTEST PASS.
- Console errors: none (kedua run). Page errors: none.
- Bug yang ditemukan dan diperbaiki selama playtest:
  1. `BALL_R is not defined` di render.js (import kurang) - diperbaiki, 0 error sesudahnya.
  2. Bola z negatif tak terbatas saat vz negatif (crash `arc` radius negatif di
     advanceTime) - clamp z >= 0 di stepBall + guard scale di render.
  3. Gol ter-trigger berulang tiap frame (skor 0-0 -> 3-0 dalam 1 detik) karena bola
     tetap melewati garis gawang selama banner - diperbaiki: resolveGoal memarkir bola
     di tengah + flag ballDead sampai kickoff.
  4. AI menembak terlalu sering (dt*2.2 dalam 210px) - diturunkan ke dt*0.9 dalam 170px.

## Screenshots (kit caps)
- 1-cover.jpg 1280x720, 156.690 bytes (cap 256 KiB) UNDER CAP
- 2-play.jpg 1280x720, 140.061 bytes UNDER CAP
- 3-goal.jpg 1280x720, 155.789 bytes UNDER CAP
- 4-end.jpg 1280x720, 140.091 bytes UNDER CAP
- Semua render nyata kode game di Chromium (Playwright), tidak diedit.
- Cover 768px (`qc/cover-768.png`): skor 2-1, banner GOAL!, stats kanan terbaca.

## Contender check (terukur, dari cover 1-cover.jpg)
- Sistem berbeda terlihat: 9 (skor+jam, stamina, formasi, statistik live, cuaca,
  kartu, momentum+skill, replay, penonton+chant). Wajib 5+. LOLOS.
- Dunia (lapangan + tribun) mengisi ~68% frame. LOLOS (catatan: pemenang ~85%).
- Angka kunci terbesar: skor 2-1 (52px) + PASSES 212 + CROWD 12,400. Lihat
  SIDE_BY_SIDE.md untuk penilaian jujur vs pemenang (poin angka = GAGAL parsial).

## Copy + kontras
- check-copy.sh (cover-qc): PASS, em dash 0, placeholder 0 (game + README + SPEC).
- Kontras: teks krim #FFF3D6 di panel #1D1226 (>7:1); emas #F2C14E di gelap (>4.5:1).
- Nol network request: semua file lokal di game/, tanpa font/CDN eksternal.

## Bug visual yang ditemukan dan diperbaiki dari inspeksi screenshot
- Top bar: nama tim menimpa angka skor - nama dipindah (home rata kanan x516,
  away rata kiri x764), skor 40px -> 52px.
- Panel kiri: seksi SKILL terpotong di bawah panel (6 event terlalu banyak) -
  event dibatasi 4 baris terakhir.
- Label NORTH/SOUTH STAND tertutup dot penonton - diberi pill gelap di belakang teks.
- Banner GOAL menutupi pencetak gol + bola + kiper - banner dipindah ke y PITCH.y+84,
  DANU dipindah ke bawah; bola di udara diberi ring emas saat z > 12.
- Shot play: panel LAST GOAL bilang "No goals yet" padahal skor 1-0 - lastGoal diisi
  di state play (28' RIZKI ROCKET).

## Yang TIDAK dilakukan builder (urusan parent)
- Bundle, kit check, submit, claim. Tidak menyentuh keypair/credential apa pun.
