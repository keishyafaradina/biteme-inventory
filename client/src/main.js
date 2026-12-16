import './style.css';

const API_BASE = 'http://localhost:3000';
const app = document.getElementById('app');

let state = {
  token: localStorage.getItem('biteme_token') || null,
  username: localStorage.getItem('biteme_user') || 'admin',
  activeTab: 'dashboard',
  invTypeTab: 'siap_pakai',
  search: '',
  filterStatus: 'all',
  loading: false,
  ingredients: [],
  menus: [],
  closingLogs: [],
  crossChecks: [],
  usageSummary: [],
  usageDetails: [],
  activities: [],
  editingInv: null,
  editingMenu: null
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatUsage(qty, unit) {
  const num = Number(qty);
  if (unit === 'kg') return `${num} kg (${Math.round(num * 1000)} gr)`;
  if (unit === 'liter') return `${num} liter (${Math.round(num * 1000)} ml)`;
  if (unit === 'pack') {
    const grams = Math.round(num * 100);
    return num < 1 ? `${grams} gr (${num} pack)` : `${num} pack (${grams} gr)`;
  }
  return `${num} ${escapeHtml(unit)}`;
}

function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {})
    }
  });

  if (res.status === 401) {
    localStorage.removeItem('biteme_token');
    localStorage.removeItem('biteme_user');
    state.token = null;
    renderLogin();
    throw new Error('Sesi berakhir, silakan login ulang.');
  }

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Endpoint ${path} gagal (${res.status}). Pastikan server terbaru berjalan.`);
  }
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan pada server.');
  return data;
}

async function loadInitialData() {
  state.loading = true;
  renderApp();
  try {
    const [ingredients, menus, closingLogs, crossChecks, usageToday, activities] = await Promise.all([
      apiFetch('/api/ingredients'),
      apiFetch('/api/menus'),
      apiFetch('/api/closing'),
      apiFetch('/api/cross-checks'),
      apiFetch('/api/usage-today'),
      apiFetch('/api/activities')
    ]);
    state.ingredients = ingredients.map((i) => ({
      ...i,
      stock: Number(i.stock),
      initialStock: Number(i.initialStock ?? i.stock),
      minStock: Number(i.minStock)
    }));
    state.menus = menus;
    state.closingLogs = closingLogs;
    state.crossChecks = crossChecks;
    state.usageSummary = usageToday.summary || [];
    state.usageDetails = usageToday.details || [];
    state.activities = activities;
  } catch (err) {
    showToast(err.message);
  } finally {
    state.loading = false;
    renderApp();
  }
}

function getStockStatus(item) {
  if (item.stock <= 0) return { label: 'Habis', cls: 'badge-empty', key: 'empty' };
  if (item.stock <= item.minStock) return { label: 'Stok Menipis', cls: 'badge-low', key: 'low' };
  return { label: 'Aman', cls: 'badge-ok', key: 'ok' };
}

function renderLogin() {
  app.innerHTML = `
    <div class="login-wrapper">
      <div class="login-hero">
        <div class="brand-pill">🍽️ BiteMe F&B Inventory System</div>
        <div>
          <h1>Kelola Inventory Siap Pakai, Penjualan & Cross Check.</h1>
          <p>Pantau stok bahan siap pakai vs bahan mentah, potong stok otomatis dari penjualan menu, dan kontrol selisih stok saat closing.</p>
          <div class="hero-highlights">
            <div class="hero-item">📦 Pemisahan Bahan Siap Pakai & Bahan Mentah Pendukung</div>
            <div class="hero-item">⚡ Potong Stok Otomatis Saat Penjualan & Rekap Pemakaian Harian</div>
            <div class="hero-item">✅ Cross Check Stok Aktual vs Stok Seharusnya & Closing</div>
          </div>
        </div>
        <div style="font-size: 13px; color: #a1a1aa;">BiteMe SRS v1.0 • MySQL Connected</div>
      </div>

      <div class="login-form-side">
        <form class="login-card" id="loginForm">
          <h2>Selamat Datang</h2>
          <p class="subtitle">Masuk ke akun pengelola BiteMe Anda.</p>
          <div class="error-box" id="loginError"></div>
          <div class="form-group">
            <label for="username">Username</label>
            <input class="input" id="username" type="text" placeholder="admin" required />
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input class="input" id="password" type="password" placeholder="••••••••" required />
          </div>
          <button class="btn btn-primary btn-full" type="submit" id="loginBtn">Masuk ke Dashboard</button>
        </form>
      </div>
    </div>
  `;

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorBox = document.getElementById('loginError');
    const btn = document.getElementById('loginBtn');
    errorBox.style.display = 'none';
    btn.disabled = true;
    btn.textContent = 'Memproses...';

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Username atau password salah.');

      state.token = data.token;
      state.username = data.username || username;
      localStorage.setItem('biteme_token', state.token);
      localStorage.setItem('biteme_user', state.username);
      await loadInitialData();
      showToast(`Selamat datang, ${state.username}!`);
    } catch (err) {
      errorBox.textContent = err.message === 'Failed to fetch'
        ? 'Tidak bisa terhubung ke server (pastikan node server.js menyala).'
        : err.message;
      errorBox.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Masuk ke Dashboard';
    }
  });
}
// Mengelola data inventory (siap pakai & bahan mentah) serta pencatatan perubahan stok
function renderDashboardAndInventory() {
  const readyItems = state.ingredients.filter((i) => i.itemType === 'siap_pakai');
  const rawItems = state.ingredients.filter((i) => i.itemType === 'mentah');
  const lowOrEmptyReady = readyItems.filter((i) => i.stock <= i.minStock);
  const safeCount = readyItems.length - lowOrEmptyReady.length;
  const safePercent = readyItems.length ? Math.round((safeCount / readyItems.length) * 100) : 100;
  const latestFiveSales = state.closingLogs.slice(0, 5);

  const filtered = state.ingredients.filter((item) => {
    const matchType = item.itemType === state.invTypeTab;
    const matchText = item.name.toLowerCase().includes(state.search.toLowerCase()) ||
      item.category.toLowerCase().includes(state.search.toLowerCase());
    const matchStatus = state.filterStatus === 'all' || getStockStatus(item).key === state.filterStatus;
    return matchType && matchText && matchStatus;
  });

  return `
    <div class="topbar">
      <div>
        <h1>Dashboard & Inventory</h1>
        <p>Ringkasan kondisi stok, info bahan mentah pendukung, dan pengelolaan data bahan.</p>
      </div>
      <div style="display: flex; gap: 10px;">
        <button class="btn btn-secondary" id="openAdjBtn">± Perubahan Stok</button>
        <button class="btn btn-primary" id="openInvModalBtn">+ Tambah Bahan</button>
      </div>
    </div>

    ${lowOrEmptyReady.length > 0 ? `
      <div class="alert-banner">
        <div>⚠️ <strong>Perhatian:</strong> Ada <strong>${lowOrEmptyReady.length} bahan siap pakai</strong> di bawah batas minimum.</div>
        <button class="btn btn-secondary" id="filterAlertBtn" style="padding: 6px 12px; font-size: 12px;">Lihat yang Kritis</button>
      </div>
    ` : ''}

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Kondisi Stok Aman</div>
        <div class="kpi-value" style="color: var(--success);">${safePercent}%</div>
        <div class="kpi-sub">${safeCount} dari ${readyItems.length} bahan siap pakai</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Stok Rendah / Habis</div>
        <div class="kpi-value" style="color: var(--danger);">${lowOrEmptyReady.length}</div>
        <div class="kpi-sub">Perlu restock / diolah</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Bahan Mentah</div>
        <div class="kpi-value">${rawItems.length}</div>
        <div class="kpi-sub">Informasi bahan pendukung</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Total Penjualan</div>
        <div class="kpi-value">${state.closingLogs.length}</div>
        <div class="kpi-sub">Transaksi tercatat</div>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; margin-bottom: 20px;">
      <div class="panel" style="margin-bottom: 0;">
        <div class="panel-header"><h3>🌿 Rekomendasi Bahan Mentah</h3></div>
        ${lowOrEmptyReady.length === 0
          ? `<p style="color: var(--muted); font-size: 14px;">Semua bahan siap pakai dalam kondisi aman.</p>`
          : `<div style="display: grid; gap: 10px;">
              ${lowOrEmptyReady.map((item) => `
                <div style="padding: 10px 12px; border: 1px solid #f4f4f5; border-radius: 10px; font-size: 13px;">
                  <strong>${escapeHtml(item.name)}</strong> (Sisa: <span style="color: var(--danger); font-weight:600;">${item.stock} ${escapeHtml(item.unit)}</span>)<br/>
                  <span style="color: var(--muted);">
                    ${item.rawMaterialName
                      ? `Tersedia bahan mentah <strong>${escapeHtml(item.rawMaterialName)}</strong> (${item.rawMaterialStock} ${escapeHtml(item.rawMaterialUnit)}) yang dapat diolah menjadi ${escapeHtml(item.name)}.`
                      : `Belum terhubung ke bahan mentah — lakukan penambahan stok manual.`
                    }
                  </span>
                </div>
              `).join('')}
            </div>`
        }
      </div>

      <div class="panel" style="margin-bottom: 0;">
        <div class="panel-header"><h3>🧾 5 Transaksi Penjualan Terbaru</h3></div>
        ${latestFiveSales.length === 0
          ? `<p style="color: var(--muted); font-size: 14px;">Belum ada transaksi penjualan tercatat.</p>`
          : `<table>
              <thead><tr><th>Waktu</th><th>Menu</th><th>Porsi</th></tr></thead>
              <tbody>
                ${latestFiveSales.map((s) => `
                  <tr>
                    <td style="font-size: 13px; color: var(--muted);">${escapeHtml(s.time)}</td>
                    <td><strong>${escapeHtml(s.menuName)}</strong></td>
                    <td>${s.qty} porsi</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>`
        }
      </div>
    </div>

    <div style="display: flex; gap: 10px; margin-bottom: 14px;">
      <button class="btn ${state.invTypeTab === 'siap_pakai' ? 'btn-primary' : 'btn-secondary'}" id="tabSiapPakai">Bahan Siap Pakai (${readyItems.length})</button>
      <button class="btn ${state.invTypeTab === 'mentah' ? 'btn-primary' : 'btn-secondary'}" id="tabMentah">Bahan Mentah (${rawItems.length})</button>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h3>${state.invTypeTab === 'siap_pakai' ? 'Daftar Bahan Siap Pakai' : 'Daftar Bahan Mentah Pendukung'}</h3>
        <div class="toolbar">
          <input class="input" id="searchInput" type="text" placeholder="Cari bahan / kategori..." value="${escapeHtml(state.search)}" />
          <select class="input" id="statusFilter" style="width: 160px;">
            <option value="all" ${state.filterStatus === 'all' ? 'selected' : ''}>Semua Status</option>
            <option value="ok" ${state.filterStatus === 'ok' ? 'selected' : ''}>Aman</option>
            <option value="low" ${state.filterStatus === 'low' ? 'selected' : ''}>Stok Menipis</option>
            <option value="empty" ${state.filterStatus === 'empty' ? 'selected' : ''}>Habis</option>
          </select>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Nama Bahan</th>
            <th>Kategori</th>
            <th>Stok Awal</th>
            <th>Stok Seharusnya</th>
            <th>Min. Stok</th>
            <th>Status</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.length === 0
            ? `<tr><td colspan="7" style="text-align:center; color: var(--muted);">Tidak ada bahan yang cocok.</td></tr>`
            : filtered.map((item) => {
                const st = getStockStatus(item);
                return `
                  <tr>
                    <td><strong>${escapeHtml(item.name)}</strong></td>
                    <td>${escapeHtml(item.category)}</td>
                    <td style="color: var(--muted);">${item.initialStock} ${escapeHtml(item.unit)}</td>
                    <td><strong>${item.stock} ${escapeHtml(item.unit)}</strong></td>
                    <td style="color: var(--muted);">${item.minStock} ${escapeHtml(item.unit)}</td>
                    <td><span class="badge ${st.cls}">${st.label}</span></td>
                    <td>
  <div style="display: flex; gap: 6px;">
    <button class="btn btn-secondary edit-inv-btn" data-id="${item.id}" style="padding: 6px 10px; font-size: 12px;">Ubah</button>
    <button class="btn btn-danger-soft del-inv-btn" data-id="${item.id}" data-name="${escapeHtml(item.name)}" style="padding: 6px 10px; font-size: 12px;">Hapus</button>
  </div>
</td>
                  </tr>
                `;
              }).join('')
          }
        </tbody>
      </table>
    </div>
  `;
}

// Merender tab Menu & Komposisi Inventory (form tambah/ubah menu dan daftar komposisi bahan)
function renderMenuTab() {
  const readyItems = state.ingredients.filter((i) => i.itemType === 'siap_pakai');
  const em = state.editingMenu;
  const firstComp = em?.compositions?.[0] || {};

  return `
    <div class="topbar">
      <div>
        <h1>Menu & Komposisi Inventory</h1>
        <p>Kelola daftar menu beserta bahan siap pakai (takaran minimal > 0) yang otomatis terpotong saat terjual.</p>
      </div>
    </div>

    <div class="panel">
      <h3 style="margin-bottom: 12px;">${em ? `Ubah Menu: ${escapeHtml(em.name)}` : '+ Tambah Menu & Komposisi'}</h3>
      <form id="menuForm" style="display: grid; gap: 10px;">
        <div style="display: grid; grid-template-columns: 1.5fr 1fr 1.5fr; gap: 10px;">
          <input class="input" id="menuName" placeholder="Nama Menu" required value="${em ? escapeHtml(em.name) : ''}" />
          <input class="input" id="menuPrice" type="number" min="1000" placeholder="Harga (Rp)" required value="${em ? em.price : ''}" />
          <input class="input" id="menuRecipe" placeholder="Catatan Resep (misal: Ayam 150 gr, Beras 200 gr)" required value="${em ? escapeHtml(em.recipe) : ''}" />
        </div>
        <div style="display: grid; grid-template-columns: 1.5fr 1fr auto; gap: 10px; align-items: center;">
          <select class="input" id="compIngredient">
            <option value="">-- Hubungkan Bahan Utama (Potong Otomatis) --</option>
            ${readyItems.map((i) => `
              <option value="${i.id}" ${firstComp.ingredientId === i.id ? 'selected' : ''}>
                ${escapeHtml(i.name)} (${escapeHtml(i.unit)})
              </option>
            `).join('')}
          </select>
          <input class="input" id="compQty" type="number" step="0.01" min="0.01" placeholder="Takaran per porsi" value="${firstComp.qtyUsed || ''}" />
          <div style="display: flex; gap: 8px;">
            ${em ? `<button type="button" class="btn btn-secondary" id="cancelEditMenuBtn">Batal</button>` : ''}
            <button class="btn btn-primary" type="submit">${em ? 'Simpan Perubahan' : 'Simpan Menu'}</button>
          </div>
        </div>
      </form>
    </div>

    <div class="panel">
      <table>
        <thead>
          <tr><th>Nama Menu</th><th>Harga Jual</th><th>Komposisi Potong Otomatis</th><th>Catatan Resep</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          ${state.menus.length === 0
            ? `<tr><td colspan="5" style="text-align:center; color: var(--muted);">Belum ada data menu.</td></tr>`
            : state.menus.map((m) => `
                <tr>
                  <td><strong>${escapeHtml(m.name)}</strong></td>
                  <td>Rp ${Number(m.price).toLocaleString('id-ID')}</td>
                  <td style="font-size: 13px;">
                    ${m.compositions && m.compositions.length > 0
                      ? m.compositions.map((c) => `${escapeHtml(c.ingredientName)} (${Number(c.qtyUsed)} ${escapeHtml(c.unit)})`).join(', ')
                      : `<span style="color: var(--muted);">Belum dihubungkan</span>`
                    }
                  </td>
                  <td style="color: var(--muted); font-size: 13px;">${escapeHtml(m.recipe || '-')}</td>
                  <td>
                    <div style="display: flex; gap: 6px;">
                      <button class="btn btn-secondary edit-menu-btn" data-id="${m.id}" style="padding: 6px 10px; font-size: 12px;">Ubah</button>
                      <button class="btn btn-danger-soft del-menu-btn" data-id="${m.id}" data-name="${escapeHtml(m.name)}" style="padding: 6px 10px; font-size: 12px;">Hapus</button>
                    </div>
                  </td>
                </tr>
              `).join('')
          }
        </tbody>
      </table>
    </div>
  `;
}

function renderClosingTab() {
  const readyItems = state.ingredients.filter((i) => i.itemType === 'siap_pakai');
  return `
    <div class="topbar">
      <div>
        <h1>Penjualan, Cross Check & Closing</h1>
        <p>Catat menu terjual (otomatis potong stok) serta lakukan cross check fisik sebelum menutup operasional.</p>
      </div>
    </div>

    <div class="panel">
      <h3 style="margin-bottom: 14px;">🛒 Catat Transaksi Penjualan (Potong Stok Otomatis)</h3>
      <form id="closingForm" style="display: grid; grid-template-columns: 1.5fr 1fr auto; gap: 10px; align-items: end;">
        <div class="form-group" style="margin:0;">
          <label>Pilih Menu Terjual</label>
          <select class="input" id="closingMenu">
            ${state.menus.map((m) => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group" style="margin:0;">
          <label>Jumlah Porsi</label>
          <input class="input" id="closingQty" type="number" min="1" value="1" required />
        </div>
        <button class="btn btn-primary" type="submit">Catat Penjualan</button>
      </form>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h3>✅ Cross Check Stok Fisik & Penutupan Operasional</h3>
        <button class="btn btn-secondary" id="closeWithoutCheckBtn">Closing Pakai Stok Seharusnya</button>
      </div>

      <form id="crossCheckForm">
        <table>
          <thead>
            <tr>
              <th>Bahan Siap Pakai</th>
              <th>Stok Seharusnya</th>
              <th>Stok Aktual (Hitung Fisik)</th>
              <th>Selisih (Aktual − Seharusnya)</th>
            </tr>
          </thead>
          <tbody>
            ${readyItems.map((item) => `
              <tr>
                <td><strong>${escapeHtml(item.name)}</strong> (${escapeHtml(item.unit)})</td>
                <td>${item.stock}</td>
                <td style="width: 180px;">
                  <input class="input actual-input" type="number" step="0.01" min="0"
                    data-id="${item.id}" data-name="${escapeHtml(item.name)}" data-expected="${item.stock}"
                    value="${item.stock}" required />
                </td>
                <td id="diff-${item.id}" style="font-weight: 600;">0</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="margin-top: 16px; display: flex; justify-content: flex-end;">
          <button class="btn btn-primary" type="submit">Simpan Cross Check & Closing</button>
        </div>
      </form>
    </div>
  `;
}

function renderHistoryTab() {
  return `
    <div class="topbar">
      <div>
        <h1>Riwayat Aktivitas & Pemakaian Bahan</h1>
        <p>Rekap pemakaian bahan hari ini (gr/ml), log aktivitas perubahan stok, dan hasil cross check.</p>
      </div>
    </div>

    <div class="panel">
      <div class="panel-header"><h3>📉 Total Bahan Terpakai Hari Ini</h3></div>
      ${state.usageSummary.length === 0
        ? `<p style="color: var(--muted); font-size: 14px;">Belum ada bahan yang terpakai hari ini.</p>`
        : `<table>
            <thead><tr><th>Nama Bahan</th><th>Total Terpakai Hari Ini</th></tr></thead>
            <tbody>
              ${state.usageSummary.map((u) => `
                <tr>
                  <td><strong>${escapeHtml(u.ingredientName)}</strong></td>
                  <td style="color: var(--danger); font-weight: 600;">-${formatUsage(u.totalUsed, u.unit)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>`
      }
    </div>

    <div class="panel">
      <div class="panel-header"><h3>🧾 Rincian Pemakaian Bahan per Penjualan Hari Ini</h3></div>
      ${state.usageDetails.length === 0
        ? `<p style="color: var(--muted); font-size: 14px;">Belum ada rincian pemakaian bahan hari ini.</p>`
        : `<table>
            <thead><tr><th>Jam</th><th>Menu Terjual</th><th>Bahan Terpakai</th><th>Jumlah</th></tr></thead>
            <tbody>
              ${state.usageDetails.map((d) => `
                <tr>
                  <td>${escapeHtml(d.time)}</td>
                  <td><strong>${escapeHtml(d.menuName)}</strong></td>
                  <td>${escapeHtml(d.ingredientName)}</td>
                  <td style="color: var(--danger);">-${formatUsage(d.usedQty, d.unit)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>`
      }
    </div>

    <div class="panel">
      <div class="panel-header"><h3>🕒 Log Seluruh Aktivitas Perubahan Stok</h3></div>
      ${state.activities.length === 0
        ? `<p style="color: var(--muted); font-size: 14px;">Belum ada log aktivitas.</p>`
        : `<table>
            <thead><tr><th>Waktu</th><th>Jenis Aktivitas</th><th>Keterangan</th><th>Perubahan Stok</th></tr></thead>
            <tbody>
              ${state.activities.map((a) => `
                <tr>
                  <td style="font-size: 13px; color: var(--muted);">${escapeHtml(a.time)}</td>
                  <td><span class="badge badge-ok">${escapeHtml(a.type)}</span></td>
                  <td>${escapeHtml(a.description)}</td>
                  <td><strong>${escapeHtml(a.stockChange)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>`
      }
    </div>

    <div class="panel">
      <div class="panel-header"><h3>✅ Riwayat Cross Check & Closing</h3></div>
      ${state.crossChecks.length === 0
        ? `<p style="color: var(--muted); font-size: 14px;">Belum ada catatan cross check.</p>`
        : `<table>
            <thead><tr><th>Waktu</th><th>Bahan</th><th>Seharusnya</th><th>Aktual</th><th>Selisih</th><th>Metode</th></tr></thead>
            <tbody>
              ${state.crossChecks.map((c) => `
                <tr>
                  <td>${escapeHtml(c.time)}</td>
                  <td><strong>${escapeHtml(c.ingredientName)}</strong></td>
                  <td>${c.expectedStock}</td>
                  <td>${c.actualStock}</td>
                  <td style="color: ${Number(c.difference) < 0 ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">
                    ${Number(c.difference) > 0 ? `+${c.difference}` : c.difference}
                  </td>
                  <td>${c.closingMethod === 'stok_seharusnya' ? 'Stok Seharusnya' : 'Cross Check Fisik'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>`
      }
    </div>
  `;
}

function renderDashboardContent() {
  if (state.loading) return `<div class="panel"><p style="color: var(--muted);">Memuat data dari MySQL...</p></div>`;
  if (state.activeTab === 'menu') return renderMenuTab();
  if (state.activeTab === 'closing') return renderClosingTab();
  if (state.activeTab === 'history') return renderHistoryTab();
  return renderDashboardAndInventory();
}

function renderApp() {
  if (!state.token) {
    renderLogin();
    return;
  }

  const rawMaterials = state.ingredients.filter((i) => i.itemType === 'mentah');
  const editing = state.editingInv;

  app.innerHTML = `
    <div class="app-layout">
      <aside class="sidebar">
        <div>
          <div class="sidebar-logo">
            <div class="logo-badge">B</div>
            <span>BiteMe</span>
          </div>
          <nav class="nav-list">
            <button class="nav-btn ${state.activeTab === 'dashboard' ? 'active' : ''}" data-tab="dashboard">📊 Dashboard & Stok</button>
            <button class="nav-btn ${state.activeTab === 'menu' ? 'active' : ''}" data-tab="menu">🍔 Menu & Resep</button>
            <button class="nav-btn ${state.activeTab === 'closing' ? 'active' : ''}" data-tab="closing">🧾 Penjualan & Closing</button>
            <button class="nav-btn ${state.activeTab === 'history' ? 'active' : ''}" data-tab="history">🕒 Riwayat</button>
          </nav>
        </div>

        <div class="sidebar-footer">
          <div class="user-chip">
            <span>👤 ${escapeHtml(state.username)}</span>
            <span style="color: #4ade80; font-size: 11px;">● Online</span>
          </div>
          <button class="btn btn-danger-soft btn-full" id="logoutBtn">Keluar</button>
        </div>
      </aside>

      <main class="main-area">
        ${renderDashboardContent()}
      </main>
    </div>

    <!-- MODAL TAMBAH / UBAH BAHAN -->
    <div class="modal-backdrop" id="invModal">
      <div class="modal-box">
        <h3 style="margin-bottom: 14px;">${editing ? 'Ubah Data Bahan' : 'Tambah Bahan Baru'}</h3>
        <form id="invForm">
          <div class="form-group">
            <label>Nama Bahan</label>
            <input class="input" id="invName" required value="${editing ? escapeHtml(editing.name) : ''}" placeholder="Contoh: Daging Ayam Fillet" />
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group">
              <label>Jenis Inventory</label>
              <select class="input" id="invType">
                <option value="siap_pakai" ${(!editing || editing.itemType === 'siap_pakai') ? 'selected' : ''}>Bahan Siap Pakai</option>
                <option value="mentah" ${editing?.itemType === 'mentah' ? 'selected' : ''}>Bahan Mentah</option>
              </select>
            </div>
            <div class="form-group">
              <label>Kategori</label>
              <input class="input" id="invCategory" required value="${editing ? escapeHtml(editing.category) : 'Protein'}" />
            </div>
          </div>
          <div style="display: grid; grid-template-columns: ${editing ? '1fr 1fr' : '1fr 1fr 1fr'}; gap: 10px;">
            ${!editing ? `
              <div class="form-group">
                <label>Stok Awal</label>
                <input class="input" id="invStock" type="number" step="0.01" min="0" value="10" required />
              </div>` : ''}
            <div class="form-group">
              <label>Min. Stok</label>
              <input class="input" id="invMin" type="number" step="0.01" min="0" value="${editing ? editing.minStock : 5}" required />
            </div>
            <div class="form-group">
              <label>Satuan</label>
              <select class="input" id="invUnit">
                ${['gram', 'kg', 'ml', 'liter', 'pcs', 'botol', 'pack'].map((u) =>
                  `<option value="${u}" ${editing?.unit === u ? 'selected' : ''}>${u}</option>`
                ).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Bahan Mentah Pendukung (Opsional)</label>
            <select class="input" id="invRawRel">
              <option value="">-- Tidak ada --</option>
              ${rawMaterials.map((rm) =>
                `<option value="${rm.id}" ${editing?.rawMaterialId === rm.id ? 'selected' : ''}>${escapeHtml(rm.name)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary close-modal-btn">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL PERUBAHAN STOK DI LUAR PENJUALAN  -->
    <div class="modal-backdrop" id="adjModal">
      <div class="modal-box">
        <h3 style="margin-bottom: 14px;">Perubahan Stok di Luar Penjualan</h3>
        <form id="adjForm">
          <div class="form-group">
            <label>Pilih Bahan</label>
            <select class="input" id="adjIngredient" required>
              ${state.ingredients.map((i) => `<option value="${i.id}">${escapeHtml(i.name)} (Stok: ${i.stock} ${escapeHtml(i.unit)})</option>`).join('')}
            </select>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div class="form-group">
              <label>Jenis Perubahan</label>
              <select class="input" id="adjType">
                <option value="tambah">Penambahan (+)</option>
                <option value="kurang">Pengurangan (-)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Jumlah</label>
              <input class="input" id="adjAmount" type="number" step="0.01" min="0.01" value="5" required />
            </div>
          </div>
          <div class="form-group">
            <label>Alasan / Keterangan (Wajib)</label>
            <input class="input" id="adjReason" required placeholder="Contoh: Belanja harian / Bahan rusak / Kadaluarsa" />
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary close-modal-btn">Batal</button>
            <button type="submit" class="btn btn-primary">Simpan Perubahan</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Navigasi
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
      renderApp();
    });
  });

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('biteme_token');
    localStorage.removeItem('biteme_user');
    state.token = null;
    renderLogin();
  });

  // Sub-tab Siap Pakai vs Mentah & Search
  document.getElementById('tabSiapPakai')?.addEventListener('click', () => { state.invTypeTab = 'siap_pakai'; renderApp(); });
  document.getElementById('tabMentah')?.addEventListener('click', () => { state.invTypeTab = 'mentah'; renderApp(); });

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderApp();
      const el = document.getElementById('searchInput');
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  document.getElementById('statusFilter')?.addEventListener('change', (e) => {
    state.filterStatus = e.target.value;
    renderApp();
  });

  document.getElementById('filterAlertBtn')?.addEventListener('click', () => {
    state.invTypeTab = 'siap_pakai';
    state.filterStatus = 'low';
    renderApp();
  });

  // Modal Bahan (F-2) & Penyesuaian Stok (F-5)
  const invModal = document.getElementById('invModal');
  const adjModal = document.getElementById('adjModal');
  document.querySelectorAll('.close-modal-btn').forEach((b) => {
    b.addEventListener('click', () => {
      invModal.classList.remove('open');
      adjModal.classList.remove('open');
      state.editingInv = null;
    });
  });

  document.getElementById('openInvModalBtn')?.addEventListener('click', () => {
    state.editingInv = null;
    renderApp();
    document.getElementById('invModal').classList.add('open');
  });

  document.querySelectorAll('.edit-inv-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.editingInv = state.ingredients.find((i) => i.id === Number(btn.dataset.id)) || null;
      renderApp();
      document.getElementById('invModal').classList.add('open');
    });
  });

  document.querySelectorAll('.del-inv-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm(`Yakin ingin menghapus bahan "${btn.dataset.name}"?`)) return;
      try {
        const res = await apiFetch(`/api/ingredients/${btn.dataset.id}`, { method: 'DELETE' });
        showToast(res.message);
        await loadInitialData();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  document.getElementById('invForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: document.getElementById('invName').value.trim(),
      itemType: document.getElementById('invType').value,
      category: document.getElementById('invCategory').value.trim(),
      minStock: Number(document.getElementById('invMin').value),
      unit: document.getElementById('invUnit').value,
      rawMaterialId: document.getElementById('invRawRel').value || null
    };
    try {
      if (state.editingInv) {
        const res = await apiFetch(`/api/ingredients/${state.editingInv.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast(res.message);
      } else {
        payload.stock = Number(document.getElementById('invStock').value);
        await apiFetch('/api/ingredients', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Bahan baru berhasil ditambahkan.');
      }
      state.editingInv = null;
      await loadInitialData();
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('openAdjBtn')?.addEventListener('click', () => adjModal.classList.add('open'));
  document.getElementById('adjForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/stock-adjustments', {
        method: 'POST',
        body: JSON.stringify({
          ingredientId: Number(document.getElementById('adjIngredient').value),
          adjType: document.getElementById('adjType').value,
          amount: Number(document.getElementById('adjAmount').value),
          reason: document.getElementById('adjReason').value.trim()
        })
      });
      showToast(res.message);
      await loadInitialData();
    } catch (err) {
      showToast(err.message);
    }
  });

  // Menu CRUD (F-3)
  document.getElementById('cancelEditMenuBtn')?.addEventListener('click', () => {
    state.editingMenu = null;
    renderApp();
  });

  document.querySelectorAll('.edit-menu-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.editingMenu = state.menus.find((m) => m.id === Number(btn.dataset.id)) || null;
      renderApp();
    });
  });

  document.querySelectorAll('.del-menu-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm(`Yakin ingin menghapus menu "${btn.dataset.name}"?`)) return;
      try {
        const res = await apiFetch(`/api/menus/${btn.dataset.id}`, { method: 'DELETE' });
        showToast(res.message);
        await loadInitialData();
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  document.getElementById('menuForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const ingId = document.getElementById('compIngredient').value;
    const qtyUsed = Number(document.getElementById('compQty').value);
    const payload = {
      name: document.getElementById('menuName').value.trim(),
      price: Number(document.getElementById('menuPrice').value),
      recipe: document.getElementById('menuRecipe').value.trim(),
      compositions: ingId && qtyUsed > 0 ? [{ ingredientId: Number(ingId), qtyUsed }] : []
    };
    try {
      if (state.editingMenu) {
        const res = await apiFetch(`/api/menus/${state.editingMenu.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast(res.message);
      } else {
        await apiFetch('/api/menus', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Menu baru berhasil disimpan.');
      }
      state.editingMenu = null;
      await loadInitialData();
    } catch (err) {
      showToast(err.message);
    }
  });

  // Penjualan & Potong Stok Otomatis (F-4)
  document.getElementById('closingForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const saved = await apiFetch('/api/closing', {
        method: 'POST',
        body: JSON.stringify({
          menuId: Number(document.getElementById('closingMenu').value),
          qty: Number(document.getElementById('closingQty').value)
        })
      });
      await loadInitialData();
      const infoPotong = saved.deducted?.length ? ` | Terpotong: ${saved.deducted.join(', ')}` : '';
      showToast(`Penjualan ${saved.qty} porsi ${saved.menuName} tersimpan${infoPotong}`);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Cross Check & Closing Operasional (F-7 & F-8)
  document.querySelectorAll('.actual-input').forEach((input) => {
    input.addEventListener('input', () => {
      const id = input.dataset.id;
      const expected = Number(input.dataset.expected);
      const actual = Number(input.value || 0);
      const diff = Number((actual - expected).toFixed(2));
      const cell = document.getElementById(`diff-${id}`);
      if (cell) {
        cell.textContent = diff > 0 ? `+${diff}` : String(diff);
        cell.style.color = diff < 0 ? 'var(--danger)' : 'var(--success)';
      }
    });
  });

  document.getElementById('crossCheckForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const items = Array.from(document.querySelectorAll('.actual-input')).map((el) => ({
      id: Number(el.dataset.id),
      name: el.dataset.name,
      expectedStock: Number(el.dataset.expected),
      actualStock: Number(el.value || 0)
    }));
    try {
      const res = await apiFetch('/api/operational-closing', {
        method: 'POST',
        body: JSON.stringify({ method: 'cross_check', items })
      });
      showToast(res.message);
      await loadInitialData();
    } catch (err) {
      showToast(err.message);
    }
  });

  document.getElementById('closeWithoutCheckBtn')?.addEventListener('click', async () => {
    const ok = confirm(
      'PERINGATAN: Anda memilih menutup operasional menggunakan Stok Seharusnya tanpa menghitung stok fisik.\n\n' +
      'Stok fisik di dapur mungkin berbeda dengan stok seharusnya di sistem. Tetap lanjutkan closing?'
    );
    if (!ok) return;
    try {
      const res = await apiFetch('/api/operational-closing', {
        method: 'POST',
        body: JSON.stringify({ method: 'stok_seharusnya' })
      });
      showToast(res.message);
      await loadInitialData();
    } catch (err) {
      showToast(err.message);
    }
  });
}

if (state.token) {
  loadInitialData();
} else {
  renderLogin();
}