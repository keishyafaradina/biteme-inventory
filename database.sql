CREATE DATABASE IF NOT EXISTS biteme_db;
USE biteme_db;

-- 1. Data Pengguna (satu jenis pengguna, tanpa pembagian role)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Data Inventory (bahan siap pakai & bahan mentah)
CREATE TABLE inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_inventory VARCHAR(100) NOT NULL,
    jenis ENUM('bahan_siap_pakai', 'bahan_mentah') NOT NULL,
    stok_awal DECIMAL(10, 2) NOT NULL DEFAULT 0,
    stok_sekarang DECIMAL(10, 2) NOT NULL DEFAULT 0,
    satuan VARCHAR(30) NOT NULL,
    batas_minimum DECIMAL(10, 2) NOT NULL DEFAULT 0
);

-- 3. Hubungan Bahan Mentah -> Bahan Siap Pakai (untuk rekomendasi dashboard)
CREATE TABLE raw_to_ready_map (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bahan_mentah_id INT NOT NULL,
    bahan_siap_pakai_id INT NOT NULL,
    FOREIGN KEY (bahan_mentah_id) REFERENCES inventory(id) ON DELETE CASCADE,
    FOREIGN KEY (bahan_siap_pakai_id) REFERENCES inventory(id) ON DELETE CASCADE
);

-- 4. Data Menu
CREATE TABLE menus (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_menu VARCHAR(100) NOT NULL,
    deskripsi TEXT
);

-- 5. Data Komposisi Menu
CREATE TABLE menu_compositions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    menu_id INT NOT NULL,
    inventory_id INT NOT NULL,
    jumlah_penggunaan DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE CASCADE,
    FOREIGN KEY (inventory_id) REFERENCES inventory(id) ON DELETE CASCADE
);

-- 6. Data Transaksi Penjualan
CREATE TABLE sales_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    menu_id INT NOT NULL,
    jumlah_terjual INT NOT NULL,
    waktu_transaksi TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (menu_id) REFERENCES menus(id)
);

-- 7. Data Perubahan Stok di Luar Penjualan
CREATE TABLE stock_adjustments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inventory_id INT NOT NULL,
    jenis_perubahan ENUM('penambahan', 'pengurangan') NOT NULL,
    jumlah DECIMAL(10, 2) NOT NULL,
    keterangan VARCHAR(255) NOT NULL,
    waktu_perubahan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inventory_id) REFERENCES inventory(id)
);

-- 8. Data Cross Check Stok & Closing
CREATE TABLE stock_cross_checks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inventory_id INT NOT NULL,
    stok_seharusnya DECIMAL(10, 2) NOT NULL,
    stok_aktual DECIMAL(10, 2) NOT NULL,
    selisih_stok DECIMAL(10, 2) NOT NULL,
    metode_closing ENUM('cross_check_aktual', 'gunakan_stok_seharusnya') NOT NULL,
    waktu_cross_check TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inventory_id) REFERENCES inventory(id)
);