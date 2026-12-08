# QC REPORT V3 — DERBY SENJA (Gaffer-style rebuild)

Tanggal: 8 Des 2026. SPEC: `SPEC_V3_GAFFERXI.md`. Repo: https://github.com/username9912/soccer-game
Status: **LOLOS internal QC** — siap QC visual user. TIDAK di-bundle / kit check / submit (parent).

## 1. Research evidence (REA-first, bukan estimasi)

- REA statis gafferxi.app di `~/workspace/rea-lab/targets/gafferxi/`:
  `index.html` 9.574 B sha256 `b7e8ed0a…`, bundle JS 848.383 B sha256
  `d2610b6e…`, CSS 10.961 B sha256 `0abfe23e…`; evidence
  `~/workspace/rea-lab/out/gafferxi-evidence.json` (46,5 MB, ev_b8eaff99…).
- Token ASLI dari `:root` CSS (bukan tebakan V2): binder `#1C1B19`,
  paper `#F4ECD8`, paper-2 `#EADFC4`, orange `#F26716`, orange-deep `#C84E0C`,
  gold `#E7B53C`, gold-2 `#C6912A`, steel `#8FA3B0`, slate `#6C7682`.
- Screenshot piksel referensi (Playwright mirror lokal, 1920x911):
  `~/workspace/makefun-side-income/daily-2026-12-08/gafferxi-ref/`
  `01-homepage-hero.png`, `02-league-picker.png`, `03-formation-picker.png`,
  `04-draft-paper-pitch-cards.png`, `05-team-overview-ovr.png` (draft 8/11).
- Interaksi TERBUKTI: klik kartu hanya bekerja dengan klik mouse asli
  (`page.mouse.click`); `el.click()` sintetis tidak mengisi skuad. Jeda
  ~3 detik antar ronde karena animasi undian.
- GAP (jujur): `06-season-dashboard.png` TIDAK berhasil ditangkap sebagai
  piksel (otomasi draft mentok 8/11 di ronde 9 — picker tidak menemukan kartu
  setelah REROLL, kemungkinan animasi undian >3 detik). Layar season V3
  dibangun dari deskripsi teks observasi browser (SPEC_V3 §3.6), bukan dari
  piksel. File lama yang menyesatkan sudah dihapus.

## 2. Syntax + season consistency

- `node --check` semua 8 file `game/src/*.js`: OK.
- `node qc/verify-season.cjs` (5 seed, 10 pekan penuh + 1 laga dimainkan):
  **PASS**. Invarian: W total = L total, D total genap, GF = GA, GD sum 0,
  pts = 3W+D, p = pekan, gol top skor = GF total. Fixture: tiap klub 10 laga,
  tiap pasangan bertemu 2x (kandang + tandang).
- Dua bug ditemukan + diperbaiki saat verifikasi:
  1. Kiper jadi top skor (pool FW kosong karena pemain dua posisi dihitung
     dari `pos[0]` saja; fallback `players[0]` = kiper). Perbaiki: `lineOf`
     memakai semua posisi; fallback tidak pernah kiper; GK tidak pernah
     mencetak gol di sim.
  2. Pemain satu posisi diminta pilih slot bila ada >1 slot seposisi
     (3 slot CB di 5-3-2). Perbaiki: satu posisi = auto-assign ke slot
     kosong pertama; hanya pemain DUA posisi yang diminta pilih slot.

## 3. Playtest (Playwright, klik asli, 2x PASS di kode final)

Alur penuh: home -> league -> formation -> draft 11/11 -> overview ->
season -> SIMULASI PEKAN -> MAINKAN LAGA (5v5 dari XI) -> full-time ->
kembali ke season (skor masuk tabel).

- Run 1 (kode pra-perbaikan slot): PASS (formasi 4-2-3-1, 1-0).
- Run 2 (kode pra-perbaikan slot): FAIL — draft mentok 2/11 (bug slot, §2.2).
- Run 3 (kode final): PASS (formasi 4-4-2, laga 2-4, kembali season pekan 2).
- Run 4 (kode final): PASS (formasi 3-5-2, laga 1-1, kembali season pekan 2).
- Console errors: **0** di semua run (shots + playtest + capture-screens).
- Capture layar menu (home/league/formation/overview/modal paruh musim):
  0 console error; modal muncul di pekan 5 dengan TOP SKOR / BINTANG TIMMU /
  YANG MENGECEWAKAN (tanpa kiper).

## 4. Screenshot kit (4 file, 1280x720, JPEG)

| File | Bytes | Cap |
|---|---|---|
| `screenshots/1-cover.jpg` (GOAL! 89' RIZKI VOLLEY, 2-1) | 144.168 | UNDER 256 KiB |
| `screenshots/2-play.jpg` | 132.070 | UNDER |
| `screenshots/3-draft.jpg` (draft 6/11) | 100.726 | UNDER |
| `screenshots/4-season.jpg` (pekan 6/10) | 68.802 | UNDER |

- Cover 768px (`qc/cover-768.png`): banner GOAL + skor 2-1 + nama tim
  terbaca jelas. Cover 768px lama sudah diganti (versi baru).
- Check-copy: **nol em dash** di semua string user-visible (toasts, tombol,
  judul, modal). Sisa em dash hanya di komentar kode (bukan copy).
- Sistem terlihat di cover: 5v5, 10 pemain, 24 live stats, 6 formasi,
  8 chant, 2 babak, 90 menit, klasemen, top skor, kartu, cuaca, crowd.

## 5. Side-by-side REAL vs gafferxi (`qc/side-by-side-v3.png`)

Detail per elemen di `qc/SIDE_BY_SIDE_V3.md`. Ringkas:

| Layar | Verdict |
|---|---|
| HOME | LOLOS (beda sadar: V3 gelap arang, ref homepage krem marketing; bahasa visual sama: judul raksasa, kartu mode warna, kartu pemain melayang, CTA oranye) |
| LEAGUE | LOLOS (grid 3x2, kartu kertas + blok warna + lencana LIGA oranye; tanpa search bar palsu dan tanpa toggle Buta = gap tercatat) |
| FORMATION | LOLOS (5 kartu kertas undian acak, diagram titik, daftar posisi 2 baris, tombol PILIH) |
| DRAFT | LOLOS (pitch kertas + slot putus-putus + kartu mini terisi, header klub diundi + OVR, grid 5+5+1, perisai emas, lencana PENUH, chip rating lini, pil TIM) |
| SEASON | LOLOS vs deskripsi teks (tanpa ref piksel — gap §1): klasemen M/S/K/DV/PTN + baris user oranye, daftar pertandingan W/V/G, tombol kecepatan 1x/2x/4x, modal PARUH MUSIM |

## 6. Perbaikan visual saat QC (semua diverifikasi ulang lewat screenshot)

1. Judul home satu baris terpotong ("SENJA" ketiban kartu mode) -> judul
   dua baris DERBY / SENJA 92px.
2. Deskripsi kartu mode terpotong di tepi kartu -> deskripsi dipendekkan.
3. Kartu mini RIZKI/BIMA menutupi pil SEGERA -> kartu dipindah ke bawah.
4. Daftar posisi kartu formasi terpotong di bawah diagram -> dibungkus 2 baris.
5. YANG MENGECEWAKAN menampilkan kiper (0 gol) -> hanya pemain luar.
6. Tabel statis cover masih "pekan 2/38" + "3 FORMATIONS" (sisa V2) ->
   tabel pekan 7/10 hasil sim asli (W16=L16, D10, GF56=GA56, GD 0),
   "6 FORMATIONS", label pekan /10.

## 7. Gap jujur yang tersisa (bukan alasan menahan, tapi user perlu tahu)

1. **Season tanpa ref piksel** (§1): layar season + modal dinilai lawan
   deskripsi teks, bukan piksel. Risiko: detail kecil (jarak, ukuran font
   modal) bisa beda dari aslinya.
2. **Font bukan Anton/Oswald/Bebas Neue/Archivo**: Google Fonts dilarang
   kit (nol network); DISPLAY memakai stack condensed sistem (Arial Narrow /
   Impact). Lebar huruf tidak identik Anton.
3. **Hanya mode LIGA** yang bisa dimainkan; Turnamen Dunia / Piala /
   Tantangan tampil dengan pita SEGERA (klik = toast, bukan tombol mati).
4. **Tanpa Mode Buta** (draft tanpa rating) dan tanpa input nama tim.
5. **Home gelap**, bukan krem seperti homepage marketing gafferxi (sengaja:
   konsisten dengan layar app yang memang gelap).
6. **Grain/halftone** hanya grid titik di pitch kertas, bukan overlay global.
7. **Laga 5v5 dari XI 11 pemain**: skuad laga = 5 terbaik XI per lini
   (adaptasi yang didokumentasikan di SPEC §6; engine match tetap 5v5).
8. XI mengelola klub penyumbang pemain terbanyak (SPEC §6) — bukan klub
   ke-7, supaya format 6 klub / 10 pekan utuh.

## 8. File yang diubah / dibuat

- UBAH: `game/src/config.js` (token asli + 6 liga + 6 klub/66 pemain +
  6 formasi + MODES), `state.js` (field V3 + applyMatchSquads),
  `main.js` (routing layar + laga musim + auto-advance),
  `render.js` (routing screens.js + panel klasemen/top skor live + label
  pekan /10 + tombol LANJUT KE KLASEMEN), `shots.js` (shot draft + season),
  `shots.json` (cover/play/draft/season), `game/index.html` (judul + bg),
  `qc/playtest.cjs` (alur V3 penuh), `game/src/package.json` (BARU,
  `{"type":"module"}` supaya node bisa import ESM untuk verifikasi).
- BARU: `game/src/draft.js`, `game/src/season.js`, `game/src/screens.js`,
  `qc/verify-season.cjs`, `qc/capture-screens.cjs`, `qc/side-by-side-v3.cjs`.
- TIDAK DISENTUH: `physics.js, ai.js, input.js, audio.js, random.js`.
- TIDAK dilakukan: bundle (`main.ts`), kit check, submit — parent.
