/**
 * Omah Oelin Digital Printing - Complete Application Logic (app.js)
 * - Sinkronisasi penuh dengan Google Apps Script (getDashboardData & POST actions)
 * - Favicon SVG, Apple Touch Icon, PWA Manifest & Logo Usaha (header/nota/preview)
 * - Daftar Pelanggan, Harga Modal Produk/Pelayanan, Laba & Margin Otomatis
 * - Keranjang, Nota, WhatsApp, Stok Bahan, Keuangan 50/30/20, Ekspor/Impor JSON, Tema
 * - Tanpa tab Import Harga Mitra
 */

const API_URL =
  "https://script.google.com/macros/s/AKfycbx6fnbbrFEbkxsqLElTrbOi6ujwbsPfLvgE9bTRDTzEHBajr-yVHSwPO6kPp-QAnvO_/exec";

const PAYMENT_STORAGE_KEY = "omah_oelin_payment_methods_v1";
const BIZ_PROFILE_STORAGE_KEY = "omah_oelin_biz_profile_v1";
const PARTNER_STORAGE_KEY = "omah_oelin_partners_v1";
const CUSTOMER_STORAGE_KEY = "omah_oelin_customers_v1";
const UNIT_TYPES_STORAGE_KEY = "omah_oelin_unit_types_v1";
const EXPENSES_STORAGE_KEY = "omah_oelin_expenses_v1";
const TIER_STORAGE_KEY = "omah_oelin_product_tiers_v1";

const DEFAULT_BIZ_PROFILE = {
  nama_usaha: "Omah Oelin Digital Printing",
  alamat_usaha:
    "Kitren, RT.23/RW.05, 593, Prenggan, Kec. Kotagede, Yogyakarta 55172",
  no_hp_usaha: "",
  logo_data_url: ""
};

const KNOWN_CATEGORIES = [
  "Banner",
  "Cetak A3",
  "Merchandise",
  "Kalender",
  "Stationery",
  "Jasa"
];

const PROD_STATUSES = [
  "ANTRE_DESAIN",
  "PROSES_CETAK",
  "FINISHING",
  "SIAP_AMBIL",
  "SELESAI"
];

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Ags", "Sep", "Okt", "Nov", "Des"
];

const DEFAULT_UNIT_TYPES = [
  { code: "LUAS_M2", label: "m²", locked: true },
  { code: "QTY_SATUAN", label: "pcs", locked: true },
  { code: "LEMBAR", label: "lembar", locked: false },
  { code: "PACK", label: "pack", locked: false },
  { code: "BOX", label: "box", locked: false },
  { code: "PAKET", label: "paket", locked: false }
];

const DEFAULT_KATALOG = [
  {
    id_produk: "PRD-001",
    kategori: "Banner",
    nama_produk: "Banner Frontlite 280gr",
    tipe_hitung: "LUAS_M2",
    harga_modal: 14000,
    harga_dasar: 25000,
    harga_grosir_min10: 22000,
    id_bahan_terkait: "BHN-FR280",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-002",
    kategori: "Banner",
    nama_produk: "Banner Korcin / Backlite",
    tipe_hitung: "LUAS_M2",
    harga_modal: 22000,
    harga_dasar: 35000,
    harga_grosir_min10: 32000,
    id_bahan_terkait: "",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-003",
    kategori: "Cetak A3",
    nama_produk: "Cetak A3+ Art Carton 260gr",
    tipe_hitung: "LEMBAR",
    harga_modal: 2500,
    harga_dasar: 4500,
    harga_grosir_min10: 3800,
    id_bahan_terkait: "BHN-AC260",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-004",
    kategori: "Merchandise",
    nama_produk: "Mug Keramik Custom",
    tipe_hitung: "QTY_SATUAN",
    harga_modal: 11000,
    harga_dasar: 18000,
    harga_grosir_min10: 15000,
    id_bahan_terkait: "BHN-MUG-01",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-005",
    kategori: "Merchandise",
    nama_produk: "Tumbler Custom Grafir/Print",
    tipe_hitung: "QTY_SATUAN",
    harga_modal: 28000,
    harga_dasar: 45000,
    harga_grosir_min10: 40000,
    id_bahan_terkait: "",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-006",
    kategori: "Merchandise",
    nama_produk: "Kaos Custom Sablon DTF",
    tipe_hitung: "QTY_SATUAN",
    harga_modal: 35000,
    harga_dasar: 55000,
    harga_grosir_min10: 48000,
    id_bahan_terkait: "",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-007",
    kategori: "Merchandise",
    nama_produk: "Mangkuk Souvenir Custom",
    tipe_hitung: "BOX",
    harga_modal: 120000,
    harga_dasar: 180000,
    harga_grosir_min10: 165000,
    id_bahan_terkait: "",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-008",
    kategori: "Kalender",
    nama_produk: "Kalender Dinding Custom",
    tipe_hitung: "PACK",
    harga_modal: 70000,
    harga_dasar: 110000,
    harga_grosir_min10: 95000,
    id_bahan_terkait: "",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-009",
    kategori: "Stationery",
    nama_produk: "Nota / Map / ID Card / Kop Surat",
    tipe_hitung: "PACK",
    harga_modal: 28000,
    harga_dasar: 45000,
    harga_grosir_min10: 40000,
    id_bahan_terkait: "",
    id_mitra: "",
    aktif: true
  },
  {
    id_produk: "PRD-010",
    kategori: "Jasa",
    nama_produk: "Jasa Desain Grafis & Layout",
    tipe_hitung: "PAKET",
    harga_modal: 10000,
    harga_dasar: 35000,
    harga_grosir_min10: 0,
    id_bahan_terkait: "",
    id_mitra: "",
    aktif: true
  }
];

const DEFAULT_STOK = [
  {
    id_bahan: "BHN-FR280",
    nama_bahan: "Bahan Banner Frontlite 280gr",
    satuan_stok: "m2",
    stok_saat_ini: 60,
    batas_minimum: 15
  },
  {
    id_bahan: "BHN-AC260",
    nama_bahan: "Kertas Art Carton 260gr A3+",
    satuan_stok: "lembar",
    stok_saat_ini: 250,
    batas_minimum: 50
  },
  {
    id_bahan: "BHN-MUG-01",
    nama_bahan: "Mug Polos Coating SNI",
    satuan_stok: "pcs",
    stok_saat_ini: 36,
    batas_minimum: 10
  }
];

const DEFAULT_PAYMENT_METHODS = [
  {
    id: "PAYM-1",
    kanal: "Transfer Bank",
    nomor: "Silakan isi no. rekening di tab Keuangan & Kas",
    atas_nama: "",
    aktif: true
  }
];

const DEFAULT_PARTNERS = [
  {
    id_mitra: "MTR-001",
    nama_mitra: "Workshop Utama Kotagede",
    no_wa: "",
    layanan: "Banner, Cetak A3, Merchandise, Kalender, Stationery",
    jam_kerja: "Senin–Sabtu 08.00–21.00 WIB, Minggu setelah 12.00 WIB",
    aktif: true
  }
];

const $ = (id) => document.getElementById(id);

const fmtNum = (n) => Math.max(0, Math.round(Number(n || 0))).toLocaleString("id-ID");
const fmtRp = (n) => "Rp " + fmtNum(n);
const normCat = (val) => String(val || "").trim().toLowerCase().replace(/\s+/g, " ");

function formatCategoryLabel(rawCat) {
  const clean = String(rawCat || "").trim();
  if (!clean) return "Lainnya";
  const matched = KNOWN_CATEGORIES.find((k) => normCat(k) === normCat(clean));
  return matched || clean;
}

function normalizePhoneWA(raw) {
  let cleaned = String(raw || "").replace(/\D/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("0")) cleaned = "62" + cleaned.slice(1);
  return cleaned;
}

function parseMoney(rawVal) {
  if (typeof rawVal === "number") return Math.max(0, Math.round(rawVal));
  const digits = String(rawVal || "").replace(/\D/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

function setMoneyInput(elOrId, numVal) {
  const el = typeof elOrId === "string" ? $(elOrId) : elOrId;
  if (el) el.value = fmtNum(numVal);
}

function getMoneyInput(elOrId) {
  const el = typeof elOrId === "string" ? $(elOrId) : elOrId;
  return el ? parseMoney(el.value) : 0;
}

function bindMoneyInputs() {
  document.querySelectorAll(".money-input").forEach((input) => {
    input.addEventListener("input", () => {
      input.value = fmtNum(parseMoney(input.value));
    });
    input.addEventListener("focus", () => {
      if (parseMoney(input.value) === 0) input.select();
    });
  });
}

function parsePriceTiers(raw) {
  let arr = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      arr = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];

  return arr
    .map((t) => ({
      min_qty: Math.max(0, Number(t.min_qty ?? t.min ?? 0)),
      harga_satuan: Math.max(0, parseMoney(t.harga_satuan ?? t.harga ?? 0)),
      harga_modal: (t.harga_modal === "" || t.harga_modal === undefined || t.harga_modal === null)
        ? null
        : Math.max(0, parseMoney(t.harga_modal))
    }))
    .filter((t) => t.min_qty > 0 && t.harga_satuan > 0)
    .sort((a, b) => a.min_qty - b.min_qty);
}

function loadSavedTiersMap() {
  try {
    const raw = localStorage.getItem(TIER_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveSavedTiersMap(map) {
  localStorage.setItem(TIER_STORAGE_KEY, JSON.stringify(map));
}

function collectKatTierRows() {
  const container = $("katTierRows");
  if (!container) return [];
  const rows = [...container.querySelectorAll(".tier-row")];
  return rows
    .map((row) => {
      const minRaw = row.querySelector(".tier-min-qty")?.value;
      const hargaRaw = row.querySelector(".tier-harga")?.value;
      const modalRaw = row.querySelector(".tier-modal")?.value;
      return {
        min_qty: Math.max(0, Number(minRaw || 0)),
        harga_satuan: Math.max(0, parseMoney(hargaRaw)),
        harga_modal: String(modalRaw || "").trim() === "" ? null : Math.max(0, parseMoney(modalRaw))
      };
    })
    .filter((t) => t.min_qty > 0)
    .sort((a, b) => a.min_qty - b.min_qty);
}

function renderKatTierRows(tiers = []) {
  const container = $("katTierRows");
  if (!container) return;

  const list = Array.isArray(tiers) ? tiers : [];
  if (list.length === 0) {
    container.innerHTML = '<div class="row-sub">Belum ada tier kustom. Menggunakan harga dasar & grosir min. 10.</div>';
    return;
  }

  container.innerHTML = list.map((t, i) => `
    <div class="tier-row" data-tier-idx="${i}" style="display:grid; grid-template-columns: 110px 1fr 1fr auto; gap:6px; align-items:center;">
      <input type="number" class="tier-min-qty" min="1" step="any" placeholder="Min Qty" value="${Number(t.min_qty || 1)}" />
      <input type="text" class="tier-harga money-input" inputmode="numeric" placeholder="Harga (Rp)" value="${fmtNum(t.harga_satuan || 0)}" />
      <input type="text" class="tier-modal money-input" inputmode="numeric" placeholder="Modal (opsional)" value="${t.harga_modal === null || t.harga_modal === undefined ? "" : fmtNum(t.harga_modal)}" />
      <button type="button" class="btn btn-sm btn-remove-tier" title="Hapus tier">×</button>
    </div>
  `).join("");

  container.querySelectorAll(".money-input").forEach((input) => {
    input.addEventListener("input", () => {
      input.value = fmtNum(parseMoney(input.value));
    });
  });

  container.querySelectorAll(".btn-remove-tier").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = collectKatTierRows();
      const idx = Number(btn.closest(".tier-row")?.dataset.tierIdx);
      current.splice(idx, 1);
      renderKatTierRows(current);
    });
  });
}

function bindKatalogTierEditor() {
  const btn = $("btnAddPriceTier");
  if (!btn || btn.dataset.tierBound === "1") return;
  btn.dataset.tierBound = "1";

  btn.addEventListener("click", () => {
    const current = collectKatTierRows();
    const baseHarga = getMoneyInput("katHargaDasar") || 0;
    const baseModal = getMoneyInput("katHargaModal") || 0;
    const nextMin = current.length > 0
      ? Number(current[current.length - 1].min_qty || 10) * 2
      : 10;

    current.push({
      min_qty: nextMin,
      harga_satuan: baseHarga,
      harga_modal: baseModal > 0 ? baseModal : null
    });
    renderKatTierRows(current);
  });
}

function getProductTiers(prod) {
  if (!prod) return [];
  let tiers = typeof parsePriceTiers === "function"
    ? parsePriceTiers(prod.price_tiers || prod.tier_harga_json)
    : [];
  if (tiers.length === 0 && typeof loadSavedTiersMap === "function") {
    const savedMap = loadSavedTiersMap();
    tiers = typeof parsePriceTiers === "function"
      ? parsePriceTiers(savedMap[prod.id_produk])
      : [];
  }
  return tiers;
}

function renderProductTierInfo(prod, qty, panjangCm = 0, lebarCm = 0) {
  const box = $("productTierInfo");
  if (!box) return;

  const tiers = getProductTiers(prod);
  if (!prod || tiers.length === 0) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }

  const isArea = String(prod.tipe_hitung || "").toUpperCase() === "LUAS_M2";
  const m2 = isArea
    ? Math.max(1, (Number(panjangCm || 0) * Number(lebarCm || 0)) / 10000)
    : 1;
  const basisQty = isArea ? m2 * qty : qty;
  const unitLabel = isArea ? "m²" : (getUnitLabel(prod.tipe_hitung) || "pcs");

  const activeTier = [...tiers]
    .sort((a, b) => b.min_qty - a.min_qty)
    .find((t) => basisQty >= t.min_qty);

  const chips = tiers.map((t) => {
    const isActive = activeTier && activeTier.min_qty === t.min_qty;
    const modalTxt = t.harga_modal !== null && t.harga_modal !== undefined
      ? ` · Modal ${fmtRp(t.harga_modal)}`
      : "";
    return `<span class="tier-chip ${isActive ? "is-active" : ""}">Min ${t.min_qty} ${unitLabel}: ${fmtRp(t.harga_satuan)}${modalTxt}</span>`;
  }).join("");

  const statusTxt = activeTier
    ? `Tier aktif: <strong>Min ${activeTier.min_qty} ${unitLabel}</strong> (${fmtRp(activeTier.harga_satuan)})`
    : `Punya ${tiers.length} tier harga (belum mencapai min. ${tiers[0].min_qty} ${unitLabel})`;

  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="tier-info-head">
      <span class="tier-badge">TIER AKTIF</span>
      <span>${statusTxt}</span>
    </div>
    <div class="tier-chip-list">${chips}</div>
  `;
}


// ==========================================
// STORAGE & STATE
// ==========================================
function loadBizProfile() {
  try {
    const raw = localStorage.getItem(BIZ_PROFILE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BIZ_PROFILE };
    const p = JSON.parse(raw);
    return {
      nama_usaha: String(p.nama_usaha || DEFAULT_BIZ_PROFILE.nama_usaha).trim()
        || DEFAULT_BIZ_PROFILE.nama_usaha,
      alamat_usaha: String(p.alamat_usaha || DEFAULT_BIZ_PROFILE.alamat_usaha).trim()
        || DEFAULT_BIZ_PROFILE.alamat_usaha,
      no_hp_usaha: String(p.no_hp_usaha || "").trim(),
      logo_data_url: String(p.logo_data_url || "")
    };
  } catch {
    return { ...DEFAULT_BIZ_PROFILE };
  }
}

function saveBizProfileToStorage() {
  localStorage.setItem(BIZ_PROFILE_STORAGE_KEY, JSON.stringify(state.bizProfile));
}

function loadPaymentMethods() {
  try {
    const raw = localStorage.getItem(PAYMENT_STORAGE_KEY);
    if (!raw) return [...DEFAULT_PAYMENT_METHODS];
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p : [...DEFAULT_PAYMENT_METHODS];
  } catch {
    return [...DEFAULT_PAYMENT_METHODS];
  }
}

function savePaymentMethods() {
  localStorage.setItem(PAYMENT_STORAGE_KEY, JSON.stringify(state.paymentMethods));
}

function loadPartners() {
  try {
    const raw = localStorage.getItem(PARTNER_STORAGE_KEY);
    if (!raw) return [...DEFAULT_PARTNERS];
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p : [...DEFAULT_PARTNERS];
  } catch {
    return [...DEFAULT_PARTNERS];
  }
}

function savePartners() {
  localStorage.setItem(PARTNER_STORAGE_KEY, JSON.stringify(state.partners));
}

function loadCustomers() {
  try {
    const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) return [];
    const c = JSON.parse(raw);
    return Array.isArray(c) ? c : [];
  } catch {
    return [];
  }
}

function saveCustomers() {
  localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(state.customers));
}

function loadExpenses() {
  try {
    const raw = localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) return [];
    const e = JSON.parse(raw);
    return Array.isArray(e) ? e : [];
  } catch {
    return [];
  }
}

function saveExpenses() {
  localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(state.expenses));
}

function loadUnitTypes() {
  try {
    const raw = localStorage.getItem(UNIT_TYPES_STORAGE_KEY);
    if (!raw) return DEFAULT_UNIT_TYPES.map((u) => ({ ...u }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_UNIT_TYPES.map((u) => ({ ...u }));
    }
    const clean = [];
    const seen = new Set();
    DEFAULT_UNIT_TYPES.slice(0, 2).forEach((base) => {
      seen.add(base.code);
      clean.push({ ...base });
    });
    parsed.forEach((item) => {
      const code = String(item.code || "").trim().toUpperCase().replace(/[^A-Z0-9_]+/g, "_");
      const label = String(item.label || "").trim();
      if (!code || !label || seen.has(code)) return;
      seen.add(code);
      clean.push({
        code,
        label,
        locked: code === "LUAS_M2" || code === "QTY_SATUAN"
      });
    });
    return clean;
  } catch {
    return DEFAULT_UNIT_TYPES.map((u) => ({ ...u }));
  }
}

function saveUnitTypes() {
  localStorage.setItem(UNIT_TYPES_STORAGE_KEY, JSON.stringify(state.unitTypes));
}

const state = {
  bizProfile: loadBizProfile(),
  draftLogoUrl: loadBizProfile().logo_data_url,
  katalog: [...DEFAULT_KATALOG],
  stok: [...DEFAULT_STOK],
  unitTypes: loadUnitTypes(),
  paymentMethods: loadPaymentMethods(),
  partners: loadPartners(),
  customers: loadCustomers(),
  expenses: loadExpenses(),
  cart: [],
  orders: [],
  details: [],
  pembayaran: [],
  activeNota: null,
  activeWaTemplate: "konfirmasi",
  defaultPageTitle: "",
  katalogPage: 1,
  katalogPageSize: 5,
  katalogShowAll: false
};

function normalizeClientKatalogItem(raw) {
  const colH = String(raw.id_mitra ?? "").trim();
  const colI = String(raw.aktif ?? "").trim();
  const isBoolStr = (v) => /^(true|false|1|0|ya|aktif)$/i.test(v);

  const savedMap = loadSavedTiersMap();
  const idProd = String(raw.id_produk || "").trim();
  const parsedTiers = parsePriceTiers(raw.tier_harga_json ?? raw.price_tiers);
  const priceTiers = parsedTiers.length > 0 ? parsedTiers : (savedMap[idProd] || []);


  let idMitra = colH;
  let aktifRaw = colI;

  if (colI === "" && isBoolStr(colH)) {
    idMitra = "";
    aktifRaw = colH;
  }

  const isAktif = aktifRaw === ""
    ? true
    : /^(true|1|ya|aktif)$/i.test(aktifRaw);

  const hargaDasar = Number(raw.harga_dasar || 0);
  const rawModal = raw.harga_modal ?? raw.modal_dasar;
  const hargaModal = rawModal !== undefined && rawModal !== ""
    ? Number(rawModal || 0)
    : Math.round(hargaDasar * 0.6);

  return {
    ...raw,
    id_produk: String(raw.id_produk || "").trim(),
    kategori: formatCategoryLabel(raw.kategori),
    nama_produk: String(raw.nama_produk || "").trim(),
    tipe_hitung: String(raw.tipe_hitung || "QTY_SATUAN").trim().toUpperCase(),
    harga_modal: hargaModal,
    harga_dasar: hargaDasar,
    harga_grosir_min10: Number(raw.harga_grosir_min10 || 0),
    id_bahan_terkait: String(raw.id_bahan_terkait || "").trim(),
    id_mitra: idMitra,
    aktif: isAktif
  };
}

function calcProductMargin(costPrice, sellPrice) {
  const modal = Number(costPrice || 0);
  const jual = Number(sellPrice || 0);
  const profit = jual - modal;
  const marginPct = jual > 0 ? ((profit / jual) * 100).toFixed(1) : "0.0";
  return { costPrice: modal, sellPrice: jual, profit, marginPct };
}

function updateKatalogMarginPreview() {
  const previewEl = $("katMarginPreview");
  if (!previewEl) return;

  const modal = getMoneyInput("katHargaModal");
  const jual = getMoneyInput("katHargaDasar");
  const profit = jual - modal;
  const marginPct = jual > 0 ? ((profit / jual) * 100).toFixed(1) : "0.0";
  const sign = profit < 0 ? "-" : "";

  previewEl.textContent = `Estimasi Laba: ${sign}${fmtRp(Math.abs(profit))} (${marginPct}%)`;
}

function bindKatalogMarginPreview() {
  ["katHargaModal", "katHargaDasar"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("input", updateKatalogMarginPreview);
    el.addEventListener("change", updateKatalogMarginPreview);
  });
  updateKatalogMarginPreview();
}

function collectKatTierRows() {
  const container = $("katTierRows");
  if (!container) return [];
  const rows = [...container.querySelectorAll(".tier-row")];
  return parsePriceTiers(
    rows.map((row) => ({
      min_qty: row.querySelector(".tier-min-qty")?.value,
      harga_satuan: row.querySelector(".tier-harga")?.value,
      harga_modal: row.querySelector(".tier-modal")?.value
    }))
  );
}

function bindKatalogTierEditor() {
  $("btnAddPriceTier")?.addEventListener("click", () => {
    const current = collectKatTierRows();
    const nextMin = current.length > 0
      ? Number(current[current.length - 1].min_qty || 10) * 2
      : 10;
    current.push({ min_qty: nextMin, harga_satuan: 0, harga_modal: null });
    renderKatTierRows(current);
  });
}

// ==========================================
// GOOGLE APPS SCRIPT API & SINKRONISASI
// ==========================================
async function postApi(payload) {
  if (!API_URL) return null;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    return await res.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

async function syncFromSheets() {
  const banner = $("connectionBanner");
  if (!API_URL) {
    if (banner) {
      banner.textContent = "Mode Lokal aktif: isi variabel API_URL untuk menghubungkan ke Google Sheets.";
    }
    return;
  }
  if (banner) banner.textContent = "Menghubungkan ke Google Sheets...";

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(`${API_URL}?action=getDashboardData`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const json = await res.json();
    if (!json || json.ok === false) {
      throw new Error((json && json.error) || "Respons Google Sheets tidak valid.");
    }

    const data = json.data || {};

    if (Array.isArray(data.katalog) && data.katalog.length > 0) {
      state.katalog = data.katalog
        .map(normalizeClientKatalogItem)
        .filter((item) => item.aktif !== false)
        .reverse();
      ensureUnitTypesFromKatalog();
      populateUnitTypeSelect($("katTipeHitung")?.value || "");
      renderUnitTypeChips();
    }

    if (Array.isArray(data.stok) && data.stok.length > 0) {
      state.stok = [...data.stok].reverse();
    }

    if (Array.isArray(data.mitra)) {
      if (data.mitra.length > 0) {
        state.partners = [...data.mitra].reverse();
        savePartners();
      } else if (state.partners.length > 0) {
        for (const m of state.partners) {
          await postApi({ action: "upsertPartner", ...m });
        }
      }
    }

    if (Array.isArray(data.pelanggan) && data.pelanggan.length > 0) {
      state.customers = [...data.pelanggan].reverse();
      saveCustomers();
    }

    state.orders = (data.orders || []).slice().reverse();
    state.details = data.details || [];
    state.pembayaran = (data.pembayaran || []).slice().reverse();
    state.katalogPage = 1;

    populatePartnerSelect($("katMitraId")?.value || "");
    populateCustomerSelect($("orderCustomerSelect")?.value || "");
    populateProdukSelect();
    renderCustomersTable();
    renderOrdersTable();
    renderInventoryTab();
    renderFinanceTab();
    renderPartnersTable();

    if (banner) {
      banner.textContent = "Terhubung ke Google Sheets — data katalog, modal, stok, mitra, pelanggan, order & kas tersinkronisasi.";
    }
  } catch (err) {
    if (banner) {
      banner.textContent = "Gagal sinkronisasi Google Sheets: " + err.message;
    }
  }
}

// ==========================================
// IDENTITAS USAHA, LOGO, FAVICON & PWA
// ==========================================
function sanitizeFilePart(str, fallback = "") {
  return String(str || "")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || fallback;
}

function buildPdfFilenameBase(order) {
  const invPart = sanitizeFilePart(order && order.no_nota, "INV");
  const custPart = sanitizeFilePart(order && order.nama_pelanggan, "Pelanggan");
  return `${invPart}-${custPart}`;
}

function getInitials(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "OO";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function buildDefaultIconSvg() {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    "<defs>",
    '<linearGradient id="kasirGrad" x1="0%" y1="0%" x2="100%" y2="100%">',
    '<stop offset="0%" stop-color="#ea580c"/>',
    '<stop offset="100%" stop-color="#f59e0b"/>',
    "</linearGradient>",
    "</defs>",
    '<rect width="512" height="512" rx="112" fill="url(#kasirGrad)"/>',
    '<rect x="28" y="28" width="456" height="456" rx="92" fill="none"',
    ' stroke="#fef3c7" stroke-opacity="0.45" stroke-width="6"/>',
    '<path d="M176 92 h116 v64 h-116 z" fill="#ffffff"/>',
    '<rect x="196" y="112" width="76" height="8" rx="4" fill="#ea580c"/>',
    '<rect x="196" y="130" width="52" height="8" rx="4" fill="#fdba74"/>',
    '<rect x="308" y="116" width="64" height="40" rx="8" fill="#ffffff"/>',
    '<rect x="318" y="128" width="44" height="16" rx="4" fill="#1e293b"/>',
    '<path d="M124 176 h264 l24 148 H100 Z" fill="#fffbeb"/>',
    '<rect x="148" y="200" width="38" height="24" rx="6" fill="#ea580c"/>',
    '<rect x="200" y="200" width="38" height="24" rx="6" fill="#ea580c"/>',
    '<rect x="252" y="200" width="38" height="24" rx="6" fill="#ea580c"/>',
    '<rect x="148" y="236" width="38" height="24" rx="6" fill="#ea580c"/>',
    '<rect x="200" y="236" width="38" height="24" rx="6" fill="#ea580c"/>',
    '<rect x="252" y="236" width="38" height="24" rx="6" fill="#ea580c"/>',
    '<rect x="310" y="200" width="54" height="60" rx="8" fill="#15803d"/>',
    '<rect x="100" y="336" width="312" height="68" rx="14" fill="#ffffff"/>',
    '<rect x="224" y="362" width="64" height="16" rx="8" fill="#ea580c"/>',
    "</svg>"
  ].join("");
}

function getDefaultLogoSvgDataUrl() {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(buildDefaultIconSvg());
}

function renderLogoBox(containerEl, logoDataUrl, businessName) {
  if (!containerEl) return;
  const activeLogo = logoDataUrl || getDefaultLogoSvgDataUrl();
  containerEl.innerHTML = `<img src="${activeLogo}" alt="Logo ${businessName}" />`;
}

function applyPhoneText(el, phoneVal) {
  if (!el) return;
  const clean = String(phoneVal || "").trim();
  if (clean) {
    el.textContent = `HP / WA: ${clean}`;
    el.classList.remove("hidden");
  } else {
    el.textContent = "";
    el.classList.add("hidden");
  }
}

function applyBizProfileUI() {
  const bizName = state.bizProfile.nama_usaha || DEFAULT_BIZ_PROFILE.nama_usaha;
  const bizAddress = state.bizProfile.alamat_usaha || DEFAULT_BIZ_PROFILE.alamat_usaha;
  const bizPhone = state.bizProfile.no_hp_usaha || "";
  const logoUrl = state.bizProfile.logo_data_url || "";

  state.defaultPageTitle = `${bizName} — POS & Order`;
  document.title = state.defaultPageTitle;

  if ($("headerBusinessName")) $("headerBusinessName").textContent = bizName;
  if ($("headerBusinessAddress")) $("headerBusinessAddress").textContent = bizAddress;
  applyPhoneText($("headerBusinessPhone"), bizPhone);

  if ($("notaBusinessName")) $("notaBusinessName").textContent = bizName;
  if ($("notaBusinessAddress")) $("notaBusinessAddress").textContent = bizAddress;
  applyPhoneText($("notaBusinessPhone"), bizPhone);

  renderLogoBox($("headerLogoBox"), logoUrl, bizName);
  renderLogoBox($("notaLogoBox"), logoUrl, bizName);

  if ($("bizNameInput")) $("bizNameInput").value = bizName;
  if ($("bizAddressInput")) $("bizAddressInput").value = bizAddress;
  if ($("bizPhoneInput")) $("bizPhoneInput").value = bizPhone;
  state.draftLogoUrl = logoUrl;
  renderLogoBox($("bizLogoPreviewThumb"), state.draftLogoUrl, bizName);

  if (state.activeNota && $("waPreviewText")) {
    $("waPreviewText").value = buildWaMessage(state.activeNota, state.activeWaTemplate);
  }
}

function compressImageToDataUrl(file, maxSize = 220) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png", 0.9));
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function renderIconToPngDataUrl(sourceUrl, size = 512) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      try {
        resolve(canvas.toDataURL("image/png"));
      } catch {
        resolve(sourceUrl);
      }
    };
    img.onerror = () => resolve(sourceUrl);
    img.src = sourceUrl;
  });
}

let deferredInstallPrompt = null;
let pwaPromptBound = false;

function bindInstallPromptOnce() {
  if (pwaPromptBound) return;
  pwaPromptBound = true;
  const btnInstall = $("btnInstallApp");
  if (!btnInstall) return;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    btnInstall.classList.remove("hidden");
  });

  btnInstall.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    btnInstall.classList.add("hidden");
  });
}

async function setupPWA() {
  bindInstallPromptOnce();

  const defaultSvgUrl = getDefaultLogoSvgDataUrl();
  const rawSource = state.bizProfile.logo_data_url || defaultSvgUrl;

  if ($("faviconSvgLink")) {
    $("faviconSvgLink").setAttribute("href", rawSource);
  }

  const icon192 = await renderIconToPngDataUrl(rawSource, 192);
  const icon512 = await renderIconToPngDataUrl(rawSource, 512);

  if ($("appleIconLink")) {
    $("appleIconLink").setAttribute("href", icon192);
  }

  const manifestObj = {
    name: `${state.bizProfile.nama_usaha} — POS`,
    short_name: state.bizProfile.nama_usaha.slice(0, 15) || "POS Usaha",
    start_url: "./",
    display: "standalone",
    background_color: "#fffbeb",
    theme_color: "#ea580c",
    icons: [
      { src: icon192, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: icon512, sizes: "512x512", type: "image/png", purpose: "any maskable" }
    ]
  };

  if ($("pwaManifestLink")) {
    $("pwaManifestLink").setAttribute(
      "href",
      "data:application/manifest+json;charset=utf-8," + encodeURIComponent(JSON.stringify(manifestObj))
    );
  }
}

function bindBizProfileEvents() {
  $("bizLogoFile")?.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      state.draftLogoUrl = await compressImageToDataUrl(file, 220);
      const name = $("bizNameInput")?.value.trim() || state.bizProfile.nama_usaha;
      renderLogoBox($("bizLogoPreviewThumb"), state.draftLogoUrl, name);
    } catch {
      alert("Gagal memuat file logo.");
    }
  });

  $("btnRemoveBizLogo")?.addEventListener("click", () => {
    state.draftLogoUrl = "";
    if ($("bizLogoFile")) $("bizLogoFile").value = "";
    const name = $("bizNameInput")?.value.trim() || state.bizProfile.nama_usaha;
    renderLogoBox($("bizLogoPreviewThumb"), "", name);
  });

  $("btnResetBizProfile")?.addEventListener("click", () => {
    state.bizProfile = { ...DEFAULT_BIZ_PROFILE };
    state.draftLogoUrl = "";
    if ($("bizLogoFile")) $("bizLogoFile").value = "";
    saveBizProfileToStorage();
    applyBizProfileUI();
    setupPWA();
  });

  $("formBusinessProfile")?.addEventListener("submit", (e) => {
    e.preventDefault();
    state.bizProfile = {
      nama_usaha: $("bizNameInput")?.value.trim() || DEFAULT_BIZ_PROFILE.nama_usaha,
      alamat_usaha: $("bizAddressInput")?.value.trim() || DEFAULT_BIZ_PROFILE.alamat_usaha,
      no_hp_usaha: $("bizPhoneInput")?.value.trim() || "",
      logo_data_url: state.draftLogoUrl || ""
    };
    saveBizProfileToStorage();
    applyBizProfileUI();
    setupPWA();
    alert("Identitas usaha (nama, alamat, kontak & logo) berhasil disimpan.");
  });
}

// ==========================================
// SATUAN HITUNG & NAVIGASI TAB / TEMA
// ==========================================
function getUnitLabel(tipeHitung) {
  const key = String(tipeHitung || "").trim().toUpperCase();
  const found = (state.unitTypes || DEFAULT_UNIT_TYPES).find((u) => u.code === key);
  if (found) return found.label;
  return key ? key.toLowerCase() : "pcs";
}

function ensureUnitTypesFromKatalog() {
  let changed = false;
  (state.katalog || []).forEach((p) => {
    const code = String(p.tipe_hitung || "").trim().toUpperCase();
    if (!code) return;
    if (!state.unitTypes.some((u) => u.code === code)) {
      state.unitTypes.push({ code, label: code.toLowerCase(), locked: false });
      changed = true;
    }
  });
  if (changed) saveUnitTypes();
}

function populateUnitTypeSelect(selectedCode = "") {
  const sel = $("katTipeHitung");
  if (!sel) return;
  const prev = selectedCode || sel.value || "LUAS_M2";
  sel.innerHTML = state.unitTypes.map((u) =>
    `<option value="${u.code}">${u.code} (${u.label})</option>`
  ).join("");
  if (state.unitTypes.some((u) => u.code === prev)) {
    sel.value = prev;
  } else if (state.unitTypes.length > 0) {
    sel.value = state.unitTypes[0].code;
  }
}

function renderUnitTypeChips() {
  const box = $("unitTypeChipsList");
  if (!box) return;
  box.innerHTML = state.unitTypes.map((u) => {
    const delBtn = u.locked
      ? `<span style="opacity:0.6; font-size:11px;">(bawaan)</span>`
      : `<button type="button" class="btn btn-sm" style="padding: 1px 6px; font-size: 11px; line-height: 1.2;" onclick="deleteUnitType('${u.code}')" title="Hapus satuan ${u.code}">×</button>`;
    return `
      <span style="display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:999px; border:1px solid var(--border, #cbd5e1); font-size:12px; background:var(--card-bg, #fff);">
        <strong>${u.code}</strong> <span>(${u.label})</span> ${delBtn}
      </span>
    `;
  }).join("");
}

window.deleteUnitType = function (code) {
  const target = state.unitTypes.find((u) => u.code === code);
  if (!target || target.locked) return;
  state.unitTypes = state.unitTypes.filter((u) => u.code !== code);
  saveUnitTypes();
  populateUnitTypeSelect($("katTipeHitung")?.value || "");
  renderUnitTypeChips();
};

function bindUnitTypeManagerEvents() {
  $("btnToggleUnitManager")?.addEventListener("click", () => {
    const box = $("unitManagerBox");
    if (!box) return;
    box.classList.toggle("hidden");
    if (!box.classList.contains("hidden")) {
      renderUnitTypeChips();
      $("newUnitCodeInput")?.focus();
    }
  });

  $("btnAddUnitType")?.addEventListener("click", () => {
    const code = ($("newUnitCodeInput")?.value || "")
      .trim().toUpperCase().replace(/[^A-Z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
    const label = ($("newUnitLabelInput")?.value || "").trim() || code.toLowerCase();
    if (!code) {
      alert("Isi kode satuan terlebih dahulu (contoh: ROLL, METER, RIM).");
      return;
    }
    const existing = state.unitTypes.find((u) => u.code === code);
    if (existing) existing.label = label;
    else state.unitTypes.push({ code, label, locked: false });

    saveUnitTypes();
    populateUnitTypeSelect(code);
    renderUnitTypeChips();
    if ($("newUnitCodeInput")) $("newUnitCodeInput").value = "";
    if ($("newUnitLabelInput")) $("newUnitLabelInput").value = "";
  });
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function getLocalDateParts(d = new Date()) {
  return {
    year: String(d.getFullYear()),
    month: pad2(d.getMonth() + 1),
    day: pad2(d.getDate()),
    hour: pad2(d.getHours()),
    minute: pad2(d.getMinutes()),
    second: pad2(d.getSeconds())
  };
}

function formatLocalDateTime(d = new Date()) {
  const p = getLocalDateParts(d);
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:${p.second}`;
}

function formatDateTimeLocalInput(d = new Date()) {
  const p = getLocalDateParts(d);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

function formatDateInput(d = new Date()) {
  const p = getLocalDateParts(d);
  return `${p.year}-${p.month}-${p.day}`;
}

function formatMonthInput(d = new Date()) {
  const p = getLocalDateParts(d);
  return `${p.year}-${p.month}`;
}

function setDefaultDateTimeInputs(now = new Date()) {
  if ($("deadlineInput")) $("deadlineInput").value = formatDateTimeLocalInput(now);
  if ($("filterTanggalKas")) $("filterTanggalKas").value = formatDateInput(now);
  if ($("filterBulanKas")) $("filterBulanKas").value = formatMonthInput(now);
}

function initTheme() {
  const saved = localStorage.getItem("pos_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  if ($("btnTheme")) {
    $("btnTheme").textContent = saved === "dark" ? "Mode Terang" : "Mode Gelap";
  }
}

function bindTabsAndTheme() {
  $("btnTheme")?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark"
      ? "light"
      : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("pos_theme", next);
    if ($("btnTheme")) {
      $("btnTheme").textContent = next === "dark" ? "Mode Terang" : "Mode Gelap";
    }
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.getAttribute("data-tab");
      ["pos", "orders", "inventory", "finance", "partners", "customers"].forEach((tab) => {
        const sec = $(`tab-${tab}`);
        if (sec) sec.classList.toggle("hidden", target !== tab);
      });
      if (target === "orders") renderOrdersTable();
      if (target === "inventory") {
        populatePartnerSelect($("katMitraId")?.value || "");
        renderInventoryTab();
      }
      if (target === "finance") renderFinanceTab();
      if (target === "partners") renderPartnersTable();
      if (target === "customers") renderCustomersTable();
    });
  });
}

// ==========================================
// DAFTAR PELANGGAN
// ==========================================
function populateCustomerSelect(selectedId = "") {
  const sel = $("orderCustomerSelect");
  if (!sel) return;
  const prev = selectedId || sel.value || "";
  sel.innerHTML = ['<option value="">-- Pelanggan Umum / Input Manual --</option>']
    .concat(
      (state.customers || []).map(
        (c) => `<option value="${c.id_pelanggan}">${c.nama_pelanggan}${c.no_wa ? ` (${c.no_wa})` : ""}</option>`
      )
    )
    .join("");
  if (prev && [...sel.options].some((o) => o.value === prev)) {
    sel.value = prev;
  }
}

function renderCustomersTable() {
  const body = $("customerTableBody");
  if (!body) return;
  const q = ($("searchCustomer")?.value || "").trim().toLowerCase();
  const list = (state.customers || []).filter((c) => {
    if (!q) return true;
    return String(c.nama_pelanggan || "").toLowerCase().includes(q)
      || String(c.no_wa || "").toLowerCase().includes(q)
      || String(c.alamat || "").toLowerCase().includes(q);
  });

  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="4" class="empty-cell">Belum ada data pelanggan</td></tr>';
    return;
  }

  body.innerHTML = list.map((c) => {
    const waNorm = normalizePhoneWA(c.no_wa);
    const waHtml = waNorm
      ? `<a href="https://wa.me/${waNorm}" target="_blank" rel="noopener">${c.no_wa}</a>`
      : (c.no_wa || "-");
    return `
      <tr>
        <td>
          <strong>${c.nama_pelanggan}</strong>
          <div class="row-sub">${c.catatan || "-"}</div>
        </td>
        <td>${c.alamat || "-"}</td>
        <td class="nowrap-cell">${waHtml}</td>
        <td class="nowrap-cell">
          <button type="button" class="btn btn-sm" onclick="useCustomerInPos('${c.id_pelanggan}')">Pakai di POS</button>
          <button type="button" class="btn btn-sm" onclick="editCustomer('${c.id_pelanggan}')">Edit</button>
          <button type="button" class="btn btn-sm" onclick="deleteCustomer('${c.id_pelanggan}')">Hapus</button>
        </td>
      </tr>
    `;
  }).join("");
}

window.useCustomerInPos = function (idPelanggan) {
  const c = state.customers.find((item) => item.id_pelanggan === idPelanggan);
  if (!c) return;
  if ($("orderCustomerSelect")) $("orderCustomerSelect").value = c.id_pelanggan;
  if ($("namaPelanggan")) $("namaPelanggan").value = c.nama_pelanggan;
  if ($("noWa")) $("noWa").value = c.no_wa || "";
  document.querySelector('.tab-btn[data-tab="pos"]')?.click();
};

window.editCustomer = function (idPelanggan) {
  const c = state.customers.find((item) => item.id_pelanggan === idPelanggan);
  if (!c) return;
  if ($("custEditId")) $("custEditId").value = c.id_pelanggan;
  if ($("custNama")) $("custNama").value = c.nama_pelanggan;
  if ($("custWa")) $("custWa").value = c.no_wa || "";
  if ($("custAlamat")) $("custAlamat").value = c.alamat || "";
  if ($("custCatatan")) $("custCatatan").value = c.catatan || "";
};

window.deleteCustomer = async function (idPelanggan) {
  state.customers = state.customers.filter((item) => item.id_pelanggan !== idPelanggan);
  saveCustomers();
  populateCustomerSelect($("orderCustomerSelect")?.value || "");
  renderCustomersTable();
  try {
    await postApi({ action: "deleteCustomer", id_pelanggan: idPelanggan });
  } catch (err) {
    console.warn("Gagal hapus pelanggan di Google Sheets:", err.message);
  }
};

function resetCustomerForm() {
  $("formCustomer")?.reset();
  if ($("custEditId")) $("custEditId").value = "";
}

function bindCustomerEvents() {
  $("searchCustomer")?.addEventListener("input", renderCustomersTable);
  $("btnResetCustomer")?.addEventListener("click", resetCustomerForm);

  $("orderCustomerSelect")?.addEventListener("change", (e) => {
    const c = state.customers.find((item) => item.id_pelanggan === e.target.value);
    if (!c) return;
    if ($("namaPelanggan")) $("namaPelanggan").value = c.nama_pelanggan;
    if ($("noWa")) $("noWa").value = c.no_wa || "";
  });

  $("formCustomer")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nama = ($("custNama")?.value || "").trim();
    if (!nama) {
      alert("Nama pelanggan wajib diisi.");
      return;
    }
    const editId = ($("custEditId")?.value || "").trim();
    const item = {
      id_pelanggan: editId || ("PLG-" + Date.now().toString().slice(-4)),
      nama_pelanggan: nama,
      no_wa: normalizePhoneWA($("custWa")?.value || ""),
      alamat: ($("custAlamat")?.value || "").trim(),
      catatan: ($("custCatatan")?.value || "").trim()
    };

    const idx = state.customers.findIndex((c) => c.id_pelanggan === item.id_pelanggan);
    if (idx >= 0) state.customers.splice(idx, 1);
    state.customers.unshift(item);

    saveCustomers();
    populateCustomerSelect(item.id_pelanggan);
    renderCustomersTable();
    resetCustomerForm();

    try {
      const res = await postApi({ action: "upsertCustomer", ...item });
      if (res && res.ok === false) throw new Error(res.error);
    } catch (err) {
      console.warn("Tersimpan lokal, sinkron pelanggan tertunda:", err.message);
    }
  });
}

// ==========================================
// MITRA PRODUKSI
// ==========================================
function getPartnerById(idMitra) {
  if (!idMitra) return null;
  return (state.partners || []).find((m) => m.id_mitra === idMitra) || null;
}

function populatePartnerSelect(selectedId = "") {
  const sel = $("katMitraId");
  if (!sel) return;
  const activePartners = (state.partners || []).filter((m) => m.aktif !== false);
  const options = ['<option value="">-- Internal / Tanpa Mitra --</option>'].concat(
    activePartners.map((m) => {
      const jam = m.jam_kerja ? ` (${m.jam_kerja})` : "";
      return `<option value="${m.id_mitra}">${m.nama_mitra}${jam}</option>`;
    })
  );
  sel.innerHTML = options.join("");
  if (selectedId && activePartners.some((m) => m.id_mitra === selectedId)) {
    sel.value = selectedId;
  } else {
    sel.value = "";
  }
}

function renderPartnersTable() {
  const body = $("mitraTableBody");
  if (!body) return;
  const q = ($("searchMitra")?.value || "").trim().toLowerCase();
  const list = (state.partners || []).filter((m) => {
    if (!q) return true;
    return String(m.nama_mitra || "").toLowerCase().includes(q)
      || String(m.layanan || "").toLowerCase().includes(q)
      || String(m.no_wa || "").toLowerCase().includes(q)
      || String(m.jam_kerja || "").toLowerCase().includes(q);
  });

  if (list.length === 0) {
    body.innerHTML = '<tr><td colspan="4" class="empty-cell">Belum ada data mitra</td></tr>';
    return;
  }

  body.innerHTML = list.map((m) => {
    const isActive = m.aktif !== false;
    const badge = isActive
      ? '<span class="badge aman">Aktif</span>'
      : '<span class="badge">Nonaktif</span>';
    const waNorm = normalizePhoneWA(m.no_wa);
    const waDisplay = waNorm
      ? `<a href="https://wa.me/${waNorm}" target="_blank" rel="noopener">${m.no_wa}</a>`
      : (m.no_wa || "-");

    return `
      <tr>
        <td>
          <strong>${m.nama_mitra}</strong> ${badge}
          <div class="row-sub">Jam kerja: ${m.jam_kerja || "-"}</div>
        </td>
        <td>${m.layanan || "-"}</td>
        <td class="nowrap-cell">${waDisplay}</td>
        <td class="nowrap-cell">
          <button type="button" class="btn btn-sm" onclick="editMitra('${m.id_mitra}')">Edit</button>
          <button type="button" class="btn btn-sm" onclick="deleteMitra('${m.id_mitra}')">Hapus</button>
        </td>
      </tr>
    `;
  }).join("");
}

window.editMitra = function (idMitra) {
  const m = state.partners.find((item) => item.id_mitra === idMitra);
  if (!m) return;
  $("mitraEditId").value = m.id_mitra;
  $("mitraNama").value = m.nama_mitra;
  $("mitraNoWa").value = m.no_wa || "";
  $("mitraLayanan").value = m.layanan || "";
  $("mitraJamKerja").value = m.jam_kerja || "";
  $("mitraAktif").value = String(m.aktif !== false);
};

window.deleteMitra = async function (idMitra) {
  state.partners = state.partners.filter((item) => item.id_mitra !== idMitra);
  state.katalog.forEach((p) => {
    if (p.id_mitra === idMitra) p.id_mitra = "";
  });
  savePartners();
  populatePartnerSelect($("katMitraId")?.value || "");
  renderPartnersTable();
  renderInventoryTab();
  renderProductPickerList();

  try {
    await postApi({ action: "deletePartner", id_mitra: idMitra });
  } catch (err) {
    console.warn("Gagal hapus mitra di Google Sheets:", err.message);
  }
};

function resetMitraForm() {
  $("formMitra")?.reset();
  if ($("mitraEditId")) $("mitraEditId").value = "";
  if ($("mitraAktif")) $("mitraAktif").value = "true";
}

function bindMitraEvents() {
  $("searchMitra")?.addEventListener("input", renderPartnersTable);
  $("btnResetMitra")?.addEventListener("click", resetMitraForm);

  $("formMitra")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = $("mitraEditId").value.trim();
    const item = {
      id_mitra: editId || ("MTR-" + Date.now().toString().slice(-4)),
      nama_mitra: $("mitraNama").value.trim(),
      no_wa: $("mitraNoWa").value.trim(),
      layanan: $("mitraLayanan").value.trim(),
      jam_kerja: $("mitraJamKerja").value.trim(),
      aktif: $("mitraAktif").value === "true"
    };

    const idx = state.partners.findIndex((m) => m.id_mitra === item.id_mitra);
    if (idx >= 0) state.partners.splice(idx, 1);
    state.partners.unshift(item);

    savePartners();
    populatePartnerSelect($("katMitraId")?.value || "");
    renderPartnersTable();
    renderInventoryTab();
    renderProductPickerList();
    resetMitraForm();

    try {
      const res = await postApi({ action: "upsertPartner", ...item });
      if (res && !res.ok) throw new Error(res.error);
    } catch (err) {
      alert("Tersimpan lokal, namun gagal sinkron ke Google Sheets: " + err.message);
    }
  });
}

// ==========================================
// POS, HARGA MODAL & KERANJANG
// ==========================================
function getFilteredProdukByKategori() {
  const cat = $("kategoriFilter")?.value || "ALL";
  const activeList = state.katalog.filter((p) => p.aktif !== false);
  if (cat === "ALL") return activeList;
  return activeList.filter((p) => normCat(p.kategori) === normCat(cat));
}

function renderProductPickerList() {
  const filtered = getFilteredProdukByKategori();
  const listEl = $("productPickerList");
  const nameEl = $("pickerSelectedName");
  const priceEl = $("pickerSelectedPrice");
  const searchInput = $("produkSearchInput");
  if (!listEl || !nameEl || !priceEl) return;

  if (filtered.length === 0) {
    const cat = $("kategoriFilter")?.value || "ALL";
    if ($("produkSelect")) $("produkSelect").value = "";
    nameEl.textContent = `Belum ada produk (${cat})`;
    priceEl.textContent = "Rp 0";
    listEl.innerHTML = `<div class="empty-cell">Belum ada produk di kategori ${cat}</div>`;
    return;
  }

  const currentId = $("produkSelect")?.value || "";
  const selected = filtered.find((p) => p.id_produk === currentId) || filtered[0];
  if ($("produkSelect")) $("produkSelect").value = selected.id_produk;

  const selUnit = getUnitLabel(selected.tipe_hitung);
  nameEl.textContent = selected.nama_produk;
  priceEl.textContent = `${fmtRp(selected.harga_dasar)}/${selUnit}`;

  const kw = (searchInput?.value || "").trim().toLowerCase();
  const searched = kw
    ? filtered.filter((p) =>
        String(p.nama_produk || "").toLowerCase().includes(kw)
        || String(p.id_produk || "").toLowerCase().includes(kw)
        || String(p.kategori || "").toLowerCase().includes(kw)
      )
    : filtered;

  if (searched.length === 0) {
    listEl.innerHTML = '<div class="empty-cell">Produk tidak ditemukan di kategori ini</div>';
    return;
  }

  listEl.innerHTML = searched.map((p) => {
    const unit = getUnitLabel(p.tipe_hitung);
    const partner = getPartnerById(p.id_mitra);
    const subParts = [formatCategoryLabel(p.kategori), `Modal: ${fmtRp(p.harga_modal || 0)}`];
    if (partner) subParts.push(`Mitra: ${partner.nama_mitra}`);
    const isSelected = p.id_produk === selected.id_produk;

    return `
      <button
        type="button"
        class="picker-option ${isSelected ? "active" : ""}"
        data-prod-id="${p.id_produk}"
        aria-pressed="${isSelected ? "true" : "false"}"
      >
        <span class="picker-option-info">
          <span class="picker-option-name">${p.nama_produk}</span>
          <span class="picker-option-sub">${subParts.join(" • ")}</span>
        </span>
        <span class="picker-option-price">${fmtRp(p.harga_dasar)}/${unit}</span>
      </button>
    `;
  }).join("");
}

function populateProdukSelect() {
  const cat = $("kategoriFilter")?.value || "ALL";
  const sel = $("produkSelect");
  if (!sel) return;
  const filtered = getFilteredProdukByKategori();

  if (filtered.length === 0) {
    sel.innerHTML = `<option value="">-- Belum ada produk di kategori ${cat} --</option>`;
    sel.disabled = true;
    if ($("btnAddItem")) $("btnAddItem").disabled = true;
    $("bannerDimsBox")?.classList.add("hidden");
    if ($("qtyLabel")) $("qtyLabel").textContent = "Jumlah";
    if ($("hargaLabel")) $("hargaLabel").textContent = "Harga Satuan (Rp)";
    setMoneyInput("hargaOverride", 0);
    setMoneyInput("modalOverride", 0);
    if ($("itemCalcDesc")) $("itemCalcDesc").textContent = `Tidak ada layanan/produk untuk kategori ${cat}`;
    if ($("itemCalcTotal")) $("itemCalcTotal").textContent = "Rp 0";
    renderProductPickerList();
    return;
  }

  sel.disabled = false;
  if ($("btnAddItem")) $("btnAddItem").disabled = false;
  const prevVal = sel.value;
  sel.innerHTML = filtered.map((p) => {
    const unit = getUnitLabel(p.tipe_hitung);
    return `<option value="${p.id_produk}">${p.nama_produk} • ${fmtRp(p.harga_dasar)}/${unit}</option>`;
  }).join("");

  if (prevVal && filtered.some((p) => p.id_produk === prevVal)) {
    sel.value = prevVal;
  }

  parsePriceTiers();
  resolveTierForProduct();
  renderProductPickerList();
  syncSelectedProductFields();
}

function bindProductPickerEvents() {
  const searchInput = $("produkSearchInput");
  const listEl = $("productPickerList");
  if (!listEl) return;

  searchInput?.addEventListener("input", renderProductPickerList);

  listEl.addEventListener("click", (e) => {
    const optBtn = e.target.closest(".picker-option");
    if (!optBtn) return;
    const prodId = optBtn.getAttribute("data-prod-id");
    if ($("produkSelect")) $("produkSelect").value = prodId;
    renderProductPickerList();
	parsePriceTiers();
	resolveTierForProduct();
    syncSelectedProductFields();
  });
}

function getSelectedProduct() {
  const filtered = getFilteredProdukByKategori();
  if (filtered.length === 0) return null;
  const id = $("produkSelect")?.value || "";
  return filtered.find((p) => p.id_produk === id) || filtered[0];
}

function parsePriceTiers(raw) {
  let arr = raw;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      arr = JSON.parse(trimmed);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(arr)) return [];

  return arr
    .map((t) => ({
      min_qty: Math.max(0, Number(t.min_qty ?? t.min ?? 0)),
      harga_satuan: Math.max(0, parseMoney(t.harga_satuan ?? t.harga ?? 0)),
      harga_modal: (t.harga_modal === "" || t.harga_modal === undefined || t.harga_modal === null)
        ? null
        : Math.max(0, parseMoney(t.harga_modal))
    }))
    .filter((t) => t.min_qty > 0 && t.harga_satuan > 0)
    .sort((a, b) => a.min_qty - b.min_qty);
}

function resolveTierForProduct(prod, qty, panjangCm = 0, lebarCm = 0) {
  if (!prod) {
    return { harga_satuan: 0, harga_modal: 0 };
  }
  const tipeHitung = String(prod.tipe_hitung || "QTY_SATUAN").toUpperCase();
  const isArea = tipeHitung === "LUAS_M2";
  const m2 = isArea
    ? Math.max(1, (Number(panjangCm || 0) * Number(lebarCm || 0)) / 10000)
    : 1;
  const basisQty = isArea ? m2 * qty : qty;
  const baseModal = Number(prod.harga_modal || 0);

  const tiers = parsePriceTiers(prod.price_tiers || prod.tier_harga_json);
  const matched = [...tiers]
    .sort((a, b) => b.min_qty - a.min_qty)
    .find((t) => basisQty >= t.min_qty);
  if (matched) {
    return {
      harga_satuan: matched.harga_satuan,
      harga_modal: matched.harga_modal !== null ? matched.harga_modal : baseModal
    };
  }

  if (!isArea && qty >= 10 && Number(prod.harga_grosir_min10 || 0) > 0) {
    return { harga_satuan: Number(prod.harga_grosir_min10), harga_modal: baseModal };
  }

  return { harga_satuan: Number(prod.harga_dasar || 0), harga_modal: baseModal };
}

function syncSelectedProductFields() {
  const prod = getSelectedProduct();
  if (!prod) return;
  const tipeHitung = String(prod.tipe_hitung || "QTY_SATUAN").toUpperCase();
  const unitLabel = getUnitLabel(tipeHitung);
  const qty = Math.max(1, Number($("qtyInput")?.value || 1));
  const p = Number($("panjangCm")?.value || 0);
  const l = Number($("lebarCm")?.value || 0);

  const tier = resolveTierForProduct(prod, qty, p, l);

  if ($("qtyLabel")) $("qtyLabel").textContent = `Jumlah (${unitLabel})`;
  if ($("hargaLabel")) $("hargaLabel").textContent = `Harga per ${unitLabel} (Rp)`;
  if ($("hargaOverride")) delete $("hargaOverride").dataset.manualEdit;
  if ($("modalOverride")) delete $("modalOverride").dataset.manualEdit;
  setMoneyInput("hargaOverride", tier.harga_satuan);
  setMoneyInput("modalOverride", tier.harga_modal);
  $("bannerDimsBox")?.classList.toggle("hidden", tipeHitung !== "LUAS_M2");
  renderProductTierInfo(prod, qty, p, l);
  updateItemPreview();
}

function computeItemTotal(prod, qty, panjangCm, lebarCm, hargaSatuan, modalSatuan = 0) {
  if (!prod) {
    return {
      total: 0,
      totalModal: 0,
      profit: 0,
      desc: "-"
    };
  }
  const tipeHitung = String(prod.tipe_hitung || "QTY_SATUAN").toUpperCase();
  const unitLabel = getUnitLabel(tipeHitung);
  if (tipeHitung === "LUAS_M2") {
    const rawM2 = (Number(panjangCm || 0) * Number(lebarCm || 0)) / 10000;
    const billedM2 = Math.max(1, rawM2);
    const m2Fmt = billedM2.toFixed(2).replace(".", ",");
    const total = Math.round(billedM2 * qty * hargaSatuan);
    const totalModal = Math.round(billedM2 * qty * Number(modalSatuan || 0));
    return {
      total,
      totalModal,
      profit: total - totalModal,
      desc: `${panjangCm}x${lebarCm} cm (${m2Fmt} m² bayar) × ${qty} × ${fmtRp(hargaSatuan)} (Modal ${fmtRp(totalModal)})`
    };
  }
  const total = Math.round(qty * hargaSatuan);
  const totalModal = Math.round(qty * Number(modalSatuan || 0));
  return {
    total,
    totalModal,
    profit: total - totalModal,
    desc: `${qty} ${unitLabel} × ${fmtRp(hargaSatuan)} (Modal ${fmtRp(totalModal)})`
  };
}

function updateItemPreview() {
  const prod = getSelectedProduct();
  if (!prod) return;
  const qty = Math.max(1, Number($("qtyInput")?.value || 1));
  const p = Number($("panjangCm")?.value || 0);
  const l = Number($("lebarCm")?.value || 0);
  const harga = getMoneyInput("hargaOverride");
  const modal = getMoneyInput("modalOverride");
  const calc = computeItemTotal(prod, qty, p, l, harga, modal);
  if ($("itemCalcDesc")) $("itemCalcDesc").textContent = calc.desc;
  if ($("itemCalcTotal")) $("itemCalcTotal").textContent = fmtRp(calc.total);
  renderProductTierInfo(prod, qty, p, l);
}

function renderCart() {
  const tbody = $("cartBody");
  if (!tbody) return;
  if (state.cart.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Belum ada item ditambahkan</td></tr>';
    return;
  }
  tbody.innerHTML = state.cart.map((item, idx) => `
    <tr>
      <td>
        <strong>${item.nama_item_snapshot}</strong>
        <div class="row-sub">Modal: ${fmtRp(item.total_modal_item || 0)} • Laba: ${fmtRp((item.total_harga_item || 0) - (item.total_modal_item || 0))}</div>
      </td>
      <td>${item.spesifikasi_catatan}</td>
      <td>${item.qty} ${getUnitLabel(item.tipe_hitung)}</td>
      <td>${fmtRp(item.total_harga_item)}</td>
      <td><button type="button" class="btn btn-sm" onclick="removeCartItem(${idx})">Hapus</button></td>
    </tr>
  `).join("");
}

window.removeCartItem = function (idx) {
  state.cart.splice(idx, 1);
  renderCart();
  updateSummary();
};

function updateSummary() {
  const subtotal = state.cart.reduce((acc, it) => acc + Number(it.total_harga_item || 0), 0);
  const totalModal = state.cart.reduce((acc, it) => acc + Number(it.total_modal_item || 0), 0);
  const desain = getMoneyInput("biayaDesain");
  const diskon = getMoneyInput("diskonInput");
  const grandTotal = Math.max(0, subtotal + desain - diskon);
  const bayar = Math.min(grandTotal, getMoneyInput("nominalBayar"));
  const sisa = Math.max(0, grandTotal - bayar);
  const estimasiLaba = grandTotal - totalModal;

  if ($("sumSubtotal")) $("sumSubtotal").textContent = fmtRp(subtotal);
  if ($("sumModal")) $("sumModal").textContent = fmtRp(totalModal);
  if ($("sumLaba")) $("sumLaba").textContent = fmtRp(estimasiLaba);
  if ($("sumDesain")) $("sumDesain").textContent = fmtRp(desain);
  if ($("sumDiskon")) $("sumDiskon").textContent = "- " + fmtRp(diskon);
  if ($("sumGrandTotal")) $("sumGrandTotal").textContent = fmtRp(grandTotal);
  if ($("sumBayar")) $("sumBayar").textContent = fmtRp(bayar);
  if ($("sumSisa")) $("sumSisa").textContent = fmtRp(sisa);

  return { subtotal, totalModal, estimasiLaba, desain, diskon, grandTotal, bayar, sisa };
}

function buildLocalNotaNumber() {
  const d = new Date();
  const p = getLocalDateParts(d);
  return `INV-${p.year}${p.month}${p.day}-${String(state.orders.length + 1).padStart(3, "0")}`;
}

function deductLocalStock(items) {
  items.forEach((it) => {
    if (!it.id_bahan_terkait) return;
    const st = state.stok.find((s) => s.id_bahan === it.id_bahan_terkait);
    if (!st) return;
    const m2 = Math.max(1, (Number(it.panjang_cm || 0) * Number(it.lebar_cm || 0)) / 10000);
    const used = it.tipe_hitung === "LUAS_M2" ? m2 * Number(it.qty || 1) : Number(it.qty || 1);
    st.stok_saat_ini = Math.max(0, Number((Number(st.stok_saat_ini || 0) - used).toFixed(2)));
  });
}

function bindPosEvents() {
  $("kategoriFilter")?.addEventListener("change", () => {
    if ($("produkSearchInput")) $("produkSearchInput").value = "";
    populateProdukSelect();
  });

  $("produkSelect")?.addEventListener("change", () => {
    renderProductPickerList();
	parsePriceTiers();
	resolveTierForProduct();
    syncSelectedProductFields();
  });

  const applyAutoTierOnChange = () => {
    const prod = getSelectedProduct();
    if (!prod) return;
    const qty = Math.max(1, Number($("qtyInput")?.value || 1));
    const p = Number($("panjangCm")?.value || 0);
    const l = Number($("lebarCm")?.value || 0);
    const tier = resolveTierForProduct(prod, qty, p, l);

    if ($("hargaOverride") && !$("hargaOverride").dataset.manualEdit) {
      setMoneyInput("hargaOverride", tier.harga_satuan);
    }
    if ($("modalOverride") && !$("modalOverride").dataset.manualEdit) {
      setMoneyInput("modalOverride", tier.harga_modal);
    }
    updateItemPreview();
  };

  $("qtyInput")?.addEventListener("input", applyAutoTierOnChange);
  ["panjangCm", "lebarCm"].forEach((id) => {
    $(id)?.addEventListener("input", applyAutoTierOnChange);
  });

  $("hargaOverride")?.addEventListener("input", () => {
    if ($("hargaOverride")) $("hargaOverride").dataset.manualEdit = "1";
    updateItemPreview();
  });
  $("modalOverride")?.addEventListener("input", () => {
    if ($("modalOverride")) $("modalOverride").dataset.manualEdit = "1";
    updateItemPreview();
  });

  $("btnAddItem")?.addEventListener("click", () => {
    const prod = getSelectedProduct();
    if (!prod) return;
    const qty = Math.max(1, Number($("qtyInput")?.value || 1));
    const isArea = prod.tipe_hitung === "LUAS_M2";
    const p = isArea ? Number($("panjangCm")?.value || 0) : 0;
    const l = isArea ? Number($("lebarCm")?.value || 0) : 0;
    const harga = getMoneyInput("hargaOverride");
    const modal = $("modalOverride") ? getMoneyInput("modalOverride") : Number(prod.harga_modal || 0);
    const fallbackSpec = isArea ? `${p}x${l} cm` : "-";
    const spec = ($("spesifikasiInput")?.value || "").trim() || fallbackSpec;
    const calc = computeItemTotal(prod, qty, p, l, harga, modal);

    state.cart.push({
      id_produk: prod.id_produk,
      kategori: formatCategoryLabel(prod.kategori),
      nama_item_snapshot: prod.nama_produk,
      tipe_hitung: prod.tipe_hitung,
      id_bahan_terkait: prod.id_bahan_terkait || "",
      id_mitra: prod.id_mitra || "",
      panjang_cm: p,
      lebar_cm: l,
      qty,
      spesifikasi_catatan: spec,
      harga_modal: modal,
      harga_satuan: harga,
      total_modal_item: calc.totalModal,
      total_harga_item: calc.total
    });

    if ($("spesifikasiInput")) $("spesifikasiInput").value = "";
    if ($("hargaOverride")) delete $("hargaOverride").dataset.manualEdit;
    if ($("modalOverride")) delete $("modalOverride").dataset.manualEdit;
    renderCart();
    updateSummary();
  });

  $("btnClearCart")?.addEventListener("click", () => {
    state.cart = [];
    if ($("hargaOverride")) delete $("hargaOverride").dataset.manualEdit;
    if ($("modalOverride")) delete $("modalOverride").dataset.manualEdit;
    renderCart();
    updateSummary();
  });

  ["biayaDesain", "diskonInput", "nominalBayar"].forEach((id) => {
    $(id)?.addEventListener("input", updateSummary);
  });

  $("btnSaveOrder")?.addEventListener("click", async () => {
    if (state.cart.length === 0) {
      alert("Tambahkan minimal 1 item ke nota terlebih dahulu.");
      return;
    }
    const nama = ($("namaPelanggan")?.value || "").trim();
    if (!nama) {
      alert("Nama pelanggan wajib diisi.");
      return;
    }

    const sum = updateSummary();
    const statusBayar = sum.bayar >= sum.grandTotal && sum.grandTotal > 0
      ? "LUNAS"
      : (sum.bayar > 0 ? "DP" : "BELUM_BAYAR");
    const nowObj = new Date();
    const nowStr = formatLocalDateTime(nowObj);
    const deadlineRaw = $("deadlineInput")?.value || formatDateTimeLocalInput(nowObj);
    const waClean = normalizePhoneWA($("noWa")?.value || "");

    // Simpan otomatis ke daftar pelanggan jika belum ada
    if (nama && !state.customers.some((c) => c.nama_pelanggan.toLowerCase() === nama.toLowerCase())) {
      state.customers.unshift({
        id_pelanggan: "PLG-" + Date.now().toString().slice(-4),
        nama_pelanggan: nama,
        no_wa: waClean,
        alamat: "",
        catatan: "Otomatis dari transaksi POS"
      });
      saveCustomers();
      populateCustomerSelect();
      renderCustomersTable();
    }

    const payload = {
      no_nota: buildLocalNotaNumber(),
      tanggal_order: nowStr,
      deadline: deadlineRaw.replace("T", " "),
      nama_pelanggan: nama,
      no_wa: waClean,
      subtotal: sum.subtotal,
      total_modal: sum.totalModal,
      estimasi_laba: sum.estimasiLaba,
      biaya_desain: sum.desain,
      diskon: sum.diskon,
      grand_total: sum.grandTotal,
      nominal_bayar: sum.bayar,
      sisa_tagihan: sum.sisa,
      status_bayar: statusBayar,
      metode_bayar: $("metodeBayar")?.value || "Tunai",
      status_produksi: "ANTRE_DESAIN",
      items: [...state.cart]
    };

    if (API_URL) {
      try {
        const json = await postApi({ action: "createOrder", ...payload });
        if (json && json.ok === false) throw new Error(json.error);
        if (json && json.data && json.data.no_nota) payload.no_nota = json.data.no_nota;
      } catch (err) {
        alert("Gagal kirim ke Google Sheets: " + err.message);
        return;
      }
    } else {
      deductLocalStock(payload.items);
    }

    if (Number(payload.nominal_bayar) > 0) {
      state.pembayaran.unshift({
        id_bayar: "PAY-" + Date.now().toString().slice(-6),
        no_nota: payload.no_nota,
        tanggal_bayar: nowStr,
        jenis_bayar: statusBayar === "LUNAS" ? "LUNAS_LANGSUNG" : "DP",
        nominal: Number(payload.nominal_bayar),
        metode: payload.metode_bayar
      });
    }

    state.orders.unshift(payload);
    payload.items.forEach((it) => state.details.push({ ...it, no_nota: payload.no_nota }));

    openNotaModal(payload, "konfirmasi");
    state.cart = [];
    renderCart();
    if ($("namaPelanggan")) $("namaPelanggan").value = "";
    if ($("noWa")) $("noWa").value = "";
    if ($("orderCustomerSelect")) $("orderCustomerSelect").value = "";
    setDefaultDateTimeInputs(new Date());
    setMoneyInput("biayaDesain", 0);
    setMoneyInput("diskonInput", 0);
    setMoneyInput("nominalBayar", 0);
    updateSummary();
  });
}


function normalizeOrderDateTimeInput(rawVal, fallback = "") {
  const clean = String(rawVal || "").trim().replace("T", " ");
  if (!clean) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return `${clean} 00:00:00`;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(clean)) return `${clean}:00`;
  return clean;
}


// ==========================================
// PEMBAYARAN, NOTA & WHATSAPP
// ==========================================
function getActivePaymentMethods() {
  return (state.paymentMethods || []).filter((m) => m.aktif !== false);
}

function formatPaymentChannelsText() {
  const activeList = getActivePaymentMethods();
  if (activeList.length === 0) {
    return "Info pembayaran: silakan aktifkan rekening/metode di tab Keuangan & Kas.";
  }
  return activeList.map((m) => {
    const an = m.atas_nama ? ` a.n. ${m.atas_nama}` : "";
    return `• ${m.kanal}: *${m.nomor}*${an}`;
  }).join("\n");
}

function renderNotaPaymentBox() {
  const box = $("notaPaymentBox");
  const listEl = $("notaPaymentList");
  if (!box || !listEl) return;

  const activeList = getActivePaymentMethods();
  if (activeList.length === 0) {
    box.classList.add("hidden");
    listEl.textContent = "";
    return;
  }

  box.classList.remove("hidden");
  listEl.textContent = activeList.map((m) => {
    const an = m.atas_nama ? ` (a.n. ${m.atas_nama})` : "";
    return `• ${m.kanal}: ${m.nomor}${an}`;
  }).join("\n");
}

function formatItemWaDetail(it) {
  const unitLabel = getUnitLabel(it.tipe_hitung);
  const pCm = Number(it.panjang_cm || 0);
  const lCm = Number(it.lebar_cm || 0);
  const isArea = String(it.tipe_hitung || "").toUpperCase() === "LUAS_M2";

  if (isArea && pCm > 0 && lCm > 0) {
    const rawM2 = (pCm * lCm) / 10000;
    const billedM2 = Math.max(1, rawM2);
    const fmtM2 = (n) => Number(n.toFixed(2)).toString().replace(".", ",");
    const rawSpec = String(it.spesifikasi_catatan || "").trim();
    const autoDim = `${pCm}x${lCm} cm`;
    const extraSpec = rawSpec && rawSpec !== "-" && rawSpec.toLowerCase() !== autoDim.toLowerCase()
      ? ` — ${rawSpec}`
      : "";
    return `${it.nama_item_snapshot} (${pCm}x${lCm} cm, ${fmtM2(billedM2)} m², ${it.qty} ${unitLabel})${extraSpec}`;
  }

  const rawSpec = String(it.spesifikasi_catatan || "").trim();
  const specText = rawSpec && rawSpec !== "-" ? ` — Spek: ${rawSpec}` : "";
  return `${it.nama_item_snapshot} (${it.qty} ${unitLabel})${specText}`;
}


function formatNotaItemSpec(it) {
  const tipe = String(it.tipe_hitung || "").trim().toUpperCase();
  const pCm = Number(it.panjang_cm || 0);
  const lCm = Number(it.lebar_cm || 0);
  const rawSpec = String(it.spesifikasi_catatan || "").trim();
  const isBanner = tipe === "LUAS_M2" || /banner|spanduk|baliho|frontlite|korcin|backlite/i.test(String(it.nama_item_snapshot || ""));

  if (isBanner && pCm > 0 && lCm > 0) {
    const rawM2 = (pCm * lCm) / 10000;
    const billedM2 = Math.max(1, rawM2);
    const fmtM2 = (n) => Number(n.toFixed(2)).toString().replace(".", ",");
    const luasText = rawM2 < 1
      ? `Luas: ${fmtM2(rawM2)} m² (bayar min. ${fmtM2(billedM2)} m²)`
      : `Luas: ${fmtM2(billedM2)} m²`;
    const extraSpec = rawSpec && rawSpec !== "-" && rawSpec.toLowerCase() !== `${pCm}x${lCm} cm`
      ? ` • ${rawSpec}`
      : "";
    return `Ukuran: ${pCm} × ${lCm} cm • ${luasText}${extraSpec}`;
  }

  return rawSpec || "-";
}


function buildWaMessage(ord, templateKey = "konfirmasi") {
  const bizName = state.bizProfile.nama_usaha || DEFAULT_BIZ_PROFILE.nama_usaha;
  const bizPhone = (state.bizProfile.no_hp_usaha || "").trim();
  const footer = bizPhone ? `— ${bizName} (${bizPhone})` : `— ${bizName}`;
  const items = ord.items || state.details.filter((d) => d.no_nota === ord.no_nota);
  const rincian = items.map(formatItemWaDetail).join("; ") || "-";

  const ringkasan = [
    `Nota: *${ord.no_nota}*`,
    `Item: ${rincian}`,
    `Total: *${fmtRp(ord.grand_total)}* | Dibayar: *${fmtRp(ord.nominal_bayar)}*`,
    `Sisa: *${fmtRp(ord.sisa_tagihan)}*`
  ].join("\n");

  if (templateKey === "preview") {
    return [
      `Halo Kak ${ord.nama_pelanggan}, preview desain *${ord.no_nota}* (${rincian}) sudah siap dicek.`,
      'Mohon cek teks, ukuran & finishing. Balas "ACC CETAK" jika sesuai atau tulis revisinya.',
      footer
    ].join("\n");
  }
  if (templateKey === "pelunasan") {
    return [
      `Halo Kak ${ord.nama_pelanggan}, pengingat pelunasan:`,
      ringkasan,
      "",
      "Rekening / Pembayaran:",
      formatPaymentChannelsText(),
      "Mohon kirim bukti transfer setelah bayar ya Kak.",
      footer
    ].join("\n");
  }
  if (templateKey === "siap_ambil") {
    return [
      `Halo Kak ${ord.nama_pelanggan}, pesanan *${ord.no_nota}* (${rincian}) sudah *SIAP DIAMBIL*.`,
      `Sisa Tagihan: *${fmtRp(ord.sisa_tagihan)}*`,
      footer
    ].join("\n");
  }
  return [
    `Halo Kak ${ord.nama_pelanggan}, order Anda sudah kami terima:`,
    ringkasan,
    `Status: *${ord.status_produksi}*`,
    footer
  ].join("\n");
}

function setActiveWaTemplate(tplKey) {
  state.activeWaTemplate = tplKey;
  document.querySelectorAll(".wa-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.getAttribute("data-tpl") === tplKey);
  });
  if (state.activeNota && $("waPreviewText")) {
    $("waPreviewText").value = buildWaMessage(state.activeNota, tplKey);
  }
}

function openNotaModal(order, defaultTpl = "konfirmasi") {
  state.activeNota = order;
  const items = order.items || state.details.filter((d) => d.no_nota === order.no_nota);
  const bizName = state.bizProfile.nama_usaha || DEFAULT_BIZ_PROFILE.nama_usaha;
  const bizAddr = state.bizProfile.alamat_usaha || DEFAULT_BIZ_PROFILE.alamat_usaha;
  const bizPhone = state.bizProfile.no_hp_usaha || "";
  const logoUrl = state.bizProfile.logo_data_url || "";

  if ($("notaBusinessName")) $("notaBusinessName").textContent = bizName;
  if ($("notaBusinessAddress")) $("notaBusinessAddress").textContent = bizAddr;
  applyPhoneText($("notaBusinessPhone"), bizPhone);
  renderLogoBox($("notaLogoBox"), logoUrl, bizName);

  if ($("notaNomor")) $("notaNomor").textContent = order.no_nota;
  if ($("notaTanggal")) $("notaTanggal").textContent = order.tanggal_order;
  if ($("notaPelanggan")) $("notaPelanggan").textContent = order.nama_pelanggan;
  if ($("notaWa")) $("notaWa").textContent = order.no_wa || "-";
  if ($("notaDeadline")) $("notaDeadline").textContent = order.deadline || "-";
  if ($("notaStatusBayar")) $("notaStatusBayar").textContent = order.status_bayar;

    if ($("notaItemsBody")) {
    $("notaItemsBody").innerHTML = items.map((it) => {
      const qtyNum = Number(it.qty) || 1;
      const totalNum = Number(it.total_harga_item) || 0;
      const unitPrice = Number(it.harga_satuan) > 0
        ? Number(it.harga_satuan)
        : (qtyNum > 0 ? Math.round(totalNum / qtyNum) : totalNum);
      const specText = formatNotaItemSpec(it);
      const pCm = Number(it.panjang_cm || 0);
      const lCm = Number(it.lebar_cm || 0);
      const subUkuran = (String(it.tipe_hitung || "").toUpperCase() === "LUAS_M2" && pCm > 0 && lCm > 0)
        ? `<div class="row-sub">Dimensi: ${pCm} cm × ${lCm} cm</div>`
        : "";

      return `
        <tr>
          <td>
            <strong>${it.nama_item_snapshot}</strong>
            ${subUkuran}
          </td>
          <td>${specText}</td>
          <td>${it.qty} ${getUnitLabel(it.tipe_hitung)}</td>
          <td>${fmtRp(unitPrice)}</td>
          <td>${fmtRp(totalNum)}</td>
        </tr>
      `;
    }).join("");
  }


  if ($("notaSubtotal")) $("notaSubtotal").textContent = fmtRp(order.subtotal);
  if ($("notaDesain")) $("notaDesain").textContent = fmtRp(order.biaya_desain);
  if ($("notaDiskon")) $("notaDiskon").textContent = "- " + fmtRp(order.diskon);
  if ($("notaGrandTotal")) $("notaGrandTotal").textContent = fmtRp(order.grand_total);
  if ($("notaBayar")) $("notaBayar").textContent = fmtRp(order.nominal_bayar);
  if ($("notaSisa")) $("notaSisa").textContent = fmtRp(order.sisa_tagihan);

  renderNotaPaymentBox();
  setActiveWaTemplate(defaultTpl);
  $("notaModal")?.classList.remove("hidden");
}

function restorePageTitle() {
  if (state.defaultPageTitle) document.title = state.defaultPageTitle;
}

function bindNotaEvents() {
  document.querySelectorAll(".wa-pill").forEach((pill) => {
    pill.addEventListener("click", () => setActiveWaTemplate(pill.getAttribute("data-tpl")));
  });

  window.addEventListener("afterprint", restorePageTitle);

  $("btnPrintNotaPdf")?.addEventListener("click", () => {
    const prevTitle = document.title;
    const pdfName = buildPdfFilenameBase(state.activeNota);
    document.title = pdfName;
    window.print();
    setTimeout(() => {
      if (document.title === pdfName) {
        document.title = prevTitle || state.defaultPageTitle;
      }
    }, 1000);
  });

  $("btnCloseNota")?.addEventListener("click", () => {
    restorePageTitle();
    $("notaModal")?.classList.add("hidden");
  });

  $("btnWaNota")?.addEventListener("click", () => {
    const ord = state.activeNota;
    if (!ord) return;
    const waNorm = normalizePhoneWA(ord.no_wa);
    const msg = $("waPreviewText")?.value || buildWaMessage(ord, state.activeWaTemplate);
    const text = encodeURIComponent(msg);
    const url = waNorm ? `https://wa.me/${waNorm}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, "_blank");
  });
}

// ==========================================
// DAFTAR ORDER & EDIT ORDER
// ==========================================
function getOrderSortTime(o) {
  const raw = String((o && (o.tanggal_order || o.deadline)) || "").trim();
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    return new Date(
      Number(m[1]),
      Number(m[2]) - 1,
      Number(m[3]),
      Number(m[4] || 0),
      Number(m[5] || 0),
      Number(m[6] || 0)
    ).getTime();
  }
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function renderOrdersTable() {
  const tbody = $("ordersBody");
  if (!tbody) return;

  const q = String($("searchOrder")?.value || "").trim().toLowerCase();
  const selectedDate = String($("filterTanggalOrder")?.value || "").trim();
  const ordersList = Array.isArray(state.orders) ? state.orders.filter(Boolean) : [];

  const filtered = ordersList
    .filter((o) => {
      const noNota = String(o.no_nota || "");
      const nama = String(o.nama_pelanggan || "");
      const matchText = !q || noNota.toLowerCase().includes(q) || nama.toLowerCase().includes(q);
      const matchDate = !selectedDate || extractYmd(o.tanggal_order) === selectedDate;
      return matchText && matchDate;
    })
    .slice()
    .sort((a, b) => {
      const diff = getOrderSortTime(b) - getOrderSortTime(a);
      if (diff !== 0) return diff;
      return String(b.no_nota || "").localeCompare(String(a.no_nota || ""));
    });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Belum ada data order</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map((o) => {
    const noNota = String(o.no_nota || "");
    const namaPelanggan = String(o.nama_pelanggan || "-");
    const statusBayar = String(o.status_bayar || "BELUM_BAYAR").toUpperCase();
    const statusProd = String(o.status_produksi || "ANTRE_DESAIN").toUpperCase();
    const grandTotal = Number(o.grand_total || 0);
    const sisaTagihan = Math.max(0, Number(o.sisa_tagihan || 0));

    const badgeClass = statusBayar === "LUNAS"
      ? "lunas"
      : (statusBayar === "DP" ? "dp" : "");

    const statusList = Array.isArray(PROD_STATUSES) && PROD_STATUSES.length > 0
      ? PROD_STATUSES
      : ["ANTRE_DESAIN", "PROSES_CETAK", "FINISHING", "SIAP_AMBIL", "SELESAI"];

    const statusOpts = statusList.map((st) =>
      `<option value="${st}" ${statusProd === st ? "selected" : ""}>${st}</option>`
    ).join("");

    const lunasiBtn = sisaTagihan > 0
      ? `<button type="button" class="btn btn-primary btn-sm" onclick="openBillingWaPreview('${noNota.replace(/'/g, "\\'")}')">Lunasi</button>`
      : "";

    const tglRaw = o.tanggal_order instanceof Date
      ? formatLocalDateTime(o.tanggal_order)
      : String(o.tanggal_order || "-");
    const tglTampil = tglRaw.slice(0, 16);

    return `
      <tr>
        <td>
          <strong>${noNota || "-"}</strong>
          <div class="row-sub">${tglTampil}</div>
        </td>
        <td>${namaPelanggan}</td>
        <td>
          <div>${fmtRp(grandTotal)}</div>
          <small class="row-sub">Sisa: ${fmtRp(sisaTagihan)}</small>
        </td>
        <td><span class="badge ${badgeClass}">${statusBayar}</span></td>
        <td>
          <select class="status-select" onchange="changeOrderStatus('${noNota.replace(/'/g, "\\'")}', this.value)">
            ${statusOpts}
          </select>
        </td>
        <td class="nowrap-cell">
          <button type="button" class="btn btn-sm" onclick="previewOrderNota('${noNota.replace(/'/g, "\\'")}')">Preview</button>
          <button type="button" class="btn btn-sm" onclick="editOrderData('${noNota.replace(/'/g, "\\'")}')">Edit</button>
          ${lunasiBtn}
        </td>
      </tr>
    `;
  }).join("");
}


window.previewOrderNota = function (noNota) {
  const ord = state.orders.find((o) => o.no_nota === noNota);
  if (!ord) return;
  const tpl = ord.status_produksi === "SIAP_AMBIL"
    ? "siap_ambil"
    : (Number(ord.sisa_tagihan) > 0 && ord.status_produksi !== "ANTRE_DESAIN"
      ? "pelunasan"
      : "konfirmasi");
  openNotaModal(ord, tpl);
};

window.reopenNota = window.previewOrderNota;

let editingOrderItems = [];

function recalcEditOrderItem(item) {
  const qty = Math.max(0, Number(item.qty || 0));
  const unitPrice = Number(item.harga_satuan || 0);
  const unitModal = Number(item.harga_modal || 0);
  const isArea = String(item.tipe_hitung || "").toUpperCase() === "LUAS_M2";
  const m2 = isArea
    ? Math.max(1, (Number(item.panjang_cm || 0) * Number(item.lebar_cm || 0)) / 10000)
    : 1;
  const multiplier = isArea ? m2 * qty : qty;

  item.qty = qty;
  item.total_harga_item = Math.round(multiplier * unitPrice);
  item.total_modal_item = Math.round(multiplier * unitModal);
}

function getOrderSubtotal(noNota) {
  const currentEditNota = $("editOrderNoNota") ? $("editOrderNoNota").value.trim() : "";
  if (noNota && currentEditNota === noNota && Array.isArray(editingOrderItems) && editingOrderItems.length > 0) {
    return editingOrderItems.reduce((acc, it) => acc + (Number(it.total_harga_item) || 0), 0);
  }

  const ord = state.orders.find((o) => o.no_nota === noNota);
  const items = (ord && Array.isArray(ord.items) && ord.items.length > 0)
    ? ord.items
    : state.details.filter((d) => d.no_nota === noNota);
  const itemSum = items.reduce((acc, it) => acc + (Number(it.total_harga_item) || 0), 0);
  if (itemSum > 0) return itemSum;
  if (ord) {
    return Math.max(
      0,
      Number(ord.subtotal || 0) || (Number(ord.grand_total || 0) - Number(ord.biaya_desain || 0) + Number(ord.diskon || 0))
    );
  }
  return 0;
}

function getEditOrderTotalModal(noNota) {
  if (Array.isArray(editingOrderItems) && editingOrderItems.length > 0) {
    return editingOrderItems.reduce((acc, it) => acc + (Number(it.total_modal_item) || 0), 0);
  }
  const ord = state.orders.find((o) => o.no_nota === noNota);
  return Number((ord && ord.total_modal) || 0);
}

function renderEditOrderItems() {
  const tbody = $("editOrderItemsBody");
  if (!tbody) return;

  if (!Array.isArray(editingOrderItems) || editingOrderItems.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Tidak ada item order</td></tr>';
    return;
  }

  tbody.innerHTML = editingOrderItems
    .map((item, idx) => {
      recalcEditOrderItem(item);
      const unitLabel = getUnitLabel(item.tipe_hitung);
      const unitPrice = Number(item.harga_satuan || 0);
      return `
        <tr data-item-idx="${idx}">
          <td>
            <strong>${item.nama_item_snapshot || item.nama_produk || item.id_produk || "-"}</strong>
            <div class="row-sub">Modal: ${fmtRp(item.total_modal_item || 0)}</div>
          </td>
          <td>${item.spesifikasi_catatan || item.spesifikasi || "-"}</td>
          <td>
            <div style="display:flex; align-items:center; gap:4px;">
              <input
                type="number"
                class="edit-item-qty"
                data-idx="${idx}"
                min="0"
                step="any"
                value="${item.qty}"
                style="width:76px;"
              />
              <span class="row-sub">${unitLabel}</span>
            </div>
          </td>
          <td>${fmtRp(unitPrice)}</td>
          <td class="edit-item-subtotal"><strong>${fmtRp(item.total_harga_item)}</strong></td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll(".edit-item-qty").forEach((input) => {
    input.addEventListener("input", () => {
      const idx = Number(input.dataset.idx);
      const target = editingOrderItems[idx];
      if (!target) return;
      target.qty = Math.max(0, Number(input.value || 0));
      recalcEditOrderItem(target);

      const row = tbody.querySelector(`tr[data-item-idx="${idx}"]`);
      if (row) {
        const subCell = row.querySelector(".edit-item-subtotal");
        if (subCell) subCell.innerHTML = `<strong>${fmtRp(target.total_harga_item)}</strong>`;
        const modalSub = row.querySelector(".row-sub");
        if (modalSub) modalSub.textContent = `Modal: ${fmtRp(target.total_modal_item || 0)}`;
      }
      updateEditOrderPreview();
    });
  });
}

function updateEditOrderPreview() {
  const noNota = $("editOrderNoNota") ? $("editOrderNoNota").value.trim() : "";
  if (!noNota) return;
  const subtotal = getOrderSubtotal(noNota);
  const totalModal = getEditOrderTotalModal(noNota);
  const desain = getMoneyInput("editOrderDesain");
  const diskon = getMoneyInput("editOrderDiskon");
  const grandTotal = Math.max(0, subtotal + desain - diskon);
  const bayar = Math.min(grandTotal, getMoneyInput("editOrderBayar"));
  const sisa = Math.max(0, grandTotal - bayar);

  if ($("editOrderCalcDesc")) {
    $("editOrderCalcDesc").textContent = `Subtotal: ${fmtRp(subtotal)} • Modal: ${fmtRp(totalModal)}`;
  }
  if ($("editOrderCalcTotal")) {
    $("editOrderCalcTotal").textContent = `Total: ${fmtRp(grandTotal)} | Sisa: ${fmtRp(sisa)}`;
  }
}

function resetEditOrderForm() {
  editingOrderItems = [];
  $("formEditOrder")?.reset();
  if ($("editOrderNoNota")) $("editOrderNoNota").value = "";
  if ($("editOrderNotaBadge")) $("editOrderNotaBadge").textContent = "-";
  if ($("editOrderItemsBody")) {
    $("editOrderItemsBody").innerHTML = '<tr><td colspan="5" class="empty-cell">Tidak ada item order</td></tr>';
  }
  $("editOrderCard")?.classList.add("hidden");
}

window.editOrderData = function (noNota) {
  const ord = state.orders.find((o) => o.no_nota === noNota);
  if (!ord) return;

  const rawSourceItems = (Array.isArray(ord.items) && ord.items.length > 0)
    ? ord.items
    : state.details.filter((d) => d.no_nota === noNota);

  // Cegah item ganda jika id_detail sama atau susunan identik berulang
  const seenKeys = new Set();
  const dedupedItems = rawSourceItems.filter((it, idx) => {
    const key = it.id_detail
      ? String(it.id_detail)
      : `${it.id_produk || ""}|${it.nama_item_snapshot || ""}|${it.qty || ""}|${it.total_harga_item || ""}|${idx}`;
    if (it.id_detail && seenKeys.has(String(it.id_detail))) return false;
    if (it.id_detail) seenKeys.add(String(it.id_detail));
    return true;
  });

  editingOrderItems = dedupedItems.map((it) => {
    const qtyNum = Math.max(1, Number(it.qty || 1));
    const totalNum = Number(it.total_harga_item || 0);
    const isArea = String(it.tipe_hitung || "").toUpperCase() === "LUAS_M2";
    const m2 = isArea
      ? Math.max(1, (Number(it.panjang_cm || 0) * Number(it.lebar_cm || 0)) / 10000)
      : 1;
    const denom = isArea ? m2 * qtyNum : qtyNum;
    const derivedPrice = Number(it.harga_satuan) > 0
      ? Number(it.harga_satuan)
      : (denom > 0 ? Math.round(totalNum / denom) : totalNum);

    const matchedProd = state.katalog.find(
      (k) =>
        (it.id_produk && String(k.id_produk) === String(it.id_produk)) ||
        (it.nama_item_snapshot && normCat(k.nama_produk) === normCat(it.nama_item_snapshot))
    );
    const resolvedModal = Number(it.harga_modal || 0) > 0
      ? Number(it.harga_modal)
      : Number((matchedProd && matchedProd.harga_modal) || 0);

    const copy = {
      ...it,
      no_nota: noNota,
      tipe_hitung: it.tipe_hitung || (matchedProd && matchedProd.tipe_hitung) || "QTY_SATUAN",
      qty: qtyNum,
      harga_satuan: derivedPrice,
      harga_modal: resolvedModal
    };
    recalcEditOrderItem(copy);
    return copy;
  });

  $("editOrderCard")?.classList.remove("hidden");
  if ($("editOrderNotaBadge")) $("editOrderNotaBadge").textContent = noNota;
  if ($("editOrderNoNota")) $("editOrderNoNota").value = noNota;
  if ($("editOrderNama")) $("editOrderNama").value = ord.nama_pelanggan || "";
  if ($("editOrderWa")) $("editOrderWa").value = ord.no_wa || "";
  if ($("editOrderTanggal")) $("editOrderTanggal").value = ord.tanggal_order || "";
  if ($("editOrderDeadline")) $("editOrderDeadline").value = ord.deadline || "";

  setMoneyInput("editOrderDesain", ord.biaya_desain || 0);
  setMoneyInput("editOrderDiskon", ord.diskon || 0);
  setMoneyInput("editOrderBayar", ord.nominal_bayar || 0);
  if ($("editOrderMetode")) $("editOrderMetode").value = ord.metode_bayar || "Tunai";
  if ($("editOrderStatusProd")) $("editOrderStatusProd").value = ord.status_produksi || "ANTRE_DESAIN";

  renderEditOrderItems();
  updateEditOrderPreview();
  $("editOrderCard")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
};

function bindOrderEditEvents() {
  $("btnResetEditOrder")?.addEventListener("click", resetEditOrderForm);
  ["editOrderDesain", "editOrderDiskon", "editOrderBayar"].forEach((id) => {
    $(id)?.addEventListener("input", updateEditOrderPreview);
  });

  $("formEditOrder")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const noNota = ($("editOrderNoNota")?.value || "").trim();
    const ord = state.orders.find((o) => o.no_nota === noNota);
    if (!ord) return;

    const namaTrim = ($("editOrderNama")?.value || "").trim();
    if (!namaTrim) {
      alert("Nama pelanggan wajib diisi.");
      return;
    }

    editingOrderItems.forEach(recalcEditOrderItem);

    const subtotal = getOrderSubtotal(noNota);
    const totalModal = getEditOrderTotalModal(noNota);
    const biayaDesain = getMoneyInput("editOrderDesain");
    const diskon = getMoneyInput("editOrderDiskon");
    const grandTotal = Math.max(0, subtotal + biayaDesain - diskon);
    const nominalBayar = Math.min(grandTotal, getMoneyInput("editOrderBayar"));
    const sisaTagihan = Math.max(0, grandTotal - nominalBayar);
    const statusBayar = sisaTagihan === 0 && grandTotal > 0
      ? "LUNAS"
      : (nominalBayar > 0 ? "DP" : "BELUM_BAYAR");

    const updatedItems = editingOrderItems.map((it) => ({ ...it, no_nota: noNota }));
    if (updatedItems.length > 0) {
      ord.items = updatedItems;
      state.details = state.details
        .filter((d) => d.no_nota !== noNota)
        .concat(updatedItems);
    }
    const tanggalOrderBaru = normalizeOrderDateTimeInput(
      $("editOrderTanggal")?.value,
      ord.tanggal_order || ""
    );

    ord.nama_pelanggan = namaTrim;
    ord.no_wa = ($("editOrderWa")?.value || "").trim();
    ord.tanggal_order = tanggalOrderBaru;
    ord.deadline = normalizeOrderDateTimeInput(
      $("editOrderDeadline")?.value,
      ord.deadline || ""
    );
    ord.subtotal = subtotal;
    ord.total_modal = totalModal;
    ord.estimasi_laba = grandTotal - totalModal;
    ord.biaya_desain = biayaDesain;
    ord.diskon = diskon;
    ord.grand_total = grandTotal;
    ord.nominal_bayar = nominalBayar;
    ord.sisa_tagihan = sisaTagihan;
    ord.status_bayar = statusBayar;
    if ($("editOrderMetode")) ord.metode_bayar = $("editOrderMetode").value;
    if ($("editOrderStatusProd")) ord.status_produksi = $("editOrderStatusProd").value;

    try {
      if (API_URL) {
        const res = await postApi({
          action: "updateOrder",
          no_nota: noNota,
          nama_pelanggan: ord.nama_pelanggan,
          no_wa: ord.no_wa,
          deadline: ord.deadline,
          subtotal: ord.subtotal,
          total_modal: ord.total_modal,
          estimasi_laba: ord.estimasi_laba,
          biaya_desain: ord.biaya_desain,
          diskon: ord.diskon,
          grand_total: ord.grand_total,
          nominal_bayar: ord.nominal_bayar,
          sisa_tagihan: ord.sisa_tagihan,
          status_bayar: ord.status_bayar,
          metode_bayar: ord.metode_bayar,
          status_produksi: ord.status_produksi,
          items: updatedItems
        });
        if (res && res.ok === false) throw new Error(res.error);
      }
      renderOrdersTable();
      renderFinanceTab();
      if (state.activeNota && state.activeNota.no_nota === noNota) {
        openNotaModal(ord, state.activeWaTemplate || "konfirmasi");
      }
      resetEditOrderForm();
      alert(`Order ${noNota} dan QTY item berhasil disimpan.`);
    } catch (err) {
      renderOrdersTable();
      renderFinanceTab();
      alert("Perubahan tersimpan lokal, namun gagal sinkron ke Google Sheets: " + err.message);
    }
  });
}

window.changeOrderStatus = async function (noNota, statusBaru) {
  const ord = state.orders.find((o) => o.no_nota === noNota);
  if (ord) ord.status_produksi = statusBaru;
  await postApi({ action: "updateStatus", no_nota: noNota, status_produksi: statusBaru });
};

window.openBillingWaPreview = function (noNota) {
  const ord = state.orders.find((o) => o.no_nota === noNota);
  if (!ord) return;
  openNotaModal(ord, "pelunasan");
};

window.payRemaining = async function (noNota, sisa) {
  const input = prompt(`Catat pembayaran untuk ${noNota} (Sisa: ${fmtRp(sisa)}):`, fmtNum(sisa));
  if (!input) return;
  const nominal = Math.min(Number(sisa), Math.max(0, parseMoney(input)));
  if (nominal <= 0) return;

  const ord = state.orders.find((o) => o.no_nota === noNota);
  if (ord) {
    ord.nominal_bayar = Number(ord.nominal_bayar || 0) + nominal;
    ord.sisa_tagihan = Math.max(0, Number(ord.grand_total || 0) - ord.nominal_bayar);
    ord.status_bayar = ord.sisa_tagihan === 0 ? "LUNAS" : "DP";
    state.pembayaran.unshift({
      id_bayar: "PAY-" + Date.now().toString().slice(-6),
      no_nota: noNota,
      tanggal_bayar: formatLocalDateTime(new Date()),
      jenis_bayar: ord.sisa_tagihan === 0 ? "PELUNASAN" : "CICILAN",
      nominal,
      metode: ord.metode_bayar || "Tunai"
    });
  }

  if (API_URL) {
    await postApi({
      action: "addPayment",
      no_nota: noNota,
      nominal,
      metode: ord ? (ord.metode_bayar || "Tunai") : "Tunai"
    });
  }

  renderOrdersTable();
  renderFinanceTab();
};

// ==========================================
// KATALOG (DENGAN HARGA MODAL) & STOK BAHAN
// ==========================================
function getFilteredKatalogList() {
  const q = ($("searchKatalog")?.value || "").trim().toLowerCase();
  const cat = $("filterKatalogKategori")?.value || "ALL";
  return state.katalog.filter((p) => {
    const matchCat = cat === "ALL" || normCat(p.kategori) === normCat(cat);
    if (!matchCat) return false;
    if (!q) return true;
    const partner = getPartnerById(p.id_mitra);
    return String(p.nama_produk || "").toLowerCase().includes(q)
      || String(p.id_produk || "").toLowerCase().includes(q)
      || String(p.kategori || "").toLowerCase().includes(q)
      || String(partner?.nama_mitra || "").toLowerCase().includes(q);
  });
}

function renderInventoryTab() {
  const katBody = $("katalogTableBody");
  if (katBody) {
    const filtered = getFilteredKatalogList();
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / state.katalogPageSize));
    state.katalogPage = Math.min(Math.max(1, state.katalogPage), totalPages);

    const startIdx = state.katalogShowAll ? 0 : (state.katalogPage - 1) * state.katalogPageSize;
    const visibleRows = state.katalogShowAll
      ? filtered
      : filtered.slice(startIdx, startIdx + state.katalogPageSize);

    if (visibleRows.length === 0) {
      katBody.innerHTML = '<tr><td colspan="4" class="empty-cell">Tidak ada produk sesuai filter</td></tr>';
    } else {
      katBody.innerHTML = visibleRows.map((p) => {
        const margin = calcProductMargin(p.harga_modal, p.harga_dasar);
        const partner = getPartnerById(p.id_mitra);
        const partnerSub = partner
          ? `<div class="row-sub">Mitra: ${partner.nama_mitra}${partner.jam_kerja ? ` • ${partner.jam_kerja}` : ""}</div>`
          : "";
        return `
          <tr>
            <td>
              <strong>${p.nama_produk}</strong>
              <div class="row-sub">${p.id_produk} • ${formatCategoryLabel(p.kategori)}</div>
              <div class="row-sub">Modal: <strong>${fmtRp(margin.costPrice)}</strong> • Laba: <strong>${fmtRp(margin.profit)}</strong> (${margin.marginPct}%)</div>
              ${partnerSub}
            </td>
            <td><span class="badge">${p.tipe_hitung}</span></td>
            <td>${fmtRp(p.harga_dasar)} / ${getUnitLabel(p.tipe_hitung)}</td>
            <td><button type="button" class="btn btn-sm" onclick="editKatalog('${p.id_produk}')">Edit</button></td>
          </tr>
        `;
      }).join("");
    }

    if ($("katalogPageInfo")) {
      if (totalItems === 0) $("katalogPageInfo").textContent = "0 produk";
      else if (state.katalogShowAll) $("katalogPageInfo").textContent = `Menampilkan semua (${totalItems} produk)`;
      else {
        const endIdx = Math.min(startIdx + state.katalogPageSize, totalItems);
        $("katalogPageInfo").textContent = `Hal ${state.katalogPage}/${totalPages} (${startIdx + 1}-${endIdx} dari ${totalItems})`;
      }
    }

    if ($("btnPrevKatalogPage")) $("btnPrevKatalogPage").disabled = state.katalogShowAll || state.katalogPage <= 1;
    if ($("btnNextKatalogPage")) $("btnNextKatalogPage").disabled = state.katalogShowAll || state.katalogPage >= totalPages;
    if ($("btnToggleKatalogLimit")) {
      $("btnToggleKatalogLimit").textContent = state.katalogShowAll ? "Ringkas (5/hal)" : "Tampilkan Semua";
    }
  }

  const stokBody = $("stokTableBody");
  if (stokBody) {
    stokBody.innerHTML = state.stok.map((s) => {
      const cur = Number(s.stok_saat_ini || 0);
      const min = Number(s.batas_minimum || 0);
      let stLabel = "AMAN";
      let stClass = "aman";
      if (cur <= 0) { stLabel = "HABIS"; stClass = "habis"; }
      else if (cur <= min) { stLabel = "MENIPIS"; stClass = "menipis"; }

      return `
        <tr>
          <td>
            <strong>${s.nama_bahan}</strong>
            <div class="row-sub">${s.id_bahan}</div>
          </td>
          <td><strong>${cur}</strong> / ${min} ${s.satuan_stok}</td>
          <td><span class="badge ${stClass}">${stLabel}</span></td>
          <td class="nowrap-cell">
            <button type="button" class="btn btn-sm" onclick="adjustStockUI('${s.id_bahan}', -1)">-1</button>
            <button type="button" class="btn btn-sm" onclick="adjustStockUI('${s.id_bahan}', 1)">+1</button>
            <button type="button" class="btn btn-sm" onclick="adjustStockUI('${s.id_bahan}', 10)">+10</button>
          </td>
        </tr>
      `;
    }).join("");
  }
}

window.editKatalog = function (idProduk) {
  const p = state.katalog.find((item) => String(item.id_produk) === String(idProduk));
  if (!p) return;
  if ($("katIdProduk")) $("katIdProduk").value = p.id_produk;
  if ($("katKategori")) $("katKategori").value = formatCategoryLabel(p.kategori);
  if ($("katNama")) $("katNama").value = p.nama_produk;
  populateUnitTypeSelect(p.tipe_hitung);
  setMoneyInput("katHargaModal", p.harga_modal || 0);
  setMoneyInput("katHargaDasar", p.harga_dasar);
  setMoneyInput("katHargaGrosir", p.harga_grosir_min10 || 0);
  if ($("katIdBahan")) $("katIdBahan").value = p.id_bahan_terkait || "";
  populatePartnerSelect(p.id_mitra || "");

  let tiers = typeof parsePriceTiers === "function"
    ? parsePriceTiers(p.price_tiers || p.tier_harga_json)
    : [];
  if (tiers.length === 0 && typeof loadSavedTiersMap === "function") {
    const savedMap = loadSavedTiersMap();
    tiers = typeof parsePriceTiers === "function"
      ? parsePriceTiers(savedMap[p.id_produk])
      : [];
  }
  if (typeof renderKatTierRows === "function") {
    renderKatTierRows(tiers);
  }

  updateKatalogMarginPreview();
  $("formKatalog")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
};


function resetKatalogForm() {
  $("formKatalog")?.reset();
  if ($("katIdProduk")) $("katIdProduk").value = "";
  populateUnitTypeSelect("LUAS_M2");
  setMoneyInput("katHargaModal", 10000);
  setMoneyInput("katHargaDasar", 15000);
  setMoneyInput("katHargaGrosir", 0);
  populatePartnerSelect("");
  renderKatTierRows([]);
  if (typeof updateKatalogMarginPreview === "function") {
    updateKatalogMarginPreview();
  }
}

window.adjustStockUI = async function (idBahan, delta) {
  const s = state.stok.find((item) => item.id_bahan === idBahan);
  if (!s) return;
  s.stok_saat_ini = Math.max(0, Number(s.stok_saat_ini || 0) + Number(delta));
  renderInventoryTab();
  await postApi({ action: "adjustStock", id_bahan: idBahan, delta });
};

function bindInventoryEvents() {
  $("searchOrder")?.addEventListener("input", renderOrdersTable);
  $("filterTanggalOrder")?.addEventListener("change", renderOrdersTable);
  $("btnResetTanggalOrder")?.addEventListener("click", () => {
    if ($("filterTanggalOrder")) $("filterTanggalOrder").value = "";
    renderOrdersTable();
  });

  $("searchKatalog")?.addEventListener("input", () => {
    state.katalogPage = 1;
    renderInventoryTab();
  });
  $("filterKatalogKategori")?.addEventListener("change", () => {
    state.katalogPage = 1;
    renderInventoryTab();
  });
  $("btnPrevKatalogPage")?.addEventListener("click", () => {
    state.katalogPage = Math.max(1, state.katalogPage - 1);
    renderInventoryTab();
  });
  $("btnNextKatalogPage")?.addEventListener("click", () => {
    state.katalogPage += 1;
    renderInventoryTab();
  });
  $("btnToggleKatalogLimit")?.addEventListener("click", () => {
    state.katalogShowAll = !state.katalogShowAll;
    state.katalogPage = 1;
    renderInventoryTab();
  });

  $("btnResetKatalog")?.addEventListener("click", resetKatalogForm);

  $("formKatalog")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const idVal = ($("katIdProduk")?.value || "").trim()
      || ("PRD-" + Date.now().toString().slice(-4));
    const item = {
      id_produk: idVal,
      kategori: formatCategoryLabel($("katKategori")?.value || "Banner"),
      nama_produk: ($("katNama")?.value || "").trim(),
      tipe_hitung: $("katTipeHitung")?.value || "QTY_SATUAN",
      harga_modal: $("katHargaModal") ? getMoneyInput("katHargaModal") : 0,
      harga_dasar: getMoneyInput("katHargaDasar"),
      harga_grosir_min10: getMoneyInput("katHargaGrosir"),
      id_bahan_terkait: ($("katIdBahan")?.value || "").trim(),
      id_mitra: $("katMitraId")?.value || "",
      aktif: true
    };

	const priceTiers = collectKatTierRows();
	item.price_tiers = priceTiers;
	item.tier_harga_json = priceTiers.length > 0 ? JSON.stringify(priceTiers) : "";

	const tiersMap = loadSavedTiersMap();
	if (priceTiers.length > 0) tiersMap[idVal] = priceTiers;
	else delete tiersMap[idVal];
	saveSavedTiersMap(tiersMap);

    const idx = state.katalog.findIndex((k) => k.id_produk === idVal);
    if (idx >= 0) state.katalog.splice(idx, 1);
    state.katalog.unshift(item);
    state.katalogPage = 1;

    await postApi({ action: "upsertProduct", ...item });
    populateProdukSelect();
    renderInventoryTab();
	updateKatalogMarginPreview();
    resetKatalogForm();
	renderKatalogTable();
	populateProdukSelect();
	renderProductPickerList();
  });

  $("formTambahStok")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const idBahan = ($("stokIdBahan")?.value || "").trim();
    if (!idBahan) return;
    const row = {
      id_bahan: idBahan,
      nama_bahan: ($("stokNamaBahan")?.value || "").trim(),
      satuan_stok: ($("stokSatuan")?.value || "").trim() || "pcs",
      stok_saat_ini: Number($("stokAwal")?.value || 0),
      batas_minimum: Number($("stokMin")?.value || 0)
    };
    const idx = state.stok.findIndex((s) => s.id_bahan === idBahan);
    if (idx >= 0) state.stok.splice(idx, 1);
    state.stok.unshift(row);
    renderInventoryTab();
    $("formTambahStok")?.reset();
  });
}

// ==========================================
// METODE PEMBAYARAN & KEUANGAN 50/30/20
// ==========================================
function renderPaymentMethodsTable() {
  const body = $("paymentMethodsBody");
  if (!body) return;
  if (!state.paymentMethods || state.paymentMethods.length === 0) {
    body.innerHTML = '<tr><td colspan="4" class="empty-cell">Belum ada rekening/metode tersimpan</td></tr>';
    return;
  }

  body.innerHTML = state.paymentMethods.map((m) => {
    const isActive = m.aktif !== false;
    const an = m.atas_nama ? `<div class="row-sub">a.n. ${m.atas_nama}</div>` : "";
    const stBadge = isActive
      ? '<span class="badge aman">Aktif</span>'
      : '<span class="badge">Nonaktif</span>';
    const toggleLabel = isActive ? "Nonaktifkan" : "Aktifkan";

    return `
      <tr>
        <td><strong>${m.kanal}</strong></td>
        <td><strong>${m.nomor}</strong>${an}</td>
        <td>${stBadge}</td>
        <td class="nowrap-cell">
          <button type="button" class="btn btn-sm" onclick="togglePaymentMethodActive('${m.id}')">${toggleLabel}</button>
          <button type="button" class="btn btn-sm" onclick="editPaymentMethod('${m.id}')">Edit</button>
          <button type="button" class="btn btn-sm" onclick="deletePaymentMethod('${m.id}')">Hapus</button>
        </td>
      </tr>
    `;
  }).join("");
}

window.togglePaymentMethodActive = function (id) {
  const m = state.paymentMethods.find((item) => item.id === id);
  if (!m) return;
  m.aktif = !(m.aktif !== false);
  savePaymentMethods();
  renderPaymentMethodsTable();
  renderNotaPaymentBox();
  if (state.activeNota && state.activeWaTemplate === "pelunasan") {
    setActiveWaTemplate("pelunasan");
  }
};

window.editPaymentMethod = function (id) {
  const m = state.paymentMethods.find((item) => item.id === id);
  if (!m) return;
  if ($("payEditId")) $("payEditId").value = m.id;
  if ($("payKanal")) $("payKanal").value = m.kanal;
  if ($("payNomor")) $("payNomor").value = m.nomor;
  if ($("payAtasNama")) $("payAtasNama").value = m.atas_nama || "";
  if ($("payAktif")) $("payAktif").value = String(m.aktif !== false);
};

window.deletePaymentMethod = function (id) {
  state.paymentMethods = state.paymentMethods.filter((item) => item.id !== id);
  savePaymentMethods();
  renderPaymentMethodsTable();
  renderNotaPaymentBox();
  if (state.activeNota && state.activeWaTemplate === "pelunasan") {
    setActiveWaTemplate("pelunasan");
  }
};

function resetPaymentMethodForm() {
  $("formPaymentMethod")?.reset();
  if ($("payEditId")) $("payEditId").value = "";
  if ($("payAktif")) $("payAktif").value = "true";
}

function bindPaymentEvents() {
  $("btnResetPaymentMethod")?.addEventListener("click", resetPaymentMethodForm);

  $("formPaymentMethod")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = ($("payEditId")?.value || "").trim();
    const item = {
      id: editId || ("PAYM-" + Date.now().toString().slice(-5)),
      kanal: ($("payKanal")?.value || "").trim(),
      nomor: ($("payNomor")?.value || "").trim(),
      atas_nama: ($("payAtasNama")?.value || "").trim(),
      aktif: ($("payAktif")?.value || "true") === "true"
    };

    const idx = state.paymentMethods.findIndex((m) => m.id === item.id);
    if (idx >= 0) state.paymentMethods.splice(idx, 1);
    state.paymentMethods.unshift(item);

    savePaymentMethods();
    renderPaymentMethodsTable();
    renderNotaPaymentBox();
    resetPaymentMethodForm();

    if (state.activeNota && state.activeWaTemplate === "pelunasan") {
      setActiveWaTemplate("pelunasan");
    }
  });
}

function extractYmd(dtStr) {
  const m = String(dtStr || "").match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : "";
}

function extractYm(dtStr) {
  const m = String(dtStr || "").match(/^(\d{4}-\d{2})/);
  return m ? m[1] : "";
}

function formatMonthLabel(ym) {
  const m = String(ym || "").match(/^(\d{4})-(\d{2})$/);
  if (!m) return ym || "-";
  const idx = Math.max(0, Math.min(11, parseInt(m[2], 10) - 1));
  return `${MONTH_NAMES[idx]} ${m[1]}`;
}

function resolveItemCategory(item) {
  if (item && item.kategori) return formatCategoryLabel(item.kategori);
  if (item && item.id_produk) {
    const prod = state.katalog.find((k) => k.id_produk === item.id_produk);
    if (prod && prod.kategori) return formatCategoryLabel(prod.kategori);
  }
  if (item && item.nama_item_snapshot) {
    const prodByName = state.katalog.find(
      (k) => normCat(k.nama_produk) === normCat(item.nama_item_snapshot)
    );
    if (prodByName && prodByName.kategori) return formatCategoryLabel(prodByName.kategori);
  }
  return "Lainnya";
}

function getFinancePeriodData() {
  const selectedMonth = $("filterBulanKas")?.value || "";
  const selectedDate = $("filterTanggalKas")?.value || "";

  const matchesPeriod = (dtStr) => {
    if (selectedDate) return extractYmd(dtStr) === selectedDate;
    if (selectedMonth) return extractYm(dtStr) === selectedMonth;
    return true;
  };

  const filteredOrders = state.orders.filter((o) => matchesPeriod(o.tanggal_order));
  const filteredPayments = state.pembayaran.filter((p) => matchesPeriod(p.tanggal_bayar));
  const totalOmzet = filteredOrders.reduce((acc, o) => acc + Number(o.grand_total || 0), 0);
  const totalModal = filteredOrders.reduce((acc, o) => acc + Number(o.total_modal || 0), 0);

  let kasMasuk = 0;
  const byMetode = { Tunai: 0, QRIS: 0, "Transfer Bank": 0 };
  const addCash = (nom, met) => {
    const val = Number(nom || 0);
    kasMasuk += val;
    const key = met || "Tunai";
    if (byMetode[key] !== undefined) byMetode[key] += val;
    else byMetode.Tunai += val;
  };

  if (filteredPayments.length > 0) {
    filteredPayments.forEach((p) => addCash(p.nominal, p.metode));
  } else if (!selectedDate && !selectedMonth && state.orders.length > 0) {
    state.orders.forEach((o) => addCash(o.nominal_bayar, o.metode_bayar));
  }

  const piutangOrders = state.orders.filter((o) => Number(o.sisa_tagihan || 0) > 0);
  const totalPiutang = filteredOrders.reduce((acc, o) => acc + Number(o.sisa_tagihan || 0), 0);
  const rate = totalOmzet > 0 ? Math.min(100, Math.round((kasMasuk / totalOmzet) * 100)) : 0;

  const alloc503020 = {
    needs: Math.round(kasMasuk * 0.5),
    wants: Math.round(kasMasuk * 0.3),
    savings: Math.round(kasMasuk * 0.2)
  };

  const monthlyMap = {};
  const monthCategoryMap = {};

  const ensureMonth = (ym) => {
    if (!monthlyMap[ym]) {
      monthlyMap[ym] = { ym, orderCount: 0, omzet: 0, kasMasuk: 0, piutang: 0 };
    }
    if (!monthCategoryMap[ym]) monthCategoryMap[ym] = {};
  };

  const addCatOmzet = (ym, catName, amount) => {
    const val = Number(amount || 0);
    if (val <= 0) return;
    ensureMonth(ym);
    const label = formatCategoryLabel(catName);
    monthCategoryMap[ym][label] = (monthCategoryMap[ym][label] || 0) + val;
  };

  state.orders.forEach((o) => {
    const ym = extractYm(o.tanggal_order) || "Tanpa Bulan";
    if (selectedMonth && ym !== selectedMonth) return;
    if (selectedDate && extractYmd(o.tanggal_order) !== selectedDate) return;
    ensureMonth(ym);
    monthlyMap[ym].orderCount += 1;
    monthlyMap[ym].omzet += Number(o.grand_total || 0);
    monthlyMap[ym].piutang += Number(o.sisa_tagihan || 0);

    const orderItems = Array.isArray(o.items) && o.items.length > 0
      ? o.items
      : state.details.filter((d) => d.no_nota === o.no_nota);
    const itemsSum = orderItems.reduce((acc, it) => acc + Number(it.total_harga_item || 0), 0);
    orderItems.forEach((it) => addCatOmzet(ym, resolveItemCategory(it), it.total_harga_item));
    const netAdj = Number(o.grand_total || 0) - itemsSum;
    if (netAdj > 0) addCatOmzet(ym, "Lainnya", netAdj);
  });

  const cashSource = state.pembayaran.length > 0 ? state.pembayaran : state.orders;
  cashSource.forEach((row) => {
    const dt = row.tanggal_bayar || row.tanggal_order;
    const ym = extractYm(dt) || "Tanpa Bulan";
    if (selectedMonth && ym !== selectedMonth) return;
    if (selectedDate && extractYmd(dt) !== selectedDate) return;
    if (monthlyMap[ym]) {
      monthlyMap[ym].kasMasuk += Number(row.nominal ?? row.nominal_bayar ?? 0);
    }
  });

  const monthlyRows = Object.values(monthlyMap).sort((a, b) => b.ym.localeCompare(a.ym));
  const categoryMonthlyRows = [];
  monthlyRows.forEach((m) => {
    const entries = Object.entries(monthCategoryMap[m.ym] || {}).sort((a, b) => b[1] - a[1]);
    entries.forEach(([kategori, omzetKat]) => {
      const sharePct = m.omzet > 0 ? Math.min(100, Math.round((omzetKat / m.omzet) * 100)) : 0;
      categoryMonthlyRows.push({
        ym: m.ym,
        kategori,
        omzet: omzetKat,
        monthOmzet: m.omzet,
        sharePct
      });
    });
  });

  return {
    selectedMonth,
    selectedDate,
    filteredOrders,
    filteredPayments,
    totalOmzet,
    totalModal,
    kasMasuk,
    alloc503020,
    byMetode,
    piutangOrders,
    totalPiutang,
    rate,
    monthlyRows,
    categoryMonthlyRows
  };
}

function renderFinanceTab() {
  const data = getFinancePeriodData();
  const suffix = data.selectedDate
    ? ` — Tanggal ${data.selectedDate}`
    : (data.selectedMonth ? ` — Bulan ${formatMonthLabel(data.selectedMonth)}` : " — Semua Periode");
  if ($("financeReportTitle")) {
    $("financeReportTitle").textContent = `Rekap Keuangan & Kas Harian${suffix}`;
  }

  if ($("kpiOmzet")) $("kpiOmzet").textContent = fmtRp(data.totalOmzet);
  if ($("kpiOrderCount")) {
    $("kpiOrderCount").textContent = `${data.filteredOrders.length} order • Modal ${fmtRp(data.totalModal)}`;
  }
  if ($("kpiKasMasuk")) $("kpiKasMasuk").textContent = fmtRp(data.kasMasuk);
  if ($("kpiMetodeBreakdown")) {
    $("kpiMetodeBreakdown").textContent =
      `50/30/20: ${fmtRp(data.alloc503020.needs)} / ${fmtRp(data.alloc503020.wants)} / ${fmtRp(data.alloc503020.savings)}`;
  }
  if ($("kpiPiutang")) $("kpiPiutang").textContent = fmtRp(data.totalPiutang);
  if ($("kpiPiutangCount")) $("kpiPiutangCount").textContent = `${data.piutangOrders.length} nota belum lunas`;
  if ($("kpiCollectionRate")) $("kpiCollectionRate").textContent = `${data.rate}%`;

  if ($("monthlySummaryBody")) {
    $("monthlySummaryBody").innerHTML = data.monthlyRows.length === 0
      ? '<tr><td colspan="5" class="empty-cell">Belum ada rekap bulanan tercatat</td></tr>'
      : data.monthlyRows.map((m) => `
        <tr>
          <td>
            <strong>${formatMonthLabel(m.ym)}</strong>
            <span class="row-sub">(${m.ym})</span>
          </td>
          <td>${m.orderCount} order</td>
          <td><strong>${fmtRp(m.omzet)}</strong></td>
          <td class="kpi-success"><strong>${fmtRp(m.kasMasuk)}</strong></td>
          <td class="kpi-warning">${fmtRp(m.piutang)}</td>
        </tr>
      `).join("");
  }

  if ($("categoryMonthlyBody")) {
    $("categoryMonthlyBody").innerHTML = data.categoryMonthlyRows.length === 0
      ? '<tr><td colspan="4" class="empty-cell">Belum ada rincian omzet per kategori pada periode ini</td></tr>'
      : data.categoryMonthlyRows.map((row) => `
        <tr>
          <td>
            <strong>${formatMonthLabel(row.ym)}</strong>
            <span class="row-sub">(${row.ym})</span>
          </td>
          <td><span class="badge">${row.kategori}</span></td>
          <td><strong>${fmtRp(row.omzet)}</strong></td>
          <td>${row.sharePct}%</td>
        </tr>
      `).join("");
  }

  if ($("kasLogBody")) {
    $("kasLogBody").innerHTML = data.filteredPayments.length === 0
      ? '<tr><td colspan="4" class="empty-cell">Belum ada mutasi pembayaran tercatat</td></tr>'
      : data.filteredPayments.map((p) => `
        <tr>
          <td>
            <strong>${p.no_nota}</strong>
            <div class="row-sub">${p.tanggal_bayar || "-"}</div>
          </td>
          <td><span class="badge">${p.jenis_bayar || "BAYAR"}</span></td>
          <td>${p.metode || "Tunai"}</td>
          <td><strong>${fmtRp(p.nominal)}</strong></td>
        </tr>
      `).join("");
  }

  if ($("piutangBody")) {
    $("piutangBody").innerHTML = data.piutangOrders.length === 0
      ? '<tr><td colspan="3" class="empty-cell">Tidak ada sisa piutang</td></tr>'
      : data.piutangOrders.map((o) => `
        <tr>
          <td>
            <strong>${o.no_nota}</strong> • ${o.nama_pelanggan}
            <div class="row-sub">
              Total: ${fmtRp(o.grand_total)} • Bayar: ${fmtRp(o.nominal_bayar)}
            </div>
          </td>
          <td><strong class="kpi-warning">${fmtRp(o.sisa_tagihan)}</strong></td>
          <td>
            <button type="button" class="btn btn-primary btn-sm" onclick="payRemaining('${o.no_nota}', ${o.sisa_tagihan})">
              Lunasi
            </button>
          </td>
        </tr>
      `).join("");
  }

  renderPaymentMethodsTable();
}

// ==========================================
// EKSPOR / IMPOR JSON & CSV
// ==========================================
const csvCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

function triggerFileDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportFinanceCsv() {
  const data = getFinancePeriodData();
  const lines = [];
  const rowJoin = (arr) => arr.map(csvCell).join(";");

  lines.push(rowJoin(["REKAP BULANAN", "JUMLAH ORDER", "OMZET", "KAS MASUK", "SISA PIUTANG"]));
  data.monthlyRows.forEach((m) => {
    lines.push(rowJoin([m.ym, m.orderCount, m.omzet, m.kasMasuk, m.piutang]));
  });

  lines.push("");
  lines.push(rowJoin(["BULAN", "KATEGORI PRODUK", "OMZET KATEGORI", "PORSI BULAN (%)"]));
  data.categoryMonthlyRows.forEach((r) => {
    lines.push(rowJoin([r.ym, r.kategori, r.omzet, `${r.sharePct}%`]));
  });

  lines.push("");
  lines.push(rowJoin([
    "NO NOTA", "TANGGAL ORDER", "PELANGGAN", "METODE BAYAR",
    "STATUS BAYAR", "STATUS PRODUKSI", "TOTAL MODAL", "GRAND TOTAL", "DIBAYAR", "SISA TAGIHAN"
  ]));
  data.filteredOrders.forEach((o) => {
    lines.push(rowJoin([
      o.no_nota, o.tanggal_order, o.nama_pelanggan, o.metode_bayar || "Tunai",
      o.status_bayar, o.status_produksi, o.total_modal || 0, o.grand_total || 0,
      o.nominal_bayar || 0, o.sisa_tagihan || 0
    ]));
  });

  const tag = sanitizeFilePart(data.selectedDate || data.selectedMonth || "semua", "semua");
  triggerFileDownload(`rekap-bulanan-${tag}.csv`, "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8;");
}

function exportFinanceJson() {
  const payload = {
    exported_at: formatLocalDateTime(),
    bizProfile: { ...state.bizProfile },
    unitTypes: state.unitTypes,
    katalog: state.katalog,
    stok: state.stok,
    partners: state.partners,
    customers: state.customers,
    expenses: state.expenses,
    orders: state.orders,
    details: state.details,
    pembayaran: state.pembayaran,
    paymentMethods: state.paymentMethods
  };
  const todayYmd = formatLocalDateTime().slice(0, 10);
  triggerFileDownload(`data-pos-${todayYmd}.json`, JSON.stringify(payload, null, 2), "application/json;charset=utf-8;");
}

async function importFinanceJson(e) {
  const inputEl = e.target;
  const file = inputEl && inputEl.files && inputEl.files[0];
  if (!file) return;

  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Format objek JSON tidak valid.");
    }
    const keys = ["katalog", "stok", "partners", "customers", "orders", "details", "pembayaran", "paymentMethods", "bizProfile"];
    if (!keys.some((k) => Object.prototype.hasOwnProperty.call(parsed, k))) {
      throw new Error("File JSON tidak memuat struktur backup POS yang dikenali.");
    }

    const ok = confirm(
      "Impor file JSON akan menimpa data aktif di aplikasi saat ini (katalog, stok, mitra, pelanggan, order, kas & pengaturan). Lanjutkan?"
    );
    if (!ok) return;

    if (Array.isArray(parsed.unitTypes) && parsed.unitTypes.length > 0) {
      localStorage.setItem(UNIT_TYPES_STORAGE_KEY, JSON.stringify(parsed.unitTypes));
      state.unitTypes = loadUnitTypes();
    }
    if (Array.isArray(parsed.katalog)) {
      state.katalog = parsed.katalog.map(normalizeClientKatalogItem);
      ensureUnitTypesFromKatalog();
      populateUnitTypeSelect($("katTipeHitung")?.value || "");
      renderUnitTypeChips();
    }
    if (Array.isArray(parsed.stok)) state.stok = parsed.stok;
    if (Array.isArray(parsed.partners)) {
      state.partners = parsed.partners;
      savePartners();
    }
    if (Array.isArray(parsed.customers)) {
      state.customers = parsed.customers;
      saveCustomers();
    }
    if (Array.isArray(parsed.expenses)) {
      state.expenses = parsed.expenses;
      saveExpenses();
    }
    if (Array.isArray(parsed.orders)) state.orders = parsed.orders;
    if (Array.isArray(parsed.details)) state.details = parsed.details;
    if (Array.isArray(parsed.pembayaran)) state.pembayaran = parsed.pembayaran;

    if (Array.isArray(parsed.paymentMethods) && parsed.paymentMethods.length > 0) {
      state.paymentMethods = parsed.paymentMethods;
      savePaymentMethods();
    }

    if (parsed.bizProfile && typeof parsed.bizProfile === "object") {
      const bp = parsed.bizProfile;
      state.bizProfile = {
        nama_usaha: String(bp.nama_usaha || state.bizProfile.nama_usaha).trim()
          || DEFAULT_BIZ_PROFILE.nama_usaha,
        alamat_usaha: String(bp.alamat_usaha || state.bizProfile.alamat_usaha).trim()
          || DEFAULT_BIZ_PROFILE.alamat_usaha,
        no_hp_usaha: String(bp.no_hp_usaha ?? state.bizProfile.no_hp_usaha ?? "").trim(),
        logo_data_url: String(bp.logo_data_url ?? state.bizProfile.logo_data_url ?? "")
      };
      saveBizProfileToStorage();
      applyBizProfileUI();
      setupPWA();
    }

    state.katalogPage = 1;
    populatePartnerSelect($("katMitraId")?.value || "");
    populateCustomerSelect($("orderCustomerSelect")?.value || "");
    populateProdukSelect();
    renderCustomersTable();
    renderOrdersTable();
    renderInventoryTab();
    renderFinanceTab();
    renderPartnersTable();
    renderNotaPaymentBox();
    alert("Backup JSON berhasil dipulihkan ke aplikasi.");
  } catch (err) {
    alert("Gagal mengimpor file JSON: " + err.message);
  } finally {
    inputEl.value = "";
  }
}

function bindFinanceEvents() {
  $("filterBulanKas")?.addEventListener("change", () => {
    if ($("filterBulanKas")?.value && $("filterTanggalKas")) $("filterTanggalKas").value = "";
    renderFinanceTab();
  });
  $("filterTanggalKas")?.addEventListener("change", () => {
    if ($("filterTanggalKas")?.value && $("filterBulanKas")) $("filterBulanKas").value = "";
    renderFinanceTab();
  });
  $("btnResetTanggalKas")?.addEventListener("click", () => {
    const now = new Date();
    if ($("filterTanggalKas")) $("filterTanggalKas").value = formatDateInput(now);
    if ($("filterBulanKas")) $("filterBulanKas").value = formatMonthInput(now);
    renderFinanceTab();
  });
  $("btnExportCsv")?.addEventListener("click", exportFinanceCsv);
  $("btnExportJson")?.addEventListener("click", exportFinanceJson);
  $("importJsonFile")?.addEventListener("change", importFinanceJson);
}

// ==========================================
// INISIALISASI APLIKASI
// ==========================================
function initApp() {
  bindTabsAndTheme();
  bindPosEvents();
  bindProductPickerEvents();
  bindNotaEvents();
  bindInventoryEvents();
  bindUnitTypeManagerEvents();
  bindPaymentEvents();
  bindBizProfileEvents();
  bindFinanceEvents();
  bindMitraEvents();
  bindCustomerEvents();
  bindOrderEditEvents();
  bindKatalogMarginPreview();
  bindKatalogTierEditor();
  renderKatTierRows([]);
  $("btnSync")?.addEventListener("click", syncFromSheets);

  applyBizProfileUI();
  setupPWA();
  setDefaultDateTimeInputs();
  bindMoneyInputs();
  initTheme();
  ensureUnitTypesFromKatalog();
  populateUnitTypeSelect("LUAS_M2");
  renderUnitTypeChips();
  populatePartnerSelect();
  populateCustomerSelect();
  populateProdukSelect();
  renderCart();
  updateSummary();
  renderInventoryTab();
  renderFinanceTab();
  renderPartnersTable();
  renderCustomersTable();
  syncFromSheets();
}

initApp();