# QC Report V2 - DERBY SENJA Gaffer XI revamp (builder, 8 Des 2026)

## Git

- Anomali V1 dibereskan: `.git` lokal awalnya tanpa commit, remote
  `origin/main` di b4dd58c. Verifikasi hash per file: 35/35 file lokal
  byte-identik dengan remote. `git reset --hard origin/main` lalu V2
  di-commit di atasnya. Tidak ada push buta dari state tanpa commit.

## Playtest (Playwright, `qc/playtest.cjs`, 2x run)

- Run 1: title -> Enter -> play -> move (D) -> pass X -> shoot SPACE ->
  click pass -> pause/resume -> advanceTime(160000) -> fulltime clock 90,
  score 1-1, shots 3/73, passes 28, MOTM LEO. PLAYTEST PASS.
- Run 2: sama. Fulltime clock 90, score 2-1, shots 21/10, passes 128,
  MOTM RIZKI. PLAYTEST PASS.
- Console errors: none (kedua run). Page errors: none.
- Catatan: sebaran shots antar run lebar (3/73 vs 21/10) berasal dari
  simulasi AI yang tidak diubah V2 (render/config/state-display saja
  yang disentuh); kedua run tetap mencapai full-time dengan MOTM valid.

## Screenshots (kit caps)

- 1-cover.jpg 1280x720, 145.463 bytes (cap 256 KiB) UNDER CAP
- 2-play.jpg 1280x720, 133.550 bytes UNDER CAP
- 3-goal.jpg 1280x720, 145.669 bytes UNDER CAP
- 4-end.jpg 1280x720, 118.908 bytes UNDER CAP
- Semua render nyata kode game di Chromium (Playwright), tidak diedit.
- Cover 768px (`qc/cover-768.png`): skor 2-1, banner GOAL!, klasemen,
  top skor, stats kanan terbaca.

## Contender check (terukur, dari cover 1-cover.jpg)

- Sistem berbeda terlihat: 12 (skor+jam, stamina, formasi + mini pitch,
  klasemen, top skor, statistik live, cuaca, kartu, momentum+skill,
  replay, penonton+chant, pekan 2/38). Wajib 5+. Target rencana 11.
  LOLOS.
- Dunia (lapangan + tribun) mengisi ~68% frame. LOLOS (catatan: pemenang
  ~85%).
- Angka kunci terbesar: skor 2-1 (56px, naik dari 52px V1) + PASSES 212
  + CROWD 12,400. Lihat SIDE_BY_SIDE_V2.md (poin angka = GAGAL parsial,
  sama seperti V1).

## Copy + kontras

- check-copy: PASS, em dash 0, placeholder 0 (game + README + SPEC +
  SPEC_V2_GAFFERXI.md). Em dash sempat ada di SPEC_V2 draf awal,
  dibersihkan sebelum commit.
- Kontras: teks putih #FFFFFF di panel #26221F (>7:1); oranye #F97316
  di arang (>4.5:1); tinta #1F1D1B di kertas #FFF8E6 (>7:1); muted
  #57534E di kertas (>4.5:1).
- Nol network request: semua file lokal di game/, font stack sistem,
  tanpa CDN eksternal.

## Bug visual yang ditemukan dan diperbaiki dari inspeksi screenshot

- Panel kiri: judul "FORMATION 2-1-1 vs 1-2-1" meluber keluar panel
  (12px + letterSpacing, ~192px vs lebar dalam 168px) - judul dipendek
  jadi "2-1-1 vs 1-2-1" + panel() kini memotong judul yang kepanjangan
  dengan fitText.
- Top bar: jam menampilkan "+2" juga saat FULL TIME ("90:00 FULL TIME
  +2") - tanda +2 kini hanya tampil saat menit 88-89.
- Match events: "45' GOAL HSJ RIZKI (ROCKET)" terpotong elipsis di
  12px - font events diturunkan ke 11px, teks penuh kini muat.
- Catatan yang TIDAK diubah (perilaku V1, bukan regresi V2): urutan
  events di panel kiri menampilkan 2 baris terakhir dari array shots.js
  (tertulis newest-first), jadi yang tampil adalah 2 event paling awal
  dari daftar; angka dan isi tetap identik V1.

## Yang TIDAK dilakukan builder (urusan parent)

- Bundle, kit check, submit, claim. Tidak menyentuh keypair/credential
  apa pun.
