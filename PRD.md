# PRD: AiKei Scan, Web Scanner Dokumen Gratis

Draf v0.2, 23 Desember 2026

## 1. Ringkasan
Web gratis yang mengubah foto dokumen menjadi hasil seperti scanner: lurus, kontras, tajam, lalu diekspor ke PDF. Versi web memproses gambar di browser, tanpa login dan tanpa watermark.

## 2. Masalah dan target pengguna
Foto dokumen sering miring, berbayang, dan sulit dibaca. Targetnya pelajar, pencari kerja, pemilik UMKM, dan staf administrasi.

## 3. Tujuan dan batasan
- Satu halaman selesai dari unggah sampai PDF dalam kurang dari 1 menit.
- Nyaman di HP kelas menengah ke bawah.
- Di luar v1: akun, penyimpanan cloud, OCR, tanda tangan digital, aplikasi native.

## 4. Alur pengguna
1. Unggah, seret, atau foto lewat kamera.
2. Deteksi tepi otomatis, sudut bisa digeser.
3. Pilih filter, atur kecerahan, kontras, ketajaman.
4. Tambah, urutkan, atau hapus halaman.
5. Pilih ukuran kertas, unduh PDF.

## 5. Fitur
| Prioritas | Fitur | Kriteria diterima |
| --- | --- | --- |
| P0 | Unggah JPG, PNG, WebP, kamera | Maks. 20 halaman, 15 MB per file |
| P0 | Deteksi tepi dan koreksi perspektif | Ada koreksi manual |
| P0 | Filter Asli, Magic, Abu-abu, Hitam Putih | Pratinjau di bawah 1 detik |
| P0 | Slider kecerahan, kontras, ketajaman | Ada reset |
| P0 | PDF multi halaman | A4, F4, Letter, otomatis |
| P1 | Putar, urutkan, terapkan ke semua | Urutan PDF sama dengan layar |
| P1 | Penghapus bayangan, kualitas PDF | Kecil, Sedang, Tinggi |
| P2 | PWA offline, OCR Indonesia | Setelah v1 |

## 6. Teknologi
React atau Svelte dengan Vite (SSG), OpenCV.js di Web Worker, jsPDF atau pdf-lib, hosting statis paket gratis. Domain sendiri opsional dan berbayar.

## 7. Kebutuhan non-fungsional
- Foto 12 MP diproses di bawah 3 detik.
- Chrome, Safari, Firefox, Edge terbaru.
- Tombol minimal 44 px, bisa dipakai dengan keyboard.
- Versi web tidak mengirim gambar ke server; analitik hanya kejadian anonim.

## 8. SEO
Kata kunci awal (perlu riset): scan dokumen online gratis, foto jadi PDF, scanner online tanpa watermark.

| URL | Judul halaman |
| --- | --- |
| / | AiKei Scan: Scan Dokumen Online Gratis ke PDF |
| /foto-ke-pdf | Ubah Foto Jadi PDF Gratis, AiKei Scan |
| /docs | Panduan AiKei Scan |
| /docs/api | API AiKei Scan untuk Developer |
| /privasi | Kebijakan Privasi AiKei Scan |

- HTML statis, satu H1 per halaman, canonical, `lang="id"`, sitemap.xml, robots.txt.
- JSON-LD `WebApplication`.
- LCP maks. 2,5 detik, INP maks. 200 ms, CLS maks. 0,1.

## 9. Open Graph dan preview link
Gambar 1200×630 px, di bawah 300 KB. Ganti `domain-anda.com`.

```html
<title>AiKei Scan: Scan Dokumen Online Gratis ke PDF</title>
<meta name="description" content="Ubah foto dokumen jadi hasil scan yang jelas dan simpan sebagai PDF. Gratis, tanpa daftar, tanpa watermark.">
<link rel="canonical" href="https://domain-anda.com/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="AiKei Scan">
<meta property="og:locale" content="id_ID">
<meta property="og:url" content="https://domain-anda.com/">
<meta property="og:title" content="AiKei Scan: foto jadi hasil scan">
<meta property="og:description" content="Jernihkan dokumen dan unduh PDF. Gratis, tanpa watermark.">
<meta property="og:image" content="https://domain-anda.com/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"AiKei Scan","applicationCategory":"UtilitiesApplication","operatingSystem":"Web","offers":{"@type":"Offer","price":"0","priceCurrency":"IDR"}}</script>
```

## 10. Dokumentasi
Mulai cepat, tips memotret, panduan filter, pemecahan masalah, FAQ, dan referensi API.

## 11. API (opsional)
`GET /v1/health`, `POST /v1/scan` (JPG), `POST /v1/pdf` (1 sampai 20 halaman), dengan header `X-API-Key`. Berbeda dengan web, gambar dikirim ke server, diproses di memori, dan tidak disimpan. Halaman privasi harus menjelaskannya.

## 12. Metrik keberhasilan
Target awal: 70% pengunggah berhasil mengunduh PDF; deteksi otomatis diterima pada 80% foto.

## 13. Rencana rilis
| Minggu | Isi |
| --- | --- |
| 1 | Unggah, filter, ekspor PDF |
| 2 | Deteksi tepi, koreksi sudut |
| 3 | Multi halaman, penghapus bayangan |
| 4 | SEO, OG, docs, uji di HP, rilis |

## 14. Risiko
- OpenCV.js besar: muat belakangan dan simpan di cache.
- HP memori kecil: batasi resolusi, proses satu per satu.
- Tepi gagal terdeteksi: koreksi manual dan tips memotret.

## 15. Kriteria siap rilis
- [ ] Unggah sampai PDF berhasil di Android Chrome dan iOS Safari.
- [ ] Preview link benar di WhatsApp, Facebook, X.
- [ ] Data terstruktur lolos validator.
- [ ] Sitemap terkirim ke Search Console.
- [ ] Halaman docs dan privasi terbit.
