# Masga Print Store — Frontend

Platform e-commerce pemesanan stiker custom untuk UMKM Masga Printing.

Dokumentasi lengkap pengembangan, design system, kesenjangan API backend, dan panduan pengujian dapat dibaca di:
👉 [**DOKUMENTASI_FRONTEND.md**](../DOKUMENTASI_FRONTEND.md)

---

## Task Sprint 1 yang Diimplementasikan
- **PPL-01-04**: Mengembangkan Frontend Login & Registrasi Pembeli (`/login`, `/daftar`)
- **PPL-03-04**: Mengembangkan Frontend Login Admin (`/officemsga/login`, `/officemsga`)
- **PPL-04-04**: Mengembangkan Frontend Beranda & Katalog Produk (`/`)

## Tech Stack
- **Framework:** Next.js 16 (App Router) + React 19
- **Bahasa:** TypeScript
- **Styling:** Tailwind CSS v4 + Design Tokens
- **Ikon:** Lucide React

## Menjalankan Proyek
```bash
# Masuk ke folder frontend
cd fe-masga

# Menjalankan server development
npm run dev

# Membangun build produksi
npm run build
```

Frontend mengakses backend melalui `NEXT_PUBLIC_API_URL`. Salin `.env.example` menjadi `.env.local` di folder `fe-masga` jika alamat backend berbeda, lalu atur nilainya, misalnya `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api`. Backend harus memiliki database dan konfigurasi Cloudinary yang valid untuk fitur foto profil.

Login, pendaftaran, logout, baca dan edit profil, upload dan hapus foto profil, serta Google Login terhubung ke endpoint backend. Sesi yang tersimpan juga divalidasi kembali terhadap backend. Katalog masih menggunakan data mock karena backend belum menyediakan endpoint produk.

Untuk Google Login, salin `.env.example` ke `.env.local` dan isi `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. Isi Client ID Web yang sama ke `GOOGLE_CLIENT_ID` di `.env` backend. Di Google Cloud Console, tambahkan origin frontend (`http://localhost:3000` dan/atau `http://127.0.0.1:3000`) pada Authorized JavaScript origins. Restart kedua server setelah mengubah environment variable.

Untuk membuat build produksi, jalankan `npm run build` dari folder `fe-masga`.

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

## Kredensial Uji Coba
- **Login Admin (`/officemsga/login`):** `admin@masgaprinting.test` / `admin12345`
- **Login Pembeli (`/login`):** Buat akun baru di `/daftar` atau klik *"Lanjutkan dengan Google"*.
