import mysql from "mysql2/promise";
import bcrypt from "bcrypt";

async function buatUserAwal() {
  const db = await mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // Sesuaikan jika MySQL Anda memakai password
    database: "biteme_db",
  });

  const username = "admin";
  const passwordPolos = "admin123"; // Ganti sesuai keinginan Anda

  // Meng-hash password dengan salt rounds = 10
  const passwordHash = await bcrypt.hash(passwordPolos, 10);

  await db.query(
    `INSERT INTO users (username, password_hash)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
    [username, passwordHash]
  );

  console.log(`User '${username}' berhasil ditambahkan/diperbarui dengan password yang sudah di-hash.`);
  await db.end();
}

buatUserAwal().catch((err) => {
  console.error("Gagal membuat user:", err.message);
  process.exit(1);
});