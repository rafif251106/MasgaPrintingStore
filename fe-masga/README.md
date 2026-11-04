# Masga Print Store — Frontend

Platform e-commerce pemesanan stiker custom untuk UMKM Masga Printing.

Dokumentasi lengkap pengembangan, design system, kesenjangan API backend, dan panduan pengujian dapat dibaca di:
👉 [**DOKUMENTASI_FRONTEND.md**](../DOKUMENTASI_FRONTEND.md)

---

## Task Sprint 1 yang Diimplementasikan
- **PPL-01-04**: Mengembangkan Frontend Login & Registrasi Pembeli (`/login`, `/daftar`)
- **PPL-03-04**: Mengembangkan Frontend Login Admin (`/admin/login`, `/admin`)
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

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

## Kredensial Uji Coba
- **Login Admin (`/admin/login`):** `admin@masgaprinting.test` / `admin12345`
- **Login Pembeli (`/login`):** Buat akun baru di `/daftar` atau klik *"Lanjutkan dengan Google"*.
