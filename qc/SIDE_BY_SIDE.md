# Side-by-side: DERBY SENJA cover vs 3 winner benchmarks

Gambar: `qc/side-by-side.png` (kiri atas = cover kita, kanan atas = Salt Clock,
kiri bawah = OLD LIGHT, kanan bawah = A PART). Semua dibuka full-size sebelum dinilai.

## Penilaian per poin (jujur)

| # | Poin | Pemenang benchmark | Cover kita | Verdict |
|---|------|--------------------|------------|---------|
| 1 | Sistem terlihat di cover (wajib 5+) | Salt Clock: hotspot, dialog, inventaris, progres, top bar (5+). OLD LIGHT: FUEL/DAY/SIGNALS/DATA/HULL, course, log (7+). A PART: tiles, proof, press log, ink, lines (5+) | 9 sistem: skor+jam, stamina 5 pemain, formasi mini pitch, 6 baris statistik live, cuaca+lapangan, kartu, momentum+skill, replay gol, penonton+chant | LOLOS |
| 2 | Momen dramatis di tengah frame | Salt Clock: jam raksasa + NPC di tengah desa. OLD LIGHT: planet raksasa + kapal. A PART: tile R-A-M-P-A-G-E raksasa | Banner GOAL! 89' RIZKI (VOLLEY) + bola di udara ber-ring emas + kiper melayang di kotak kanan. Momen terbaca, tapi area tengah-bawah lapangan (y 350-520) relatif kosong hijau, hanya 2 pemain | LOLOS (dengan catatan: tengah-bawah lapang kosong) |
| 3 | HUD membingkai tepi | Semua pemenang: HUD penuh di semua tepi | Top bar scoreboard, panel kiri formasi+stamina+events+skill, panel kanan stats+cards+replay+chant, bottom bar kontrol+strip hitungan | LOLOS |
| 4 | Angka hidup, angka kunci raksasa | Salt Clock: SCORE 488,850 + "Solved 90 of 120". OLD LIGHT: DATA 10,082. A PART: SCORE 1,630 + tile raksasa | Skor 2-1 di 52px (angka terbesar di frame), PASSES 212, SHOTS 14, CROWD 12,400. Skor sepak bola memang kecil (2-1); angka pendukung (212 operan, 12.400 fans) menengah, tidak sebesar angka pemenang | GAGAL (parsial): angka kunci terbesar kita (skor 2-1) kalah besar vs angka 4-6 digit pemenang. Ini kelemahan struktural genre skor bola, bukan bug render. Mitigasi: skor sudah dibesarkan 40 ke 52px; strip bawah menambah angka hitungan konten |
| 5 | Dunia memenuhi frame | Salt Clock / OLD LIGHT: dunia ~85-90% frame, panel menempel di atas dunia | Lapangan + tribun ~68% frame; panel kiri/kanan + bottom bar gelap menempati ~32%. Dunia bukan mayoritas absolut seperti pemenang | LOLOS (dengan catatan: 68% vs ~85% pemenang) |
| 6 | Art direction khas (bukan generik) | Salt Clock: desa painterly senja. OLD LIGHT: planet + emas di hitam. A PART: letterpress krem | Langit senja oranye-ungu + tribun penonton dot berlapis + rumput mow-strip + sorot lampu. Beda dari lapangan hijau polos generik, tapi lapangan sendiri tetap hijau standar | LOLOS |
| 7 | Judul padat angka | (bukan dari screenshot, dari judul entry pemenang) | "DERBY SENJA: 5v5 sunset derby, 10 players, 24 live stats, 4 weather, 8 chants, full-time + MOTM" (7 angka terukur) | LOLOS |

## Kesimpulan
- Contender gate: LOLOS. 9 sistem dengan angka hidup terlihat tanpa klik; dunia 68% frame.
- Kelemahan jujur yang tersisa: (a) angka kunci terbesar (skor 2-1) kalah besar vs pemenang
  kategori lain; (b) tengah-bawah lapangan kosong di cover; (c) dunia 68% vs ~85% pemenang.
  Ketiganya dicatat sebagai pelajaran, bukan disembunyikan: skor bola tidak bisa dipalsukan
  jadi 488.850 (angka harus jujur dari state), dan menambah pemain di tengah-bawah akan
  menutupi banner gol.
- Keputusan: kirim apa adanya (builder). Parent QC yang memutuskan.
