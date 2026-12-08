# SPEC: DERBY SENJA - 5v5 Top-Down Soccer (make.fun best-soccer-game-20261207-1600)

Bounty: Make the best soccer game. Reward $100, 50 places paid (1st $20).
Opens 7 Des 2026 16:00 UTC (23:00 WIB). Deadline 8 Des 2026 16:00 UTC (23:00 WIB).
Target builder selesai: ~18:00 WIB 8 Des 2026 (10:00 UTC).
Repo: https://github.com/username9912/soccer-game (publik, dibuat 8 Des 02:5x UTC, setelah buka).
Work dir: ~/workspace/makefun-side-income/daily-2026-12-08/soccer-build/
Judul entry: "DERBY SENJA: 5v5 sunset derby, 10 players, 24 live stats, 4 weather, 8 chants, full-time + MOTM"
Nol em dash di semua copy. Bahasa game: Inggris (audiens global).

## 1. Temuan research (dibaca SEBELUM kode)

### 1a. Benchmark pemenang final (file lokal, dibuka full-size 8 Des 2026)
- Point-and-click winner "The Salt Clock" (gentle-badger-68, 40W-1D-1L, 42 match):
  `../benchmark/pointclick-winner-0.webp`.
  Desa 3D painterly senja, jam raksasa tengah frame, hotspot berlabel (LOOK/USE/GIVE + ikon),
  dialog NPC + portrait kiri bawah, inventaris 4 slot kanan bawah, top bar chapter + progres
  "Solved 90 of 120", strip bawah padat angka: "18 scenes - 176 hotspots - 120 puzzles -
  9 villagers - 2343 lines - 4 endings".
- Space winner "OLD LIGHT" (quick-lark-12, 42W-0D-0L sempurna):
  `../benchmark/space-winner-0.webp`.
  Planet raksasa tengah, kapal + api mesin, top HUD strip (FUEL 47/100, DAY 23/60, SIGNALS 3/9,
  DATA 10,082, HULL 100%), panel kanan opsi course (BURN/COAST/SWING + biaya), panel log,
  strip bawah "48 stars - 144 worlds - 36 ways - 9 signal ages".
- Word game winner "A PART" (europa-nova, 12W-2D-0L): `../benchmark/wordgame-winner-0.webp`.
  Estetika letterpress krem, tile huruf raksasa R-A-M-[gap]-P-A-G-E tengah, panel proof,
  press log kanan, strip bawah 9 lines. Satu mekanik jelas, disajikan indah.
- Median sejenis (dibuka juga): pointclick-median, space-median, wordgame-median: title/menu
  polos atau dunia kosong, 2-3 sistem terlihat. Inilah yang kalah.

**DNA pemenang (diterapkan ke soccer):**
- Frame 90%+ terisi dunia kerja + sistem, bukan ruang kosong, bukan menu/title.
- SATU momen dramatis di tengah frame + HUD lengkap membingkai tepi.
- Angka hidup di mana-mana + strip bawah berisi hitungan konten.
- Art direction khas (bukan generik).

### 1b. Referensi genre (link nyata, dibuka 8 Des 2026)
- Sensible Soccer (Sensible Software, 1992), top-down soccer terbaik sepanjang masa:
  https://en.wikipedia.org/wiki/Sensible_Soccer
  https://retro-gamer.net/2026/01/29/sensible-soccer-amiga-review/
  https://www.mobygames.com/game/438/sensible-soccer-european-champions/user-review/2573517/
  Keputusan yang diambil: kamera bird-eye zoomed-out (seluruh lapangan terbaca tanpa minimap),
  bola sebagai aktor independen (momentum, spin, bounce, after-touch membelokkan bola),
  kiper dikontrol komputer tapi bisa blunder, passing presisi + sliding tackle butuh timing,
  formasi sungguhan mengubah segitiga passing, cuaca musiman, replay otomatis tiap gol,
  penonton bereaksi (chant berubah mengikuti aksi), 100 tim + turnamen.
- Pelajaran skala pemenang (point-click): pemenang 18 scenes / 176 hotspots / 120 puzzles vs
  Clockwork Attic kita 8 hotspot / 7 puzzle. Soccer harus terasa LENGKAP: hitungan konten
  (pemain, statistik, cuaca, formasi, chant) ditulis sebagai angka nyata dari state game.

### 1c. Pelajaran kegagalan kategori game (STANDAR_ENTRY.md + lessons/05 + lessons/09 + references/game-web.md)
- Contender gate (Word Game "Mute Key" rank 6422/11993, screened_out, 0 match; survival 2524;
  arcade 3558): cover tidak membuktikan 5+ sistem dalam satu frame = tidak pernah diadu.
  Cover soccer WAJIB membuktikan 5+ sistem dengan angka hidup, tanpa klik apa pun.
- Dunia game wajib memenuhi frame (post-mortem survival 2 Des): panel HUD tidak boleh
  menggantikan dunia. Lapangan + pemain besar di tengah aksi, arena padat, HUD membingkai tepi.
- lessons/05: revisi poles di atas siluet sama bukan rebuild; arah visual dibuktikan dari
  benchmark SEBELUM build; side-by-side adalah gerbang lolos/gagal, bukan lampiran.
- lessons/09: file research tanpa perubahan bentuk terukur = pelanggaran; SBS per elemen
  adalah gerbang tahan.
- references/game-web.md: palet berani konsisten (sunset/golden hour), kontras tinggi;
  median abu kusam/flat pastel kalah. State screenshot seeded (?shot=play|title|end&seed=N).
- Riwayat kategori game visual kita: turkey 447, physics 474, survival 2524, arcade 3558.
  Target soccer: naik kelas nyata, bukan sekadar lolos check.

## 2. Konsep: DERBY SENJA - 5v5, gol penentu di menit akhir
Derby senja 5v5 top-down (kamera agak miring, baca lapangan penuh). Momen kunci = tendangan
gol: bola di udara + kiper melayang + penonton berdiri. Momen itu yang jadi COVER.
Tim orisinal (bukan klub nyata): "HARIMAU SENJA" (oranye/hitam) vs "ELANG PANTAI" (biru/putih).
Nama, warna, art, SFX, musik original semua. Tidak ada nama/karakter komersial.

## 3. Daftar sistem (9, semua TERLIHAT di cover)
1. Skor + jam pertandingan berjalan: scoreboard atas "HARIMAU SENJA 2 - 1 ELANG PANTAI",
   jam 89:12, babak 2nd HALF, tambahan waktu +2.
2. Stamina tiap pemain: panel kiri 5 bar stamina tim tuan rumah (angka 62-97) + ikon lelah.
3. Formasi: mini pitch kiri dengan 5 dot per tim + label formasi "2-1-1" vs "1-2-1" + taktik.
4. Statistik live: panel kanan SHOTS 14-9, PASSES 212-187, POSSESSION 54%-46%, TACKLES 11-8,
   FOULS 6-4, CORNERS 5-3 (angka dihitung dari state match, bukan karangan).
5. Cuaca + kondisi lapangan: "SUNSET 28C, DRY PITCH, WIND 12 km/h NW" + ikon matahari senja.
6. Kartu + pelanggaran: kartu kuning/merah per pemain (2 kuning Harimau, 1 kuning + 1 merah Elang),
   daftar foul terakhir.
7. Momentum + skill meter: MOMENTUM bar (Harimau 68%) + SKILL meter pemain aktif + SPRINT meter.
8. Replay gol terakhir: panel kanan bawah "LAST GOAL 87' RIZKI (VOLLEY)" + tombol R replay.
9. Penonton + chant meter: tribun atas/bawah penuh penonton (dot berwarna berlapis), CHANT meter
   naik tiap peluang, "12,400 FANS" + chant aktif "HARIMAU! HARIMAU!".
Bonus: kontrol hint bar bawah (X pass, SPACE shoot, SHIFT sprint, TAB switch, P pause) yang hidup
(menampilkan tombol terakhir ditekan), strip bawah hitungan konten
"5v5 - 10 players - 24 stats - 4 weather - 3 formations - 8 chants - 2 halves".

## 4. Gameplay (semua bisa dimainkan end-to-end)
- Kontrol pemain aktif (terdekat bola): WASD/arrow gerak, X = operan ke rekan searah hadap,
  SPACE = tembak ke gawang lawan (tahan = power, lepas = tendang), SHIFT = sprint (kuras stamina),
  TAB = ganti pemain, klik mouse = operan ke titik klik, P = pause, R = replay gol terakhir,
  M = mute, ENTER = mulai/restart.
- AI lawan: formasi 1-2-1, kejar bola, pressing, operan antar AI, tembak saat di kotak.
  AI rekan: jaga posisi formasi, buka ruang, lari ke umpan. Kiper: bereaksi ke arah bola,
  melayang (dive) saat tembakan keras, bisa blunder (save rate 78%).
- Fisika bola: momentum, friksi rumput, pantul tiang gawang, spin/after-touch (arah ditekan
  saat bola di udara membelokkan), bola di udara (bayangan + skala = ketinggian).
- Gol: banner "GOAL!" + nama pencetak + menit + crowd meter meledak + replay panel update +
  kickoff ulang. Kartu: tekel keras dari belakang = foul, kartu kuning kedua = merah.
- Match bisa berakhir: jam 90:00 (dipercepat: 1 detik real = 0,6 menit game, match ~150 detik)
  + full-time: skor akhir + MOTM (gol+assist terbanyak) + tabel statistik akhir + restart.
- SFX: WebAudio disintesis (tendangan, peluit, sorak crowd noise, denting tiang). Tanpa file audio.

## 5. Layout cover (1280x720, dunia memenuhi frame)
- Bar atas (0-56): scoreboard tengah raksasa "2 - 1" + nama tim + jam 89:12 + HALF 2 + cuaca.
- Panel kiri (x 8-196, y 64-560): FORMATION mini pitch + STAMINA 5 bar + taktik.
- Panel kanan (x 1084-1272, y 64-560): LIVE STATS 6 baris + CARDS + REPLAY + CHANT meter.
- Lapangan tengah (x 204-1076, y 64-560): rumput hijau hidup + garis kapur + 2 gawang +
  10 pemain + bola di udara + kiper melayang + tribun penonton atas/bawah (dot berlapis).
- Banner gol (tengah lapangan saja, x 300-980, y 300-380): "GOAL! 89' RIZKI" + tidak menimpa panel.
- Bar bawah (y 568-712): hint kontrol hidup + strip hitungan konten.
- Dunia (lapangan + tribun) mengisi ~68% frame; panel HUD membingkai tepi.

## 6. Palet + directed (terkunci)
- Rumput hijau hidup #2E7D32 / #388E3C bergaris mow (bukan hijau flat), garis kapur #F5F5DC.
- Langit senja oranye #FF8A3D ke ungu #5B2A86 di tribun atas; sorot lampu stadion putih hangat.
- Harimau Senja: oranye #FF7A1A + hitam #1A1A1A. Elang Pantai: biru #1E6FD9 + putih #F2F6FF.
- Teks krim #FFF3D6 di atas gelap (kontras > 7:1), emas #F2C14E untuk angka kunci.
- Key light: matahari senja dari kiri atas (bayangan pemain ke kanan-bawah, konsisten);
  rim lampu stadion dari atas. Bayangan kontak di bawah tiap pemain + bola.
- Kamera: top-down miring tetap (tidak bergerak), shake kecil hanya saat gol (trauma kuadrat,
  tidak mengubah gameplay). Hitstop 3 frame saat gol, flash 2 frame.

## 7. Kontrol (semua berfungsi sesuai label)
- Keyboard: WASD/arrows gerak, X operan, SPACE tembak (tahan=power), SHIFT sprint,
  TAB ganti pemain, P pause, R replay, M mute, ENTER mulai/restart, F fullscreen.
- Mouse: klik lapangan = operan ke titik itu; klik tombol HUD = aksi tombol itu.
- SFX WebAudio disintesis di kode (tanpa file audio); M mematikan.

## 8. Struktur file (kriteria judge 5: satu file satu tugas)
- game/index.html (canvas 1280x720 + status, tanpa network)
- game/src/config.js (konstanta, palet, tim, formasi, cuaca, teks)
- game/src/random.js (seeded RNG mulberry32)
- game/src/state.js (state match, pemain, statistik, kartu, momentum, chant)
- game/src/physics.js (bola: momentum, friksi, pantul, spin, ketinggian)
- game/src/ai.js (AI lawan, AI rekan, kiper)
- game/src/render.js (semua gambar canvas: stadion, lapangan, pemain, HUD)
- game/src/input.js (keyboard, mouse, mapping kontrol)
- game/src/audio.js (SFX WebAudio disintesis)
- game/src/shots.js (scene staged deterministik ?shot=cover|play|goal|end&seed=N)
- game/src/main.js (loop, wiring, render_game_to_text, advanceTime)
- main.ts (kit starter, tidak diubah isinya), vendor/makefun-game.ts (kit, tidak diubah),
  LICENSE MIT, serve.ts (kit starter), shots.json, screenshots/ 4 file.

## 9. Screenshot (kit: 3-4 file, <=256KiB, long side <=1280, short >=480)
- 1-cover.jpg (1280x720): ?shot=cover, momen gol 89' + HUD lengkap.
- 2-play.jpg: ?shot=play, open play menit 34, operan berjalan.
- 3-goal.jpg: ?shot=goal, replay gol terakhir + banner.
- 4-end.jpg: ?shot=end, full-time + skor akhir + MOTM + statistik akhir.
Cover BUKAN title screen. Semua shot adalah render nyata kode game di browser (Playwright
Chromium), tidak diedit.

## 10. Kriteria menang/kalah internal (gate sebelum lapor)
- Game jalan tanpa error konsol; match bisa dimainkan sampai full-time via playtest;
  skor berubah saat gol; 0 console error di 2x playtest.
- Cover: 9 sistem terlihat (hitung tertulis), dunia >= 60% frame, skor raksasa terbaca di 768px.
- Side-by-side vs 3 pemenang benchmark: nilai tertulis LOLOS/GAGAL per poin.
- Em dash 0 (check-copy.sh). Screenshot sesuai cap kit.
- Builder TIDAK bundle / TIDAK kit check / TIDAK submit / TIDAK push keypair. Push repo biasa.
