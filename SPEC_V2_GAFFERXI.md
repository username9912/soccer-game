# SPEC Addendum V2 - Gaffer XI Visual Revamp (8 Des 2026)

Adendum untuk SPEC.md V1. Semua angka laga, tim, mekanik, dan naskah dari V1
dipertahankan identik. Yang berubah hanya bahasa visual.

## 1. Perintah user

User 8 Des 2026 12:02 WIB, setelah melihat hasil visual V1:
"visual nya masih jelek coba tiru dari web dan game https://gafferxi.app/"

## 2. Research (bukti, sebelum eksekusi)

- https://gafferxi.app/ dibaca via browser.open 8 Des 2026 05:10 UTC: Gaffer XI
  adalah game draft sepak bola gratis di browser (tanpa download/akun): draw
  klub + musim, pick satu pemain per posisi, mainkan liga (38 laga), cup, atau
  turnamen dunia. Fitur kunci yang ditiru bahasanya (bukan mereknya):
  musim liga penuh 38 laga, klasemen, top skor, kartu pemain koleksi
  (sticker album di app: tiap pemain yang di-draft jadi stiker dengan
  6 finish Base sampai Galaxy), dan end card yang bisa dibagikan.
- Pencarian web "Gaffer XI gafferxi.app football draft game screenshot"
  8 Des 2026: tidak ada screenshot visual situs yang bisa diambil
  (hasil hanya deskripsi AppBrain/App Store dan artikel perbandingan).
  Jadi palet di bawah adalah ESTIMASI dari rencana yang disusun parent
  dari bahasa visual game tersebut (editorial kertas + arang + oranye),
  BUKAN hasil sampling piksel dari screenshot gafferxi. Kejujuran ini
  dicatat agar tidak ada klaim sampling yang tidak dilakukan.
- Pemenang lama (benchmark V1, tetap berlaku): Salt Clock, OLD LIGHT,
  A PART (lihat SPEC.md + qc/SIDE_BY_SIDE.md).
- TIDAK ada copas logo/nama "Gaffer XI" di dalam game. Nama game tetap
  DERBY SENJA, tim dan pemain tetap orisinal.

## 3. Palet V2 (estimasi bahasa visual gafferxi)

- Kertas: #FFF8E6, krem gelap #F5E9C8 / #EFE3B8
- Arang: #1F1D1B, panel #26221F, kartu #1E1C1A, tepi panel #3A352F
- Aksen: oranye #F97316 / #EA580C, merah #DC2626, biru #2563EB,
  hijau #16A34A, emas #EAB308
- Teks: tinta #1F1D1B, putih di arang, muted #A8A29E,
  muted di kertas #57534E
- Dihapus: semua gradien senja/ungu/hijau, glow lampu sorot, glassmorphism
  (alpha panel 0.92/0.94), bayangan lembut panel.

## 4. Font (nol network)

- DISPLAY: "Arial Narrow","Liberation Sans Narrow","Helvetica Neue
  Condensed","sans-serif-condensed",Impact,sans-serif (900, uppercase,
  tracking rapat) - untuk skor, judul, nama pemain, angka besar.
- BODY: Inter,system-ui,-apple-system,"Segoe UI",Arial,sans-serif -
  untuk label dan teks kecil.
- Nol request network: font stack sistem, dilarang CDN.

## 5. Data musim baru (konsistensi terverifikasi)

PEKAN 2/38. 6 tim, W total 4 = L total 4, D total 4, GF total 18 = GA total
18, jumlah GD 0.

| # | TIM | P | W | D | L | GF | GA | GD | PTS | FORM |
|---|-----|---|---|---|---|----|----|----|-----|------|
| 1 | HSJ Harimau Senja | 2 | 2 | 0 | 0 | 5 | 2 | +3 | 6 | W W |
| 2 | ELP Elang Pantai | 2 | 1 | 1 | 0 | 4 | 3 | +1 | 4 | W D |
| 3 | GDM Garuda Muda | 2 | 1 | 0 | 1 | 3 | 3 | 0 | 3 | W L |
| 4 | SGL Singa Laut | 2 | 0 | 1 | 1 | 3 | 4 | -1 | 1 | D L |
| 5 | MCP Macan Putih | 2 | 0 | 1 | 1 | 2 | 3 | -1 | 1 | D L |
| 6 | BTH Banteng Hitam | 2 | 0 | 1 | 1 | 1 | 3 | -2 | 1 | D L |

Top skor: Rizki (HSJ) 4, Nico (ELP) 3, Agus (HSJ) 3, Leo (ELP) 2,
Danu (HSJ) 1. Panel kanan menampilkan 3 teratas.

## 6. Perubahan per fungsi (render.js)

- drawSky: isi rata arang #1F1D1B, hapus gradien senja + glow.
- drawPitch: papan taktik kertas - fill #FFF8E6 + strip #F5E9C8,
  garis tinta #1F1D1B 2px; gawang bingkai tinta + jaring
  rgba(31,29,27,0.35).
- drawTopBar: bar arang + garis bawah oranye 3px; chip cuaca krem;
  skor raksasa condensed putih; jam emas "89:12 2ND HALF +2"
  (tanda +2 hanya tampil saat menit >= 88).
- panel(): kartu #26221F, radius 6, border #3A352F, judul small-caps
  12px muted + garis bawah oranye.
- drawLeftPanel: formasi + mini pitch kertas krem; "PEKAN 2/38"
  angka 28px + progress bar; kartu pemain koleksi 5 baris (lencana
  posisi kotak berwarna, nama putih condensed 14px, rating besar
  oranye 20px di kanan, bar stamina); match events maks 2 baris.
- drawRightPanel: "KLASEMEN" 6 baris (PTS oranye tebal), "TOP SKOR"
  3 baris, "LIVE STATS" 6 baris, "CARDS", "LAST GOAL [R] REPLAY"
  satu baris, "CROWD 12,400 FANS" + chant bar. Fouls log dipotong
  (anggaran panel ketat).
- drawBottomBar: strip kertas krem #FFF8E6 dengan chip kontrol gelap;
  strip hitungan konten tinta + angka oranye.
- drawGoalBanner: blok oranye rata, teks putih condensed 44px.
- drawTitleOverlay: editorial kertas penuh ("DERBY SENJA" 72px tinta).
- drawFullTimeOverlay: arang + kartu MOTM gaya koleksi.
- Nol gradien, nol glassmorphism, nol bayangan lembut di seluruh frame.
  (Contact shadow datar di bawah pemain/bola dipertahankan: itu
  penanda kontak permukaan, bukan dekorasi.)

## 7. Angka laga yang dipertahankan identik (V1)

Skor cover 2-1, jam 89:12, passes 212, shots 14-9, fans 12.400,
MOTM Rizki 2G 1A. Tambahan satu-satunya: state.week = 2.

## 8. Penyesuaian terukur vs rencana

- Skor top bar 56px (bukan 64px): bar 56px tidak muat cap-height
  64px tanpa terpotong di tepi atas; 56px condensed tetap jauh lebih
  besar dari 52px V1. Jam 13px di bawah skor dengan jarak 1-2px.
- Skill meter terpisah di panel kiri dihapus: rating skill sudah tampil
  sebagai angka besar oranye di tiap kartu pemain koleksi; anggaran
  panel kiri (496px) tidak muat skill meter + events 2 baris sekaligus.

## 9. Gate RULES.txt (tetap)

Screenshot 3-4 file, masing-masing <= 256 KiB, sisi panjang <= 1280,
sisi pendek >= 480, nama pertama = cover; game statis nol network
request; judge hanya melihat contact sheet (cover muat 768x480) +
outline source <= 1.536 token.
