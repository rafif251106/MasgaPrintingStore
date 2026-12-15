# Dokumentasi Scrum — Masga Print Store

Dokumentasi proses Scrum untuk proyek **Aplikasi E-Commerce Masga Printing (Masga Print Store)**, platform pemesanan stiker custom untuk UMKM Masga Printing. Dokumen ini merangkum stakeholder, user story, product backlog, sprint planning, sprint backlog, jadwal (Gantt), dan pemetaan implementasi yang ada saat ini di folder `fe-masga` dan `be-masga`.

## Ringkasan Proyek

| Item | Keterangan |
|---|---|
| Nama Proyek | Masga Print Store (Aplikasi E-Commerce Masga Printing) |
| Periode | 26 Okt 2026 – 30 Nov 2026 |
| Jumlah Sprint | 5 (Sprint 0 – Sprint 4) |
| Jumlah Modul | 7 |
| Jumlah Backlog Item | 20 |
| Jumlah User Story | 27 |
| Total Story Point | 103 SP |
| Jumlah Task Sprint Backlog | 113 |

## Daftar Isi

- [Tim & Peran](#tim--peran)
- [Stakeholder](#stakeholder)
- [Product Backlog](#product-backlog)
- [User Story](#user-story)
- [Sprint Planning](#sprint-planning)
- [Sprint Backlog](#sprint-backlog)
- [Jadwal (Gantt)](#jadwal-gantt)
- [Beban Kerja per Anggota Tim](#beban-kerja-per-anggota-tim)

## Tim & Peran

| Peran Scrum | Nama |
|---|---|
| Product Owner (Penjual / Pemilik UMKM) | Aga Renaldi |
| Development Team | Mohammad Jefri Yusuf, Moh. Rafif Zaki, Saiful Rijal, Moh. Ainur Ilyas Akbar, Moh Nashrun Yasir, M. Andhika Erdy Rabbani |

> Pembagian tugas pengembangan (UI/UX, backend, database, frontend, pengujian) ditetapkan per task pada [Sprint Backlog](#sprint-backlog).

## Stakeholder

### Aga Renaldi — Penjual (Pemilik UMKM / Product Owner)

- **Tujuan:** Memiliki platform e-commerce sendiri untuk mengelola pesanan stiker secara lebih terorganisir, tidak bergantung sepenuhnya pada Shopee, dan mengurangi beban administrasi manual yang selama ini dikerjakan berdua bersama istrinya.
- **Kepentingan:** Pengelolaan produk, pesanan, dan stok yang efisien; verifikasi pembayaran otomatis; perhitungan ongkos kirim otomatis; minimnya keterlibatan manual dalam operasional sehari-hari; data penjualan dan pelanggan yang mudah dipantau.

### Aisyah — Pembeli

- **Tujuan:** Dapat memesan produk stiker custom sesuai kebutuhan dengan mudah dan cepat, tanpa proses yang rumit atau harus berkomunikasi manual lewat chat untuk hal-hal teknis seperti kirim file desain.
- **Kepentingan:** Kemudahan menjelajah dan memilih varian produk; transparansi harga dan ongkos kirim sebelum membayar; proses checkout dan pembayaran yang praktis; kemampuan memantau status pesanan dan melacak pengiriman secara mandiri.

## Product Backlog

Product backlog dikelompokkan dalam **7 modul** dengan **20 backlog item**, mencakup seluruh 27 user story.

### Modul 1 - Autentikasi & Akun

| Kode | Backlog Item | Deskripsi |
|---|---|---|
| PPL-01 | Screen Login & Registrasi Pembeli | Halaman masuk/daftar pembeli, termasuk opsi login via akun Google. |
| PPL-02 | Screen Profil & Alamat Pembeli | Halaman untuk melihat dan mengubah data pribadi serta alamat pengiriman pembeli. |
| PPL-03 | Screen Login Admin | Halaman login khusus untuk penjual (admin), terpisah dari login pembeli. |

### Modul 2 - Katalog & Produk

| Kode | Backlog Item | Deskripsi |
|---|---|---|
| PPL-04 | Screen Beranda & Katalog Produk | Halaman utama yang menampilkan daftar produk, dapat diakses tanpa login. |
| PPL-05 | Screen Detail Produk, Pilihan Varian & Unggah Desain Custom | Halaman detail produk berisi harga per varian ukuran, pilihan jenis desain (template/custom), serta kolom unggah file desain saat memilih opsi custom. |
| PPL-06 | Screen Kelola Produk (Admin) | Halaman admin untuk menambah, mengubah, dan menghapus produk beserta harga, varian, dan stok. |

### Modul 3 - Keranjang, Checkout & Pembayaran

| Kode | Backlog Item | Deskripsi |
|---|---|---|
| PPL-07 | Screen Keranjang Belanja | Halaman untuk mengelola produk yang akan dibeli (ubah jumlah, hapus item). |
| PPL-08 | Screen Checkout, Catatan Pesanan & Ongkos Kirim | Halaman ringkasan pesanan dengan kolom catatan dan perhitungan ongkir otomatis berdasarkan jarak, berat, dan ukuran. |
| PPL-09 | Screen Pembayaran | Halaman pembayaran QRIS/VA (sandbox) beserta pembaruan status otomatis menjadi "Dikemas" setelah pembayaran terverifikasi. |

### Modul 4 - Manajemen Pesanan (Pembeli)

| Kode | Backlog Item | Deskripsi |
|---|---|---|
| PPL-10 | Screen Riwayat Pesanan | Halaman daftar pesanan pembeli beserta status ringkas (Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan). |
| PPL-11 | Screen Detail Pesanan Pembeli | Halaman detail satu pesanan berisi aksi batalkan pesanan (saat belum bayar), lihat nomor resi & lacak pengiriman, serta konfirmasi pesanan selesai. |
| PPL-12 | Sistem Notifikasi Email Pesanan | Pengiriman email otomatis ke pembeli setiap status pesanan berubah. |

### Modul 5 - Manajemen Pesanan (Penjual)

| Kode | Backlog Item | Deskripsi |
|---|---|---|
| PPL-13 | Screen Daftar Pesanan (Tab Status) | Halaman admin menampilkan pesanan per tab status beserta file desain, catatan pembeli, dan aksi tandai "Telah Diproses" / ubah status menjadi "Dikirim". |
| PPL-14 | Fitur Toko Libur | Pengaturan status toko agar tidak menerima pesanan baru sementara waktu. |
| PPL-15 | Sistem Notifikasi Pesanan Masuk | Notifikasi otomatis ke penjual setiap ada pesanan baru berstatus "Dikemas". |
| PPL-16 | Sistem Auto-Cancel Pesanan | Pembatalan otomatis pesanan yang belum dibayar lebih dari 24 jam. |

### Modul 6 - Rule-Based System (Stok & Diskon)

| Kode | Backlog Item | Deskripsi |
|---|---|---|
| PPL-17 | Sistem Peringatan Stok Menipis | Peringatan otomatis ke penjual saat stok produk berada di bawah ambang batas. |
| PPL-18 | Sistem Diskon Otomatis | Fitur bagi penjual mengatur rule diskon otomatis per produk. |

### Modul 7 - Dashboard & Pelanggan

| Kode | Backlog Item | Deskripsi |
|---|---|---|
| PPL-19 | Screen Dashboard Penjualan | Halaman ringkasan penjualan harian, produk terlaris/paling untung, dan grafik pendapatan. |
| PPL-20 | Screen Riwayat & Data Pelanggan | Halaman daftar pelanggan beserta riwayat transaksinya. |

## User Story

Prioritas: **Tinggi**, **Sedang**, **Rendah**. SP = Story Point.

Ringkasan: 27 user story · 103 SP · Tinggi 19, Sedang 7, Rendah 1.

### User Story Pembeli

| Kode | User Story | Kriteria Penerimaan | Prioritas | SP |
|---|---|---|---|---|
| PPL-01A | Sebagai pembeli, saya ingin login menggunakan akun Google sebagai salah satu opsi, agar proses masuk ke aplikasi praktis dan cepat. | Tombol "Login dengan Google" tersedia di samping login manual; akun otomatis terbuat saat pertama login; tidak minta data tambahan. | Tinggi | 3 |
| PPL-02A | Sebagai pembeli, saya ingin memiliki halaman profil untuk mengatur data pribadi termasuk alamat, agar data pengiriman saya selalu akurat dan mudah digunakan saat checkout. | Pembeli dapat melihat & mengubah data profil (nama, no. HP, alamat); alamat tersimpan otomatis terpilih saat checkout. | Tinggi | 3 |
| PPL-04A | Sebagai pembeli, saya ingin melihat katalog produk stiker sejak pertama kali membuka website, agar saya bisa menjelajahi dan memilih produk tanpa perlu login terlebih dahulu. | Halaman utama menampilkan katalog produk (foto/nama/harga) langsung tanpa login/register; bisa dicari/difilter sebagai tamu; login hanya diminta saat menambah ke keranjang/checkout. | Tinggi | 3 |
| PPL-05A | Sebagai pembeli, saya ingin melihat detail produk (varian ukuran yang tersedia beserta harganya), agar saya tahu pilihan yang tersedia sebelum memesan. | Semua varian ukuran dan jenis desain (template/custom) tampil; harga mengikuti varian ukuran yang dipilih, tidak berubah berdasarkan jenis desain. | Tinggi | 3 |
| PPL-05B | Sebagai pembeli, saya ingin memilih varian ukuran dan jenis desain (template atau custom) pada produk, agar pesanan saya sesuai kebutuhan. | Pembeli dapat memilih kombinasi varian ukuran dan jenis desain yang tersedia pada produk; saat memilih "template", sistem menampilkan contoh gambar untuk tiap pilihan desain; saat memilih "custom", kolom unggah file langsung ditampilkan pada halaman yang sama. | Tinggi | 3 |
| PPL-05C | Sebagai pembeli, saya ingin mengunggah file desain custom saya sendiri (drag & drop/tombol unggah), agar penjual langsung menerima file tanpa saya kirim via chat/email terpisah. | File tersimpan & tertaut ke pesanan; format jpg/png/pdf; ada batas ukuran file. | Tinggi | 5 |
| PPL-07A | Sebagai pembeli, saya ingin menambahkan produk ke keranjang belanja, agar saya bisa memesan beberapa produk sekaligus. | Produk+varian masuk keranjang; jumlah/subtotal bisa diubah/dihapus. | Tinggi | 3 |
| PPL-08A | Sebagai pembeli, saya ingin menuliskan catatan pesanan, agar penjual memahami detail pesanan saya. | Kolom catatan tersedia saat checkout; tampil di detail pesanan penjual. | Sedang | 2 |
| PPL-08B | Sebagai pembeli, saya ingin melihat ongkos kirim yang dihitung otomatis berdasarkan jarak, berat, dan ukuran paket saat checkout, agar saya tahu total biaya sebelum membayar. | Sistem menghitung ongkir otomatis berdasarkan alamat tujuan & berat/ukuran paket; hasil tampil di ringkasan checkout; perhitungan konsisten untuk kombinasi jarak & berat yang sama. | Tinggi | 5 |
| PPL-09A | Sebagai pembeli, saya ingin checkout dan membayar menggunakan QRIS atau virtual account bank, agar transaksi saya aman dan praktis. | Ringkasan pesanan+ongkir tampil; pembayaran via API sandbox (QRIS & VA) berhasil diproses. | Tinggi | 8 |
| PPL-10A | Sebagai pembeli, saya ingin melihat status pesanan saya, agar saya tahu progres pesanan. | Status mengikuti 5 tahap: Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan; seluruhnya terlihat di halaman riwayat pesanan pembeli. | Tinggi | 3 |
| PPL-11A | Sebagai pembeli, saya ingin dapat membatalkan pesanan selama belum dibayar, agar saya tidak terikat pada pesanan yang tidak jadi saya lanjutkan. | Tombol batal hanya muncul saat status "Belum Bayar"; status berubah jadi "Dibatalkan"; pesanan yang sudah dibayar tidak bisa dibatalkan sendiri oleh pembeli. | Tinggi | 3 |
| PPL-11B | Sebagai pembeli, saya ingin melacak status pengiriman menggunakan nomor resi, agar saya tahu posisi paket saya setelah dikirim ekspedisi. | Admin dapat menginput nomor resi saat pesanan berstatus "Dikirim"; pembeli dapat melihat nomor resi dan tautan pelacakan ekspedisi pada detail pesanannya. | Sedang | 3 |
| PPL-11C | Sebagai pembeli, saya ingin mengonfirmasi pesanan selesai setelah barang diterima, agar status pesanan saya diperbarui menjadi selesai. | Tombol konfirmasi aktif hanya setelah status "Dikirim"; status berubah jadi "Selesai". | Tinggi | 2 |
| PPL-12A | Sebagai pembeli, saya ingin menerima notifikasi email setiap status pesanan saya berubah, agar saya tidak perlu terus-menerus membuka aplikasi untuk memantau progres pesanan. | Email notifikasi terkirim otomatis setiap status berubah (Dikemas, Dikirim, Selesai, Dibatalkan); email berisi nomor pesanan, status terbaru, dan tautan ke halaman detail pesanan. | Sedang | 3 |

### User Story Penjual

| Kode | User Story | Kriteria Penerimaan | Prioritas | SP |
|---|---|---|---|---|
| PPL-03A | Sebagai penjual (admin), saya ingin login ke panel admin yang terpisah dari login pembeli, agar pengelolaan toko tidak tercampur dengan akun pembeli dan lebih aman. | Ada halaman login khusus admin, berbeda dari login pembeli; hanya akun berhak admin yang bisa masuk; fitur kelola produk/pesanan/dashboard hanya diakses dari panel admin. | Tinggi | 5 |
| PPL-06A | Sebagai penjual, saya ingin menambah, mengubah, dan menghapus produk beserta harga, varian, dan stok, agar katalog toko saya selalu sesuai dengan produk yang tersedia. | CRUD produk berfungsi penuh; perubahan harga/stok langsung terlihat di katalog. | Tinggi | 5 |
| PPL-09B | Sebagai penjual, saya ingin status pesanan otomatis berubah dari "Belum Bayar" menjadi "Dikemas" setelah pembayaran terverifikasi, agar saya tidak perlu mengecek status pembayaran secara manual. | Perubahan status terjadi otomatis begitu pembayaran terverifikasi lewat API pembayaran; tanpa aksi manual penjual. | Tinggi | 5 |
| PPL-13A | Sebagai penjual, saya ingin melihat daftar pesanan berdasarkan tab status (Belum Bayar, Perlu Dikirim, Dikirim, Selesai, Pembatalan) beserta file desain pembeli, agar saya dapat langsung mengerjakan layout, cetak, dan cutting tanpa membuka email/chat terpisah. | Tab "Perlu Dikirim" menampilkan sub-filter Perlu Diproses dan Telah Diproses sebagai penanda internal (bukan status pesanan tersendiri - status inti tetap "Dikemas" sampai benar-benar berubah menjadi "Dikirim"); setiap pesanan menampilkan file desain, catatan, dan varian. | Tinggi | 5 |
| PPL-13B | Sebagai penjual, saya ingin menandai pesanan sebagai "Telah Diproses" lalu mengubah statusnya menjadi "Dikirim", agar pembeli dapat memantau progres pesanannya. | Penandaan "Telah Diproses" hanya mengubah tampilan filter di sisi penjual (tidak mengubah status inti pesanan); status pesanan berubah menjadi "Dikirim" saat penjual menekan aksi "Kirim Pesanan"; perubahan langsung terlihat di sisi pembeli. | Tinggi | 3 |
| PPL-14A | Sebagai penjual, saya ingin mengatur status toko menjadi libur, agar saya tidak menerima pesanan baru saat semua mitra cetak sedang tidak bisa menerima order. | Saat mode libur aktif, pembeli tidak bisa checkout & melihat notifikasi toko libur. | Sedang | 2 |
| PPL-15A | Sebagai penjual, saya ingin menerima notifikasi pesanan masuk, agar saya segera mengetahui dan memproses pesanan baru. | Notifikasi terkirim otomatis setiap pesanan berpindah ke status "Dikemas" (pembayaran terverifikasi). | Sedang | 3 |
| PPL-16A | Sebagai penjual, saya ingin sistem otomatis membatalkan pesanan yang belum dibayar lebih dari 24 jam, agar stok dan slot pesanan tidak tertahan oleh pesanan yang tidak dilanjutkan pembeli. | Sistem memeriksa pesanan "Belum Bayar" secara berkala; otomatis berubah ke "Dibatalkan" jika melewati 24 jam tanpa pembayaran; masuk ke tab "Pembatalan" penjual. | Tinggi | 5 |
| PPL-17A | Sebagai penjual, saya ingin sistem otomatis memunculkan peringatan "segera restok" ketika stok suatu produk di bawah ambang batas yang saya tentukan, agar saya bisa segera menghubungi mitra digital printing sebelum stok habis. | Penjual bisa atur ambang batas stok per produk; sistem cek stok tiap ada pesanan masuk; peringatan otomatis muncul di dashboard/notifikasi saat stok ≤ ambang batas. | Tinggi | 5 |
| PPL-18A | Sebagai penjual, saya ingin mengatur aturan diskon otomatis untuk tiap produk, agar sistem dapat memberi diskon secara otomatis tanpa saya ubah manual. | Penjual atur rule diskon per produk (kondisi + nominal/persen); sistem terapkan diskon otomatis saat kondisi rule terpenuhi; harga coret tampil otomatis. | Sedang | 5 |
| PPL-19A | Sebagai penjual, saya ingin melihat dashboard penjualan hari ini, produk terlaris, produk paling untung, dan grafik pendapatan, agar saya dapat mengetahui produk mana yang perlu difokuskan. | Dashboard menampilkan total penjualan harian, ranking produk terlaris & paling untung, grafik pendapatan mingguan. | Sedang | 5 |
| PPL-20A | Sebagai penjual, saya ingin melihat riwayat dan data pelanggan yang pernah berbelanja, agar saya dapat mengenali pelanggan tetap dan melayani mereka dengan lebih baik. | Admin dapat melihat daftar pelanggan beserta jumlah transaksi dan riwayat pesanannya; data kontak dasar pelanggan terlihat tanpa mengubah data milik pelanggan. | Rendah | 3 |

## Pemetaan Implementasi Saat Ini

Pemetaan berikut merujuk pada halaman Frontend dan controller/service Backend yang tersedia di repository saat ini. Nilai estimasi, periode, dan pembagian task tetap mengikuti catatan perencanaan pada Sprint Backlog.

| Backlog | Frontend | Backend utama |
|---|---|---|
| PPL-01 — Login & registrasi pembeli | `fe-masga/src/app/login`, `fe-masga/src/app/daftar`, `fe-masga/src/components/auth` | `AuthController`, `PasswordResetController` |
| PPL-02 — Profil & alamat pembeli | `fe-masga/src/app/profil`, `fe-masga/src/features/account` | `ProfileController`, `AddressController` |
| PPL-03 — Login admin | `fe-masga/src/app/officemsga/login` | `AuthController::adminLogin`, `EnsureUserIsAdmin` |
| PPL-04 — Beranda & katalog | `fe-masga/src/app/page.tsx`, `fe-masga/src/components/catalog`, `fe-masga/src/services/productService.ts` | `HomeController`, `ProductController` (API kategori dan katalog publik) |
| PPL-05 — Detail produk & unggah desain | `fe-masga/src/app/produk/[id]`, `fe-masga/src/features/product` | `ProductController`, `DesignFileController` |
| PPL-06 — Kelola produk admin | `fe-masga/src/app/officemsga/produk`, `fe-masga/src/components/admin` | `Admin\ProductController`, `Admin\CategoryController` |
| PPL-07 — Keranjang | `fe-masga/src/app/keranjang`, `fe-masga/src/services/cartService.ts` | `CartController` |
| PPL-08 — Checkout & ongkos kirim | `fe-masga/src/app/checkout`, `fe-masga/src/features/checkout` | `CheckoutController`, `RajaOngkirService` |
| PPL-09 — Pembayaran | `fe-masga/src/app/pembayaran/[orderId]`, `fe-masga/src/features/payment` | `PaymentController`, `MidtransService` |
| PPL-10 — Riwayat pesanan pembeli | `fe-masga/src/app/pesanan` | `OrderHistoryController` |
| PPL-11 — Detail pesanan pembeli | `fe-masga/src/app/pesanan/[id]`, `fe-masga/src/features/order-detail` | `OrderHistoryController`, `CheckoutController` (pembatalan dan penyelesaian pesanan) |
| PPL-12 — Notifikasi pesanan pembeli | Email dikirim oleh Backend; API notifikasi pembeli tersedia | `OrderNotificationService`, `SendOrderEmailJob`, mailables, `NotificationController` |
| PPL-13 — Daftar pesanan admin | `fe-masga/src/app/officemsga/pesanan` | `Admin\OrderController` |
| PPL-14 — Toko libur | `fe-masga/src/app/officemsga/pengaturan-toko`, `fe-masga/src/services/storeHolidayService.ts` | `Admin\StoreHolidayController`, `StoreHolidayService`, `EnsureStoreIsOpen` |
| PPL-15 — Notifikasi pesanan masuk & email admin | `fe-masga/src/app/officemsga/email`, `fe-masga/src/components/admin/AdminSidebar.tsx` | `Admin\NotificationController`, `OrderNotificationService`, `SendOrderEmailJob` |
| PPL-16 — Auto-cancel pesanan | Pengaturan batas waktu di `fe-masga/src/app/officemsga/pengaturan-toko` | `Admin\OrderController`, `CancelExpiredOrdersCommand` |
| PPL-17 — Peringatan stok | `fe-masga/src/app/officemsga/peringatan-stok`, `fe-masga/src/services/stockAlertService.ts` | `Admin\StockAlertController`, `StockAlertService` |
| PPL-18 — Diskon otomatis | `fe-masga/src/app/officemsga/diskon`, `fe-masga/src/services/adminDiscountService.ts` | `Admin\DiscountRuleController`, `DiscountService`; API kode promo juga tersedia di Backend |
| PPL-19 — Dashboard & laporan penjualan | `fe-masga/src/app/officemsga`, `fe-masga/src/app/officemsga/laporan` | `Admin\SalesDashboardController` |
| PPL-20 — Data & riwayat pelanggan | `fe-masga/src/app/officemsga/pelanggan`, `fe-masga/src/services/adminCustomerService.ts` | `Admin\CustomerController` |

Katalog pada Frontend saat ini mengambil kategori dan produk melalui API Backend; tidak menggunakan fallback katalog statis. Pengelolaan promo code tersedia sebagai API Backend, sedangkan halaman admin diskon yang ada saat ini mengelola aturan diskon otomatis.

## Sprint Planning

### Ringkasan Sprint

| Sprint | Fokus | Periode | Modul | User Story | SP | Task | Total Durasi (hari-orang) |
|---|---|---|---|---|---|---|---|
| Sprint 0 | Persiapan Proyek | 26 Okt 2026 – 1 Nov 2026 | – | – | – | 7 | 7 |
| Sprint 1 | Fondasi: Autentikasi & Katalog Produk | 2 Nov 2026 – 8 Nov 2026 | M1, M2 | 8 | 30 | 33 | 38 |
| Sprint 2 | Transaksi & Rule-Based System | 9 Nov 2026 – 15 Nov 2026 | M3, M6 | 7 | 33 | 26 | 35 |
| Sprint 3 | Manajemen Pesanan: Pembeli & Penjual | 16 Nov 2026 – 22 Nov 2026 | M4, M5 | 10 | 32 | 30 | 38 |
| Sprint 4 | Dashboard, Penyempurnaan & Luaran Proyek | 23 Nov 2026 – 30 Nov 2026 | M7 | 2 | 8 | 17 | 32 |

### Cakupan per Sprint

**Sprint 1 — Fondasi: Autentikasi & Katalog Produk**

- Modul 1 - Autentikasi & Akun: PPL-01 Screen Login & Registrasi Pembeli, PPL-02 Screen Profil & Alamat Pembeli, PPL-03 Screen Login Admin
- Modul 2 - Katalog & Produk: PPL-04 Screen Beranda & Katalog Produk, PPL-05 Screen Detail Produk, Pilihan Varian & Unggah Desain Custom, PPL-06 Screen Kelola Produk (Admin)

**Sprint 2 — Transaksi & Rule-Based System**

- Modul 3 - Keranjang, Checkout & Pembayaran: PPL-07 Screen Keranjang Belanja, PPL-08 Screen Checkout, Catatan Pesanan & Ongkos Kirim, PPL-09 Screen Pembayaran
- Modul 6 - Rule-Based System (Stok & Diskon): PPL-17 Sistem Peringatan Stok Menipis, PPL-18 Sistem Diskon Otomatis

**Sprint 3 — Manajemen Pesanan: Pembeli & Penjual**

- Modul 4 - Manajemen Pesanan (Pembeli): PPL-10 Screen Riwayat Pesanan, PPL-11 Screen Detail Pesanan Pembeli, PPL-12 Sistem Notifikasi Email Pesanan
- Modul 5 - Manajemen Pesanan (Penjual): PPL-13 Screen Daftar Pesanan (Tab Status), PPL-14 Fitur Toko Libur, PPL-15 Sistem Notifikasi Pesanan Masuk, PPL-16 Sistem Auto-Cancel Pesanan

**Sprint 4 — Dashboard, Penyempurnaan & Luaran Proyek**

- Modul 7 - Dashboard & Pelanggan: PPL-19 Screen Dashboard Penjualan, PPL-20 Screen Riwayat & Data Pelanggan

**Pola pemecahan task:** setiap backlog item bertipe *Screen* dipecah menjadi 5 task — (1) Mendesain UI/UX, (2) Mengembangkan Backend & API, (3) Mengintegrasikan Database, (4) Mengembangkan Frontend, dan (5) Menguji. Backlog item bertipe *Sistem* (notifikasi, auto-cancel) dipecah menjadi Backend & API, Integrasi Database, dan Pengujian. Setiap sprint ditutup dengan task *Code Review, Integrasi & Sprint Review*.

## Sprint Backlog

### Sprint 0 - Persiapan Proyek

- **Periode:** 26 Okt 2026 – 1 Nov 2026
- **Jumlah task:** 7

| No | WBS | Kode | Pekerjaan | Prioritas | Durasi (hari) | Mulai | Selesai | PIC |
|---|---|---|---|---|---|---|---|---|
| 1 | – | PPL-00-01 | Mencari dan menghubungi mitra UMKM | – | 1 | 26 Okt 2026 | 26 Okt 2026 | Mohammad Jefri Yusuf |
| 2 | – | PPL-00-02 | Wawancara stakeholder | – | 1 | 27 Okt 2026 | 27 Okt 2026 | Mohammad Jefri Yusuf, Moh. Rafif Zaki, Saiful Rijal, Moh. Ainur Ilyas Akbar |
| 3 | – | PPL-00-03 | Analisis kebutuhan sistem | – | 1 | 28 Okt 2026 | 28 Okt 2026 | Mohammad Jefri Yusuf |
| 4 | – | PPL-00-04 | Penyusunan product backlog | – | 1 | 29 Okt 2026 | 29 Okt 2026 | Mohammad Jefri Yusuf |
| 5 | – | PPL-00-05 | Perencanaan dan pembagian tugas | – | 1 | 30 Okt 2026 | 30 Okt 2026 | Seluruh Tim |
| 6 | – | PPL-00-06 | Persiapan project tools | – | 1 | 31 Okt 2026 | 31 Okt 2026 | Moh. Rafif Zaki |
| 7 | – | PPL-00-07 | Integrasi project tools | – | 1 | 1 Nov 2026 | 1 Nov 2026 | Moh. Rafif Zaki |

### Sprint 1 - Fondasi: Autentikasi & Katalog Produk

- **Periode:** 2 Nov 2026 – 8 Nov 2026
- **Komitmen:** 8 user story (30 SP)
- **Jumlah task:** 33

| No | WBS | Kode | Pekerjaan | Prioritas | Durasi (hari) | Mulai | Selesai | PIC |
|---|---|---|---|---|---|---|---|---|
| 8 | – | PPL-00-08 | Pembuatan ERD & Skema Database | Tinggi | 1 | 2 Nov 2026 | 2 Nov 2026 | Saiful Rijal, Moh. Rafif Zaki |
| 9 | – | PPL-00-09 | Pembuatan Wireframe & Penentuan Elemen Desain | Tinggi | 1 | 2 Nov 2026 | 2 Nov 2026 | Moh Nashrun Yasir |
| 10 | 1.1.1.1 | PPL-01-01 | Mendesain UI/UX Login & Registrasi Pembeli | Tinggi | 1 | 3 Nov 2026 | 3 Nov 2026 | Moh Nashrun Yasir |
| 11 | 1.1.1.2 | PPL-01-02 | Mengembangkan Backend & API Login & Registrasi Pembeli | Tinggi | 1 | 3 Nov 2026 | 3 Nov 2026 | Saiful Rijal |
| 12 | 1.1.1.3 | PPL-01-03 | Mengintegrasikan Database Login & Registrasi Pembeli | Tinggi | 1 | 4 Nov 2026 | 4 Nov 2026 | Saiful Rijal |
| 13 | 1.1.1.4 | PPL-01-04 | Mengembangkan Frontend Login & Registrasi Pembeli | Tinggi | 1 | 4 Nov 2026 | 4 Nov 2026 | Mohammad Jefri Yusuf |
| 14 | 1.1.1.5 | PPL-01-05 | Menguji Login & Registrasi Pembeli | Tinggi | 1 | 5 Nov 2026 | 5 Nov 2026 | M. Andhika Erdy Rabbani |
| 15 | 1.1.2.1 | PPL-02-01 | Mendesain UI/UX Profil & Alamat Pembeli | Tinggi | 1 | 4 Nov 2026 | 4 Nov 2026 | Moh Nashrun Yasir |
| 16 | 1.1.2.2 | PPL-02-02 | Mengembangkan Backend & API Profil & Alamat Pembeli | Tinggi | 1 | 4 Nov 2026 | 4 Nov 2026 | Moh. Rafif Zaki |
| 17 | 1.1.2.3 | PPL-02-03 | Mengintegrasikan Database Profil & Alamat Pembeli | Tinggi | 1 | 6 Nov 2026 | 6 Nov 2026 | Moh. Rafif Zaki |
| 18 | 1.1.2.4 | PPL-02-04 | Mengembangkan Frontend Profil & Alamat Pembeli | Tinggi | 1 | 5 Nov 2026 | 5 Nov 2026 | Moh Nashrun Yasir |
| 19 | 1.1.2.5 | PPL-02-05 | Menguji Profil & Alamat Pembeli | Tinggi | 1 | 7 Nov 2026 | 7 Nov 2026 | M. Andhika Erdy Rabbani |
| 20 | 1.1.3.1 | PPL-03-01 | Mendesain UI/UX Login Admin | Tinggi | 1 | 3 Nov 2026 | 3 Nov 2026 | Moh Nashrun Yasir |
| 21 | 1.1.3.2 | PPL-03-02 | Mengembangkan Backend & API Login Admin | Tinggi | 1 | 3 Nov 2026 | 3 Nov 2026 | Saiful Rijal |
| 22 | 1.1.3.3 | PPL-03-03 | Mengintegrasikan Database Login Admin | Tinggi | 1 | 4 Nov 2026 | 4 Nov 2026 | Saiful Rijal |
| 23 | 1.1.3.4 | PPL-03-04 | Mengembangkan Frontend Login Admin | Tinggi | 1 | 5 Nov 2026 | 5 Nov 2026 | Mohammad Jefri Yusuf |
| 24 | 1.1.3.5 | PPL-03-05 | Menguji Login Admin | Tinggi | 1 | 6 Nov 2026 | 6 Nov 2026 | M. Andhika Erdy Rabbani |
| 25 | 1.2.1.1 | PPL-04-01 | Mendesain UI/UX Beranda & Katalog Produk | Tinggi | 1 | 5 Nov 2026 | 5 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 26 | 1.2.1.2 | PPL-04-02 | Mengembangkan Backend & API Beranda & Katalog Produk | Tinggi | 1 | 5 Nov 2026 | 5 Nov 2026 | Saiful Rijal |
| 27 | 1.2.1.3 | PPL-04-03 | Mengintegrasikan Database Beranda & Katalog Produk | Tinggi | 1 | 7 Nov 2026 | 7 Nov 2026 | Saiful Rijal |
| 28 | 1.2.1.4 | PPL-04-04 | Mengembangkan Frontend Beranda & Katalog Produk | Tinggi | 2 | 06-Nov-2026 | 07-Nov-2026 | Mohammad Jefri Yusuf |
| 29 | 1.2.1.5 | PPL-04-05 | Menguji Beranda & Katalog Produk | Tinggi | 1 | 8 Nov 2026 | 8 Nov 2026 | Moh. Rafif Zaki |
| 30 | 1.2.2.1 | PPL-05-01 | Mendesain UI/UX Detail Produk, Varian & Unggah Desain | Tinggi | 1 | 4 Nov 2026 | 4 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 31 | 1.2.2.2 | PPL-05-02 | Mengembangkan Backend & API Detail Produk, Varian & Unggah Desain | Tinggi | 2 | 5 Nov 2026 | 6 Nov 2026 | Saiful Rijal |
| 32 | 1.2.2.3 | PPL-05-03 | Mengintegrasikan Database Detail Produk, Varian & Unggah Desain | Tinggi | 2 | 7 Nov 2026 | 7 Nov 2026 | Saiful Rijal |
| 33 | 1.2.2.4 | PPL-05-04 | Mengembangkan Frontend Detail Produk, Varian & Unggah Desain | Tinggi | 2 | 6 Nov 2026 | 6 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 34 | 1.2.2.5 | PPL-05-05 | Menguji Detail Produk, Varian & Unggah Desain | Tinggi | 1 | 8 Nov 2026 | 8 Nov 2026 | Moh. Rafif Zaki |
| 35 | 1.2.3.1 | PPL-06-01 | Mendesain UI/UX Kelola Produk (Admin) | Tinggi | 2 | 3 Nov 2026 | 4 Nov 2026 | Moh Nashrun Yasir |
| 36 | 1.2.3.2 | PPL-06-02 | Mengembangkan Backend & API Kelola Produk (Admin) | Tinggi | 1 | 5 Nov 2026 | 5 Nov 2026 | Saiful Rijal |
| 37 | 1.2.3.3 | PPL-06-03 | Mengintegrasikan Database Kelola Produk (Admin) | Tinggi | 1 | 7 Nov 2026 | 7 Nov 2026 | Saiful Rijal |
| 38 | 1.2.3.4 | PPL-06-04 | Mengembangkan Frontend Kelola Produk (Admin) | Tinggi | 1 | 6 Nov 2026 | 6 Nov 2026 | Mohammad Jefri Yusuf |
| 39 | 1.2.3.5 | PPL-06-05 | Menguji Kelola Produk (Admin) | Tinggi | 1 | 8 Nov 2026 | 8 Nov 2026 | Moh. Rafif Zaki |
| 40 | – | PPL-00-10 | Code Review, Integrasi & Sprint Review Sprint 1 | – | 1 | 8 Nov 2026 | 8 Nov 2026 | Seluruh Tim |

#### Rincian Pelaksanaan Task: PPL-04-04 — Mengembangkan Frontend Beranda & Katalog Produk

- **Kode & WBS:** PPL-04-04 / 1.2.1.4
- **Modul:** Modul 2 — Katalog & Produk
- **User Story Induk:** PPL-04A (3 SP)
- **PIC:** Mohammad Jefri Yusuf
- **Jadwal Pelaksanaan:** 06 Nov 2026 – 07 Nov 2026 (Durasi: 2 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan antarmuka pengguna (Frontend) untuk halaman Beranda dan Katalog Produk platform e-commerce Masga Print Store berbasis Next.js App Router, React 19, TypeScript, dan Tailwind CSS v4. Tampilan dirancang bersih, modern, dan ramah pengguna sesuai identitas UMKM Masga Printing tanpa elemen generik/AI slop.

##### Kriteria Penerimaan & Status Implementasi
1. **Aksesibilitas Tamu (Guest-Friendly):** Halaman Beranda (`/`) dan seluruh katalog dapat diakses langsung tanpa kewajiban login maupun registrasi akun. *(Status: Terpenuhi)*
2. **Pencarian Real-Time:** Pengunjung dapat mencari stiker melalui search bar navbar atau query URL (`/?q=...`), hasil katalog tersaring secara otomatis. *(Status: Terpenuhi)*
3. **Filter Kategori & Urutan:** Tersedia tombol pill kategori (*Semua, Stiker Die Cut, Stiker Label, Stiker Vinyl, Label Kemasan, Lainnya*) serta dropdown sorting (*Terpopuler, Terbaru, Harga Terendah, Harga Tertinggi*). *(Status: Terpenuhi)*
4. **Proteksi Aksi Transaksi:** Klik tombol keranjang oleh tamu memicu pengalihan ke `/login?redirect=/` untuk login terlebih dahulu sebelum menambahkan barang. *(Status: Terpenuhi)*
5. **UI States Lengkap:** Dilengkapi skeleton loading animasi pulse, state error ramah pengguna, dan empty state *"Produk tidak ditemukan"* dengan tombol reset filter. *(Status: Terpenuhi)*
6. **Desain Bersih & Autentik (Bebas AI Slop):** Visual produk menampilkan karakteristik stiker fisik profesional (garis potong die-cut putih timbul, drop shadow realistis, badge varian proporsional), layout katalog mengalir rapi tanpa nesting card berlebihan, dan hero carousel interaktif 3 slide. *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/page.tsx` — Beranda utama & controller filter katalog.
- `src/components/catalog/HeroCarousel.tsx` — Hero slider 3 banner dengan kolase stiker Masga Printing.
- `src/components/catalog/CategoryChips.tsx` — Bar kategori pill dan dropdown pengurutan.
- `src/components/catalog/ProductCard.tsx` — Kartu stiker dengan preview visual presisi, harga Rupiah, dan tombol keranjang.
- `src/services/productService.ts` — Lapisan service untuk mengambil kategori, daftar, dan detail produk dari API Backend.

#### Rincian Pelaksanaan Task: PPL-06-04 — Mengembangkan Frontend Kelola Produk (Admin)

- **Kode & WBS:** PPL-06-04 / 1.2.3.4
- **Modul:** Modul 2 — Katalog & Produk
- **User Story Induk:** PPL-06A (5 SP)
- **PIC:** Mohammad Jefri Yusuf
- **Jadwal Pelaksanaan:** 06 Nov 2026 – 06 Nov 2026 (Durasi: 1 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan antarmuka pengguna halaman Kelola Produk Admin (`/officemsga/produk`) untuk penjual (pemilik UMKM Masga Printing) agar dapat mengelola seluruh katalog produk stiker, mengatur varian ukuran, memperbarui harga jual dan harga modal, serta memantau kuantitas stok bahan cetak.

##### Kriteria Penerimaan & Status Implementasi
1. **CRUD Produk Lengkap:** Penjual dapat melihat daftar seluruh produk, menambahkan produk baru, mengedit data produk yang ada, dan menghapus produk dari katalog. *(Status: Terpenuhi)*
2. **Pengelolaan Multi-Varian Dinamis:** Setiap produk mendukung banyak varian ukuran stiker secara dinamis (input label ukuran, dimensi mm, berat gram, harga jual, harga pokok/modal, kuantitas stok, serta kalkulasi otomatis margin keuntungan). *(Status: Terpenuhi)*
3. **Peringatan Stok Menipis (*Low Stock Warning*):** Menampilkan filter cepat dan penanda visual berkedip lembut jika ada varian produk yang stoknya berada di bawah ambang batas (*threshold*). *(Status: Terpenuhi)*
4. **Quick Toggle Status Aktif/Nonaktif:** Tombol switch interaktif pada tabel untuk menayangkan atau menyembunyikan produk dari katalog pembeli secara instan (`PATCH /api/admin/products/{id}/toggle-active`). *(Status: Terpenuhi)*
5. **Pencarian, Filter Kategori, & Pengurutan:** Dilengkapi pencarian kata kunci live, dropdown kategori, filter status, dan sorting berdasarkan harga, nama, serta jumlah stok. *(Status: Terpenuhi)*
6. **Proteksi Route Guard Admin:** Rute `/officemsga/produk` diproteksi penuh oleh auth guard; pengakses tanpa hak admin diarahkan ke `/officemsga/login`. *(Status: Terpenuhi)*
7. **Integrasi Kontrak API Backend:** Mengikuti spesifikasi endpoint RESTful `AdminProductController` pada backend `be-masga` tanpa modifikasi file backend apapun. *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/officemsga/produk/page.tsx` — Halaman utama manajemen katalog produk admin.
- `src/components/admin/AdminSidebar.tsx` — Navigasi panel admin dan menu notifikasi pesanan masuk.
- `src/components/admin/ProductFormModal.tsx` — Modal pop-up formulir tambah dan edit produk beserta varian dinamis.
- `src/components/admin/CategoryFormModal.tsx` — Modal tambah dan edit kategori produk.
- `src/services/adminProductService.ts` — Service API kelola produk admin (CRUD, stats, categories, toggle-active).
- `src/types/adminProduct.ts` — Definisi tipe data TypeScript modul produk admin.

### Sprint 2 - Transaksi & Rule-Based System

- **Periode:** 9 Nov 2026 – 15 Nov 2026
- **Komitmen:** 7 user story (33 SP)
- **Jumlah task:** 26

| No | WBS | Kode | Pekerjaan | Prioritas | Durasi (hari) | Mulai | Selesai | PIC |
|---|---|---|---|---|---|---|---|---|
| 41 | 1.3.1.1 | PPL-07-01 | Mendesain UI/UX Keranjang Belanja | Tinggi | 1 | 9 Nov 2026 | 9 Nov 2026 | Moh Nashrun Yasir |
| 42 | 1.3.1.2 | PPL-07-02 | Mengembangkan Backend & API Keranjang Belanja | Tinggi | 1 | 9 Nov 2026 | 9 Nov 2026 | Saiful Rijal |
| 43 | 1.3.1.3 | PPL-07-03 | Mengembangkan Frontend Keranjang Belanja | Tinggi | 1 | 10 Nov 2026 | 10 Nov 2026 | Mohammad Jefri Yusuf |
| 44 | 1.3.1.4 | PPL-07-04 | Mengintegrasikan Database Keranjang Belanja | Tinggi | 1 | 10 Nov 2026 | 10 Nov 2026 | Saiful Rijal |
| 45 | 1.3.1.5 | PPL-07-05 | Menguji Keranjang Belanja | Tinggi | 1 | 11 Nov 2026 | 11 Nov 2026 | M. Andhika Erdy Rabbani |
| 46 | 1.3.2.1 | PPL-08-01 | Mendesain UI/UX Checkout, Catatan & Ongkos Kirim | Tinggi | 2 | 9 Nov 2026 | 10 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 47 | 1.3.2.2 | PPL-08-02 | Mengembangkan Backend & API Checkout, Catatan & Ongkos Kirim | Tinggi | 2 | 9 Nov 2026 | 10 Nov 2026 | Saiful Rijal |
| 48 | 1.3.2.3 | PPL-08-03 | Mengembangkan Frontend Checkout, Catatan & Ongkos Kirim | Tinggi | 2 | 11 Nov 2026 | 12 Nov 2026 | Mohammad Jefri Yusuf |
| 49 | 1.3.2.4 | PPL-08-04 | Mengintegrasikan Database Checkout, Catatan & Ongkos Kirim | Tinggi | 1 | 11 Nov 2026 | 11 Nov 2026 | Saiful Rijal |
| 50 | 1.3.2.5 | PPL-08-05 | Menguji Checkout, Catatan & Ongkos Kirim | Tinggi | 1 | 13 Nov 2026 | 13 Nov 2026 | Moh. Rafif Zaki |
| 51 | 1.3.3.1 | PPL-09-01 | Mendesain UI/UX Pembayaran | Tinggi | 2 | 10 Nov 2026 | 11 Nov 2026 | Moh Nashrun Yasir |
| 52 | 1.3.3.2 | PPL-09-02 | Mengembangkan Backend & API Pembayaran | Tinggi | 1 | 10 Nov 2026 | 10 Nov 2026 | Saiful Rijal |
| 53 | 1.3.3.3 | PPL-09-03 | Mengembangkan Frontend Pembayaran | Tinggi | 2 | 12 Nov 2026 | 13 Nov 2026 | Mohammad Jefri Yusuf |
| 54 | 1.3.3.4 | PPL-09-04 | Mengintegrasikan Database Pembayaran | Tinggi | 1 | 12 Nov 2026 | 12 Nov 2026 | Saiful Rijal |
| 55 | 1.3.3.5 | PPL-09-05 | Menguji Pembayaran | Tinggi | 1 | 14 Nov 2026 | 14 Nov 2026 | Moh. Rafif Zaki |
| 56 | 1.6.1.1 | PPL-17-01 | Mendesain UI/UX Peringatan Stok Menipis | Tinggi | 1 | 11 Nov 2026 | 11 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 57 | 1.6.1.2 | PPL-17-02 | Mengembangkan Backend & API Peringatan Stok Menipis | Tinggi | 2 | 11 Nov 2026 | 12 Nov 2026 | Saiful Rijal |
| 58 | 1.6.1.3 | PPL-17-03 | Mengembangkan Frontend Peringatan Stok Menipis | Tinggi | 2 | 12 Nov 2026 | 13 Nov 2026 | Mohammad Jefri Yusuf |
| 59 | 1.6.1.4 | PPL-17-04 | Mengintegrasikan Database Peringatan Stok Menipis | Tinggi | 1 | 14 Nov 2026 | 14 Nov 2026 | Saiful Rijal |
| 60 | 1.6.1.5 | PPL-17-05 | Menguji Peringatan Stok Menipis | Tinggi | 1 | 15 Nov 2026 | 15 Nov 2026 | Moh. Rafif Zaki |
| 61 | 1.6.2.1 | PPL-18-01 | Mendesain UI/UX Diskon Otomatis | Sedang | 1 | 11 Nov 2026 | 11 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 62 | 1.6.2.2 | PPL-18-02 | Mengembangkan Backend & API Diskon Otomatis | Sedang | 1 | 12 Nov 2026 | 12 Nov 2026 | Moh. Rafif Zaki |
| 63 | 1.6.2.3 | PPL-18-03 | Mengembangkan Frontend Diskon Otomatis | Sedang | 2 | 13 Nov 2026 | 14 Nov 2026 | Moh Nashrun Yasir |
| 64 | 1.6.2.4 | PPL-18-04 | Mengintegrasikan Database Diskon Otomatis | Sedang | 2 | 13 Nov 2026 | 14 Nov 2026 | Moh. Rafif Zaki |
| 65 | 1.6.2.5 | PPL-18-05 | Menguji Diskon Otomatis | Sedang | 1 | 15 Nov 2026 | 15 Nov 2026 | M. Andhika Erdy Rabbani |
| 66 | – | PPL-00-11 | Code Review, Integrasi & Sprint Review Sprint 2 | – | 1 | 15 Nov 2026 | 15 Nov 2026 | Seluruh Tim |

#### Rincian Pelaksanaan Task: PPL-08-03 — Mengembangkan Frontend Checkout, Catatan & Ongkos Kirim

- **Kode & WBS:** PPL-08-03 / 1.3.2.3
- **Modul:** Modul 3 — Keranjang, Checkout & Pembayaran
- **User Story Induk:** PPL-08A (Catatan Pesanan, 2 SP) & PPL-08B (Ongkos Kirim Otomatis, 5 SP)
- **PIC:** Mohammad Jefri Yusuf
- **Jadwal Pelaksanaan:** 11 Nov 2026 – 12 Nov 2026 (Durasi: 2 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan antarmuka pengguna halaman Checkout Pesanan (`/checkout`) pada platform e-commerce Masga Print Store berbasis Next.js App Router, TypeScript, dan Tailwind CSS. Fitur mencakup pemilihan dan input alamat pengiriman pembeli, integrasi kalkulasi tarif ongkos kirim otomatis berdasarkan berat paket dan kurir ekspedisi (JNE, POS, Anteraja, SiCepat, J&T), kolom catatan pembeli untuk instruksi khusus percetakan stiker (laminasi, garis potong die-cut, packing), serta pemilihan metode pembayaran instan (QRIS & Virtual Account).

##### Kriteria Penerimaan & Status Implementasi
1. **Pengelolaan Alamat Pengiriman:** Mendukung pemilihan alamat tersimpan dari database pembeli (`GET /api/addresses`) dengan tombol ganti alamat via modal dialog, serta formulir input alamat baru secara manual dengan validasi format Indonesia (nomor telepon 08xx/+62xx, kode pos 5 digit angka). *(Status: Terpenuhi)*
2. **Kalkulasi Ongkos Kirim Otomatis (PPL-08B):** Sistem menghitung tarif ongkir secara otomatis dari sentra workshop Masga Printing (Kota Bandung 40135) ke kota/kode pos tujuan berdasarkan akumulasi berat paket stiker (`POST /api/checkout/shipping-cost`). Dilengkapi opsi 5 kurir ekspedisi (JNE, POS, Anteraja, SiCepat, J&T) beserta pilihan layanan (REG, YES, EZ, SIUNT, dll), estimasi hari kerja pengiriman, badge diskon hemat sesama Kota Bandung, serta notifikasi hari libur toko. *(Status: Terpenuhi)*
3. **Catatan Pesanan untuk Percetakan (PPL-08A):** Kolom teks catatan hingga 500 karakter dengan penghitung karakter live dan saran catatan cepat (laminasi glossy/doff, potong die-cut presisi garis putih 2mm, packing kardus kaku tebal) yang langsung diteruskan ke lembar kerja admin percetakan. *(Status: Terpenuhi)*
4. **Rincian Item & Pilihan Pembayaran (PPL-09A):** Tinjauan ringkas seluruh produk stiker yang di-checkout dari keranjang, rincian biaya transparan (subtotal produk, tarif ongkir ekspedisi, gratis biaya penanganan), serta opsi bayar QRIS instan dan Transfer Virtual Account (BCA, BNI, Mandiri, BRI). *(Status: Terpenuhi)*
5. **Modal Konfirmasi & Instruksi Bayar:** Menampilkan modal sukses dengan nomor pesanan (`order_number`), total tagihan, countdown batas waktu bayar 24 jam, tautan Midtrans Snap untuk QRIS, serta tombol salin nomor VA otomatis. *(Status: Terpenuhi)*
6. **Proteksi Akses & Sinkronisasi Keranjang:** Pengguna belum login dialihkan ke `/login?redirect=/checkout`. Keranjang belanja otomatis disinkronkan dan dikosongkan setelah pesanan berhasil dibuat (`POST /api/checkout`). *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/checkout/page.tsx` — Halaman utama checkout pesanan pembeli.
- `src/features/checkout/components/AddressSection.tsx` — Komponen alamat pengiriman & formulir alamat baru.
- `src/features/checkout/components/AddressSelectionModal.tsx` — Modal pemilihan alamat tersimpan.
- `src/features/checkout/components/ShippingSection.tsx` — Komponen kurir ekspedisi, pilihan layanan & kalkulasi ongkos kirim live.
- `src/features/checkout/components/OrderNoteSection.tsx` — Komponen kolom catatan pembeli dengan saran cepat.
- `src/features/checkout/components/PaymentMethodSection.tsx` — Komponen pemilihan metode pembayaran (QRIS & Virtual Account).
- `src/features/checkout/components/CheckoutItemsReview.tsx` — Komponen pratinjau daftar produk stiker dan varian yang dibeli.
- `src/features/checkout/components/CheckoutSummaryCard.tsx` — Kartu ringkasan tagihan pembayaran dan tombol aksi bayar.
- `src/features/checkout/components/OrderSuccessModal.tsx` — Modal sukses checkout pesanan dan instruksi pembayaran.
- `src/services/checkoutService.ts` — Lapisan service API checkout (`POST /checkout`, `POST /checkout/shipping-cost`, `POST /checkout/{id}/note`, dll).
- `src/types/checkout.ts` — Definisi tipe data TypeScript modul checkout & pengiriman.

#### Rincian Pelaksanaan Task: PPL-17-03 — Mengembangkan Frontend Peringatan Stok Menipis

- **Kode & WBS:** PPL-17-03 / 1.6.1.3
- **Modul:** Modul 6 — Rule-Based System (Stok & Diskon)
- **User Story Induk:** PPL-17A (Peringatan Stok Menipis, 5 SP)
- **PIC:** Mohammad Jefri Yusuf
- **Jadwal Pelaksanaan:** 12 Nov 2026 – 13 Nov 2026 (Durasi: 2 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan antarmuka pengguna sistem peringatan stok menipis (`/officemsga/peringatan-stok`) pada panel admin penjual Masga Print Store berbasis Next.js App Router, TypeScript, dan Tailwind CSS. Fitur mencakup pemantauan varian stiker yang berada di bawah ambang batas stok (`low_stock_threshold`), filter status (semua, belum dibaca, sudah dibaca), pencarian live berdasarkan nama produk stiker, aksi massal tandai dibaca, serta modal restok cepat (`PATCH /api/admin/products/{id}/variants/{variantId}/stock`) yang secara langsung menyinkronkan stok fisik bahan cetak.

##### Kriteria Penerimaan & Status Implementasi
1. **Daftar Peringatan Stok Menipis:** Mengambil dan menyajikan data dari `GET /api/admin/stock-alerts` dengan informasi lengkap: nama produk stiker, label varian ukuran, sisa stok tercatat, ambang batas minimum, tanggal peringatan, dan status dibaca. *(Status: Terpenuhi)*
2. **Indikator Keparahan Stok (Severity Badges):** Menampilkan badge status kritis merah mencolok untuk varian dengan stok habis total (0 pcs) dan badge amber untuk stok menipis di bawah ambang batas. *(Status: Terpenuhi)*
3. **Penyaringan & Pencarian Reaktif:** Filter tab status (Semua, Belum Dibaca, Sudah Dibaca), input pencarian teks live nama produk stiker, dan kontrol pagination jika data melebihi 25 item. *(Status: Terpenuhi)*
4. **Tandai Telah Dibaca:** Mendukung penandaan satu peringatan (`PATCH /api/admin/stock-alerts/{id}/read`) dan penandaan seluruh peringatan belum dibaca secara massal (`PATCH /api/admin/stock-alerts/read-all`) dengan feedback notifikasi toast. *(Status: Terpenuhi)*
5. **Modal Restok Cepat (Quick Restock):** Dialog interaktif modal untuk memperbarui stok varian (`PATCH /api/admin/products/{id}/variants/{variantId}/stock`) dilengkapi tombol pintasan preset (+25, +50, +100, +200 pcs) dan kalkulasi live stok akhir setelah ditambah. *(Status: Terpenuhi)*
6. **Integrasi Sidebar & Dashboard Admin:** Menu navigasi baru "Peringatan Stok" pada `AdminSidebar.tsx` serta kartu ringkasan peringatan stok pada `AdminDashboardPage` (`/officemsga`) yang langsung menavigasikan admin ke halaman peringatan stok. *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/officemsga/peringatan-stok/page.tsx` — Halaman utama manajemen peringatan stok menipis admin.
- `src/components/admin/stock/StockAlertList.tsx` — Komponen daftar peringatan stok dengan pencarian dan filter status.
- `src/components/admin/stock/StockAlertStats.tsx` — Komponen kartu metrik statistik peringatan stok (stok habis, menipis, belum dibaca, total).
- `src/components/admin/stock/RestockModal.tsx` — Komponen modal dialog restok cepat varian produk stiker.
- `src/services/stockAlertService.ts` — Lapisan service API peringatan stok (`GET /admin/stock-alerts`, `PATCH /admin/stock-alerts/{id}/read`, `PATCH /admin/stock-alerts/read-all`, `PATCH /admin/products/{id}/variants/{variantId}/stock`).
- `src/types/stockAlert.ts` — Definisi tipe data TypeScript modul peringatan stok.
- `src/components/admin/AdminSidebar.tsx` — Pembaruan navigasi menu sidebar admin untuk rute `/officemsga/peringatan-stok`.
- `src/app/officemsga/page.tsx` — Integrasi tautan kartu dashboard ringkasan toko ke halaman peringatan stok.
- `src/app/officemsga/produk/page.tsx` — Integrasi tautan kartu metrik produk stok menipis ke halaman peringatan stok.

#### Rincian Pelaksanaan Task: PPL-09-03 — Mengembangkan Frontend Pembayaran

- **Kode & WBS:** PPL-09-03 / 1.3.3.3
- **Modul:** Modul 3 — Keranjang, Checkout & Pembayaran
- **User Story Induk:** PPL-09A (Pembayaran QRIS & Virtual Account Sandbox, 8 SP)
- **PIC (Penanggung Jawab):** Mohammad Jefri Yusuf (Frontend Developer)
- **Jadwal Pelaksanaan:** 12 Nov 2026 – 13 Nov 2026 (Durasi: 2 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan antarmuka pengguna halaman pembayaran pesanan (`/pembayaran/[orderId]`) pada aplikasi Masga Print Store berbasis Next.js App Router, TypeScript, dan Tailwind CSS. Halaman ini menyediakan visualisasi status pembayaran dinamis (menunggu pembayaran, menunggu verifikasi, berhasil, batal/kadaluarsa), countdown timer real-time batas waktu pembayaran (24 jam), instruksi pembayaran QRIS lengkap dengan tautan Midtrans Snap redirect dan daftar e-wallet yang didukung, instruksi Virtual Account bank (BCA, BNI, Mandiri, BRI) dengan fitur salin nomor VA ke clipboard, ringkasan rincian pesanan dan ongkos kirim, serta tombol pengecekan status pembayaran manual secara reaktif melalui API backend (`GET /api/payment/status/{orderNumber}`).

##### Kriteria Penerimaan & Status Implementasi
1. **Banner Status Pembayaran & Countdown Timer:** Menampilkan banner status dengan kode warna dan ikon semantik (biru untuk menunggu pembayaran, kuning untuk verifikasi, hijau untuk berhasil, merah untuk batal). Menghitung sisa waktu pembayaran countdown timer (jam, menit, detik) secara presisi. *(Status: Terpenuhi)*
2. **Instruksi Pembayaran QRIS:** Menampilkan panduan langkah pembayaran dompet digital (GoPay, OVO, DANA, ShopeePay, LinkAja) serta tombol interaktif untuk membuka jendela transaksi Midtrans Snap. *(Status: Terpenuhi)*
3. **Instruksi Virtual Account Bank:** Menampilkan identitas bank tujuan (BCA, BNI, Mandiri, BRI), nomor VA yang jelas, tombol "Salin" nomor VA dengan umpan balik visual instan, serta panduan transfer via mobile banking. *(Status: Terpenuhi)*
4. **Pengecekan Status Pembayaran (Reaktif):** Tombol "Cek Status Pembayaran" yang memanggil endpoint `GET /api/payment/status/{orderNumber}` secara langsung dan memperbarui status tampilan pesanan secara otomatis tanpa perlu me-reload halaman. *(Status: Terpenuhi)*
5. **Ringkasan Pesanan & Pengiriman:** Menyajikan rincian item produk yang dipesan, penerima paket, alamat lengkap, kurir pilihan, subtotal, potongan diskon, dan total tagihan akhir. *(Status: Terpenuhi)*
6. **Alur Checkout Terpadu:** Modal sukses pada halaman checkout (`/checkout`) langsung mengarahkan pembeli ke rute `/pembayaran/[orderId]` untuk mempermudah penyelesaian transaksi. *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/pembayaran/[orderId]/page.tsx` — Halaman utama pembayaran pesanan pembeli dengan dynamic route parameter.
- `src/features/payment/components/PaymentStatusBanner.tsx` — Komponen banner status pesanan & countdown timer pembayaran.
- `src/features/payment/components/PaymentMethodCard.tsx` — Komponen kartu instruksi pembayaran QRIS dan Virtual Account per bank.
- `src/features/payment/components/OrderSummaryCard.tsx` — Komponen kartu ringkasan produk pesanan, rincian biaya, dan data pengiriman.
- `src/features/payment/components/CheckPaymentButton.tsx` — Komponen tombol pengecekan status transaksi pembayaran ke server.
- `src/services/paymentService.ts` — Lapisan service API pembayaran (`GET /checkout/{id}`, `GET /payment/status/{orderNumber}`).
- `src/types/payment.ts` — Definisi tipe data TypeScript modul pembayaran dan detail pesanan.
- `src/features/checkout/components/OrderSuccessModal.tsx` — Pembaruan tautan tombol navigasi checkout langsung ke halaman pembayaran pesanan.

### Sprint 3 - Manajemen Pesanan: Pembeli & Penjual

- **Periode:** 16 Nov 2026 – 22 Nov 2026
- **Komitmen:** 10 user story (32 SP)
- **Jumlah task:** 30

| No | WBS | Kode | Pekerjaan | Prioritas | Durasi (hari) | Mulai | Selesai | PIC |
|---|---|---|---|---|---|---|---|---|
| 67 | 1.4.1.1 | PPL-10-01 | Mendesain UI/UX Riwayat Pesanan | Tinggi | 1 | 16 Nov 2026 | 16 Nov 2026 | Moh Nashrun Yasir |
| 68 | 1.4.1.2 | PPL-10-02 | Mengembangkan Backend & API Riwayat Pesanan | Tinggi | 1 | 16 Nov 2026 | 16 Nov 2026 | Saiful Rijal |
| 69 | 1.4.1.3 | PPL-10-03 | Mengembangkan Frontend Riwayat Pesanan | Tinggi | 1 | 17 Nov 2026 | 17 Nov 2026 | Mohammad Jefri Yusuf |
| 70 | 1.4.1.4 | PPL-10-04 | Mengintegrasikan Database Riwayat Pesanan | Tinggi | 1 | 17 Nov 2026 | 17 Nov 2026 | Saiful Rijal |
| 71 | 1.4.1.5 | PPL-10-05 | Menguji Riwayat Pesanan | Tinggi | 1 | 18 Nov 2026 | 18 Nov 2026 | M. Andhika Erdy Rabbani |
| 72 | 1.4.2.1 | PPL-11-01 | Mendesain UI/UX Detail Pesanan Pembeli | Tinggi | 2 | 18 Nov 2026 | 19 Nov 2026 | Moh Nashrun Yasir |
| 73 | 1.4.2.2 | PPL-11-02 | Mengembangkan Backend & API Detail Pesanan Pembeli | Tinggi | 2 | 19 Nov 2026 | 20 Nov 2026 | Saiful Rijal |
| 74 | 1.4.2.3 | PPL-11-03 | Mengembangkan Frontend Detail Pesanan Pembeli | Tinggi | 2 | 20 Nov 2026 | 21 Nov 2026 | Mohammad Jefri Yusuf |
| 75 | 1.4.2.4 | PPL-11-04 | Mengintegrasikan Database Detail Pesanan Pembeli | Tinggi | 1 | 21 Nov 2026 | 21 Nov 2026 | Saiful Rijal |
| 76 | 1.4.2.5 | PPL-11-05 | Menguji Detail Pesanan Pembeli | Tinggi | 1 | 22 Nov 2026 | 22 Nov 2026 | Moh. Rafif Zaki |
| 77 | 1.4.3.1 | PPL-12-01 | Mengembangkan Backend & API Notifikasi Email Pesanan | Sedang | 2 | 16 Nov 2026 | 17 Nov 2026 | Moh. Rafif Zaki |
| 78 | 1.4.3.2 | PPL-12-02 | Mengintegrasikan Database Notifikasi Email Pesanan | Sedang | 1 | 18 Nov 2026 | 18 Nov 2026 | Moh. Rafif Zaki |
| 79 | 1.4.3.3 | PPL-12-03 | Menguji Notifikasi Email Pesanan | Sedang | 1 | 19 Nov 2026 | 19 Nov 2026 | M. Andhika Erdy Rabbani |
| 80 | 1.5.1.1 | PPL-13-01 | Mendesain UI/UX Daftar Pesanan (Tab Status) | Tinggi | 2 | 16 Nov 2026 | 17 Nov 2026 | Moh Nashrun Yasir |
| 81 | 1.5.1.2 | PPL-13-02 | Mengembangkan Backend & API Daftar Pesanan (Tab Status) | Tinggi | 2 | 17 Nov 2026 | 18 Nov 2026 | Saiful Rijal |
| 82 | 1.5.1.3 | PPL-13-03 | Mengembangkan Frontend Daftar Pesanan (Tab Status) | Tinggi | 2 | 18 Nov 2026 | 19 Nov 2026 | Mohammad Jefri Yusuf |
| 83 | 1.5.1.4 | PPL-13-04 | Mengintegrasikan Database Daftar Pesanan (Tab Status) | Tinggi | 2 | 18 Nov 2026 | 19 Nov 2026 | Saiful Rijal |
| 84 | 1.5.1.5 | PPL-13-05 | Menguji Daftar Pesanan (Tab Status) | Tinggi | 1 | 20 Nov 2026 | 20 Nov 2026 | M. Andhika Erdy Rabbani |
| 85 | 1.5.2.1 | PPL-14-01 | Mendesain UI/UX Fitur Toko Libur | Sedang | 1 | 20 Nov 2026 | 20 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 86 | 1.5.2.2 | PPL-14-02 | Mengembangkan Backend & API Fitur Toko Libur | Sedang | 1 | 20 Nov 2026 | 20 Nov 2026 | Moh. Rafif Zaki |
| 87 | 1.5.2.3 | PPL-14-03 | Mengembangkan Frontend Fitur Toko Libur | Sedang | 1 | 21 Nov 2026 | 21 Nov 2026 | Moh Nashrun Yasir |
| 88 | 1.5.2.4 | PPL-14-04 | Mengintegrasikan Database Fitur Toko Libur | Sedang | 1 | 21 Nov 2026 | 21 Nov 2026 | Moh. Rafif Zaki |
| 89 | 1.5.2.5 | PPL-14-05 | Menguji Fitur Toko Libur | Sedang | 1 | 22 Nov 2026 | 22 Nov 2026 | M. Andhika Erdy Rabbani |
| 90 | 1.5.3.1 | PPL-15-01 | Mengembangkan Backend & API Notifikasi Pesanan Masuk | Sedang | 1 | 19 Nov 2026 | 19 Nov 2026 | Saiful Rijal |
| 91 | 1.5.3.2 | PPL-15-02 | Mengintegrasikan Database Notifikasi Pesanan Masuk | Sedang | 1 | 20 Nov 2026 | 20 Nov 2026 | Saiful Rijal |
| 92 | 1.5.3.3 | PPL-15-03 | Menguji Notifikasi Pesanan Masuk | Sedang | 1 | 21 Nov 2026 | 21 Nov 2026 | M. Andhika Erdy Rabbani |
| 93 | 1.5.4.1 | PPL-16-01 | Mengembangkan Backend & API Auto-Cancel Pesanan | Tinggi | 1 | 16 Nov 2026 | 16 Nov 2026 | Moh. Rafif Zaki |
| 94 | 1.5.4.2 | PPL-16-02 | Mengintegrasikan Database Auto-Cancel Pesanan | Tinggi | 1 | 17 Nov 2026 | 17 Nov 2026 | Moh. Rafif Zaki |
| 95 | 1.5.4.3 | PPL-16-03 | Menguji Auto-Cancel Pesanan | Tinggi | 1 | 18 Nov 2026 | 18 Nov 2026 | M. Andhika Erdy Rabbani |
| 96 | – | PPL-00-12 | Code Review, Integrasi & Sprint Review Sprint 3 | – | 1 | 22 Nov 2026 | 22 Nov 2026 | Seluruh Tim |

#### Rincian Pelaksanaan Task: PPL-10-03 — Mengembangkan Frontend Riwayat Pesanan

- **Kode & WBS:** PPL-10-03 / 1.4.1.3
- **Modul:** Modul 4 — Manajemen Pesanan (Pembeli)
- **User Story Induk:** PPL-10A (Pemantauan Status Riwayat Pesanan Pembeli, 3 SP)
- **PIC (Penanggung Jawab):** Mohammad Jefri Yusuf (Frontend Developer)
- **Jadwal Pelaksanaan:** 17 Nov 2026 – 17 Nov 2026 (Durasi: 1 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan antarmuka pengguna Screen Riwayat Pesanan (`/pesanan`) pada aplikasi Masga Printing Store berbasis Next.js App Router, TypeScript, dan Tailwind CSS. Fitur ini memungkinkan pelanggan melihat riwayat pesanan yang telah dibuat, memantau tahapan proses cetak (Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan), melakukan penyaringan pesanan berdasarkan status dan pencarian nomor pesanan, melihat rincian item produk cetak beserta ukuran dan subtotal, melihat kurir ekspedisi dan nomor resi pengiriman, mengakses tautan pembayaran langsung (`/pembayaran/[orderId]`), serta melakukan aksi mandiri pembatalan pesanan yang belum dibayar (`POST /api/checkout/{id}/cancel`).

##### Kriteria Penerimaan & Status Implementasi
1. **Navigasi Tab 5 Tahapan Status (PPL-10A):** Tab filter status yang interaktif mencakup tab "Semua", "Belum Bayar" (belum bayar & menunggu verifikasi), "Dikemas" (pesanan dibayar & diproses percetakan), "Dikirim" (dalam perjalanan logistik ekspedisi), "Selesai" (pesanan sukses sampai), dan "Dibatalkan". *(Status: Terpenuhi)*
2. **Pencarian Reaktif & Debounced:** Input form pencarian nomor pesanan (`order_number`) dilengkapi tombol reset dan submit cepat yang otomatis mengembalikan pagination ke halaman 1. *(Status: Terpenuhi)*
3. **Kartu Pesanan Interaktif (Order Card):** Menampilkan nomor pesanan (dengan fitur salin ke clipboard), tanggal pemesanan berformat bahasa Indonesia, badge status semantik berwarna, rincian produk stiker (nama, varian ukuran, kuantitas, harga satuan, jenis desain), kurir ekspedisi pengiriman, nomor resi (dengan fitur salin), dan grand total biaya. *(Status: Terpenuhi)*
4. **Riwayat Perjalanan Pesanan (Status Timeline Accordion):** Accordion collapsible yang menyajikan urutan histori status pesanan (`status_logs`) beserta waktu perubahan dan catatan sistem/admin percetakan. *(Status: Terpenuhi)*
5. **Aksi Cepat Pembeli:** Tombol "Bayar Sekarang" yang mengarahkan pembeli langsung ke halaman detail instruksi pembayaran (`/pembayaran/[orderId]`), serta tombol konfirmasi modal "Batalkan Pesanan" dengan pilihan alasan pembatalan jika pesanan belum dibayar. *(Status: Terpenuhi)*
6. **Penanganan State Kosong & Loading Skeleton:** Komponen `OrderHistorySkeleton` saat data sedang dimuat dan `OrderHistoryEmpty` saat tidak ada data atau hasil pencarian nihil dengan CTA belanja kembali ke beranda. *(Status: Terpenuhi)*
7. **Integrasi Navigasi Global:** Tautan menu navbar pembeli ("Riwayat Pesanan") telah diarahkan ke rute `/pesanan`. *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/pesanan/page.tsx` — Halaman utama riwayat pesanan pembeli dengan route guard, pagination, filter tab, dan pencarian.
- `src/features/order-history/components/OrderTabs.tsx` — Komponen baris navigasi tab status pesanan (Semua, Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan).
- `src/features/order-history/components/OrderSearchBar.tsx` — Komponen input pencarian nomor pesanan dengan tombol cari dan reset.
- `src/features/order-history/components/OrderCard.tsx` — Komponen kartu pesanan komprehensif (header status, item produk, ekspedisi/resi, timeline status log, footer grand total & aksi).
- `src/features/order-history/components/CancelOrderModal.tsx` — Komponen modal dialog konfirmasi pembatalan pesanan mandiri sebelum dibayar.
- `src/features/order-history/components/OrderHistorySkeleton.tsx` — Komponen placeholder animasi loading kartu pesanan.
- `src/features/order-history/components/OrderHistoryEmpty.tsx` — Komponen empty state riwayat pesanan dengan tombol CTA belanja.
- `src/services/orderHistoryService.ts` — Pembaruan lapisan service API untuk mendukung pembatalan pesanan pembeli (`POST /api/checkout/{id}/cancel`).
- `src/types/orderHistory.ts` — Perluasan definisi tipe data TypeScript modul riwayat pesanan (pembayaran, catatan, status logs).
- `src/components/ui/Navbar.tsx` — Pembaruan tautan navigasi dropdown pengguna dan mobile menu ke `/pesanan`.

#### Rincian Pelaksanaan Task: PPL-11-03 — Mengembangkan Frontend Detail Pesanan Pembeli

- **Kode & WBS:** PPL-11-03 / 1.4.2.3
- **Modul:** Modul 4 — Manajemen Pesanan (Pembeli)
- **User Story Induk:** PPL-11A (Pemantauan Informasi Rinci & Status Pesanan Pembeli, 3 SP)
- **PIC (Penanggung Jawab):** Mohammad Jefri Yusuf (Frontend Developer)
- **Jadwal Pelaksanaan:** 20 Nov 2026 – 21 Nov 2026 (Durasi: 2 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan halaman antarmuka pengguna Screen Detail Pesanan Pembeli (`/pesanan/[id]`) pada aplikasi Masga Printing Store berbasis Next.js App Router, TypeScript, dan Tailwind CSS. Fitur ini memungkinkan pelanggan melihat informasi lengkap dan transparan mengenai pesanan stiker tertentu yang telah dibuat, mencakup nomor pesanan, tanggal pemesanan, stepper tahapan pengerjaan visual (Pesanan Dibuat → Pembayaran Diterima → Sedang Dikemas → Sedang Dikirim → Pesanan Selesai), countdown waktu pembayaran belum lunas, rincian produk stiker (varian ukuran, kuantitas, harga, jenis desain kustom/template, diskon), informasi ekspedisi pengiriman beserta nomor resi yang dapat disalin, rincian pembayaran (VA / QRIS / Transfer), catatan pesanan, log riwayat perubahan status perjalanan pesanan (`status_logs`), aksi pembayaran instan, aksi pembatalan pesanan mandiri sebelum dibayar, serta tombol konfirmasi pesanan telah diterima dengan aman (`POST /api/checkout/{id}/complete`).

##### Kriteria Penerimaan & Status Implementasi
1. **Navigasi & Header Pesanan:** Dilengkapi tombol kembali ke `/pesanan`, penampil nomor pesanan monospace dengan tombol salin (copy to clipboard), tanggal pemesanan format bahasa Indonesia, badge status semantik berwarna, dan tombol cetak bukti pesanan (*print invoice*). *(Status: Terpenuhi)*
2. **Visual Tracker Alur Pengerjaan (Stepper):** Indikator tahapan visual 5 langkah yang responsif untuk memantau progres pesanan dari dibuat hingga selesai, serta banner khusus pembatalan jika pesanan berstatus batal (menampilkan aktor pembatal dan alasan pembatalan). *(Status: Terpenuhi)*
3. **Countdown Pembayaran Belum Lunas:** Widget penghitung waktu mundur otomatis (*countdown timer*) yang dinamis pada pesanan yang belum dibayar agar pembeli segera menyelesaikan transaksi sebelum kedaluwarsa. *(Status: Terpenuhi)*
4. **Daftar Rincian Produk Dipesan:** Menampilkan seluruh item produk stiker dengan spesifikasi varian ukuran, kuantitas pcs, jenis desain (custom/template), unit price, label penghematan diskon, subtotal harga, dan catatan pesanan untuk percetakan. *(Status: Terpenuhi)*
5. **Informasi Pengiriman & Ekspedisi:** Menampilkan nama kurir dan paket layanan ekspedisi, nama penerima, nomor telepon, alamat lengkap pengiriman, nomor resi pengiriman dengan tombol salin, serta tanggal pengiriman. *(Status: Terpenuhi)*
6. **Informasi Pembayaran:** Menyajikan metode pembayaran yang dipilih (QRIS, VA Bank, Transfer), status pelunasan, nomor rekening VA dengan tombol salin cepat, dan tautan langsung untuk melanjutkan pembayaran (`/pembayaran/[orderId]`). *(Status: Terpenuhi)*
7. **Log Riwayat Status Pesanan (Audit Trail):** Garis waktu (*timeline*) interaktif yang mencatat riwayat perubahan status pengerjaan pesanan beserta waktu dan catatan dari penjual/sistem. *(Status: Terpenuhi)*
8. **Aksi Konfirmasi Pesanan Diterima:** Tombol konfirmasi penerimaan pesanan dengan modal dialog konfirmasi bagi pembeli saat pesanan dalam status `dikirim` yang terintegrasi dengan endpoint `POST /api/checkout/{id}/complete`. *(Status: Terpenuhi)*
9. **Penanganan State Kosong & Loading Skeleton:** Komponen `OrderDetailSkeleton` saat pemuatan data berlangsung serta penanganan pesan error yang ramah pengguna apabila pesanan tidak ditemukan. *(Status: Terpenuhi)*
10. **Integrasi Kartu Riwayat Pesanan:** Tautan navigasi "Lihat Detail" dan klik nomor pesanan dari daftar riwayat (`/pesanan`) langsung mengarahkan pengguna ke halaman detail pesanan (`/pesanan/[id]`). *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/pesanan/[id]/page.tsx` — Halaman utama detail pesanan pembeli dengan route guard, fetching data dinamis, countdown timer, dan modal handler.
- `src/features/order-detail/components/OrderDetailHeader.tsx` — Header detail pesanan dengan nomor order, tombol salin, badge status, dan cetak invoice.
- `src/features/order-detail/components/OrderStatusStepper.tsx` — Stepper progres pengerjaan pesanan visual dan widget countdown timer.
- `src/features/order-detail/components/OrderDetailItems.tsx` — Rincian item produk cetak, kuantitas, harga, varian, dan catatan pembeli.
- `src/features/order-detail/components/OrderDetailShipping.tsx` — Informasi ekspedisi pengiriman, nomor resi kurir, dan alamat penerima.
- `src/features/order-detail/components/OrderDetailPayment.tsx` — Informasi metode pembayaran, rekening VA/QRIS, dan status pembayaran.
- `src/features/order-detail/components/OrderDetailTimeline.tsx` — Timeline collapsible audit log riwayat perjalanan pesanan.
- `src/features/order-detail/components/OrderDetailSummary.tsx` — Rincian ringkasan biaya transaksi (subtotal, diskon, ongkir, grand total) beserta tombol aksi kontekstual.
- `src/features/order-detail/components/CompleteOrderModal.tsx` — Modal konfirmasi penerimaan barang oleh pembeli.
- `src/features/order-detail/components/OrderDetailSkeleton.tsx` — Placeholder skeleton loader animasi saat data pesanan sedang dimuat.
- `src/features/order-history/components/OrderCard.tsx` — Penambahan tombol "Lihat Detail" dan tautan nomor pesanan ke `/pesanan/[id]`.
- `src/services/orderHistoryService.ts` — Penambahan method `getDetail`, `completeOrder`, dan `updateNote`.
- `src/types/orderHistory.ts` — Perluasan tipe `OrderHistoryOrder` (`cancellation_reason`) dan `OrderHistoryItem` (`discount_amount`).

#### Rincian Pelaksanaan Task: PPL-13-03 — Mengembangkan Frontend Daftar Pesanan (Tab Status)

- **Kode & WBS:** PPL-13-03 / 1.5.1.3
- **Modul:** Modul 5 — Manajemen Pesanan (Penjual)
- **User Story Induk:** PPL-13A (Pemantauan & Pengelolaan Daftar Pesanan Toko, 3 SP)
- **PIC (Penanggung Jawab):** Mohammad Jefri Yusuf (Frontend Developer)
- **Jadwal Pelaksanaan:** 18 Nov 2026 – 19 Nov 2026 (Durasi: 2 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan antarmuka admin pengelolaan daftar pesanan toko (`/officemsga/pesanan`) pada aplikasi Masga Printing Store berbasis Next.js App Router, TypeScript, dan Tailwind CSS. Fitur ini memungkinkan penjual/admin melihat seluruh pesanan yang masuk dari pembeli, memfilter pesanan berdasarkan tab status (Semua, Belum Bayar, Menunggu Verifikasi, Dibayar / Perlu Diproses, Dikemas, Dikirim, Selesai, Dibatalkan) lengkap dengan badge jumlah pesanan per status, melakukan pencarian berdasarkan nomor pesanan/nama/email pembeli, memperbarui tahapan status pesanan secara berurutan (Dibayar → Dikemas → Dikirim → Selesai) dengan modal catatan progres pengerjaan, membatalkan pesanan dari sisi admin dengan modal alasan pembatalan wajib beserta opsi alasan cepat, melihat informasi pengiriman dan resi (dengan fitur salin resi), melihat riwayat log tahapan status (`status_logs`), serta navigasi pagination.

##### Kriteria Penerimaan & Status Implementasi
1. **Navigasi Tab 8 Status Pesanan (PPL-13A):** Tab filter status yang interaktif mencakup tab "Semua", "Belum Bayar", "Verifikasi", "Perlu Diproses" (pesanan dibayar yang menunggu dikemas), "Dikemas" (dalam pengerjaan cetak), "Dikirim" (dalam perjalanan ekspedisi), "Selesai" (pesanan selesai), dan "Dibatalkan", masing-masing menampilkan pill badge jumlah pesanan dinamis dari metadata API. *(Status: Terpenuhi)*
2. **Ringkasan KPI Operasional Toko:** Kartu metrik cepat di bagian atas halaman yang merangkum Total Pesanan, Perlu Diproses, Dalam Pengiriman, dan Pesanan Selesai untuk pemantauan cepat penjual. *(Status: Terpenuhi)*
3. **Pencarian Pesanan Admin:** Input form pencarian berdasarkan nomor pesanan, nama pembeli, atau email pembeli dengan tombol cari, tombol reset cepat, dan indikator status pencarian aktif yang otomatis mereset pagination ke halaman 1. *(Status: Terpenuhi)*
4. **Kartu Pesanan Admin (Order Card):** Menampilkan nomor pesanan (dengan fitur salin ke clipboard), badge status semantik berwarna, data pembeli (nama & email), tanggal pemesanan berformat bahasa Indonesia, rincian produk stiker (nama, varian ukuran, kuantitas, harga satuan, subtotal, jenis desain), informasi alamat pengiriman, kurir ekspedisi, nomor resi (dengan tombol salin resi), catatan pembeli, dan grand total biaya. *(Status: Terpenuhi)*
5. **Riwayat Perjalanan Pesanan (Audit Trail Status Log Accordion):** Accordion collapsible yang menyajikan histori tahapan pesanan (`status_logs`) beserta waktu perubahan, aktor pengubah (`penjual`, `pembeli`, `sistem`), dan catatan progres cetak. *(Status: Terpenuhi)*
6. **Aksi Update Status Progresif Admin:** Tombol aksi dinamis ("Mulai Dikemas", "Tandai Dikirim", "Selesaikan Pesanan") yang membuka modal konfirmasi pembaruan status dengan opsi penambahan catatan progres pengerjaan melalui API `PATCH /api/admin/orders/{id}/status`. *(Status: Terpenuhi)*
7. **Pembatalan Pesanan oleh Admin:** Modal dialog pembatalan pesanan admin dengan input alasan pembatalan wajib, pill alasan cepat siap pilih, serta integrasi API `POST /api/admin/orders/{id}/cancel` untuk pesanan yang belum selesai atau belum dibatalkan. *(Status: Terpenuhi)*
8. **Pagination & Responsivitas:** Navigasi halaman sebelumnya/berikutnya lengkap dengan informasi halaman aktif dan total pesanan, tata letak kartu yang responsif di desktop maupun mobile. *(Status: Terpenuhi)*
9. **Penanganan State Kosong & Loading Skeleton:** Komponen animated pulse loading skeleton saat data dimuat dan empty state kontekstual untuk setiap tab status dengan tombol reset pencarian jika relevan. *(Status: Terpenuhi)*

##### Deliverables Komponen Frontend
- `src/app/officemsga/pesanan/page.tsx` — Halaman komprehensif daftar pesanan admin dengan navigasi tab status, widget KPI ringkasan, pencarian, kartu pesanan lengkap, modal pembaruan status dengan catatan, modal pembatalan pesanan admin, accordion log status, dan pagination.
- `src/services/orderHistoryService.ts` — Penambahan method `listAdminWithCounts` (dengan ekstraksi `meta.status_counts`), method `adminCancelOrder` (`POST /api/admin/orders/{id}/cancel`), serta interface `AdminOrdersResponse` dan `AdminOrdersMeta`.

#### Rincian Pelaksanaan Task: PPL-14-02 — Mengembangkan Backend & API Fitur Toko Libur

- **Kode & WBS:** PPL-14-02 / 1.5.2.2
- **Modul:** Modul 5 — Manajemen Pesanan (Penjual)
- **User Story Induk:** PPL-14A (Pengaturan Status Toko Libur & Proteksi Pesanan Baru, 2 SP)
- **PIC (Penanggung Jawab):** Moh. Rafif Zaki (Senior Backend Architect / Backend Developer)
- **Jadwal Pelaksanaan:** 20 Nov 2026 – 20 Nov 2026 (Durasi: 1 hari kerja)
- **Status:** **Selesai (Done)**

##### Deskripsi & Tujuan
Mengembangkan infrastruktur backend dan RESTful API terstandarisasi untuk Fitur Toko Libur (*Store Vacation Mode / Holiday Mode*) pada platform e-commerce Masga Printing Store berbasis Laravel 11. Arsitektur ini dirancang untuk menangani beban konkurensi tinggi dengan strategi *Cache-Aside* (Redis/In-Memory Cache) guna meminimalkan query database saat pengecekan status toko di halaman beranda, katalog produk, keranjang belanja, dan tahapan checkout. Sistem menyediakan mekanisme proteksi transaksi pesanan masuk secara *fail-fast* melalui middleware `EnsureStoreIsOpen`, sehingga pembeli tidak dapat membuat pesanan (`POST /api/checkout`) ketika workshop percetakan sedang libur, menjaga isi keranjang belanja tetap aman, mengembalikan respon terstandarisasi dengan kode error `STORE_ON_HOLIDAY`, serta menyediakan API manajemen bagi penjual/admin untuk mengubah status libur, menyetel pesan pengumuman kustom, menjadwalkan rentang tanggal libur, dan melihat ringkasan pesanan aktif yang sedang diproses.

##### Kriteria Penerimaan & Status Implementasi
1. **Endpoint Status Toko Publik & Caching (PPL-14A):** Menyediakan endpoint publik `GET /api/store/status` dan alias `GET /api/store-settings/holiday` dengan header `Cache-Control: public, max-age=60` yang mengembalikan flag `is_holiday`, `is_open`, `can_checkout`, `holiday_message`, `holiday_start`, `holiday_end`, dan pesan notifikasi operasional toko. Dilengkapi strategi *automatic cache invalidation* saat ada perubahan data. *(Status: Terpenuhi)*
2. **Proteksi Checkout Toko Libur (Fail-Fast Guard):** Request pembuatan pesanan baru `POST /api/checkout` dilindungi oleh middleware `EnsureStoreIsOpen` (`'store.open'`) dan controller defense. Jika toko sedang libur, transaksi langsung ditolak dengan status HTTP 422 Unprocessable Entity, kode error `STORE_ON_HOLIDAY`, dan pesan kustom libur. Pesanan tidak terbentuk di database dan item keranjang belanja pembeli tidak terhapus. *(Status: Terpenuhi)*
3. **API Manajemen Admin (Otentikasi & Otorisasi RBAC):** Endpoint `GET /api/admin/store-settings/holiday`, `PUT /api/admin/store-settings/holiday`, dan `POST /api/admin/store-settings/holiday/toggle` terproteksi middleware Sanctum dan `EnsureUserIsAdmin` (role `penjual`). Akses tanpa token ditolak (401), dan akses customer ditolak (403). *(Status: Terpenuhi)*
4. **Ringkasan Pesanan Aktif untuk Penjual:** Respon GET admin menyertakan objek `active_orders_summary` (jumlah pesanan `unpaid`, `needs_processing`, `packaging`, dan `shipping`) agar penjual mengetahui beban kerja pengerjaan cetak sebelum mengaktifkan mode libur. *(Status: Terpenuhi)*
5. **Toggle Cepat Status Toko:** Endpoint `POST /api/admin/store-settings/holiday/toggle` memungkinkan admin mengaktifkan atau menonaktifkan status libur toko secara instan hanya dengan satu klik pada dashboard pengelola toko. *(Status: Terpenuhi)*
6. **Penjadwalan Tanggal Libur Terpadu:** Mendukung pengaturan jadwal mulai (`holiday_start`) dan akhir (`holiday_end`) dengan validasi tanggal konsisten (`holiday_end >= holiday_start`). Logika domain model `StoreSetting::isCurrentlyHoliday()` secara otomatis mengevaluasi jendela libur aktif. *(Status: Terpenuhi)*
7. **Integrasi Estimasi Pengiriman & Beranda:** Endpoint kalkulasi ongkir (`POST /api/checkout/shipping-cost`) dan beranda (`GET /api/home`) terintegrasi penuh dengan `StoreHolidayService`, menyertakan flag `is_holiday` serta buffer penyesuaian estimasi pengiriman (+2 hari kerja). *(Status: Terpenuhi)*

##### Deliverables Komponen Backend & API
- `app/Services/StoreHolidayService.php` — Core service layer untuk pengelolaan status libur, caching, toggle, ringkasan pesanan aktif, dan invalidasi cache.
- `app/Http/Middleware/EnsureStoreIsOpen.php` — Fail-fast middleware pelindung rute checkout dari pesanan masuk saat toko libur.
- `app/Http/Requests/Admin/UpdateHolidaySettingRequest.php` — Form request validasi pembaruan konfigurasi toko libur berbahasa Indonesia.
- `app/Http/Controllers/StoreHolidayController.php` — RESTful controller publik untuk penyajian status operasional toko (`GET /api/store/status`).
- `app/Http/Controllers/Admin/StoreHolidayController.php` — RESTful controller admin untuk konfigurasi, update, dan toggle status toko libur.
- `app/Models/StoreSetting.php` — Eloquent model dengan metode domain `isCurrentlyHoliday()`, `canAcceptOrders()`, dan `getEffectiveHolidayMessage()`.
- `database/migrations/2026_11_20_000001_add_holiday_schedule_to_store_settings_table.php` — Migrasi database penambahan kolom `holiday_start` dan `holiday_end`.
- `routes/api.php` — Registrasi rute API publik dan admin, serta penambahan middleware `store.open` pada `POST /api/checkout`.
- `bootstrap/app.php` — Registrasi alias middleware `'store.open' => EnsureStoreIsOpen::class`.
- `tests/Feature/StoreHolidayTest.php` — Test suite komprehensif 13 skenario pengujian unit & fitur komprehensif (**100% Passed, 42 Assertions**).

#### Rincian Pelaksanaan Task: PPL-14-04 — Mengintegrasikan Database Fitur Toko Libur

- **Modul:** Modul 5 — Manajemen Pesanan (Penjual)
- **User Story Induk:** PPL-14A (Pengaturan Status Toko Libur & Proteksi Pesanan Baru, 2 SP)
- **PIC (Penanggung Jawab):** Moh. Rafif Zaki
- **Tanggal Pengerjaan:** 21 November 2026
- **Status:** ✅ Selesai

##### Deskripsi Task

Task ini mengintegrasikan basis data untuk fitur toko libur dengan melakukan augmentasi skema tabel, optimasi indeks performa, dan pengujian integrasi komprehensif terhadap seluruh domain logic serta strategi caching yang telah diimplementasikan pada task PPL-14-02.

##### Kriteria Penerimaan & Status Implementasi

1. **Augmentasi Skema Tabel `store_settings` (Kolom Audit):** Menambahkan kolom `holiday_activated_count` (INT UNSIGNED DEFAULT 0) untuk mencatat berapa kali mode libur telah diaktifkan oleh penjual, mendukung kebutuhan analitik frekuensi operasional toko di dashboard. *(Status: Terpenuhi)*
2. **Indeks Performa `idx_store_settings_holiday_schedule`:** Menambahkan indeks komposit `(is_holiday, holiday_start, holiday_end)` untuk mempercepat evaluasi deteksi jadwal libur otomatis `StoreSetting::isCurrentlyHoliday()` pada saat *cache miss* ($O(\log N)$). *(Status: Terpenuhi)*
3. **Indeks Performa `idx_orders_status_active_summary`:** Menambahkan indeks komposit `(status, created_at)` pada tabel `orders` untuk mempercepat query agregasi `StoreHolidayService::getActiveOrdersSummary()` yang digunakan admin sebelum mengaktifkan mode libur. *(Status: Terpenuhi)*
4. **Seed Record Default `store_settings`:** Migrasi menyisipkan satu record default toko buka jika tabel masih kosong, memastikan `GET /api/store/status` selalu mengembalikan data valid tanpa error null. *(Status: Terpenuhi)*
5. **Validasi Domain Logic Database:** Seluruh metode domain model `StoreSetting::isCurrentlyHoliday()`, `canAcceptOrders()`, dan `getEffectiveHolidayMessage()` tervalidasi bekerja konsisten dalam 4 skenario waktu kritis di basis data. *(Status: Terpenuhi)*
6. **Validasi Cache-Aside terhadap Database:** `StoreHolidayService::getHolidayStatus()`, `updateHolidaySetting()`, dan `toggleHoliday()` tervalidasi menerapkan pola *Cache-Aside* dengan benar — cache diisi pada *miss*, diinvalidasi instan pada setiap perubahan data. *(Status: Terpenuhi)*
7. **Integritas Transaksi ACID:** Pembaruan konfigurasi libur yang gagal di tengah `DB::transaction()` terbukti di-rollback penuh tanpa merusak konsistensi data di database. *(Status: Terpenuhi)*

##### Deliverables Komponen Integrasi Database PPL-14-04

- `database/migrations/2026_11_21_000001_integrate_database_store_holiday.php` — Migrasi integrasi database: kolom audit `holiday_activated_count`, indeks `idx_store_settings_holiday_schedule`, dan indeks `idx_orders_status_active_summary`.
- `app/Models/StoreSetting.php` — Penambahan kolom `holiday_activated_count` pada `$fillable` dan `$casts`.
- `tests/Feature/StoreHolidayDatabaseIntegrationTest.php` — Test suite integrasi database 18 skenario pengujian komprehensif (**100% Passed, 67 Assertions**).

### Sprint 4 - Dashboard, Penyempurnaan & Luaran Proyek

- **Periode:** 23 Nov 2026 – 30 Nov 2026
- **Komitmen:** 2 user story (8 SP)
- **Jumlah task:** 17

| No | WBS | Kode | Pekerjaan | Prioritas | Durasi (hari) | Mulai | Selesai | PIC |
|---|---|---|---|---|---|---|---|---|
| 97 | 1.7.1.1 | PPL-19-01 | Mendesain UI/UX Dashboard Penjualan | Sedang | 2 | 23 Nov 2026 | 24 Nov 2026 | Moh Nashrun Yasir |
| 98 | 1.7.1.2 | PPL-19-02 | Mengembangkan Backend & API Dashboard Penjualan | Sedang | 2 | 23 Nov 2026 | 24 Nov 2026 | Saiful Rijal |
| 99 | 1.7.1.3 | PPL-19-03 | Mengembangkan Frontend Dashboard Penjualan | Sedang | 2 | 25 Nov 2026 | 26 Nov 2026 | Mohammad Jefri Yusuf |
| 100 | 1.7.1.4 | PPL-19-04 | Mengintegrasikan Database Dashboard Penjualan | Sedang | 1 | 25 Nov 2026 | 25 Nov 2026 | Saiful Rijal |
| 101 | 1.7.1.5 | PPL-19-05 | Menguji Dashboard Penjualan | Sedang | 1 | 27 Nov 2026 | 27 Nov 2026 | Moh. Rafif Zaki |
| 102 | 1.7.2.1 | PPL-20-01 | Mendesain UI/UX Riwayat & Data Pelanggan | Rendah | 1 | 25 Nov 2026 | 25 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 103 | 1.7.2.2 | PPL-20-02 | Mengembangkan Backend & API Riwayat & Data Pelanggan | Rendah | 1 | 26 Nov 2026 | 26 Nov 2026 | Saiful Rijal |
| 104 | 1.7.2.3 | PPL-20-03 | Mengembangkan Frontend Riwayat & Data Pelanggan | Rendah | 1 | 27 Nov 2026 | 27 Nov 2026 | Mohammad Jefri Yusuf |
| 105 | 1.7.2.4 | PPL-20-04 | Mengintegrasikan Database Riwayat & Data Pelanggan | Rendah | 1 | 27 Nov 2026 | 27 Nov 2026 | Saiful Rijal |
| 106 | 1.7.2.5 | PPL-20-05 | Menguji Riwayat & Data Pelanggan | Rendah | 1 | 28 Nov 2026 | 28 Nov 2026 | M. Andhika Erdy Rabbani |
| 107 | – | PPL-00-13 | Code Review, Integrasi & Sprint Review Sprint 4 | – | 1 | 28 Nov 2026 | 28 Nov 2026 | Mohammad Jefri Yusuf |
| 108 | – | PPL-00-14 | Pengujian Modul Sprint 1–3 | – | 4 | 23 Nov 2026 | 26 Nov 2026 | Moh. Rafif Zaki |
| 109 | – | PPL-00-15 | Penyusunan Laporan Requirement Standar IEEE (SRS) | – | 6 | 23 Nov 2026 | 28 Nov 2026 | Moh. Ainur Ilyas Akbar |
| 110 | – | PPL-00-16 | Praproduksi Video (Skrip & Storyboard) | – | 1 | 23 Nov 2026 | 23 Nov 2026 | M. Andhika Erdy Rabbani |
| 111 | – | PPL-00-17 | Produksi & Editing Video Iklan/Branding | – | 4 | 24 Nov 2026 | 27 Nov 2026 | M. Andhika Erdy Rabbani |
| 112 | – | PPL-00-18 | Testing Menyeluruh & Bug Fixing Seluruh Aplikasi | – | 1 | 28 Nov 2026 | 28 Nov 2026 | Mohammad Jefri Yusuf, Moh. Rafif Zaki, Moh Nashrun Yasir, Saiful Rijal |
| 113 | – | PPL-00-19 | Persiapan Demo Integrasi & Presentasi UAS | – | 2 | 29 Nov 2026 | 30 Nov 2026 | Seluruh Tim |

## Jadwal (Gantt)

```mermaid
gantt
    title Jadwal Sprint — Masga Print Store
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Sprint 0
    Persiapan Proyek :2026-10-26, 2026-11-01
    section Sprint 1
    Fondasi: Autentikasi & Katalog Produk :2026-11-02, 2026-11-08
    section Sprint 2
    Transaksi & Rule-Based System :2026-11-09, 2026-11-15
    section Sprint 3
    Manajemen Pesanan: Pembeli & Penjual :2026-11-16, 2026-11-22
    section Sprint 4
    Dashboard, Penyempurnaan & Luaran Proyek :2026-11-23, 2026-11-30
```

Gantt merangkum rentang setiap sprint; jadwal mulai dan selesai per task tercantum pada tabel Sprint Backlog.

## Beban Kerja per Anggota Tim

Tidak termasuk task yang dikerjakan **Seluruh Tim** (perencanaan, code review, demo).

| Anggota | Jumlah Task | Total Durasi (hari) |
|---|---|---|
| Saiful Rijal | 33 | 42 |
| Moh. Rafif Zaki | 24 | 29 |
| Mohammad Jefri Yusuf | 18 | 23 |
| Moh Nashrun Yasir | 16 | 23 |
| Moh. Ainur Ilyas Akbar | 10 | 17 |
| M. Andhika Erdy Rabbani | 14 | 17 |
