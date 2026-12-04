# Laporan Singkat Pengujian Diskon Otomatis

**Proyek:** Masga Print Store  
**Tugas:** PPL-18-05 — Menguji Diskon Otomatis  
**Tanggal pengujian:** 15 November 2026  
**Sumber:** Laporan-PPL-18-05-Pengujian-Diskon-Otomatis.docx

Pengujian mencakup batas jumlah pembelian, potongan nominal dan persentase, perubahan aturan, pemilihan diskon terbesar, jadwal dan kuota, validasi, hak akses, serta konsistensi checkout. Perhitungan diskon di keranjang berhasil. Pengujian menemukan tiga kegagalan backend dan satu kegagalan kalkulasi ongkir di checkout lokal.

**Produk uji browser:** Sticker Transparan Bening, produk `6`, varian `8`, harga Rp18.000/pcs. Aturan dasar adalah diskon 10% untuk minimal 10 pcs.  
**Versi aplikasi:** branch `main`, commit `329f756`.  
**Lingkungan:** Windows, Google Chrome, Laravel, dan Next.js.  
**Halaman keranjang:** `http://localhost:3000/keranjang`  
**Halaman checkout:** `http://localhost:3000/checkout`  
**Backend:** `http://127.0.0.1:8000`

## Hasil Pengujian

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Jumlah pembelian di bawah batas | 9 pcs tidak mendapat diskon. | Subtotal dan total Rp162.000; harga coret dan label diskon tidak muncul. | Pass | [B01](#b01-jumlah-sembilan-pcs-tanpa-diskon) |
| TC-02 | Jumlah pembelian tepat pada batas | 10 pcs mendapat diskon Rp18.000. | Subtotal Rp180.000, diskon Rp18.000, dan total Rp162.000. | Pass | [B02](#b02-jumlah-tepat-sepuluh-pcs) |
| TC-03 | Jumlah pembelian di atas batas | 11 pcs mendapat diskon Rp19.800. | Subtotal Rp198.000, diskon Rp19.800, total Rp178.200, dan harga satuan efektif Rp16.200. | Pass | [B03](#b03-jumlah-sebelas-pcs) |
| TC-04 | Jumlah dikurangi dari 10 menjadi 9 pcs | Diskon dan harga coret hilang; total dihitung ulang. | Total menjadi Rp162.000 tanpa diskon setelah jumlah dikurangi. | Pass | [B01](#b01-jumlah-sembilan-pcs-tanpa-diskon) |
| TC-05 | Potongan nominal | Potongan tetap Rp15.000 diterapkan pada 11 pcs. | Total Rp183.000; potongan tidak diperlakukan sebagai persentase. | Pass | [B04](#b04-potongan-nominal-lima-belas-ribu-rupiah) |
| TC-06 | Syarat minimum belanja | Di bawah Rp180.000 tidak mendapat diskon; tepat pada batas mendapat diskon. | Backend: 9 pcs tanpa diskon, sedangkan 10 dan 11 pcs mendapat diskon 10%. | Pass | [A01](#a01-hasil-pengujian-backend-otomatis) |
| TC-07 | Aturan diubah, dinonaktifkan, dan dihapus | Perhitungan mengikuti aturan terbaru. | Browser: aturan nonaktif menghasilkan total Rp198.000. API terisolasi: perubahan menjadi 20% menghasilkan diskon Rp39.600 untuk 11 pcs; penghapusan aturan menghilangkan diskon. | Pass | [B05](#b05-aturan-dinonaktifkan); [A01](#a01-hasil-pengujian-backend-otomatis) |
| TC-08 | Dua aturan berlaku bersamaan | Sistem memilih potongan terbesar tanpa menjumlahkan kedua diskon. | Dari diskon 10% senilai Rp19.800 dan potongan tetap Rp25.000, sistem memilih Rp25.000; total Rp173.000. | Pass | [B06](#b06-pemilihan-potongan-terbesar) |
| TC-09a | Promo di luar jadwal atau kuota habis | Promo yang belum mulai, sudah kedaluwarsa, atau kehabisan kuota tidak berlaku. | Sistem tidak menerapkan diskon pada ketiga kondisi. | Pass | [A01](#a01-hasil-pengujian-backend-otomatis) |
| TC-09b | Aktivasi promo terjadwal saat cache terisi | Promo berlaku saat mencapai `starts_at`. | Aktivasi gagal saat cache masih menyimpan hasil kosong. | Fail | [A01](#a01-hasil-pengujian-backend-otomatis), temuan F03 |
| TC-10 | Potongan melebihi subtotal | Total paling rendah Rp0 dan tidak menjadi negatif. | Potongan tetap Rp250.000 dibatasi menjadi Rp198.000; total Rp0. Backend juga memeriksa diskon 100%. | Pass | [B07](#b07-total-tidak-menjadi-negatif); [A01](#a01-hasil-pengujian-backend-otomatis) |
| TC-11a | Subtotal checkout dan penyimpanan potongan | Subtotal checkout sesuai dengan keranjang dan potongan tersimpan pada pesanan. | Subtotal di browser Rp178.200 sesuai keranjang. Tes backend dengan layanan pembayaran tiruan berhasil menyimpan potongan pada `orders` dan `order_items`. | Pass | [B09](#b09-subtotal-checkout-tetap-sesuai), [A01](#a01-hasil-pengujian-backend-otomatis) |
| TC-11b | Kalkulasi ongkir di checkout | Aplikasi menampilkan tarif untuk alamat dan layanan pengiriman yang dipilih. | Checkout menampilkan `Server Error` saat menghitung ongkir dan tombol **Bayar Sekarang** nonaktif. | Fail | [B08](#b08-kalkulasi-ongkir-menampilkan-kesalahan), temuan F04 |
| TC-12a | Validasi pembuatan aturan dan hak akses | Sistem menolak aturan baru yang tidak valid dan membatasi pengelolaan aturan ke admin. | Input pembuatan aturan yang tidak valid mendapat HTTP 422. Tamu mendapat HTTP 401 dan pembeli mendapat HTTP 403. | Pass | [A01](#a01-hasil-pengujian-backend-otomatis) |
| TC-12b | Validasi perubahan aturan | Perubahan yang menghasilkan aturan diskon tidak valid ditolak dengan HTTP 422. | Dua pembaruan yang menghasilkan diskon lebih dari 100% mendapat HTTP 200. | Fail | [A01](#a01-hasil-pengujian-backend-otomatis), temuan F01 dan F02 |

**Rekap skenario utama** — 15 pemeriksaan dengan **12 Pass dan 3 Fail**.

**Rekap backend otomatis** — 42 pengujian dan 205 assertions dengan **39 Pass dan 3 Fail**. Seluruh 13 tes bawaan lulus. Tes tambahan menghasilkan 26 Pass dan 3 Fail.

**Rekap browser** — **8 Pass dan 1 Fail** pada kalkulasi ongkir, dengan 9 screenshot bukti.

Backend memakai database SQLite `:memory:`, akun admin dan pembeli uji, serta layanan pembayaran tiruan. Pada B09, ongkir menunjukkan Rp0 setelah kalkulasi gagal. Syarat minimum belanja Rp180.000 dihitung per baris item atau varian dengan harga Rp18.000 per pcs.

## Temuan dan Tindak Lanjut

- **F01 — Pembaruan parsial menerima diskon lebih dari 100% (prioritas tinggi):** pada aturan `percentage` 10%, `PATCH /api/admin/discount-rules/{id}` dengan body `{"discount_value":150}` mendapat HTTP 200, padahal diharapkan HTTP 422. Tentukan tipe dari aturan tersimpan saat tipe tidak dikirim, lalu validasi nilai akhir sebelum disimpan. Periksa `UpdateDiscountRuleRequest.php` dan parameter route `id`.
- **F02 — Perubahan tipe tidak memvalidasi ulang nilai lama (prioritas tinggi):** aturan `fixed` Rp15.000 diubah melalui body `{"discount_type":"percentage"}` tanpa `discount_value`. API menerima HTTP 200, padahal nilai 15.000 tidak sah sebagai persentase dan seharusnya ditolak dengan HTTP 422. Gabungkan nilai tersimpan dengan input perubahan, kemudian validasi kombinasi tipe dan nilai akhirnya.
- **F03 — Promo terjadwal terlambat aktif saat cache terisi (prioritas sedang):** pada uji waktu terkontrol, cache diisi pukul 12.00 untuk promo yang mulai pukul 12.01. Perhitungan pukul 12.02 masih menghasilkan `has_discount=false`, padahal diharapkan `true`. Jalur cache lingkungan `local` diuji dengan penyimpanan array terisolasi. Sesuaikan masa cache dengan waktu mulai promo terdekat atau evaluasi aturan masa depan saat waktunya tiba; `DiscountService` saat pengujian menyimpan hasil query hingga 300 detik.
- **F04 — Kalkulasi ongkir menghambat checkout lokal:** tujuan Bandung 40135 dengan JNE REG menampilkan `Server Error` dan tombol Bayar Sekarang nonaktif. Log 15 November 2026 pukul 16.32 WIB mencatat `TypeError: Cannot assign null to property App\Services\RajaOngkirService::$apiKey of type string` pada `RajaOngkirService.php` baris 16. Lengkapi konfigurasi API key dan tangani konfigurasi kosong secara terkendali, lalu ulangi konsistensi total termasuk ongkir serta pembayaran pada lingkungan sandbox.

**Pengujian ulang:** perbaiki F01–F03 dan jalankan kembali 42 tes yang sama. Setelah F04 diselesaikan, ulangi alur keranjang, kalkulasi ongkir, dan pembayaran sandbox; periksa penyimpanan `discount_total` pada `orders` serta `discount_amount` pada `order_items`.

**Kondisi setelah pengujian menurut sumber:** aturan dasar produk 6 dikembalikan menjadi diskon 10% minimal 10 pcs dan aturan sementara dibersihkan. Keranjang kembali berisi 11 pcs dengan total Rp178.200 sebelum ongkir. Pengujian otomatis tidak membuat pesanan atau transaksi pada database pengguna. Kode aplikasi tidak diperbaiki selama kegiatan pengujian.

## Bukti Pengujian

### B01 Jumlah Sembilan Pcs Tanpa Diskon

TC-01 dan TC-04 lulus. Setelah jumlah dikurangi dari 10 menjadi 9 pcs, total Rp162.000 tanpa label diskon atau harga coret.

![B01 Sembilan pcs tanpa diskon setelah jumlah dikurangi dari sepuluh pcs](docs/PPL-18-05/B01_9_pcs_setelah_dikurangi.png)

### B02 Jumlah Tepat Sepuluh Pcs

TC-02 lulus. Harga sebelum diskon Rp180.000, potongan Rp18.000, dan total Rp162.000.

![B02 Sepuluh pcs mendapat diskon Rp18000 dengan total Rp162000](docs/PPL-18-05/B02_10_pcs.png)

### B03 Jumlah Sebelas Pcs

TC-03 lulus. Harga sebelum diskon Rp198.000, potongan Rp19.800, dan total Rp178.200.

![B03 Sebelas pcs mendapat diskon Rp19800 dengan total Rp178200](docs/PPL-18-05/B03_11_pcs.png)

### B04 Potongan Nominal Lima Belas Ribu Rupiah

TC-05 lulus. Potongan tetap Rp15.000 menghasilkan total Rp183.000 untuk 11 pcs.

![B04 Potongan tetap Rp15000 menghasilkan total Rp183000](docs/PPL-18-05/B04_potongan_nominal.png)

### B05 Aturan Dinonaktifkan

TC-07 lulus untuk kondisi nonaktif di browser. Total 11 pcs kembali menjadi Rp198.000 tanpa potongan.

![B05 Aturan nonaktif membuat total kembali Rp198000 tanpa diskon](docs/PPL-18-05/B05_aturan_nonaktif.png)

### B06 Pemilihan Potongan Terbesar

TC-08 lulus. Sistem memilih potongan tetap Rp25.000 dibandingkan 10% atau Rp19.800; total Rp173.000.

![B06 Sistem memilih diskon terbesar Rp25000 dengan total Rp173000](docs/PPL-18-05/B06_diskon_terbesar.png)

### B07 Total Tidak Menjadi Negatif

TC-10 lulus. Potongan tetap Rp250.000 dibatasi sebesar subtotal Rp198.000 dan total menjadi Rp0.

![B07 Potongan dibatasi subtotal sehingga total minimum Rp0](docs/PPL-18-05/B07_total_minimum_nol.png)

### B08 Kalkulasi Ongkir Menampilkan Kesalahan

TC-11b gagal. Kalkulasi ongkir tujuan Bandung dengan layanan JNE REG menampilkan `Server Error` sesuai temuan F04.

![B08 Kalkulasi ongkir tujuan Bandung dengan JNE REG menampilkan Server Error](docs/PPL-18-05/B08_checkout_ongkir_error.png)

### B09 Subtotal Checkout Tetap Sesuai

Subtotal setelah diskon Rp178.200 sesuai keranjang pada TC-11a. Kegagalan kalkulasi ongkir membuat tombol **Bayar Sekarang** nonaktif.

![B09 Subtotal checkout Rp178200 dan tombol Bayar Sekarang nonaktif](docs/PPL-18-05/B09_checkout_subtotal.png)

### A01 Hasil Pengujian Backend Otomatis

Catatan backend dalam laporan Word memuat 42 pengujian berikut. Rincian ini merupakan bukti tertulis pada sumber, bukan screenshot tambahan.

| No. | Nama pengujian sesuai sumber | Status |
| --- | --- | --- |
| 1 | guest cannot access admin discount rules | Pass |
| 2 | buyer cannot access admin discount rules | Pass |
| 3 | admin can list and create discount rules | Pass |
| 4 | cannot create percentage discount greater than 100 | Pass |
| 5 | admin can update and delete discount rule | Pass |
| 6 | discount service calculates automatic discount and best price | Pass |
| 7 | cart index returns automatic discount | Pass |
| 8 | checkout creates order with automatic discount deducted | Pass |
| 9 | discount rule respects time validity | Pass |
| 10 | discount rule respects max uses quota | Pass |
| 11 | authenticated user can validate promo code | Pass |
| 12 | admin can crud promo codes | Pass |
| 13 | admin can view discount usage logs | Pass |
| 14 | qa quantity boundary with data set "9 pcs di bawah batas" | Pass |
| 15 | qa quantity boundary with data set "10 pcs tepat batas" | Pass |
| 16 | qa quantity boundary with data set "11 pcs di atas batas" | Pass |
| 17 | qa reducing quantity removes discount | Pass |
| 18 | qa fixed discount is one flat amount | Pass |
| 19 | qa minimum amount boundary with data set "9 pcs di bawah batas" | Pass |
| 20 | qa minimum amount boundary with data set "10 pcs tepat batas" | Pass |
| 21 | qa minimum amount boundary with data set "11 pcs di atas batas" | Pass |
| 22 | qa disabled rule does not apply | Pass |
| 23 | qa edit rule recalculates discount | Pass |
| 24 | qa delete rule removes discount | Pass |
| 25 | qa best price chooses largest discount without stacking | Pass |
| 26 | qa unavailable rule does not apply with data set "belum mulai" | Pass |
| 27 | qa unavailable rule does not apply with data set "sudah kedaluwarsa" | Pass |
| 28 | qa unavailable rule does not apply with data set "kuota habis" | Pass |
| 29 | qa fixed discount cannot make total negative | Pass |
| 30 | qa one hundred percent discount makes total zero | Pass |
| 31 | qa invalid create payload is rejected with data set "nama kosong" | Pass |
| 32 | qa invalid create payload is rejected with data set "diskon 150 persen" | Pass |
| 33 | qa invalid create payload is rejected with data set "diskon negatif" | Pass |
| 34 | qa invalid create payload is rejected with data set "syarat negatif" | Pass |
| 35 | qa invalid create payload is rejected with data set "diskon nol" | Pass |
| 36 | qa invalid create payload is rejected with data set "kuota nol" | Pass |
| 37 | qa invalid create payload is rejected with data set "tanggal berakhir sebelum mulai" | Pass |
| 38 | qa guest cannot create rule | Pass |
| 39 | qa buyer cannot create rule | Pass |
| 40 | qa partial update percentage over 100 is rejected | Fail |
| 41 | qa switch to percentage revalidates existing value | Fail |
| 42 | qa scheduled rule starts with warm cache | Fail |

Cuplikan assertion yang dicatat pada sumber:

- **F01 dan F02:** `Expected response status code [422] but received 200. Failed asserting that 200 is identical to 422.`
- **F03:** `Diskon seharusnya aktif setelah starts_at meskipun cache sebelumnya kosong. Failed asserting that false is true.`
