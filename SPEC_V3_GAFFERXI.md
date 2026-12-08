# SPEC V3 — DERBY SENJA: Rebuild Total ala Gaffer XI (8 Des 2026)

Rebuild V3 setelah user menolak V2 (8 Des 12:34 WIB): "masih kaku, polos, ai
generated, template dan banyak bug" + "melanggar aturan" + "maksud gw detail
dan mirip sampai keseluruhan gameplay nya".

## 0. Pelanggaran V2 (dicatat dulu, jangan diulang)

Lesson G-09-15 di `~/workspace/improvement-system/lessons/09-research-first-dilewati.md`:
V2 hanya palette swap di atas game 5v5 yang sama. Risetnya ringkasan teks browser
+ palet ESTIMASI (bukan sampling piksel, bukan token stylesheet). Tidak ada
screenshot referensi asli, tidak ada bedah REA padahal referensinya web app
(melanggar REA-first), side-by-side V2 bukan side-by-side beneran (banding vs
V1 + pemenang lama, bukan vs gafferxi). Perintah "tiru dari web dan game" dibaca
sebagai "tiru palet", padahal maksudnya tiru LOOP GAMEPLAY.

Aturan sulingan (G-09-15): referensi web/app/bundle WAJIB bedah REA statis dulu
(bundle diunduh ke lab, token diekstrak dari CSS asli, modul/route dipetakan)
SEBELUM build; estimasi visual TIDAK BOLEH ditulis sebagai temuan research;
"tiru game X" = tiru LOOP GAMEPLAY-nya dengan nama/tim orisinal, bukan cuma
palet; side-by-side wajib vs screenshot asli referensi.

## 1. REA-FIRST — bukti (sebelum build)

Skill: `rea-reverse-engineer-anything` (rea-agents 7.0.0, lab
`~/workspace/rea-lab/`, HOME palsu + TMPDIR workspace, statis dulu).
Dasar izin: gafferxi.app adalah situs publik gratis, tanpa login, tanpa akun;
analisis = observasi publik statis atas bundle yang disajikan bebas ke browser.
Tidak ada kredensial, tidak ada bypass. Rebuild ditulis sendiri dari SPEC ini,
BUKAN salinan kode referensi. Tidak ada copas nama/merek/logo "Gaffer XI"
(juga tuntutan RULES.txt: entry harus orisinal).

Artefak (di `~/workspace/rea-lab/targets/gafferxi/`, diunduh via curl 8 Des 12:35 WIB):
- `index.html` — 9.574 byte, sha256 `b7e8ed0a96c08243dba5d622d1468a26679542f4a361cb662bb9f4043aed16f4`
- `assets/index-8V1aIzIk.js` — 848.383 byte, sha256 `d2610b6eaf5bb72e6f9cd03889fa2e1a2e55d0c26ef3b947ad6f79f447328c4c`
- `assets/index-Cf0Gphkq.css` — 10.961 byte, sha256 `0abfe23e47298311e611a054c4cb76c4bc6a8af22be7d58bdea2adeb9222644d`
- Aset pendukung (mirror lokal `targets/gafferxi/mirror/`): logo, favicon,
  `/app/img/en/{4-packs,6-events,7-album}.webp`, badge, fin-*.webp, icon, qr,
  `stores.json`, `slot.css/js` — semua HTTP 200 via curl.
- Cermin lokal disajikan di `http://localhost:81xx/` + Playwright headless
  Chromium (VM) untuk screenshot piksel referensi (Chromium VM TIDAK BISA
  HTTPS eksternal: ERR_TUNNEL_CONNECTION_FAILED via egress proxy — bukti di
  skill chrome-devtools-mcp; karena itu mirror lokal).

Hasil REA `analyze-javascript-application` (8 Des, HOME/TMPDIR palsu):
- Evidence: `~/workspace/rea-lab/out/gafferxi-evidence.json` (46,5 MB),
  evidence_id `ev_b8eaff9911db23be16079e663570a6dd02953845d2490b58b339263bece0b334`
- 1 file JS ter-parse, 159.043 AST node, 27 findings, 0 module (bundle Vite
  minified, sesuai harapan), 0 parse failure, 0 Electron/IPC.
- Coverage partial (batas semantik default 20.000 node/file tercapai) — fakta
  struktural di bawah diambil dari grep langsung atas bundle + DOM live di
  mirror, bukan dari klaim REA semata; REA mengonfirmasi struktur bundle
  (single-file app, data tertanam di bundle, fetch hanya `/api/*`
  leaderboard/duel/score + `/app/stores.json` — loop inti 100% client-side).

## 2. Token desain ASLI (dari `:root` stylesheet gafferxi — BUKAN estimasi)

```css
--binder: #1C1B19; --binder-2: #26241F; --binder-3: #322F28;
--paper: #F4ECD8; --paper-2: #EADFC4; --paper-edge: #D8CBA6;
--ink: #1C1B19; --ink-soft: #4A4438; --ink-faint: #8A7F66;
--orange: #F26716; --orange-deep: #C84E0C; --orange-tint: #FBE3CF;
--cream: #F4ECD8;
--tier-gold: #E7B53C; --tier-gold-2: #C6912A;
--tier-orange: #F26716; --tier-steel: #8FA3B0; --tier-slate: #6C7682;
--foil-a: #f6e7c8; --foil-b: #c8e0d2; --foil-c: #dcc9e6; --foil-d: #f3d2c0;
--r-card: 10px; --r-sm: 6px; --r-pill: 999px; --sticker-border: 7px;
--f-display: "Anton", "Oswald", sans-serif;
--f-label: "Bebas Neue", "Anton", sans-serif;
--f-body: "Archivo", system-ui, sans-serif;
--f-mono: "Space Mono", ui-monospace, monospace;
--grain-opacity: .06; --halftone-opacity: .05;
--screen-bg: radial-gradient(130% 100% at 50% -10%, #2a2823, #1C1B19 70%);
--bar-bg: rgba(20,19,17,.94); --subbar-bg: rgba(20,19,17,.6);
--score-bg: linear-gradient(180deg,#211f1b,#191815); --score-edge: #322F28;
--score-text: #F4ECD8; --score-muted: #8A7F66;
--score-track: #34322b; --score-track-2: #5b564a; --score-stripe-2: #1C1B19;
```

Koreksi atas estimasi V2 (yang SALAH): kertas `#FFF8E6` → asli `#F4ECD8`;
arang `#1F1D1B` → asli `#1C1B19`; oranye `#F97316` → asli `#F26716`;
oranye gelap `#EA580C` → asli `#C84E0C`; emas `#EAB308` → asli `#E7B53C`.
V2 juga salah mengira "nol gradien": asli memakai radial-gradient halus
(screen-bg, paper) + gradient vertikal scoreboard + bayangan keras
(`0 3px #000`, `0 1px 0 var(--orange-deep)`, `0 3px 0 var(--orange-deep),
0 8px 18px #00000047`) + grain/halftone overlay. Yang benar: BUKAN flat total,
melainkan kertas + arang + bayangan keras + grain halus.
Font asli dimuat via Google Fonts `@import` (Anton/Archivo/Bebas Neue/Space
Mono) — game kit MELARANG network, jadi V3 memakai stack sistem yang
mendekati: DISPLAY `"Arial Narrow","Liberation Sans Narrow","Helvetica Neue
Condensed",Impact,sans-serif` (900, uppercase, tracking rapat, pengganti
Anton); LABEL sama (pengganti Bebas Neue); BODY `Inter,system-ui` (pengganti
Archivo); MONO `ui-monospace` (pengganti Space Mono). Ditulis jujur di sini:
font sistem BUKAN Anton — selisih ini dicatat sebagai gap, bukan diklaim sama.

## 3. Loop gameplay gafferxi — bukti piksel + DOM (bukan tafsiran)

Screenshot piksel referensi (Playwright mirror lokal, 1920×911):
`~/workspace/makefun-side-income/daily-2026-12-08/gafferxi-ref/`
`01-homepage-hero.png`, `02-league-picker.png`, `03-formation-picker.png`,
`04-draft-paper-pitch-cards.png`, `05-team-overview-ovr.png`.

Status tangkapan (8 Des 2026, capture12): 01–04 = layar asli penuh.
05 = layar DRAFT pada 8/11 (bukan overview 11/11 — otomasi draft mentok di
ronde 9: picker tidak menemukan kartu setelah REROLL, kemungkinan animasi
undian >3 detik; 05 tetap bukti piksel berharga untuk slot terisi + PENUH +
chip rating lini + TIM). 06 season dashboard TIDAK berhasil ditangkap sebagai
piksel (file lama yang menyesatkan sudah dihapus); §3.6 di bawah memakai
deskripsi teks observasi browser (parent) — dicatat jujur sebagai gap, bukan
bukti piksel.

Yang TERBUKTI dari piksel + DOM live (per layar):

### 3.1 Homepage — KOREKSI: latar KREM kertas, bukan gelap
- Header gelap `#1C1B19`: logo GAFFER XI kiri, pemilih bahasa ID, HALL OF FAME,
  tombol oranye UNDUH APP, ikon tema, KELUAR kanan.
- Hero: logo besar (kartu oranye "XI" + "GAFFER" hitam tebal + bola),
  label `PILIH · SUSUN · MAIN`, subjudul 2 baris, kartu pemain melayang di
  tepi (Cruijff, Beckham, Henry — kartu koleksi merah/emas).
- Mode (kartu vertikal tengah-kanan, warna per mode): biru `SKUAD SAAT INI
  Musim 26/27` (pita BARU), emas `Turnamen Dunia`, oranye `Liga`, gelap
  `Piala`, hijau `Money Mode` (pita BETA).
- Kanan bawah: panel gelap `KINI DI PONSEL` + QR + badge App Store.
- Bawah: 4 kartu statistik, `MODE PERMAINAN`, `CARA KERJA` 4 langkah,
  `HALL OF FAME` 5 besar, footer gelap.

### 3.2 League picker
- Judul besar `PILIH LIGA`, search bar lebar. Grid kartu liga: bendera, nama
  negara, jumlah musim/klub, lencana `LIGA` oranye. Terlihat: Internasional,
  Spanyol, Jerman, Italia, Inggris, Prancis (+ Belanda, Skotlandia di DOM:
  LIGA BELANDA/JERMAN/SPANYOL/ITALIA/INGGRIS/SKOTLANDIA + INTERNASIONAL).
- Toggle `Buta · Mode Sulit` (tanpa rating saat memilih) + input nama tim
  (untuk Hall of Fame; kosong = nama acak).

### 3.3 Formation picker
- Judul `PILIH FORMASI`, pil oranye nama liga. 5 formasi hasil undian acak
  sebagai tombol kartu (contoh run: 4-5-1, 4-1-2-1-2 sayap, 3-5-2,
  4-1-2-1-2 gelandang, 3-4-3; run lain: 4-3-3, 4-4-2, 3-4-3, 4-2-3-1, 3-5-2).
  Tiap kartu: nama formasi besar + diagram lapangan mini titik posisi +
  daftar posisi kecil + tombol oranye PILIH.

### 3.4 Draft (inti loop)
- Header: `LIGA · DRAFT · 4-3-3`, `Pekan 1`, `REROLL ●●●`, `SKUAD 0/11`.
- Kiri: lapangan kertas krem garis putus-putus, 11 slot formasi; slot kosong =
  kotak putus-putus `POSISI + PERLU DIISI` (contoh: `ST PERLU DIISI`).
- Kanan: panel tim baru diundi (`BARU DIUNDI LIVERPOOL 1984`, `OVR 87`
  oranye), teks `Pilih pemain untuk posisi yang kosong`, tombol `↻ REROLL ●●●`.
- Grid kartu pemain 5+5+1. Kartu (~115×175): latar MERAH tim, siluet pemain,
  perisai emas rating kiri atas (83/86/84/80/80/87/80/79/89/88/80), lencana
  posisi kanan bawah gambar (GK/CB/RB/LB/CM/CM-CAM/RW/ST/LW-CAM), strip nama
  putih bawah (GROBBELAAR, HANSEN, LAWRENSON, NEAL, A. KENNEDY, SOUNESS,
  WHELAN, LEE, DALGLISH, RUSH, JOHNSTON), garis merah bawah. Kartu posisi
  yang sudah terisi = lencana abu-abu `PENUH`.
- Aturan main: 1 pemain per undian tim, 11 ronde; pemain dua posisi
  (mis. WHELAN CM/CAM) minta pilih slot di lapangan; REROLL undi tim baru
  (3× per draft — titik `●●●`).
- Bukti piksel 05 (8/11, Chelsea 1997, formasi 3-5-2): slot terisi = kartu
  mini warna tim (SHEARER hitam ST, TONEY biru ST, YATES merah CM, STEUR
  hitam CM, BEST oranye RW, PEARCE biru muda CB, WHYTE biru tua CB, HOWEY
  hitam CB); slot kosong = kotak putus-putus (`LW PERLU DIISI`, `CAM PERLU
  DIISI`, `GK PERLU DIISI`); chip rating lini di rel kiri (FW 86 emas, MF 74
  baja, DF 77 emas, GK `–` gelap — warna chip ≈ tier: ≥75 emas, <75 baja,
  kosong gelap); pil `TIM 80` kanan bawah lapangan (gelap, teks oranye).
  Kartu PENUH = kartu posisi terisi digelapkan + lencana `PENUH` (LEBOEUF CB,
  PETRESCU RB, CLARKE CB, SINCLAIR LB, NEWTON CM, VIALLI ST); kartu dua
  posisi tampil `CAM / ST`, `CM / CAM`, `ST / CAM` (ZOLA 85, DI MATTEO 80,
  WISE 79, HUGHES 79 tetap bisa dipilih).
- Interaksi TERBUKTI (probe6/probe8/capture12): klik kartu HANYA bekerja
  dengan klik mouse ASLI (`page.mouse.click` di tengah kartu); `el.click()`
  sintetis TIDAK mengisi skuad. Jeda ~3 detik antar ronde diperlukan karena
  animasi undian; klik saat animasi berjalan hilang.
- Contoh skuad akhir (observasi browser): Ederson; Irwin, Hyypiä,
  Van de Ven, Richards; Keane, Y. Touré, Lampard; Schade, Suárez, Saka.

### 3.5 Team overview
- Lapangan kertas sama, 11 slot terisi. Panel kanan `SELESAI! SKUAD LENGKAP!
  11/11`. Lencana besar `TIM 84` kanan bawah. Rating lini di bawah lapangan:
  `SERANG 85, TENGAH 87, BERTAHAN 82, KIPER 86`. Tombol oranye besar
  `KE PERTANDINGAN →` kanan bawah, `KELUAR` kanan atas.

### 3.6 Season dashboard
- Header `LIGA INGGRIS · 20 CLUBS`, `Pekan 19/38` kiri, `POSISI 5` kanan,
  tombol kecepatan `1x/2x/4x`.
- Kiri: `KLASEMEN` 20 baris (`# CLUB M S K DV PTN`); baris tim sendiri
  (Cult XI) disorot oranye (pekan 19: 10 menang, 5 seri, 4 kalah, +16,
  35 poin, posisi 5).
- Kanan: `PERTANDINGANMU` — daftar berisi KANDANG, kode klub, nama lawan,
  skor, lencana hasil `W` oranye / `V` merah / `G` abu-abu.
- Top skor TIDAK ada di dashboard utama — muncul di modal jeda paruh musim:
  kartu krem tengah garis oranye putus-putus di atas, judul `PARUH MUSIM`,
  `TOP SKOR LIGA` (Berbatov 22g, Saka 21g, Rooney 20g, Barnes 20g, Keane 13g),
  `BINTANG TIMMU` (Saka 9g, Suárez 8g, Y. Touré 6g), `YANG MENGECEWAKAN`
  (Richards 0g, Irwin 0g), tombol oranye `LANJUT KE PARUH KEDUA →`.
- Simulasi musim berjalan langsung, pekan/posisi berubah dalam hitungan detik.
- String kunci di bundle (bukti loop): `DRAFT · BUILD · PLAY`, `SEASON 26/27`,
  `SEASON OVER`, `SEASON RECORD`, `TOP SCORER(S)`, `WEEK`, `OVR`, `POSITION`,
  formasi `3-4-3, 3-5-2, 4-2-3-1, 4-3-3, 4-4-2, 4-5-1, 5-3-2`,
  mode buta `Drafted without seeing any ratings.`

## 4. Rebuild V3 — arsitektur DERBY SENJA (nama/tim orisinal, loop gafferxi)

### 4.1 Keputusan scope (jujur, tertulis sebelum build)

- **Yang ditiru: LOOP + bahasa visual.** Mode → liga → formasi → draft XI →
  OVR → musim → pertandingan → klasemen. Bukan merek/nama/logo gafferxi
  (RULES.txt: entry peniru game komersial kalah dari yang orisinal).
- **Match engine 5v5 yang sudah ada DIPERTAHANKAN** sebagai tampilan
  pertandingan (kriteria judge #1: pitch, 2 gawang, 2 tim, bola, scoreboard,
  jam, match bisa berakhir). Draft/musim adalah lapisan DI ATASNYA, bukan
  pengganti. Pertandingan musim = laga 5v5 yang sama, dimainkan user atau
  disimulasikan cepat.
- **Liga 6 klub / 10 pekan (bukan 20 klub / 38 pekan).** Alasan: bounty 1 hari,
  data 20 klub × 11 pemain tidak muat ditulis + di-QC manual dalam sisa waktu
  (deadline 23:00 WIB, target selesai ~18:00 WIB). Loop-nya identik: draft →
  overview → musim berjalan → klasemen → pertandingan → jeda paruh musim →
  juara. Angka 10 pekan = round-robin kandang-tandang 6 tim (5 lawan × 2).
  Penyimpangan ini ditulis di sini, bukan disembunyikan.
- **Pemain draft orisinal** (nama Indonesia, dari skuad V1/V2: RIZKI, AGUS,
  DANU, LEO, NICO + tambahan), BUKAN pemain nyata gafferxi (RULES: nama
  orisinal). Rating 60–99 seperti V1/V2. Klub undian = 6 klub orisinal V2
  (HSJ, ELP, GDM, SGL, MCP, BTH) + musim (mis. `HARIMAU SENJA 2026`).
- **Mode yang dibangun: LIGA saja** (seperti yang dipilih di referensi run).
  Turnamen/Piala/Money Mode TIDAK dibangun — kartu mode di home menampilkan
  ketiganya sebagai pilihan, tapi hanya Liga yang bisa dimainkan di V3
  (yang lain berlabel `SEGERA` — jujur, bukan tombol mati tanpa label).
  Alasan scope: 1 hari, 1 loop harus selesai sempurna.
- **Mode Buta TIDAK dibangun** (toggle ada di referensi; di V3 tidak ada —
  rating selalu terlihat). Dicatat sebagai gap, bukan diklaim ada.

### 4.2 State machine (baru)

```
home → league → formation → draft → overview → season ⇄ match → fulltime
   ↑_______________(KELUAR)______________|        ↑________(pekan berikut)
```
- `home`: kartu mode (Liga aktif; Turnamen/Piala/Money Mode = SEGERA).
- `league`: 6 kartu liga orisinal (Liga Senja, Liga Pantai, Liga Garuda,
  Liga Samudra, Liga Rimba, Liga Banteng) + `INTERNASIONAL` (campuran —
  di V3 = undian klub dari semua liga; karena hanya ada 1 pool klub,
  Internasional = semua 6 klub). Input nama tim (kosong = `DERBY XI` acak —
  di V3 nama acak dari daftar, bukan benar-benar acak string).
- `formation`: 5 formasi diundi dari {4-3-3, 4-4-2, 3-5-2, 5-3-2, 4-2-3-1,
  3-4-3, 4-5-1} (seed deterministik per game).
- `draft`: 11 ronde. Tiap ronde: undi 1 klub + musim (tanpa ulang klub yang
  sama 2× berurutan); grid 11 kartu pemain klub itu (GK 1, DF 4, MF 3-4,
  FW 2-3 sesuai formasi); klik kartu → isi slot kosong yang cocok; bila
  pemain 2 posisi → klik slot di lapangan; REROLL maks 3× (titik ●●●).
  Slot terisi = kartu mini pemain (nama + rating + posisi). Header:
  `LIGA · DRAFT · {formasi}`, `Pekan 1`, `SKUAD x/11`.
- `overview`: `SELESAI! SKUAD LENGKAP! 11/11`, lencana `TIM {OVR}`,
  rating lini SERANG/TENGAH/BERTAHAN/KIPER (rata-rata rating pemain per lini,
  GK terpisah), tombol `KE PERTANDINGAN →`.
- `season`: dashboard klasemen 6 klub (`# KLUB M S K DV PTN` + form W/D/L),
  `Pekan x/10`, `POSISI x`, kecepatan `1x/2x/4x`, `PERTANDINGANMU` (lawan +
  skor + lencana W/V/G — V = kalah, G = seri, mengikuti referensi ID),
  tombol `MAINKAN LAGA` (masuk match 5v5) atau `SIMULASI` (hasil instan).
  Jeda paruh musim (pekan 5): modal `PARUH MUSIM` — `TOP SKOR LIGA`,
  `BINTANG TIMMU`, `YANG MENGECEWAKAN`, `LANJUT KE PARUH KEDUA →`.
  Akhir musim (pekan 10): modal `SEASON OVER` — juara, klasemen akhir,
  top skor, `MAIN LAGI`.
- `match`: engine 5v5 V1/V2 apa adanya (skor, jam, statistik live).
  Setelah full-time: kembali ke `season`, hasil masuk klasemen + top skor.
- `KELUAR` di tiap layar kembali ke `home` (draft hilang — konfirmasi tidak
  ada, seperti referensi).

### 4.3 Model data (baru, `game/src/draft.js` + `game/src/season.js`)

- `LEAGUES`: 6 liga orisinal (nama + warna aksen + kode).
- `CLUBS`: 6 klub (HSJ/ELP/GDM/SGL/MCP/BTH dari V2) + tiap klub 11 pemain
  orisinal (nama, posisi, rating 60–99, nomor punggung). Total 66 pemain.
  Klub punya warna kit (dipakai sebagai latar kartu draft) + OVR klub
  (rata-rata 11 pemain).
- `FORMATIONS`: 7 formasi + slot posisi per formasi (11 slot: GK + DF + MF + FW
  sesuai angka formasi) + anchor lapangan kertas (fraksi x/y).
- `SEASON`: tabel 6 klub {p,w,d,l,gf,ga,gd,pts,form[5]}; jadwal round-robin
  10 pekan (setiap pekan 3 laga, tim user 1 laga); hasil sim: skor dari
  kekuatan klub (OVR ± random seed); top skor per pemain (gol dari sim +
  dari laga yang dimainkan user).
- Konsistensi (verifikasi otomatis di `qc/verify-season.cjs`): total W =
  total L; total D genap; total GF = total GA; jumlah GD = 0; tiap klub
  p = pekan berjalan; pts = 3w + d. Gagal = build tidak lolos.

### 4.4 Palet + font V3 (token ASLI §2, bukan estimasi V2)

- `paper #F4ECD8, paper2 #EADFC4, paperEdge #D8CBA6, binder #1C1B19,
  binder2 #26241F, binder3 #322F28, ink #1C1B19, inkSoft #4A4438,
  inkFaint #8A7F66, orange #F26716, orangeDeep #C84E0C, orangeTint #FBE3CF,
  tierGold #E7B53C, tierGold2 #C6912A, tierSteel #8FA3B0, tierSlate #6C7682,
  foilA #f6e7c8, foilB #c8e0d2, foilC #dcc9e6, foilD #f3d2c0`
- Radii: card 10, sm 6, pill 999, sticker-border 7.
- Bayangan keras: tombol `0 3px #000` + `0 1px 0 orangeDeep`; kartu
  `0 3px 0 orangeDeep, 0 8px 18px rgba(0,0,0,.28)`.
- Grain/halftone: pola titik halus alpha .05–.06 di atas kertas/arang
  (digambar sebagai grid titik, bukan gambar).
- Scoreboard: latar gradient `#211f1b → #191815`, tepi `#322F28`, teks
  `#F4ECD8`, muted `#8A7F66`.
- Font (sistem, nol network): DISPLAY condensed 900 uppercase; LABEL
  condensed 700 uppercase + letter-spacing; BODY system-ui; MONO ui-monospace
  untuk angka statistik kecil.

### 4.5 Directed per layar (keputusan yang bisa disebutkan)

- **Home**: key light = kertas terang dari atas (hero logo di tengah, kartu
  mode menumpuk kanan); lapisan = header arang + hero kertas + kartu mode
  warna + panel QR gelap; key moment = logo GAFFER-style (versi kita: kartu
  oranye "DERBY" + "SENJA" hitam) + kartu pemain melayang tepi; sekunder =
  pita BARU/BETA + QR; palet = kertas + arang + 1 aksen oranye dominan +
  1 warna per mode; kamera = statis penuh (tidak ada scroll di 1280×720).
- **League**: key light sama; lapisan = judul raksasa + search + grid 3 kolom;
  key moment = kartu liga dengan bendera (bendera = 2 garis warna, bukan
  gambar); sekunder = toggle Buta (TIDAK ADA di V3 — gap) + input nama tim.
- **Formation**: key light sama; lapisan = pil liga oranye + grid kartu;
  key moment = diagram lapangan mini titik-titik (5 kartu, 1 baris 4 + 1);
  sekunder = label posisi kecil per kartu.
- **Draft**: key light = arang gelap (kontras dengan pitch kertas); lapisan =
  pitch kertas kiri + panel tim kanan + grid kartu; key moment = kartu pemain
  merah + perisai emas rating (slot-machine: kartu baru "jatuh" tiap ronde —
  animasi geser 120ms, bukan swap instan); sekunder = REROLL ●●● + lencana
  PENUH + slot putus-putus; palet = arang + kertas + oranye + merah tim.
- **Overview**: key light = kertas; key moment = lencana TIM OVR raksasa +
  rating 4 lini; sekunder = 11 kartu mini terisi di pitch.
- **Season**: key light = arang; lapisan = header pekan/posisi + klasemen kiri
  + pertandingan kanan; key moment = baris tim sendiri disorot oranye +
  lencana W/V/G; sekunder = kecepatan 1x/2x/4x + modal paruh musim.
- **Match (tetap V2)**: pitch kertas + top bar arang + skor 56px + panel
  klasemen/top skor; key moment = gol (banner oranye rata + shake +
  crowd berdiri).

### 4.6 File plan (satu tugas satu file; yang lama tidak disentuh kecuali disebut)

- `game/src/config.js` — UBAH: palet → token asli §2; tambah LEAGUES/CLUBS/
  FORMATIONS/PLAYERS (66 pemain); FONTS tetap stack sistem.
- `game/src/draft.js` — BARU: state draft (ronde, klub terundi, reroll,
  slot terisi), `drawClub()`, `pickCard()`, `lineRatings()`, `teamOVR()`.
- `game/src/season.js` — BARU: jadwal round-robin, `simWeek()`,
  `applyResult()`, `topScorers()`, `tableSorted()`, konsistensi.
- `game/src/screens.js` — BARU: render + klik tiap layar baru
  (home/league/formation/draft/overview/season/modal). Render canvas 2D
  (bukan DOM) — konsisten dengan engine yang ada.
- `game/src/state.js` — UBAH: `screen` field (`home|league|formation|draft|
  overview|season|match|fulltime`), `draft`, `season` sub-state; `freshState`
  tetap untuk match.
- `game/src/main.js` — UBAH: routing klik per layar + `ENTER` mulai dari home;
  loop match tetap.
- `game/src/shots.js` — UBAH: shot baru `draft` + `season` (cover tetap `goal`
  match — kriteria judge #1); `shots.json` tambah 2 entri (total 4: cover,
  play, draft, season — goal/end diganti draft/season; cover tetap goal).
- `physics.js, ai.js, input.js, audio.js, random.js` — TIDAK DISENTUH.
- `SPEC_V3_GAFFERXI.md` (file ini), `qc/QC_REPORT_V3.md`,
  `qc/SIDE_BY_SIDE_V3.md` + `qc/side-by-side-v3.png`,
  `qc/verify-season.cjs`, `progress.md` (append).

### 4.7 Konflik RULES.txt — diperiksa, tidak ada yang memblokir

- Orisinalitas: semua nama/tim/pemain/klub orisinal; tidak ada logo/nama
  "Gaffer XI", tidak ada pemain nyata, tidak ada aset referensi yang disalin
  (screenshot referensi hanya dipakai untuk side-by-side, tidak masuk game/).
- Static + nol network: semua file lokal; font stack sistem; tidak ada fetch.
- Screenshot: 4 file (cover + 3), ≤256 KiB, 1280×720, pertama = cover.
- Dossier: outline ≤1.536 token — file baru bernama jelas per tugas
  (`draft.js`, `season.js`, `screens.js`) supaya outline terbaca.
- Transcript gate: SEMUA kode V3 ditulis oleh agent di sesi ini (write/edit
  tool) — tidak ada curl/cp dari repo lain ke dalam game/ (bundle gafferxi
  hanya di `rea-lab/targets/`, BUKAN di `soccer-build/`).
- Satu-satunya penyimpangan sadar: §4.1 (liga 6 klub/10 pekan, hanya mode
  Liga, tanpa Mode Buta) — ditulis di SPEC, bukan disembunyikan.

## 5. QC V3 (gerbang, bukan lampiran)

1. `node --check` semua file JS; `node qc/verify-season.cjs` (konsistensi
   tabel §4.3) — gagal = tidak lanjut.
2. Playtest Playwright 2×: alur penuh home → league → formation → draft
   11/11 → overview → season → mainkan 1 laga sampai full-time → kembali
   ke season (skor masuk tabel); 0 console error.
3. Screenshot 4 file via `shots.json` (≤256 KiB, 1280×720); cover 768px
   terbaca; check-copy (nol em dash).
4. Side-by-side REAL vs `gafferxi-ref/*.png` per layar (home/league/
   formation/draft/overview/season) — nilai LOLOS/GAGAL per elemen
   (palet, tipografi, kartu, pitch, klasemen, lencana). Satu elemen jauh =
   TAHAN, perbaiki dulu (G-09-07/G-09-12).
5. Universal-qc + cover-qc (5+ sistem terlihat di cover; dunia memenuhi
   frame; kontras ≥4.5:1).
6. Kit check 0 fail — dilakukan PARENT (builder tidak bundle/check/submit).
7. JANGAN bundle / kit check / submit — user QC visual dulu.

## 6. Addendum implementasi (8 Des 2026, saat build — keputusan yang diambil)

- **Klub yang dikelola XI**: XI hasil draft adalah campuran 6 klub, jadi
  tidak bisa jadi "klub ke-7" tanpa merusak format 6 klub/10 pekan (§4.1).
  Aturan yang dipakai: XI mengelola klub penyumbang pemain TERBANYAK
  (seri → total rating tertinggi). OVR klub itu di musim = OVR XI hasil
  draft; 5 klub lain pakai OVR roster aslinya. Nama klub di tabel tetap 6
  klub asli; baris klub user disorot oranye.
- **Laga 5v5 dari XI 11 pemain**: engine match tetap 5v5 (kriteria judge #1).
  Skuad laga = 5 terbaik XI per lini (GK terbaik + 2 DF terbaik + MF terbaik
  + FW terbaik, rating tertinggi; seri → nomor punggung terkecil). Lawan =
  5 terbaik klub lawan dengan aturan sama. Pace/stamina diturunkan
  deterministik dari rating + nomor punggung (`applyMatchSquads`).
- **Gol laga yang dimainkan**: pencetak gol ASLI dari laga (bukan undian
  acak) masuk tabel top skor + BINTANG TIMMU via `simWeek(season,
  playedResult)`; gol dari laga yang disimulasi tetap diundi berbobot
  (FW 45 / MF 35 / DF 15 / GK 5).
- **Chip rating lini di draft**: warna ≈ tier (≥75 emas, <75 baja, kosong
  gelap) — tafsiran dari piksel 05 (FW 86 emas, MF 74 baja, DF 77 emas),
  bukan nilai yang terbaca dari CSS.
- **Search bar league picker**: TIDAK dibuat (input palsu = elemen mati).
  Diganti chip `6 LIGA · MUSIM 26/27`. Toggle Buta + input nama tim juga
  tidak ada (gap tercatat §4.5).
- **Mode selain Liga** (Turnamen Dunia / Piala / Tantangan): kartu tampil
  dengan pita `SEGERA`; klik = toast `MODE SEGERA — BELUM DIBUKA`, bukan
  tombol mati tanpa respons.
- **Font**: Anton/Oswald/Bebas Neue/Archivo adalah Google Fonts — kit
  melarang network, jadi DISPLAY memakai stack condensed sistem
  (Arial Narrow / Liberation Sans Narrow / Impact). Gap jujur: lebar huruf
  tidak identik Anton.
- **Grain/halftone**: grid titik alpha .05 di pitch kertas saja (bukan
  overlay global) — cukup untuk tekstur tanpa biaya render.
- **Aturan pilih slot (koreksi saat playtest 2, 8 Des)**: pemain satu posisi
  OTOMATIS masuk slot kosong pertama posisi itu, meski ada beberapa slot
  seposisi (mis. 3 slot CB di 5-3-2). Hanya pemain DUA posisi yang diminta
  pilih slot, dan hanya bila >1 slot yang cocok masih kosong. Ini sesuai
  perilaku gafferxi (SHAW LB / MCBURNIE ST terisi sekali klik).
