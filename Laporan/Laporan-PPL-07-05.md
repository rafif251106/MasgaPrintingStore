# LAPORAN QUALITY ASSURANCE (QA)

## Pengujian Fitur Keranjang Belanja -- Masga Print Store

  -----------------------------------------------------------------------
  Informasi                           Detail
  ----------------------------------- -----------------------------------
  ID Tugas                            PPL-07-01 (sesuaikan dengan ID
                                      tugas pengujian pada board)

  Fitur                               Keranjang Belanja (Shopping Cart)

  Tanggal Pengujian                   11 November 2026

  Platform                            Masga Print Store

  URL Pengujian                       `http://localhost:3000/keranjang`

  Browser                             Google Chrome

  Jenis Pengujian                     Functional Testing dan UI Testing

  Status Keseluruhan                  6 Pass, 1 Fail, 3 Belum Diuji
  -----------------------------------------------------------------------

> **Catatan:** Status di bawah disusun berdasarkan informasi dan
> screenshot yang telah diberikan. Skenario yang belum dikonfirmasi
> melalui pengujian langsung tidak dinyatakan lulus.

------------------------------------------------------------------------

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil pengujian kualitas terhadap fitur
**Keranjang Belanja (Shopping Cart)** pada platform e-commerce Masga
Print Store.

Pengujian bertujuan memastikan halaman keranjang dapat diakses dan
komponen utamanya ditampilkan dengan baik, serta fungsi pengelolaan
produk berjalan sesuai kebutuhan pengguna sebelum melanjutkan ke proses
checkout.

Aspek yang menjadi fokus pengujian meliputi:

1.  Akses halaman keranjang belanja.
2.  Tampilan keranjang kosong (*empty state*).
3.  Informasi akun pengguna.
4.  Tampilan katalog produk.
5.  Penambahan produk ke keranjang.
6.  Pengubahan kuantitas produk.
7.  Penghapusan produk dari keranjang.
8.  Perhitungan subtotal dan total belanja.
9.  Navigasi menuju halaman checkout.
10. Fungsi tombol mulai berbelanja.

Berdasarkan bukti yang tersedia dan konfirmasi pengujian, terdapat **6
skenario Pass, 1 skenario Fail, dan 3 skenario Belum Diuji**. Kendala
yang ditemukan adalah halaman checkout menampilkan pesan **404 -- This
page could not be found**.

------------------------------------------------------------------------

## 2. Hasil Pengujian (Test Results)

  ---------------------------------------------------------------------------------------------
  ID          Skenario      Hasil yang     Hasil Aktual / Pengamatan    Status      Bukti
              Pengujian     Diharapkan                                              
  ----------- ------------- -------------- ---------------------------- ----------- -----------
  TC-01       Akses Halaman Halaman        Halaman                      **Pass**    B01
              Keranjang     `/keranjang`   `localhost:3000/keranjang`               
                            dapat dibuka   berhasil dibuka dan                      
                            tanpa error.   menampilkan halaman                      
                                           Keranjang Belanja.                       

  TC-02       Tampilan      Sistem         Tampil ilustrasi tas         **Pass**    B01
              Keranjang     menampilkan    belanja, teks "Keranjang                 
              Kosong        ilustrasi,     Belanja Anda Masih Kosong",              
                            informasi      deskripsi, tombol "Mulai                 
                            keranjang      Belanja Stiker", dan "Lihat              
                            kosong, dan    Profil & Alamat".                        
                            tombol untuk                                            
                            mulai                                                   
                            berbelanja.                                             

  TC-03       Informasi     Informasi akun Navbar menampilkan nama akun **Pass**    B01
              Akun Pengguna pengguna yang  "nasrun yasir" dan ikon                  
                            login          profil.                                  
                            ditampilkan                                             
                            pada navigasi.                                          

  TC-04       Tampilan      Katalog        Katalog menampilkan beberapa **Pass**    B03
              Katalog       menampilkan    produk, antara lain Sticker              
              Produk        produk,        Transparan Bening, Sticker               
                            gambar, nama,  Hologram Pelangi, Label                  
                            kategori,      Kemasan Kraft, dan Sticker               
                            harga, dan     Vinyl Premium. Tombol ikon               
                            tombol aksi    keranjang terlihat pada                  
                            keranjang.     kartu produk.                            

  TC-05       Penambahan    Produk masuk   Tombol tambah ke keranjang   **Belum     B03
              Produk ke     ke keranjang   terlihat pada katalog,       Diuji**     
              Keranjang     setelah tombol tetapi keberhasilan proses               
                            tambah ditekan penambahan belum                         
                            dan jumlah     dikonfirmasi melalui                     
                            item           pengujian langsung.                      
                            diperbarui.                                             

  TC-06       Pengubahan    Pengguna dapat Fungsi penambahan dan        **Pass**    B05\*
              Kuantitas     menambah atau  pengurangan kuantitas produk             
              Produk        mengurangi     telah dicoba dan dapat                   
                            kuantitas      digunakan.                               
                            produk.                                                 

  TC-07       Penghapusan   Pengguna dapat Fungsi hapus produk telah    **Pass**    B06\*
              Produk        menghapus      dicoba dan berhasil                      
                            produk dari    menghapus produk dari                    
                            keranjang.     keranjang.                               

  TC-08       Perhitungan   Sistem         Belum tersedia hasil         **Belum     \-
              Subtotal dan  menghitung     verifikasi perhitungan       Diuji**     
              Total         subtotal dan   nominal subtotal dan total               
                            total belanja  belanja.                                 
                            dengan benar                                            
                            setelah jumlah                                          
                            produk                                                  
                            berubah.                                                

  TC-09       Navigasi      Halaman        Saat URL                     **Fail**    B04
              Menuju        checkout dapat `localhost:3000/checkout`                
              Checkout      dibuka tanpa   dibuka, sistem menampilkan               
                            error.         pesan **404 -- This page                 
                                           could not be found**.                    

  TC-10       Tombol Mulai  Tombol "Mulai  Tombol terlihat pada halaman **Belum     B01
              Belanja       Belanja        keranjang kosong, tetapi     Diuji**     
                            Stiker"        hasil navigasi setelah                   
                            mengarahkan    diklik belum dikonfirmasi.               
                            pengguna ke                                             
                            katalog                                                 
                            produk.                                                 
  ---------------------------------------------------------------------------------------------

**Keterangan status:**

-   **Pass:** Skenario telah diuji dan hasilnya sesuai dengan yang
    diharapkan.
-   **Fail:** Skenario telah diuji dan ditemukan kegagalan.
-   **Belum Diuji:** Belum dilakukan atau belum ada bukti yang cukup
    untuk menyimpulkan hasilnya.

\* B05 dan B06 merupakan kode bukti yang disediakan untuk screenshot
pengujian kuantitas dan penghapusan. Tambahkan screenshot tersebut jika
tersedia.

------------------------------------------------------------------------

## 3. Analisis dan Penjelasan Hasil Pengujian

### 3.1 Akses Halaman dan Tampilan Keranjang Kosong (TC-01, TC-02, TC-03)

Berdasarkan screenshot B01, halaman Keranjang Belanja berhasil diakses
melalui browser Google Chrome dengan alamat `localhost:3000/keranjang`.

Halaman menampilkan komponen utama sebagai berikut:

-   **Navbar:** Logo Masga Print Store, menu Beranda, Katalog, Cara
    Pesan, kolom pencarian, ikon keranjang, dan informasi akun.
-   **Breadcrumb:** Navigasi Beranda / Keranjang Belanja.
-   **Judul halaman:** "Keranjang Belanja" beserta deskripsi singkat.
-   **Empty state:** Ilustrasi keranjang kosong dan teks "Keranjang
    Belanja Anda Masih Kosong".
-   **Tombol aksi:** "Mulai Belanja Stiker" dan "Lihat Profil & Alamat".

Tampilan tersebut memberikan informasi kepada pengguna bahwa belum ada
produk yang berada di keranjang.

### 3.2 Tampilan Katalog Produk (TC-04)

Berdasarkan screenshot B03, halaman katalog menampilkan produk-produk
Masga Print Store. Informasi yang terlihat pada kartu produk meliputi
gambar, nama produk, kategori, deskripsi singkat, harga, rating, dan
tombol ikon keranjang.

Tampilan katalog menyediakan akses bagi pengguna untuk memilih produk
yang ingin dibeli. Namun, keberhasilan proses penambahan produk tetap
perlu dibuktikan melalui pengujian langsung TC-05.

### 3.3 Pengubahan Kuantitas Produk (TC-06)

Pengujian dilakukan untuk memastikan pengguna dapat mengubah jumlah
produk pada keranjang belanja.

Berdasarkan konfirmasi pengujian, fungsi penambahan dan pengurangan
kuantitas produk sudah dapat digunakan. Dengan demikian, skenario
pengubahan kuantitas dinyatakan **Pass**.

### 3.4 Penghapusan Produk dari Keranjang (TC-07)

Pengujian dilakukan untuk memastikan pengguna dapat menghapus produk
yang tidak lagi ingin dibeli.

Berdasarkan konfirmasi pengujian, fungsi hapus produk sudah dapat
digunakan dan produk dapat dihapus dari keranjang. Dengan demikian,
skenario penghapusan produk dinyatakan **Pass**.

### 3.5 Perhitungan Subtotal dan Total Belanja (TC-08)

Pengujian perhitungan subtotal dan total belanja belum dapat
disimpulkan. Diperlukan pemeriksaan nominal harga dan kuantitas untuk
memastikan nilai yang ditampilkan sesuai dengan perhitungan.

Pengujian lanjutan perlu dilakukan dengan membandingkan harga satuan,
jumlah produk, subtotal setiap produk, dan total keseluruhan.

### 3.6 Kendala Navigasi Halaman Checkout (TC-09)

Berdasarkan screenshot B04, ketika halaman `localhost:3000/checkout`
diakses, browser menampilkan pesan:

**404 -- This page could not be found.**

Hal ini menunjukkan bahwa halaman checkout belum dapat diakses melalui
URL yang diuji.

Kemungkinan hal yang perlu diperiksa oleh pengembang:

1.  Halaman checkout belum tersedia pada struktur routing frontend.
2.  Nama folder atau file halaman tidak sesuai dengan URL yang
    dipanggil.
3.  Route checkout belum didaftarkan atau belum terhubung dengan benar.
4.  Terdapat perbedaan penamaan path pada navigasi aplikasi.

Penyebab pastinya perlu dikonfirmasi melalui pemeriksaan kode project.

### 3.7 Tombol Mulai Belanja (TC-10)

Tombol "Mulai Belanja Stiker" terlihat pada halaman keranjang kosong.
Namun, hasil setelah tombol diklik belum dikonfirmasi. Oleh karena itu,
skenario ini masih berstatus **Belum Diuji**.

------------------------------------------------------------------------

## 4. Temuan QA dan Rekomendasi Tindak Lanjut

### 4.1 Kendala pada Halaman Checkout

-   **Temuan:** Halaman checkout menampilkan error 404 ketika URL
    `/checkout` diakses.
-   **Rekomendasi:** Periksa struktur routing frontend, pastikan halaman
    checkout tersedia, dan sesuaikan URL navigasi dengan lokasi file
    halaman.

### 4.2 Verifikasi Penambahan Produk

-   **Temuan:** Tombol ikon keranjang terlihat pada kartu produk, tetapi
    proses penambahan belum dikonfirmasi.
-   **Rekomendasi:** Klik tombol tambah pada salah satu produk, lalu
    pastikan produk muncul pada halaman keranjang dan indikator jumlah
    item diperbarui.

### 4.3 Verifikasi Perhitungan Belanja

-   **Temuan:** Nominal subtotal dan total belanja belum diverifikasi.
-   **Rekomendasi:** Bandingkan subtotal dengan hasil perkalian harga
    satuan dan kuantitas. Pastikan total diperbarui ketika kuantitas
    berubah atau produk dihapus.

### 4.4 Verifikasi Tombol Mulai Belanja

-   **Temuan:** Tombol tersedia pada tampilan keranjang kosong, tetapi
    hasil navigasinya belum diuji.
-   **Rekomendasi:** Klik tombol dan pastikan pengguna diarahkan ke
    halaman katalog produk.

------------------------------------------------------------------------

## 5. Kesimpulan

Berdasarkan pengujian fitur Keranjang Belanja Masga Print Store, halaman
keranjang berhasil ditampilkan dengan baik dalam kondisi kosong.
Informasi akun pengguna, navigasi utama, ilustrasi keranjang kosong, dan
tombol mulai berbelanja terlihat pada antarmuka.

Halaman katalog juga berhasil menampilkan produk beserta informasi harga
dan tombol aksi keranjang. Selain itu, berdasarkan konfirmasi pengujian,
fungsi penambahan dan pengurangan kuantitas serta penghapusan produk
telah berhasil digunakan.

Namun, masih ditemukan kendala pada navigasi menuju halaman checkout
yang menampilkan error 404. Pengujian penambahan produk, perhitungan
subtotal dan total belanja, serta navigasi tombol mulai berbelanja juga
masih perlu dilengkapi.

Dengan demikian, fitur Keranjang Belanja belum dapat dinyatakan
sepenuhnya lulus pengujian. Diperlukan perbaikan pada halaman checkout
dan pengujian lanjutan terhadap skenario yang belum diuji.

**Status akhir: 6 skenario Pass, 1 skenario Fail, dan 3 skenario Belum
Diuji.**

**Rekomendasi akhir:** Lakukan perbaikan pada halaman checkout, kemudian
ulangi pengujian alur pembelian dari katalog, keranjang, hingga
checkout.

------------------------------------------------------------------------

## 6. Daftar Bukti Pengujian

  ----------------------------------------------------------------------------
  Kode Bukti              Screenshot                   Keterangan
  ----------------------- ---------------------------- -----------------------
  B01                     Screenshot halaman           Halaman keranjang
                          `localhost:3000/keranjang`   kosong dan informasi
                                                       akun pengguna.

  B02                     Screenshot bagian bawah      Bagian keunggulan
                          halaman keranjang            layanan dan footer.

  B03                     Screenshot halaman katalog   Daftar produk dan
                          produk                       tombol ikon keranjang.

  B04                     Screenshot halaman           Halaman checkout
                          `localhost:3000/checkout`    menampilkan error 404.

  B05                     Screenshot perubahan         Bukti pengujian tambah
                          kuantitas produk             dan kurang kuantitas.

  B06                     Screenshot setelah produk    Bukti pengujian
                          dihapus                      penghapusan produk.
  ----------------------------------------------------------------------------

**Catatan:** Pastikan screenshot B05 dan B06 dilampirkan sebelum laporan
dikumpulkan. Jangan mencantumkan bukti yang belum diambil.
