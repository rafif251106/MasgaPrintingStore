# Masga Print Store — Frontend

Platform e-commerce pemesanan stiker custom untuk UMKM Masga Printing.

Dokumentasi lengkap pengembangan, design system, kesenjangan API backend, dan panduan pengujian dapat dibaca di:
👉 [**DOKUMENTASI_FRONTEND.md**](../DOKUMENTASI_FRONTEND.md)

---

## Task Sprint 1 yang Diimplementasikan
- **PPL-01-04**: Mengembangkan Frontend Login & Registrasi Pembeli (`/login`, `/daftar`)
- **PPL-03-04**: Mengembangkan Frontend Login Admin (`/officemsga/login`, `/officemsga`)
- **PPL-04-04**: Mengembangkan Frontend Beranda & Katalog Produk (`/`)
- **PPL-02-04**: Mengembangkan pengaturan profil dan foto serta manajemen alamat pembeli (`/profil`), termasuk validasi, alamat utama, notifikasi, dan mode demo.

## Tech Stack
- **Framework:** Next.js 16 (App Router) + React 19
- **Bahasa:** TypeScript
- **Styling:** Tailwind CSS v4 + Design Tokens
- **Ikon:** Lucide React

## Ringkasan Pekerjaan: Profil & Alamat Pembeli
Modul `/profil` telah dikembangkan ulang dengan pendekatan mobile-first dan mengikuti identitas visual biru Masga Print Store.

### Fitur yang tersedia
- Pengaturan nama dan nomor telepon; email ditampilkan sebagai read-only karena backend belum menyediakan endpoint ubah email.
- Unggah, pratinjau, dan hapus foto profil. Format yang diterima JPG, PNG, atau WEBP, maksimal 2 MB, dengan dimensi 50–2000 piksel.
- Daftar alamat dengan aksi tambah, edit, hapus, dan tetapkan alamat utama.
- Validasi formulir profil dan alamat, termasuk format nomor Indonesia, kode pos lima digit, panjang nama, serta rentang koordinat.
- Skeleton saat memuat data, notifikasi toast untuk hasil aksi, konfirmasi sebelum menghapus alamat, dan tampilan responsif.

### Struktur modul
```text
src/features/account/
├── AccountSettingsPage.tsx
├── components/
│   ├── AccountSkeleton.tsx
│   ├── AddressManager.tsx
│   ├── ProfileSettings.tsx
│   └── ToastViewport.tsx
├── data/mock-account.json
├── services/
│   ├── accountRepository.ts
│   └── addressService.ts
├── types/account.ts
└── validation.ts
```

Halaman `src/app/profil/page.tsx` menggunakan `AccountSettingsPage`. `accountRepository` memisahkan sumber data demo dan API, sedangkan `addressService` menggunakan endpoint Laravel `/addresses`.

### Demo tanpa backend
1. Salin `.env.example` menjadi `.env.local` di folder `fe-masga`.
2. Atur `NEXT_PUBLIC_PROFILE_DEMO=true`, lalu jalankan ulang server Next.js.
3. Buka `/profil`. Data awal berasal dari `src/features/account/data/mock-account.json`; perubahan profil, foto, dan alamat disimpan di `localStorage` browser.

Set `NEXT_PUBLIC_PROFILE_DEMO=false` (default) untuk memakai backend. Mode ini membutuhkan sesi pembeli dan endpoint `/profile` serta `/addresses`.

### Verifikasi modul
- `npx tsc --noEmit`: lulus.
- `npx eslint src/features/account src/app/profil/page.tsx`: lulus.
- `npm run build`: lulus.
- Uji browser dalam mode demo: validasi profil, tambah/hapus alamat, set alamat utama, unggah/hapus foto, dan persistensi setelah reload berhasil; tidak ada error console.
- `npm run lint` untuk seluruh repo masih mendeteksi satu error dan dua warning lama pada file di luar modul ini (lihat `src/app/page.tsx`, `src/components/catalog/HeroCarousel.tsx`, dan `src/context/CartContext.tsx`).

## Menjalankan Proyek
```bash
# Masuk ke folder frontend
cd fe-masga

# Pasang dependency
npm ci

# Menjalankan server development
npm run dev

# Membangun build produksi
npm run build
```

Frontend mengakses backend melalui `NEXT_PUBLIC_API_URL`. Salin `.env.example` menjadi `.env.local` di folder `fe-masga` jika alamat backend berbeda, lalu atur nilainya, misalnya `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api`. Backend harus memiliki database dan konfigurasi Cloudinary yang valid untuk fitur foto profil.

Login, pendaftaran, logout, baca dan edit profil, upload dan hapus foto profil, manajemen alamat, serta Google Login terhubung ke endpoint backend. Email ditampilkan sebagai read-only karena backend belum menyediakan endpoint untuk mengubah email. Sesi yang tersimpan juga divalidasi kembali terhadap backend. Katalog masih menggunakan data mock karena backend belum menyediakan endpoint produk.

Untuk Google Login, salin `.env.example` ke `.env.local` dan isi `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. Isi Client ID Web yang sama ke `GOOGLE_CLIENT_ID` di `.env` backend. Di Google Cloud Console, tambahkan origin frontend (`http://localhost:3000` dan/atau `http://127.0.0.1:3000`) pada Authorized JavaScript origins. Restart kedua server setelah mengubah environment variable.

Untuk membuat build produksi, jalankan `npm run build` dari folder `fe-masga`.

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

## Kredensial Uji Coba
- **Login Admin (`/officemsga/login`):** `admin@masgaprinting.test` / `admin12345`
- **Login Pembeli (`/login`):** Buat akun baru di `/daftar` atau klik *"Lanjutkan dengan Google"*.
