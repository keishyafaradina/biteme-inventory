import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 3000;
const JWT_SECRET = "biteme_secret_key_2026";

app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "biteme_db"
});

async function ensureColumn(table, column, definition) {
  const [cols] = await db.query(`SHOW COLUMNS FROM \`${table}\` LIKE ?`, [column]);
  if (cols.length === 0) {
    await db.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
    return true;
  }
  return false;
}

async function initTables() {
  // Lengkapi kolom tabel ingredients tanpa menghapus data lama (F-2.7, F-6.1, F-9.4)
  await ensureColumn("ingredients", "item_type", "ENUM('siap_pakai', 'mentah') NOT NULL DEFAULT 'siap_pakai'");
  const addedInit = await ensureColumn("ingredients", "initial_stock", "DECIMAL(10,2) NOT NULL DEFAULT 0");
  if (addedInit) {
    await db.query("UPDATE ingredients SET initial_stock = stock");
  }
  await ensureColumn("ingredients", "raw_material_id", "INT NULL");

  await db.query(`
    CREATE TABLE IF NOT EXISTS menu_recipes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menu_id INT NOT NULL,
      ingredient_id INT NOT NULL,
      qty_used DECIMAL(10,2) NOT NULL
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS closing_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menu_id INT NOT NULL,
      menu_name VARCHAR(100) NOT NULL,
      qty INT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS stock_adjustments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ingredient_id INT NOT NULL,
      ingredient_name VARCHAR(100) NOT NULL,
      adj_type ENUM('tambah', 'kurang') NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      reason VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS cross_checks (
      id INT AUTO_INCREMENT PRIMARY KEY,
      ingredient_id INT NOT NULL,
      ingredient_name VARCHAR(100) NOT NULL,
      expected_stock DECIMAL(10,2) NOT NULL,
      actual_stock DECIMAL(10,2) NOT NULL,
      difference DECIMAL(10,2) NOT NULL,
      closing_method ENUM('cross_check', 'stok_seharusnya') NOT NULL DEFAULT 'cross_check',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await ensureColumn("cross_checks", "closing_method", "ENUM('cross_check', 'stok_seharusnya') NOT NULL DEFAULT 'cross_check'");

  await db.query(`
    CREATE TABLE IF NOT EXISTS ingredient_usage_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      closing_id INT NOT NULL,
      menu_name VARCHAR(100) NOT NULL,
      ingredient_id INT NOT NULL,
      ingredient_name VARCHAR(100) NOT NULL,
      used_qty DECIMAL(10,2) NOT NULL,
      unit VARCHAR(30) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      activity_type VARCHAR(50) NOT NULL,
      description VARCHAR(255) NOT NULL,
      stock_change VARCHAR(120) DEFAULT '-',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  // Perpanjang kolom agar daftar bahan di riwayat tidak terpotong
  await db.query("ALTER TABLE activity_logs MODIFY stock_change VARCHAR(1000) DEFAULT '-'");
}

async function logActivity(type, description, stockChange = "-", conn = db) {
  await conn.query(
    "INSERT INTO activity_logs (activity_type, description, stock_change) VALUES (?, ?, ?)",
    [type, description, stockChange]
  );
}

// ===== F-1: AUTENTIKASI PENGGUNA =====
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [, token] = authHeader.split(" ");
  if (!token) return res.status(401).json({ message: "Token tidak ditemukan." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Token tidak valid atau kedaluwarsa." });
  }
}

app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username dan password wajib diisi." });
    }
    const [rows] = await db.query("SELECT * FROM users WHERE username = ?", [username]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Username atau password salah." });
    }
    const [user] = rows;
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: "Username atau password salah." });
    }
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: "8h" });
    res.json({ token, username: user.username });
  } catch {
    res.status(500).json({ message: "Terjadi kesalahan saat login." });
  }
});

// ===== F-2 & F-6: INVENTORY (CRUD + SIAP PAKAI / MENTAH) =====
app.get("/api/ingredients", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT i.id, i.name, i.category, i.stock, i.initial_stock AS initialStock,
             i.min_stock AS minStock, i.unit, i.item_type AS itemType,
             i.raw_material_id AS rawMaterialId,
             rm.name AS rawMaterialName, rm.stock AS rawMaterialStock, rm.unit AS rawMaterialUnit
      FROM ingredients i
      LEFT JOIN ingredients rm ON i.raw_material_id = rm.id
      ORDER BY i.item_type ASC, i.id DESC
    `);
    res.json(rows);
  } catch {
    res.status(500).json({ message: "Gagal mengambil data inventory." });
  }
});

app.post("/api/ingredients", requireAuth, async (req, res) => {
  try {
    const { name, category, stock, minStock, unit, itemType, rawMaterialId } = req.body;
    if (!name || !category || !unit) {
      return res.status(400).json({ message: "Data bahan belum lengkap." });
    }
    const initStock = Number(stock) || 0;
    const [result] = await db.query(
      "INSERT INTO ingredients (name, category, stock, initial_stock, min_stock, unit, item_type, raw_material_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [name, category, initStock, initStock, Number(minStock) || 5, unit, itemType || "siap_pakai", rawMaterialId || null]
    );
    await logActivity("Tambah Bahan", `Menambahkan ${name} (${itemType === "mentah" ? "Bahan Mentah" : "Siap Pakai"})`, `+${initStock} ${unit}`);
    res.status(201).json({ id: result.insertId, name });
  } catch {
    res.status(500).json({ message: "Gagal menyimpan bahan baru." });
  }
});

app.put("/api/ingredients/:id", requireAuth, async (req, res) => {
  try {
    const { name, category, minStock, unit, itemType, rawMaterialId } = req.body;
    if (!name || !category || !unit) {
      return res.status(400).json({ message: "Nama, kategori, dan satuan wajib diisi." });
    }
    await db.query(
      "UPDATE ingredients SET name = ?, category = ?, min_stock = ?, unit = ?, item_type = ?, raw_material_id = ? WHERE id = ?",
      [name, category, Number(minStock) || 5, unit, itemType || "siap_pakai", rawMaterialId || null, req.params.id]
    );
    await logActivity("Ubah Bahan", `Memperbarui data bahan: ${name}`, "Edit data");
    res.json({ message: `Data ${name} berhasil diperbarui.` });
  } catch {
    res.status(500).json({ message: "Gagal mengubah data bahan." });
  }
});

app.delete("/api/ingredients/:id", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT name FROM ingredients WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Bahan tidak ditemukan." });
    const [item] = rows;

    await db.query("UPDATE ingredients SET raw_material_id = NULL WHERE raw_material_id = ?", [req.params.id]);
    await db.query("DELETE FROM menu_recipes WHERE ingredient_id = ?", [req.params.id]);
    await db.query("DELETE FROM ingredients WHERE id = ?", [req.params.id]);

    await logActivity("Hapus Bahan", `Menghapus bahan: ${item.name}`, "-");
    res.json({ message: `Bahan ${item.name} berhasil dihapus.` });
  } catch {
    res.status(500).json({ message: "Gagal menghapus bahan." });
  }
});

// ===== F-5: PERUBAHAN STOK DI LUAR PENJUALAN =====
app.post("/api/stock-adjustments", requireAuth, async (req, res) => {
  try {
    const { ingredientId, adjType, amount, reason } = req.body;
    const qty = Number(amount);
    if (!ingredientId || !adjType || !qty || qty <= 0 || !reason) {
      return res.status(400).json({ message: "Lengkapi bahan, jenis perubahan, jumlah (>0), dan alasan." });
    }
    const [rows] = await db.query("SELECT id, name, stock, unit FROM ingredients WHERE id = ?", [ingredientId]);
    if (rows.length === 0) return res.status(404).json({ message: "Bahan tidak ditemukan." });

    const [item] = rows;
    const delta = adjType === "tambah" ? qty : -qty;
    const newStock = Math.max(0, Number((Number(item.stock) + delta).toFixed(2)));

    await db.query("UPDATE ingredients SET stock = ? WHERE id = ?", [newStock, ingredientId]);
    await db.query(
      "INSERT INTO stock_adjustments (ingredient_id, ingredient_name, adj_type, amount, reason) VALUES (?, ?, ?, ?, ?)",
      [ingredientId, item.name, adjType, qty, reason]
    );

    const sign = adjType === "tambah" ? "+" : "-";
    await logActivity(
      adjType === "tambah" ? "Penambahan Stok" : "Pengurangan Stok",
      `${item.name} — Alasan: ${reason}`,
      `${sign}${qty} ${item.unit}`
    );
    res.status(201).json({ message: `Stok ${item.name} diperbarui (${sign}${qty} ${item.unit}).` });
  } catch {
    res.status(500).json({ message: "Gagal mencatat perubahan stok." });
  }
});

// ===== F-3: MENU & KOMPOSISI (CRUD LENGKAP) =====
app.get("/api/menus", requireAuth, async (req, res) => {
  try {
    const [menus] = await db.query("SELECT id, name, price, recipe FROM biteme_menus ORDER BY id ASC");
    const [recipes] = await db.query(`
      SELECT r.id, r.menu_id AS menuId, r.ingredient_id AS ingredientId, r.qty_used AS qtyUsed,
             i.name AS ingredientName, i.unit
      FROM menu_recipes r
      JOIN ingredients i ON r.ingredient_id = i.id
    `);
    const result = menus.map((m) => ({
      ...m,
      compositions: recipes.filter((r) => r.menuId === m.id)
    }));
    res.json(result);
  } catch {
    res.status(500).json({ message: "Gagal mengambil daftar menu." });
  }
});

app.post("/api/menus", requireAuth, async (req, res) => {
  try {
    const { name, price, recipe, compositions } = req.body;
    if (!name || !price) return res.status(400).json({ message: "Nama dan harga menu wajib diisi." });

    const [result] = await db.query(
      "INSERT INTO biteme_menus (name, price, recipe) VALUES (?, ?, ?)",
      [name, Number(price), recipe || "-"]
    );
    const menuId = result.insertId;

    if (Array.isArray(compositions)) {
      for (const c of compositions) {
        if (c.ingredientId && Number(c.qtyUsed) > 0) {
          await db.query(
            "INSERT INTO menu_recipes (menu_id, ingredient_id, qty_used) VALUES (?, ?, ?)",
            [menuId, c.ingredientId, Number(c.qtyUsed)]
          );
        }
      }
    }
    await logActivity("Tambah Menu", `Menambahkan menu: ${name}`, "-");
    res.status(201).json({ id: menuId, name });
  } catch {
    res.status(500).json({ message: "Gagal menambahkan menu." });
  }
});

app.put("/api/menus/:id", requireAuth, async (req, res) => {
  try {
    const { name, price, recipe, compositions } = req.body;
    if (!name || !price) return res.status(400).json({ message: "Nama dan harga menu wajib diisi." });

    await db.query("UPDATE biteme_menus SET name = ?, price = ?, recipe = ? WHERE id = ?", [
      name,
      Number(price),
      recipe || "-",
      req.params.id
    ]);

    if (Array.isArray(compositions)) {
      await db.query("DELETE FROM menu_recipes WHERE menu_id = ?", [req.params.id]);
      for (const c of compositions) {
        if (c.ingredientId && Number(c.qtyUsed) > 0) {
          await db.query(
            "INSERT INTO menu_recipes (menu_id, ingredient_id, qty_used) VALUES (?, ?, ?)",
            [req.params.id, c.ingredientId, Number(c.qtyUsed)]
          );
        }
      }
    }
    await logActivity("Ubah Menu", `Memperbarui menu: ${name}`, "Edit komposisi");
    res.json({ message: `Menu ${name} berhasil diperbarui.` });
  } catch {
    res.status(500).json({ message: "Gagal mengubah menu." });
  }
});

app.delete("/api/menus/:id", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT name FROM biteme_menus WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Menu tidak ditemukan." });
    const [menu] = rows;

    await db.query("DELETE FROM menu_recipes WHERE menu_id = ?", [req.params.id]);
    await db.query("DELETE FROM biteme_menus WHERE id = ?", [req.params.id]);
    await logActivity("Hapus Menu", `Menghapus menu: ${menu.name}`, "-");
    res.json({ message: `Menu ${menu.name} berhasil dihapus.` });
  } catch {
    res.status(500).json({ message: "Gagal menghapus menu." });
  }
});

// ===== F-4: TRANSAKSI PENJUALAN & POTONG STOK OTOMATIS =====
app.get("/api/closing", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, menu_name AS menuName, qty, DATE_FORMAT(created_at, '%d/%m %H:%i') AS time FROM closing_logs ORDER BY id DESC LIMIT 30"
    );
    res.json(rows);
  } catch {
    res.status(500).json({ message: "Gagal mengambil riwayat penjualan." });
  }
});

app.post("/api/closing", requireAuth, async (req, res) => {
  const { menuId, qty } = req.body;
  const soldQty = Number(qty);
  if (!Number.isInteger(soldQty) || soldQty <= 0) {
    return res.status(400).json({ message: "Jumlah terjual harus bilangan bulat lebih dari 0." });
  }

  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    const [menus] = await conn.query("SELECT id, name FROM biteme_menus WHERE id = ?", [menuId]);
    if (menus.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Menu tidak ditemukan." });
    }
    const [menu] = menus;

    // FOR UPDATE mengunci stok sampai transaksi selesai
    const [comps] = await conn.query(
      `SELECT r.ingredient_id, r.qty_used, i.name, i.unit, i.stock
       FROM menu_recipes r
       JOIN ingredients i ON r.ingredient_id = i.id
       WHERE r.menu_id = ?
       FOR UPDATE`,
      [menuId]
    );

    // Gabungkan jika satu bahan tercatat lebih dari sekali dalam resep
    const needs = new Map();
    for (const c of comps) {
      const item = needs.get(c.ingredient_id) || { ...c, total: 0 };
      item.total = Number((item.total + Number(c.qty_used) * soldQty).toFixed(2));
      needs.set(c.ingredient_id, item);
    }

    const shortages = [...needs.values()].filter((n) => n.total > Number(n.stock));
    if (shortages.length > 0) {
      await conn.rollback();
      const detail = shortages
        .map((n) => `${n.name} (butuh ${n.total}, sisa ${Number(n.stock)} ${n.unit})`)
        .join(", ");
      return res.status(400).json({ message: `Stok tidak cukup: ${detail}` });
    }

    const [result] = await conn.query(
      "INSERT INTO closing_logs (menu_id, menu_name, qty) VALUES (?, ?, ?)",
      [menuId, menu.name, soldQty]
    );

    const deducted = [];
    for (const n of needs.values()) {
      await conn.query("UPDATE ingredients SET stock = stock - ? WHERE id = ?", [n.total, n.ingredient_id]);
      await conn.query(
        "INSERT INTO ingredient_usage_logs (closing_id, menu_name, ingredient_id, ingredient_name, used_qty, unit) VALUES (?, ?, ?, ?, ?, ?)",
        [result.insertId, menu.name, n.ingredient_id, n.name, n.total, n.unit]
      );
      deducted.push(`${n.name} -${n.total} ${n.unit}`);
    }

    await logActivity(
      "Penjualan",
      `Terjual ${soldQty} porsi ${menu.name}`,
      deducted.length > 0 ? deducted.join(", ") : "Belum ada komposisi terhubung",
      conn
    );

    await conn.commit();
    res.status(201).json({ id: result.insertId, menuName: menu.name, qty: soldQty, deducted });
  } catch (err) {
    if (conn) await conn.rollback();
    console.error(err);
    res.status(500).json({ message: "Gagal menyimpan transaksi penjualan." });
  } finally {
    if (conn) conn.release();
  }
});

// ===== F-7 & F-8: CROSS CHECK & CLOSING OPERASIONAL =====
app.get("/api/cross-checks", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, ingredient_name AS ingredientName, expected_stock AS expectedStock, actual_stock AS actualStock, difference, closing_method AS closingMethod, DATE_FORMAT(created_at, '%d/%m %H:%i') AS time FROM cross_checks ORDER BY id DESC LIMIT 30"
    );
    res.json(rows);
  } catch {
    res.status(500).json({ message: "Gagal mengambil riwayat cross check." });
  }
});

app.post("/api/operational-closing", requireAuth, async (req, res) => {
  try {
    const { method, items } = req.body; // 'cross_check' | 'stok_seharusnya'
    if (method === "cross_check" && Array.isArray(items)) {
      for (const item of items) {
        const expected = Number(item.expectedStock);
        const actual = Number(item.actualStock);
        const diff = Number((actual - expected).toFixed(2));
        await db.query(
          "INSERT INTO cross_checks (ingredient_id, ingredient_name, expected_stock, actual_stock, difference, closing_method) VALUES (?, ?, ?, ?, ?, 'cross_check')",
          [item.id, item.name, expected, actual, diff]
        );
        await db.query("UPDATE ingredients SET stock = ?, initial_stock = ? WHERE id = ?", [
          actual,
          actual,
          item.id
        ]);
      }
      await logActivity("Closing (Cross Check)", `Closing fisik ${items.length} bahan siap pakai`, "Stok aktual jadi stok awal baru");
      return res.json({ message: "Cross Check & Closing operasional berhasil disimpan!" });
    }

    const [readyItems] = await db.query("SELECT id, name, stock FROM ingredients WHERE item_type = 'siap_pakai'");
    for (const item of readyItems) {
      await db.query(
        "INSERT INTO cross_checks (ingredient_id, ingredient_name, expected_stock, actual_stock, difference, closing_method) VALUES (?, ?, ?, ?, 0, 'stok_seharusnya')",
        [item.id, item.name, item.stock, item.stock]
      );
      await db.query("UPDATE ingredients SET initial_stock = stock WHERE id = ?", [item.id]);
    }
    await logActivity("Closing (Stok Seharusnya)", "Closing tanpa hitung fisik (pakai stok seharusnya)", "Stok seharusnya jadi stok awal baru");
    res.json({ message: "Closing menggunakan stok seharusnya berhasil disimpan." });
  } catch {
    res.status(500).json({ message: "Gagal memproses closing operasional." });
  }
});

// ===== F-10: REKAP PEMAKAIAN HARI INI & RIWAYAT AKTIVITAS =====
app.get("/api/usage-today", requireAuth, async (req, res) => {
  try {
    const [summary] = await db.query(`
      SELECT ingredient_name AS ingredientName, unit, SUM(used_qty) AS totalUsed
      FROM ingredient_usage_logs
      WHERE DATE(created_at) = CURDATE()
      GROUP BY ingredient_id, ingredient_name, unit
      ORDER BY totalUsed DESC
    `);
    const [details] = await db.query(`
      SELECT id, menu_name AS menuName, ingredient_name AS ingredientName,
             used_qty AS usedQty, unit, DATE_FORMAT(created_at, '%H:%i') AS time
      FROM ingredient_usage_logs
      WHERE DATE(created_at) = CURDATE()
      ORDER BY id DESC LIMIT 50
    `);
    res.json({ summary, details });
  } catch {
    res.status(500).json({ message: "Gagal mengambil rekap pemakaian bahan." });
  }
});

app.get("/api/activities", requireAuth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, activity_type AS type, description, stock_change AS stockChange, DATE_FORMAT(created_at, '%d/%m/%Y %H:%i') AS time FROM activity_logs ORDER BY id DESC LIMIT 60"
    );
    res.json(rows);
  } catch {
    res.status(500).json({ message: "Gagal mengambil riwayat aktivitas." });
  }
});

initTables().then(() => {
  app.listen(PORT, () => {
    console.log(`Server BiteMe berjalan di http://localhost:${PORT}`);
  });
});