# Laporan QA - Detail Produk, Varian & Unggah Desain

| Informasi | Detail |
|---|---|
| ID tugas | PPL-05-05 |
| Fitur | Detail Produk, Pilihan Varian & Unggah Desain |
| Tanggal | 8 November 2026 |
| Sumber catatan | `DetailProduk.docx` |

## Ringkasan

Dokumen Word berisi empat tangkapan layar halaman detail produk dan tiga catatan pengujian. Gambar-gambar tersebut menjadi bukti visual untuk perhitungan total, perubahan harga bahan, dan file desain yang tampil setelah dipilih. Dengan bukti ini, hasil visual untuk ketiga area dapat dinyatakan **lulus berdasarkan keadaan yang terlihat**.

Tangkapan layar bersifat statis. Bukti tersebut tidak menunjukkan seluruh langkah klik, pengujian batas nilai, pengiriman file sampai tersimpan di backend, atau hasil saat terjadi kegagalan. Karena itu, hal-hal tersebut tetap memerlukan pengujian interaktif terpisah.

## Hasil Pengujian

| No. | Area | Bukti dan hasil pengamatan | Status |
|---:|---|---|---|
| 1 | Total perkiraan biaya | Gambar 1 menampilkan 2 pcs × Rp18.000 = Rp36.000. Gambar 3 menampilkan 2 pcs × Rp23.000 = Rp46.000. Kedua total cocok dengan harga satuan dan jumlah yang terlihat. | Lulus - bukti visual |
| 2 | Harga per pcs berdasarkan bahan | Gambar 2 menunjukkan bahan Hologram Rainbow terpilih dan tambahan harga bahan +Rp5.000. Gambar 1 menampilkan Rp18.000/pcs, sedangkan gambar 3 menampilkan Rp23.000/pcs; selisihnya sesuai dengan tambahan tersebut. | Lulus - bukti visual |
| 3 | Pemilihan file desain | Gambar 4 menampilkan file `kukusan.png` (PNG, 97.0 KB), pratinjau gambar, dan status “File siap dicetak”. Ini menunjukkan file telah dipilih dan dikenali oleh antarmuka. | Lulus - bukti visual |

## Penjelasan Pengujian

### Total perkiraan biaya

Rumus dasar yang tampak pada bukti adalah harga satuan dikalikan jumlah: Rp18.000 × 2 = Rp36.000 dan Rp23.000 × 2 = Rp46.000. Dengan demikian, nilai yang ditampilkan konsisten pada dua keadaan yang didokumentasikan. Gambar-gambar tidak memperlihatkan perubahan jumlah pesanan secara berurutan, sehingga pembaruan total secara langsung saat tombol jumlah ditekan belum teruji dari bukti ini.

### Harga per pcs sesuai bahan

Gambar 2 memperlihatkan opsi Hologram Rainbow dalam keadaan terpilih dan label tambahan +Rp5.000. Perbandingan harga Rp18.000/pcs dan Rp23.000/pcs pada gambar 1 dan 3 konsisten dengan tambahan tersebut. Ini mendukung bahwa antarmuka menampilkan harga yang sesuai dengan pilihan bahan pada keadaan yang direkam, tetapi tangkapan layar saja tidak membuktikan transisi perubahan harga saat opsi diklik.

### Pemilihan file desain

Pada gambar 4, nama dan tipe file terlihat bersama pratinjau, ukuran 97.0 KB, serta indikator “File siap dicetak”. Bukti tersebut menunjukkan keadaan antarmuka setelah sebuah PNG dipilih. Gambar tidak memastikan apakah berkas sudah diunggah dan tersimpan di backend, maupun bagaimana sistem menolak tipe/ukuran yang tidak valid.

## Kesimpulan

Bukti visual mendukung bahwa total perkiraan biaya konsisten untuk dua konfigurasi yang ditampilkan, harga berubah sesuai tambahan bahan yang tampak, dan file desain terpilih dikenali oleh antarmuka. Status ketiga pemeriksaan adalah **lulus secara visual**. Pengujian interaktif dan end-to-end masih diperlukan untuk memastikan perubahan nilai berjalan saat kontrol digunakan dan file benar-benar diproses backend.

## Tindak Lanjut

- Ubah jumlah pesanan beberapa kali dan pastikan total langsung diperbarui, termasuk saat batas minimum/maksimum jumlah dicapai.
- Klik beberapa pilihan bahan secara bergantian dan periksa perubahan harga satuan serta total.
- Uji unggah dengan format dan ukuran yang diizinkan maupun ditolak; pastikan hasil unggah berhasil atau pesan validasi tampil dengan tepat.
- Jika pengujian end-to-end dilakukan, catat respons backend atau bukti berkas tersimpan.
