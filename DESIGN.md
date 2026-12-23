# DESIGN.md: AiKei Scan

Panduan desain untuk web scanner dokumen gratis.

## 1. Prinsip
- **Dokumen adalah pusat.** Pratinjau kertas paling besar; kontrol tetap tenang.
- **Hasil langsung terlihat.** Setiap filter dan slider mengubah pratinjau seketika.
- **Satu aksi utama.** Hanya "Unduh PDF" yang berwarna hijau penuh sebagai tombol aksi.
- **Privasi jelas.** Tulis bahwa file tetap di perangkat pengguna.

## 2. Warna
| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--bg` | `#EEF2EF` | Latar aplikasi |
| `--surface` | `#FFFFFF` | Header, panel, kertas |
| `--text` | `#16241D` | Teks utama |
| `--primary` | `#0B6B45` | Tombol utama, filter aktif, slider |
| `--primary-hover` | `#084D32` | Hover |
| `--border` | `#B9C7BF` | Garis tombol sekunder |
| `--danger` | `#B3261E` | Hapus dan pesan gagal |

## 3. Tipografi
Font sistem: `system-ui, sans-serif` (ringan, tanpa unduhan).

| Gaya | Ukuran | Bobot |
| --- | --- | --- |
| Judul aplikasi | 22px (HP: 20px) | 700 |
| Judul panel | 16px | 700 |
| Teks dan tombol | 16px | 400, tombol utama 600 |
| Keterangan | 14px | 400 |

## 4. Spasi dan bentuk
- Skala spasi: 4, 8, 12, 16, 20, 24px.
- Radius: 8px untuk tombol dan kartu halaman, 12px untuk panel.
- Bayangan hanya pada kertas: `0 8px 24px rgba(0,0,0,.13)`.
- Target sentuh minimal 44px; tombol utama 48px.

## 5. Tata letak
Desktop (lebar acuan 1280px):

```
+--------------------------------------------------+
| AiKei Scan        info privasi       [Unduh PDF] |
+-----------+------------------------+-------------+
| + Tambah  |                        | Filter      |
| Halaman 1 |    Pratinjau kertas    | Filter      |
| Halaman 2 |       (A4 210:297)     | Slider      |
|   180px   |        fleksibel       | Sudut/Putar |
|           |                        |    300px    |
+-----------+------------------------+-------------+
```

HP (lebar acuan 390px), dari atas ke bawah: judul, tombol Kamera dan Galeri, pratinjau, baris filter, slider, tombol Unduh PDF menempel di bawah.

Di bawah 900px, ketiga kolom disusun vertikal.

## 6. Komponen
| Komponen | Spesifikasi | Status |
| --- | --- | --- |
| Tombol utama | Latar `--primary`, teks putih | hover, fokus, nonaktif, memproses |
| Tombol sekunder | Putih, garis putus-putus `--primary` | hover, fokus |
| Chip filter | Asli, Magic, Abu-abu, Hitam Putih | aktif: latar hijau, teks putih |
| Slider | Rentang 60–160%, nilai awal 100% | nilai selalu tampil |
| Kartu halaman | Gambar mini dan nomor | terpilih: garis 2px `--primary` |
| Pilihan kertas | A4, F4, Letter | bawaan A4 |

## 7. Filter pratinjau (prototipe CSS)
| Filter | Nilai |
| --- | --- |
| Asli | tanpa filter pada foto pengguna |
| Magic | `brightness(1.08) contrast(1.35)` |
| Abu-abu | `grayscale(1) contrast(1.25)` |
| Hitam Putih | `grayscale(1) contrast(3)` |

Versi produksi memakai OpenCV.js (penghapus bayangan, adaptive threshold, penajaman), sehingga hasil PDF sama dengan pratinjau.

## 8. Keadaan dan teks
- **Kosong:** "Tarik foto ke sini, atau buka kamera."
- **Memproses:** "Merapikan halaman…"
- **Tepi tidak terdeteksi:** "Tepi kertas belum ditemukan. Geser keempat titik ke sudut kertas."
- **File terlalu besar:** "Ukuran file di atas 15 MB. Pilih foto yang lebih kecil."
- **Berhasil:** "PDF sudah diunduh."

## 9. Aksesibilitas
- Kontras teks minimal 4,5:1.
- Fokus keyboard terlihat: garis 3px `--primary` dengan jarak 2px.
- Semua input punya label; status proses diumumkan dengan `aria-live`.
- Hormati `prefers-reduced-motion`.

## 10. Halaman tambahan
| Halaman | Susunan |
| --- | --- |
| Beranda | Navigasi, H1, tombol "Pilih foto dokumen", 3 langkah, FAQ |
| Docs | Navigasi, sidebar 200px, konten maks. 720px; sidebar pindah ke atas di HP |

## 11. Gambar OG dan preview link
- Ukuran 1200×630, latar `--primary`, teks putih, margin 72px.
- Kiri: nama 36px, judul "Foto jadi hasil scan" 76px, keterangan 34px.
- Kanan: ilustrasi kertas putih, miring 4 derajat.
- Teks penting di tengah agar aman saat aplikasi chat memotong gambar.
- Judul tautan singkat (sekitar 60 karakter), deskripsi sekitar 155 karakter.
