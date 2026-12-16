export function hitungStokSeharusnya({
  stokAwal,
  totalPenambahan = 0,
  totalPenguranganLuar = 0,
  totalPenggunaanPenjualan = 0,
}) {
  if (stokAwal < 0 || totalPenambahan < 0 || totalPenguranganLuar < 0 || totalPenggunaanPenjualan < 0) {
    throw new Error("Nilai stok dan perubahan stok tidak boleh negatif.");
  }
  return Number(
    (stokAwal + totalPenambahan - totalPenguranganLuar - totalPenggunaanPenjualan).toFixed(2)
  );
}

export function hitungSelisihStok(stokAktual, stokSeharusnya) {
  if (stokAktual < 0) {
    throw new Error("Stok aktual tidak boleh negatif.");
  }
  return Number((stokAktual - stokSeharusnya).toFixed(2));
}