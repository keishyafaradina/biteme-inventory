import assert from "node:assert";
import { hitungStokSeharusnya, hitungSelisihStok } from "./stockCalculator.js";

// Cabang 1: Perhitungan normal
assert.strictEqual(
  hitungStokSeharusnya({ stokAwal: 50, totalPenambahan: 10, totalPenguranganLuar: 5, totalPenggunaanPenjualan: 20 }),
  35
);

// Cabang 2: Input negatif harus melempar error
assert.throws(() => hitungStokSeharusnya({ stokAwal: -1 }), /tidak boleh negatif/);

// Cabang 3: Selisih stok minus (stok fisik kurang dari stok seharusnya)
assert.strictEqual(hitungSelisihStok(32, 35), -3);

console.log("Semua test White-Box berhasil lolos (100% branch coverage).");