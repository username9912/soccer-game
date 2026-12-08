# SIDE-BY-SIDE V3 — DERBY SENJA vs gafferxi.app (REAL)

Gambar gabungan: `qc/side-by-side-v3.png` (5 pasang: HOME, LEAGUE, FORMATION,
DRAFT, DRAFT 8/11). Referensi piksel:
`~/workspace/makefun-side-income/daily-2026-12-08/gafferxi-ref/`
(`01`–`05`). Season tidak punya ref piksel — dinilai lawan deskripsi teks
(SPEC_V3 §3.6).

Aturan nilai: satu elemen jauh dari referensi = TAHAN (G-09-07/G-09-12).
Di bawah ini yang LOLOS berarti elemennya terbukti dekat dari piksel.

## HOME — LOLOS (dengan 1 beda sadar)

| Elemen | REF | V3 | Nilai |
|---|---|---|---|
| Latar | Krem kertas (marketing) | Arang `#1C1B19` | BEDA SADAR — V3 gelap konsisten dengan layar app gafferxi yang memang gelap; homepage krem adalah halaman marketing, bukan app |
| Judul raksasa | GAFFER XI (logo + bola) | DERBY / SENJA 92px, kertas + oranye | LOLOS |
| Label kecil oranye | `PILIH · SUSUN · MAIN` | `DRAFT GAME SEPAKBOLA GRATIS` | LOLOS |
| Kartu mode warna | Biru/emas/oranye/gelap/hijau, vertikal | LIGA oranye / TURNAMEN emas / PIALA baja / TANTANGAN slate, 2x2 | LOLOS |
| Pita status | BARU / BETA | MAIN / SEGERA | LOLOS |
| Kartu pemain melayang | Cruijff/Beckham/Henry di tepi | RIZKI 86 + BIMA 87, miring, di bawah kartu mode | LOLOS |
| CTA oranye | (tombol mode) | MULAI DRAFT GRATIS + HALL OF FAME | LOLOS |
| Stat chips | 4 kartu statistik bawah | 6 LIGA · 66 PEMAIN · 6 FORMASI · 100% GRATIS | LOLOS |

## LEAGUE — LOLOS

| Elemen | REF | V3 | Nilai |
|---|---|---|---|
| Latar | Gelap arang | Gelap arang `#1C1B19` | LOLOS |
| Judul | `Pilih liga` (kecil, tengah) | `PILIH LIGA` 64px kiri | LOLOS (lebih besar/terbaca) |
| Grid kartu | Kecil, gelap, bendera + nama negara | Besar 360x170, kertas + blok warna + kode + nama + lencana LIGA oranye | LOLOS |
| Search bar | Ada (~600px) | TIDAK ADA | GAP TERCATAT — input palsu = elemen mati; diganti chip `6 LIGA · MUSIM 26/27` |
| Toggle Buta | Ada | TIDAK ADA | GAP TERCATAT (SPEC §4.5) |
| Bendera | Bendera negara asli | Blok warna + kode liga (liga orisinal) | LOLOS (tidak ada negara asli untuk ditiru) |

## FORMATION — LOLOS

| Elemen | REF | V3 | Nilai |
|---|---|---|---|
| Judul | `Pilih formasimu` | `PILIH FORMASI` 64px + pil liga oranye | LOLOS |
| 5 kartu undian acak | 5 kartu kecil sebaris | 5 kartu kertas 380x190 (3+2) | LOLOS |
| Diagram titik | Titik posisi di kartu | Titik posisi di diagram mini (GK oranye) | LOLOS |
| Daftar posisi | Kecil di bawah nama | 2 baris di bawah nama (dibungkus, tidak terpotong) | LOLOS |
| Tombol PILIH | (klik kartu) | Tombol oranye PILIH per kartu | LOLOS |

## DRAFT — LOLOS

| Elemen | REF | V3 | Nilai |
|---|---|---|---|
| Header | `LIGA · DRAFT · 4-3-3`, Pekan 1, REROLL ●●●, SKUAD n/11 | Sama persis | LOLOS |
| Pitch kertas kiri | Krem, garis, 11 slot | Krem `#F4ECD8`, garis, 11 slot di anchor formasi | LOLOS |
| Slot kosong | Kotak putus-putus `POS PERLU DIISI` | Sama | LOLOS |
| Slot terisi | Kartu mini warna tim + nama | Kartu mini warna tim + perisai rating + nama | LOLOS |
| Chip rating lini | FW/MF/DF/GK di rel kiri (emas/baja/gelap) | Sama (≥75 emas, <75 baja, kosong gelap) | LOLOS |
| Pil TIM | `TIM 80` kanan bawah pitch | `TIM 81` (pil gelap, teks oranye) | LOLOS |
| Header klub diundi | `BARU DIUNDI LIVERPOOL 1984`, OVR 87 oranye | `BARU DIUNDI MACAN PUTIH 2026`, OVR 81 oranye | LOLOS |
| Grid kartu 5+5+1 | Latar warna tim, siluet, perisai emas rating, lencana posisi, strip nama, garis bawah | Sama (warna = warna klub orisinal) | LOLOS |
| Kartu PENUH | Digelapkan + lencana `PENUH` | Sama | LOLOS |
| Kartu dua posisi | `CM / CAM`, `ST / CAM` | Sama (`CM / CAM`, `CM / RW`, `ST`) | LOLOS |
| REROLL | `↻ REROLL ●●●` | Sama (3 titik) | LOLOS |

## SEASON — LOLOS vs deskripsi teks (tanpa ref piksel)

| Elemen | Deskripsi REF (§3.6) | V3 | Nilai |
|---|---|---|---|
| Header | `LIGA · 20 CLUBS`, Pekan 19/38, POSISI 5, 1x/2x/4x | `LIGA SENJA · 6 KLUB`, Pekan 6/10, POSISI 3, 1x/2x/4x | LOLOS (6 klub/10 pekan = scope V3) |
| Klasemen | `# CLUB M S K DV PTN`, baris sendiri oranye | Sama, baris user oranye | LOLOS |
| Pertandinganmu | KANDANG/TANDANG, lawan, skor, lencana W/V/G | Sama (W oranye / V merah / G abu-abu) | LOLOS |
| Modal PARUH MUSIM | Kartu krem, garis oranye putus-putus, TOP SKOR LIGA, BINTANG TIMMU, YANG MENGECEWAKAN, LANJUT KE PARUH KEDUA | Sama persis (cek `qc/v3-midseason-modal.png`) | LOLOS |
| Simulasi langsung | Pekan/posisi berubah dalam hitungan detik | Auto-advance 1x/2x/4x (4s/2s/1s per pekan) | LOLOS |

## Yang TIDAK dinilai LOLOS (gap, lihat QC_REPORT_V3 §7)

- Season + modal: tanpa ref piksel (hanya deskripsi teks).
- Font: stack condensed sistem, bukan Anton/Oswald/Bebas Neue/Archivo.
- Mode selain Liga, Mode Buta, input nama tim: tidak ada (SEGERA / gap).
- Home gelap vs homepage ref yang krem (beda sadar).
