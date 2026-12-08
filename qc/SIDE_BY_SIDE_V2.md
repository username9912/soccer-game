# Side-by-side V2: DERBY SENJA vs bahasa Gaffer XI + 3 pemenang lama

Gambar: `qc/side-by-side-v2.png` (atas = cover V2, tengah = cover V1,
bawah = komposit pemenang V1: Salt Clock kanan atas, OLD LIGHT kiri bawah,
A PART kanan bawah). Semua dibuka full-size sebelum dinilai.

## Catatan kejujuran tentang referensi Gaffer XI

Tidak ada screenshot piksel Gaffer XI yang berhasil diambil: situs
https://gafferxi.app/ dibaca sebagai teks (browser.open, 8 Des 2026),
dan pencarian web tidak mengembalikan screenshot visual apa pun.
Jadi perbandingan "vs Gaffer XI" di bawah menilai KEHADIRAN elemen
bahasa visual dari rencana (kertas editorial + arang + oranye datar,
huruf condensed uppercase, kartu pemain koleksi, klasemen + top skor,
progres pekan), BUKAN kecocokan piksel dengan screenshot asli.
Palet V2 adalah estimasi dari rencana parent, dan itu dicatat di
SPEC_V2_GAFFERXI.md. Tidak ada logo/nama "Gaffer XI" di dalam game.

## Penilaian per poin (jujur)

| # | Poin | Benchmark / rencana | Cover V2 | Verdict |
|---|------|---------------------|----------|---------|
| 1 | Sistem terlihat di cover (wajib 5+) | Pemenang: 5-7+ sistem. Rencana V2 target 11 | 12 sistem: skor+jam, stamina 5 pemain, formasi + mini pitch kertas, klasemen 6 tim, top skor 3, live stats 6 baris, cuaca + lapangan, kartu, momentum + skill rating, replay gol, penonton + chant, pekan 2/38 | LOLOS |
| 2 | Bahasa Gaffer XI terbaca | Papan taktik kertas, panel arang, oranye datar, condensed uppercase, kartu koleksi, klasemen + top skor, progres musim | Pitch kertas krem #FFF8E6 + strip #F5E9C8 garis tinta; panel arang #26221F; banner gol oranye datar; skor condensed 56px; kartu pemain (lencana posisi warna + rating oranye 20px); KLASEMEN 6 baris + TOP SKOR 3 baris; PEKAN 2/38 + progress bar | LOLOS |
| 3 | Momen dramatis di tengah frame | Salt Clock: jam raksasa + NPC. OLD LIGHT: planet raksasa. A PART: tile raksasa | Banner GOAL! 89' RIZKI (VOLLEY) oranye + bola di udara ber-ring emas + kiper melayang di kotak kanan. Sama seperti V1, area tengah-bawah lapangan relatif kosong (hanya 2 pemain) | LOLOS (catatan sama seperti V1) |
| 4 | HUD membingkai tepi | Semua pemenang: HUD penuh di semua tepi | Top bar scoreboard, panel kiri formasi + pekan + kartu + events, panel kanan klasemen + top skor + stats + cards + replay + chant, bottom bar kontrol + strip hitungan | LOLOS |
| 5 | Angka hidup, angka kunci raksasa | Salt Clock: SCORE 488,850. OLD LIGHT: DATA 10,082. A PART: SCORE 1,630 | Skor 2-1 di 56px (naik dari 52px V1), PASSES 212, CROWD 12,400, PTS klasemen oranye, rating 92. Skor bola tetap kecil secara struktural vs angka 4-6 digit pemenang | GAGAL (parsial, sama seperti V1): kelemahan struktural genre, bukan bug render. Angka harus jujur dari state, tidak bisa dipalsukan jadi 488.850 |
| 6 | Dunia memenuhi frame | Pemenang ~85-90% | Lapangan + tribun ~68% frame; panel kiri/kanan + bottom bar ~32%. Sama seperti V1 (ukuran panel tidak berubah) | LOLOS (catatan: 68% vs ~85% pemenang) |
| 7 | Art direction khas (bukan generik) | Salt Clock: desa painterly. OLD LIGHT: planet + emas di hitam. A PART: letterpress krem | Kertas + arang + oranye datar, condensed uppercase, kartu koleksi. Jelas beda dari V1 (senja ungu/hijau) dan dari lapangan hijau polos generik | LOLOS |
| 8 | Judul padat angka | Judul entry pemenang | "DERBY SENJA: 5v5 sunset derby, 10 players, 24 live stats, 4 weather, 8 chants, full-time + MOTM" (7 angka terukur, tidak berubah) | LOLOS |

## Kesimpulan

- Contender gate: LOLOS. 12 sistem dengan angka hidup terlihat tanpa klik
  (target rencana 11 terlampaui 1); dunia 68% frame.
- V2 vs V1: perubahan bahasa visual total dan terbaca di semua 4 shot
  (cover, play, goal, end). Tidak ada gradien senja/ungu/hijau tersisa,
  tidak ada glassmorphism, tidak ada bayangan lembut panel.
- Kelemahan jujur yang tersisa: (a) angka kunci terbesar (skor 2-1) kalah
  besar vs pemenang kategori lain; (b) tengah-bawah lapangan kosong di
  cover; (c) dunia 68% vs ~85% pemenang; (d) palet Gaffer XI adalah
  estimasi rencana, bukan sampling piksel screenshot asli (tidak ada
  screenshot yang bisa diambil). Keempatnya dicatat, bukan disembunyikan.
- Keputusan: kirim apa adanya (builder V2). Parent QC + user yang
  memutuskan.
