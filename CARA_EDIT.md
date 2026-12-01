# Panduan Nuxt 3 + Admin CMS (Self-Hosted / VPS / Cloudflared)

Website ini sekarang sudah berjalan dengan stack **Nuxt 3 (Vue 3) + GSAP + Lenis + Self-Hosted Database (`storage/database.json`) + Halaman `/admin`**.

---

## 1. Menjalankan di Localhost (Dev / Production)

### Mode Development (untuk uji coba lokal):
```bash
npm run dev
```
Buka:
- **Website Utama:** `http://localhost:3080/`
- **Halaman About:** `http://localhost:3080/about`
- **Halaman Admin (Tulis & Edit Cerita):** `http://localhost:3080/admin`

### Mode Production (untuk VPS + Cloudflared):
```bash
npm run build
PORT=3080 node .output/server/index.mjs
```
Lalu arahkan `cloudflared` tunnel Anda ke `http://localhost:3080`!

---

## 2. Login & Ganti Password Admin
Buka file **`.env`** di root project:
```env
ADMIN_PASSWORD=admin123
SESSION_SECRET=mosby-secret-key-ganti-ini-ya
PORT=3080
```
**Penting:** Ganti `ADMIN_PASSWORD` dan `SESSION_SECRET` dengan password rahasia Anda sebelum online ke VPS / Cloudflared!

---

## 3. Cara Mengubah Isi Cerita Lewat `/admin` (Bisa dari HP / Laptop)
1. Buka `/admin` dan masukkan password.
2. **Tab Folder Cerita:**
   - Klik **+ Tambah Folder Baru** untuk membuat folder cerita keresahan baru.
   - Atur **Judul**, **Slug URL**, **Kelompok/Kategori**, **Warna Folder**, dan **Warna Teks Tab**.
   - Edit **Lembar Utama** (label & isi tanggal/suasana, upload foto langsung, isi cerita utama).
   - Tambah **Catatan Tempel (Note)**, **Foto**, **Voice Note (Audio)**, atau **Video** di bagian Scrapbook.
   - Klik **Simpan Folder** — perubahan langsung tersimpan ke `storage/database.json` dan live seketika!
3. **Tab Home & Kategori:** Ubah judul web, teks hero, tahun/kredit footer, serta nama & deskripsi 4 kelompok folder.
4. **Tab Halaman About:** Ubah judul, cerita About, dan upload/hapus foto galeri.

---

## 4. Backup Data Anda
Semua cerita, pengaturan, dan file upload tersimpan 100% lokal di:
- **`storage/database.json`** — Seluruh teks, warna, folder, dan catatan.
- **`public/uploads/`** — Seluruh foto & audio yang Anda upload dari `/admin`.
