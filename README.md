# BiteMe — F&B Inventory Management System

Aplikasi web manajemen inventory untuk operasional Food & Beverage (F&B) berbasis JavaScript, Vite, Express, dan MySQL. Sistem ini mengelola bahan siap pakai vs bahan mentah, komposisi menu, pemotongan stok otomatis saat penjualan, perubahan stok di luar penjualan, serta cross check dan closing operasional.

## Anggota Tim
* Rizhib — Modul Autentikasi & Dashboard (`Login`, `Dashboard`)
* Rima — Modul Inventory & Perubahan Stok (`Inventory`, `Stock Adjustments`)
* Keishya — Modul Menu & Komposisi (`Menu & Resep`)
* Mauriela — Modul Penjualan, Cross Check & Riwayat (`Closing`, `Cross Check`, `History`)

## Cara Menjalankan
1. Clone repository: `git clone <url-repo-github-anda>`
2. Import file `database.sql` ke MySQL (melalui phpMyAdmin pada database `biteme_db`).
3. Jalankan backend:
   ```bash
   cd server
   npm install
   node server.js