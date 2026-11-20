# Laporan QA - Pengujian Daftar Pesanan Toko Berdasarkan Tab Status

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-13-05 · Issue #121 |
| **Fitur** | Daftar Pesanan Toko (admin/penjual) dan perubahan status yang terlihat oleh pembeli |
| **Tanggal Pengujian** | 20 November 2026 |
| **Platform** | Masga Printing Store · Next.js, Laravel, dan SQLite lokal |
| **URL Pengujian** | Admin `http://localhost:3000/officemsga/pesanan` · Pembeli `http://localhost:3000/pesanan` |
| **Status Pengujian** | **7 Pass, 3 Fail, 4 Belum terverifikasi** dari 14 pemeriksaan dalam 6 skenario manual. Tes backend pendukung lulus **10/10**. |

---

## 1. Ringkasan Eksekutif

Penjual berhasil memproses pesanan `ORD-20261119-IVJOJG` dari **Dibayar** ke **Dikemas** lalu **Dikirim**. Pembeli melihat nomor pesanan yang sama pada tab **Dikirim**. Penjual juga berhasil membatalkan pesanan **Belum Bayar**, dan database menyimpan pelaku serta alasan pembatalan.

Tiga pemeriksaan gagal. **Tab Dibatalkan melewatkan 21 pesanan** yang ikut dihitung pada badge. **Tombol Batalkan Pesanan tersedia untuk pesanan Dikemas**, lalu aplikasi menolak tindakan itu setelah konfirmasi. **Penanda internal Telah Diproses** yang diminta dalam kriteria PPL-13A/B belum tersedia pada halaman yang diuji. Halaman tamu juga menampilkan kerangka pemuatan saat dibuka, meskipun API melindungi data pesanan.

## 2. Tabel Hasil Pengujian (Test Results)

Setiap baris menilai satu pemeriksaan. Status **Belum terverifikasi** berarti bukti yang tersedia belum menunjukkan hasil tindakan tersebut. Nomor B01–B31 mengikuti urutan gambar dalam dokumen pengujian.

| ID | Skenario pengujian | Hasil yang diharapkan | Hasil pengamatan / aktual | Status | Bukti |
|---|---|---|---|---|---|
| TC-01a | Tampilan delapan tab status | Tab aktif menampilkan kartu dengan status yang sesuai atau pesan kosong. | Tab Semua memuat 88 pesanan. Sampel kartu sesuai dengan tab aktif, termasuk pesanan Dibayar pada Perlu Diproses. Tab Verifikasi berjumlah 0 dan menampilkan pesan kosong. | **Pass** | [B01](../docs/PPL-13-05/B01.png)–[B08](../docs/PPL-13-05/B08.png) |
| TC-01b | Jumlah pesanan pada tab Dibatalkan | Badge dan total hasil filter mencakup semua pesanan yang dibatalkan. | Badge awal menunjukkan 26. Pada cek ulang setelah satu pembatalan baru, badge menghitung 27 dan API hanya mengembalikan total 6. Sebanyak 21 pesanan berstatus `dibatalkan` terlewat. | **Fail** | [B08](../docs/PPL-13-05/B08.png) dan [verifikasi API](#verifikasi-api-dan-database) |
| TC-02a | Cari berdasarkan nomor dan nama, lalu ganti tab | Kata kunci tetap aktif saat pindah tab dan hasil mengikuti status yang dipilih. | `ORD-20261118-U8T04` ditemukan di Dikirim. Kata kunci yang sama memberi hasil kosong di Dikemas. Pencarian `andhika` pada Semua menampilkan kartu pembeli yang sesuai. | **Pass** | [B09](../docs/PPL-13-05/B09.png)–[B11](../docs/PPL-13-05/B11.png) |
| TC-02b | Cari berdasarkan email pembeli | Email yang dimasukkan menghasilkan kartu pesanan pembeli tersebut. | Bukti pencarian yang tersedia menggunakan nomor pesanan dan nama pembeli. | **Belum terverifikasi** | [B09](../docs/PPL-13-05/B09.png), [B11](../docs/PPL-13-05/B11.png) |
| TC-02c | Reset pencarian | Kata kunci terhapus dan daftar pada tab aktif muncul kembali. | Tombol Reset Pencarian terlihat pada hasil kosong. Tampilan sesudah tombol ditekan belum terdokumentasi. | **Belum terverifikasi** | [B10](../docs/PPL-13-05/B10.png) |
| TC-03a | Kartu pesanan, resi, dan file desain | Kartu menampilkan varian, jumlah, harga, catatan dan resi jika tersedia. File desain dapat diakses dari pesanan yang sesuai. | U8T04 menampilkan 3 stiker ukuran 8 × 8 cm, catatan, resi dan total Rp120.000. Pesanan custom B2DQ7R memuat tautan `daun neem.jpg`. URL file merespons HTTP 200 dengan tipe `image/jpeg`. | **Pass** | [B15](../docs/PPL-13-05/B15.png)–[B17](../docs/PPL-13-05/B17.png) |
| TC-03b | Salin nomor resi | Hasil tempel sama dengan resi yang tampil pada kartu. | Resi `JP88291048123` dan ikon salin terlihat. Hasil tempel belum terdokumentasi. | **Belum terverifikasi** | [B15](../docs/PPL-13-05/B15.png) |
| TC-04a | Perbarui status dan cocokkan dengan akun pembeli | Pesanan berpindah tab, perubahan tercatat, dan pembeli melihat status pengiriman pada nomor yang sama. | IVJOJG terlihat sebagai Dibayar, kemudian Dikemas di admin dan Sedang Dikirim di akun pembeli. Log menyimpan kedua transisi beserta catatan penjual. | **Pass** | [B18](../docs/PPL-13-05/B18.png)–[B23](../docs/PPL-13-05/B23.png) dan [log](#verifikasi-api-dan-database) |
| TC-04b | Penanda internal Telah Diproses sesuai PPL-13A/B | Pesanan Dikemas bisa ditandai Telah Diproses pada subfilter Perlu Dikirim. Status inti tetap Dikemas sampai penjual mengirim pesanan. | Halaman menyediakan tab Perlu Diproses untuk pesanan Dibayar. Aksi Mulai Dikemas mengubah status inti. Pada kartu Dikemas, aksi berikutnya adalah Tandai Dikirim. Subfilter Telah Diproses belum tersedia. | **Fail** | [B04](../docs/PPL-13-05/B04.png), [B19](../docs/PPL-13-05/B19.png), [B21](../docs/PPL-13-05/B21.png), [kriteria Scrum](../DOKUMENTASI_SCRUM.md) |
| TC-05a | Pembatalan oleh admin pada pesanan Belum Bayar | Pembatalan dengan alasan berhasil dan riwayat mencatat penjual sebagai pelaku. | Banner mengonfirmasi pembatalan KXJYNL. Log mencatat perubahan dari `belum_bayar` ke `batal` oleh penjual dengan alasan “QA PPL-13-05 - uji pembatalan”. | **Pass** | [B27](../docs/PPL-13-05/B27.png) dan [log](#verifikasi-api-dan-database) |
| TC-05b | Ketersediaan tombol pembatalan pada pesanan Dikemas | Aksi pembatalan mengikuti aturan backend yang mengizinkan status Belum Bayar atau Menunggu Verifikasi. | Kartu U8T03 berstatus Dikemas menyediakan tombol pembatalan dan menerima isian alasan. Setelah konfirmasi, backend menolak dan status pesanan tetap Dikemas. | **Fail** | [B24](../docs/PPL-13-05/B24.png)–[B26](../docs/PPL-13-05/B26.png) |
| TC-05c | Konfirmasi dengan alasan kosong | Tombol Konfirmasi Pembatalan nonaktif saat alasan kosong. | Bukti modal menunjukkan alasan sudah terisi. Kondisi tombol saat kolom kosong belum terdokumentasi. | **Belum terverifikasi** | [B25](../docs/PPL-13-05/B25.png) |
| TC-06a | Paginasi dan perpindahan tab | Halaman berikutnya menampilkan pesanan berbeda. Mengganti tab mengembalikan daftar ke halaman pertama. | Daftar berpindah dari halaman 1 ke 2 dari 9 untuk 88 pesanan. Pada Dikemas, footer kembali ke halaman 1 dari 2 untuk 14 pesanan. | **Pass** | [B12](../docs/PPL-13-05/B12.png)–[B14](../docs/PPL-13-05/B14.png) |
| TC-06b | Akses pembeli dan tamu ke daftar pesanan toko | Data pesanan admin hanya dapat diakses oleh penjual. | Pembeli melihat pesan penolakan. Tamu melihat panel dengan angka 0 dan kerangka pemuatan. Tidak ada kartu pesanan toko pada kedua tangkapan layar. API merespons 401 untuk permintaan tanpa login. | **Pass** | [B29](../docs/PPL-13-05/B29.png)–[B31](../docs/PPL-13-05/B31.png) |

---

## 3. Bukti Pengujian (Screenshots)

### B01 - Tab Semua

![B01 - Tab Semua](../docs/PPL-13-05/B01.png)

> Panel admin mencatat 88 pesanan. Kartu pertama menampilkan pesanan Dibayar.

### B02 - Tab Belum Bayar

![B02 - Tab Belum Bayar](../docs/PPL-13-05/B02.png)

> Badge menunjukkan 5 pesanan. Kartu pertama berstatus Belum Bayar.

### B03 - Tab Verifikasi

![B03 - Tab Verifikasi](../docs/PPL-13-05/B03.png)

> Badge bernilai 0 dan halaman menampilkan pesan “Belum ada pesanan pada status ini”.

### B04 - Tab Perlu Diproses

![B04 - Tab Perlu Diproses](../docs/PPL-13-05/B04.png)

> Satu pesanan Dibayar masuk ke tab ini. Angka 15 pada kartu ringkasan di atasnya juga mencakup 14 pesanan Dikemas.

### B05 - Tab Dikemas

![B05 - Tab Dikemas](../docs/PPL-13-05/B05.png)

> Badge tab bernilai 14. Kartu pertama menampilkan status Dikemas dan catatan pembeli.

### B06 - Tab Dikirim

![B06 - Tab Dikirim](../docs/PPL-13-05/B06.png)

> Badge tab bernilai 14. Status Sedang Dikirim dan nomor resi muncul pada kartu.

### B07 - Tab Selesai

![B07 - Tab Selesai](../docs/PPL-13-05/B07.png)

> Badge menunjukkan 28 pesanan. Kartu pada tab ini berstatus Selesai.

### B08 - Tab Dibatalkan

![B08 - Tab Dibatalkan](../docs/PPL-13-05/B08.png)

> Badge bernilai 26 dan kartu pertama berstatus Dibatalkan. Bagian bawah daftar tidak tercakup pada gambar ini.

### B09 - Pencarian nomor di tab Dikirim

![B09 - Pencarian nomor di tab Dikirim](../docs/PPL-13-05/B09.png)

> Pencarian ORD-20261118-U8T04 menemukan kartu pesanan pada tab Dikirim.

### B10 - Kata kunci yang sama di tab Dikemas

![B10 - Kata kunci yang sama di tab Dikemas](../docs/PPL-13-05/B10.png)

> Kata kunci tetap tampil setelah pindah tab. Pesan hasil kosong dan tombol Reset Pencarian muncul.

### B11 - Pencarian nama pembeli

![B11 - Pencarian nama pembeli](../docs/PPL-13-05/B11.png)

> Kata kunci andhika pada tab Semua menampilkan pesanan ORD-20261119-IVJOJG milik pembeli tersebut.

### B12 - Halaman pertama daftar

![B12 - Halaman pertama daftar](../docs/PPL-13-05/B12.png)

> Footer menunjukkan halaman 1 dari 9 dan total 88 pesanan. Kartu terakhir yang terlihat bernomor ORD-20261118-U8T07.

### B13 - Halaman kedua daftar

![B13 - Halaman kedua daftar](../docs/PPL-13-05/B13.png)

> Footer berubah menjadi halaman 2 dari 9. Kartu yang terlihat bernomor ORD-20261118-U7T09.

### B14 - Halaman pertama setelah pindah ke Dikemas

![B14 - Halaman pertama setelah pindah ke Dikemas](../docs/PPL-13-05/B14.png)

> Footer menunjukkan halaman 1 dari 2 dengan total 14 pesanan. Kartu yang terlihat berstatus Dikemas.

### B15 - Rincian kartu dan resi

![B15 - Rincian kartu dan resi](../docs/PPL-13-05/B15.png)

> ORD-20261118-U8T04 memuat subtotal produk Rp105.000, total pesanan Rp120.000, catatan “Paket jangan dibanting/ditekuk.”, serta resi JP88291048123.

### B16 - Checkout pesanan desain custom

![B16 - Checkout pesanan desain custom](../docs/PPL-13-05/B16.png)

> Modal checkout mengonfirmasi nomor ORD-20261120-B2DQ7R dan total tagihan Rp45.100.

### B17 - Tautan desain pada kartu admin

![B17 - Tautan desain pada kartu admin](../docs/PPL-13-05/B17.png)

> Pada nomor dan total yang sama, kartu Sticker Logo Custom memuat tautan daun neem.jpg. Catatan penguji menyebut gambar dapat dilihat.

### B18 - Status awal di akun pembeli

![B18 - Status awal di akun pembeli](../docs/PPL-13-05/B18.png)

> Pada akun pembeli andhika, ORD-20261119-IVJOJG berstatus Dibayar dengan total Rp55.100.

### B19 - Konfirmasi mulai dikemas

![B19 - Konfirmasi mulai dikemas](../docs/PPL-13-05/B19.png)

> Modal admin menunjukkan perubahan yang akan diterapkan pada IVJOJG dari Dibayar ke Dikemas.

### B20 - Jumlah pesanan setelah pengemasan

![B20 - Jumlah pesanan setelah pengemasan](../docs/PPL-13-05/B20.png)

> Badge Perlu Diproses turun dari 1 ke 0. Badge Dikemas naik dari 14 ke 15.

### B21 - Pesanan masuk ke tab Dikemas

![B21 - Pesanan masuk ke tab Dikemas](../docs/PPL-13-05/B21.png)

> Pencarian IVJOJG pada tab Dikemas menampilkan kartu dengan aksi Tandai Dikirim.

### B22 - Konfirmasi pengiriman

![B22 - Konfirmasi pengiriman](../docs/PPL-13-05/B22.png)

> Modal admin menunjukkan status awal Dikemas dan status tujuan Sedang Dikirim untuk IVJOJG.

### B23 - Status pengiriman di akun pembeli

![B23 - Status pengiriman di akun pembeli](../docs/PPL-13-05/B23.png)

> Pembeli menemukan IVJOJG pada tab Dikirim. Badge Sedang Dikirim dan total Rp55.100 terlihat pada kartu.

### B24 - Aksi pembatalan pada pesanan Dikemas

![B24 - Aksi pembatalan pada pesanan Dikemas](../docs/PPL-13-05/B24.png)

> Pada ORD-20261118-U8T03, kartu menampilkan status Dikemas serta tombol Batalkan Pesanan dan Tandai Dikirim.

### B25 - Alasan pembatalan diisi

![B25 - Alasan pembatalan diisi](../docs/PPL-13-05/B25.png)

> Admin mengisi alasan “QA PPL-13-05 - uji pembatalan” untuk U8T03. Tombol konfirmasi aktif.

### B26 - Penolakan pembatalan untuk pesanan Dikemas

![B26 - Penolakan pembatalan untuk pesanan Dikemas](../docs/PPL-13-05/B26.png)

> Modal menampilkan pesan “Pesanan dengan status saat ini tidak dapat dibatalkan.” setelah konfirmasi.

### B27 - Pembatalan berhasil pada pesanan Belum Bayar

![B27 - Pembatalan berhasil pada pesanan Belum Bayar](../docs/PPL-13-05/B27.png)

> Banner menyebut ORD-20261120-KXJYNL berhasil dibatalkan oleh admin. Ini pesanan yang berbeda dari U8T03.

### B28 - Tab Belum Bayar di akun pembeli

![B28 - Tab Belum Bayar di akun pembeli](../docs/PPL-13-05/B28.png)

> Tab Belum Bayar menampilkan pesan “Pesanan Tidak Ditemukan”. Nomor KXJYNL dan alasan pembatalan dikonfirmasi melalui banner serta log database.

### B29 - Pembeli membuka URL admin

![B29 - Pembeli membuka URL admin](../docs/PPL-13-05/B29.png)

> URL halaman admin terlihat di address bar. Akun pembeli menerima pesan penolakan, angka ringkasan bernilai 0, dan daftar pesanan kosong.

### B30 - Pesan penolakan akses

![B30 - Pesan penolakan akses](../docs/PPL-13-05/B30.png)

> Pesan yang diterima pembeli berbunyi “Akses ditolak. Endpoint ini hanya untuk admin/penjual.”

### B31 - Tamu membuka URL admin

![B31 - Tamu membuka URL admin](../docs/PPL-13-05/B31.png)

> Saat screenshot diambil, URL tetap berada di halaman admin. Halaman menampilkan angka 0 dan kerangka pemuatan tanpa kartu pesanan.

---

## 4. Tambahan Kode & Penyesuaian Lingkungan Pengujian

Pengujian menggunakan database lokal `be-masga/database/ppl0105_qa.sqlite`, akun admin berperan `penjual`, dan sesi pembeli terpisah. Sebelum checkout desain custom, thumbnail keranjang gagal memuat gambar dari penyimpanan lokal Laravel. Komponen keranjang menggunakan properti `unoptimized` agar browser dapat mengambil gambar langsung dari URL backend. [Komponen thumbnail keranjang](../fe-masga/src/features/cart/components/CartItemRow.tsx)

### Verifikasi API dan database

| Pemeriksaan | Hasil |
|---|---|
| Jumlah pembatalan | Pada awal uji, data lokal berisi 5 pesanan `batal` dan 21 `dibatalkan`. B08 menunjukkan badge 26. Pada verifikasi akhir, dari 90 pesanan terdapat 6 `batal` dan 21 `dibatalkan`. Dengan akun admin, `GET /api/admin/orders?status=batal&per_page=10` mengembalikan `data.total = 6`. Antarmuka menjumlahkan kedua status sehingga badge menjadi 27. |
| Riwayat pemrosesan IVJOJG | Tabel `order_status_logs` mencatat `paid → dikemas` dengan catatan “QA PPL-13-05 - mulai dikemas” dan `dikemas → dikirim` dengan catatan “QA PPL-13-05 - diserahkan ke kurir”. Penjual melakukan kedua transisi. Setelah B23, log juga mencatat `dikirim → selesai`. |
| Dua percobaan pembatalan | U8T03 tetap berstatus `dikemas` tanpa pelaku pembatalan. Pada KXJYNL, log menyimpan `belum_bayar → batal`, pelaku `penjual`, dan alasan yang dimasukkan. |
| File desain dan akses tamu | Permintaan HTTP ke URL desain milik B2DQ7R menghasilkan 200 dengan tipe `image/jpeg`. Permintaan terpisah ke `GET /api/admin/orders` tanpa token menghasilkan 401. |

### Tes backend pendukung

Perintah berikut dijalankan dari direktori `be-masga` dengan SQLite dalam memori.

```powershell
php artisan test --filter 'AdminOrderListTest|OrderStatusHistoryTest|test_admin_can_manually_cancel_order_with_reason'
```

**10 tes lulus dengan 59 assertion.** Cakupannya meliputi filter dan jumlah pesanan, pencarian, paginasi, metadata desain, akses pembeli, transisi status, serta pencatatan pembatalan. Rekap manual pada bagian 2 dihitung terpisah.

---

## 5. Kesimpulan & Rekomendasi

1. **Selaraskan filter dan badge Dibatalkan.** Sertakan kedua nilai status pembatalan dalam daftar. Uji ulang dengan data yang memuat `batal` dan `dibatalkan`, lalu cocokkan badge dengan total hasil di semua halaman. [Filter API](../be-masga/app/Http/Controllers/Admin/OrderController.php) · [Tab admin](../fe-masga/src/app/officemsga/pesanan/page.tsx)
2. **Selaraskan tombol pembatalan dengan aturan status.** Tampilkan aksi untuk Belum Bayar dan Menunggu Verifikasi. Kartu Dikemas saat ini mengizinkan penjual mengisi alasan untuk tindakan yang akan ditolak. [Aturan pembatalan](../be-masga/app/Services/OrderCancellationService.php)
3. **Tuntaskan perbedaan alur produksi.** PPL-13A/B meminta penanda internal Telah Diproses ketika status inti masih Dikemas. Rincian frontend PPL-13-03 mendokumentasikan delapan tab dengan alur Dibayar → Dikemas → Dikirim. Tim perlu menyepakati alur penerimaan dan menguji kembali tampilan penjual serta status yang dilihat pembeli. [Dokumentasi Scrum](../DOKUMENTASI_SCRUM.md)
4. **Beri kepastian akses kepada tamu.** API menolak akses tanpa token. Pada halaman admin, tamu masih melihat kerangka pemuatan. Arahkan tamu ke login atau tampilkan pesan yang menjelaskan bahwa sesi admin diperlukan.
5. **Lengkapi empat bukti manual.** Rekam hasil pencarian email, daftar setelah Reset Pencarian, hasil tempel nomor resi, dan kondisi tombol konfirmasi saat alasan pembatalan kosong.
