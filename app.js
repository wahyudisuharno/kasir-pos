const API_URL =
  "https://script.google.com/macros/s/AKfycbx6fnbbrFEbkxsqLElTrbOi6ujwbsPfLvgE9bTRDTzEHBajr-yVHSwPO6kPp-QAnvO_/exec";
const PAYMENT_STORAGE_KEY = "omah_oelin_payment_methods_v1";
const BIZ_PROFILE_STORAGE_KEY = "omah_oelin_biz_profile_v1";
const PARTNER_STORAGE_KEY = "omah_oelin_partners_v1";
const GEMINI_KEY_STORAGE_KEY = "omah_oelin_gemini_api_key_v1";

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

const UNIT_TYPES_STORAGE_KEY = "omah_oelin_unit_types_v1";

const DEFAULT_UNIT_TYPES = [
  { code: "LUAS_M2", label: "m²", locked: true },
  { code: "QTY_SATUAN", label: "pcs", locked: true },
  { code: "LEMBAR", label: "lembar", locked: false },
  { code: "PACK", label: "pack", locked: false },
  { code: "BOX", label: "box", locked: false },
  { code: "PAKET", label: "paket", locked: false }
];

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

const DEFAULT_KATALOG = [
  {
    id_produk: "PRD-001",
    kategori: "Banner",
    nama_produk: "Banner Frontlite 280gr",
    tipe_hitung: "LUAS_M2",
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

async function postApi(payload) {
  if (!API_URL) return null;
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  return res.json();
}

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

const state = {
  bizProfile: loadBizProfile(),
  draftLogoUrl: loadBizProfile().logo_data_url,
  katalog: [...DEFAULT_KATALOG],
  stok: [...DEFAULT_STOK],
  unitTypes: loadUnitTypes(),
  paymentMethods: loadPaymentMethods(),
  partners: loadPartners(),
  cart: [],
  orders: [],
  details: [],
  pembayaran: [],
  activeNota: null,
  activeWaTemplate: "konfirmasi",
  defaultPageTitle: "",
  katalogPage: 1,
  katalogPageSize: 5,
  katalogShowAll: false,
  plRows: [],
  plImageBase64: "",
  plImageMime: "image/jpeg"
};

const fmtNum = (n) => Math.max(0, Math.round(Number(n || 0))).toLocaleString("id-ID");
const fmtRp = (n) => "Rp " + fmtNum(n);
const normCat = (val) => String(val || "").trim().toLowerCase().replace(/\s+/g, " ");

function formatCategoryLabel(rawCat) {
  const clean = String(rawCat || "").trim();
  if (!clean) return "Lainnya";
  const matched = KNOWN_CATEGORIES.find((k) => normCat(k) === normCat(clean));
  return matched || clean;
}

function normalizeClientKatalogItem(raw) {
  const colH = String(raw.id_mitra ?? "").trim();
  const colI = String(raw.aktif ?? "").trim();
  const isBoolStr = (v) => /^(true|false|1|0|ya|aktif)$/i.test(v);

  let idMitra = colH;
  let aktifRaw = colI;

  // Kompatibilitas jika baris lama di Sheet masih 8 kolom (TRUE di kolom H dan kolom I kosong)
  if (colI === "" && isBoolStr(colH)) {
    idMitra = "";
    aktifRaw = colH;
  }

  const isAktif = aktifRaw === ""
    ? true
    : /^(true|1|ya|aktif)$/i.test(aktifRaw);

  return {
    ...raw,
    id_produk: String(raw.id_produk || "").trim(),
    kategori: formatCategoryLabel(raw.kategori),
    nama_produk: String(raw.nama_produk || "").trim(),
    tipe_hitung: String(raw.tipe_hitung || "QTY_SATUAN").trim().toUpperCase(),
    harga_dasar: Number(raw.harga_dasar || 0),
    harga_grosir_min10: Number(raw.harga_grosir_min10 || 0),
    id_bahan_terkait: String(raw.id_bahan_terkait || "").trim(),
    id_mitra: idMitra,
    aktif: isAktif
  };
}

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

function renderLogoBox(containerEl, logoDataUrl, businessName) {
  if (!containerEl) return;
  if (logoDataUrl) {
    containerEl.innerHTML = `<img src="${logoDataUrl}" alt="Logo ${businessName}" />`;
  } else {
    containerEl.textContent = getInitials(businessName);
  }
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
  $("headerBusinessName").textContent = bizName;
  $("headerBusinessAddress").textContent = bizAddress;
  applyPhoneText($("headerBusinessPhone"), bizPhone);

  $("notaBusinessName").textContent = bizName;
  $("notaBusinessAddress").textContent = bizAddress;
  applyPhoneText($("notaBusinessPhone"), bizPhone);

  renderLogoBox($("headerLogoBox"), logoUrl, bizName);
  renderLogoBox($("notaLogoBox"), logoUrl, bizName);

  $("bizNameInput").value = bizName;
  $("bizAddressInput").value = bizAddress;
  $("bizPhoneInput").value = bizPhone;
  state.draftLogoUrl = logoUrl;
  renderLogoBox($("bizLogoPreviewThumb"), state.draftLogoUrl, bizName);

  if (state.activeNota) {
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

function bindBizProfileEvents() {
  $("bizLogoFile").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      state.draftLogoUrl = await compressImageToDataUrl(file, 220);
      const name = $("bizNameInput").value.trim() || state.bizProfile.nama_usaha;
      renderLogoBox($("bizLogoPreviewThumb"), state.draftLogoUrl, name);
    } catch {
      alert("Gagal memuat file logo.");
    }
  });

  $("btnRemoveBizLogo").addEventListener("click", () => {
    state.draftLogoUrl = "";
    $("bizLogoFile").value = "";
    const name = $("bizNameInput").value.trim() || state.bizProfile.nama_usaha;
    renderLogoBox($("bizLogoPreviewThumb"), "", name);
  });

  $("btnResetBizProfile").addEventListener("click", () => {
    state.bizProfile = { ...DEFAULT_BIZ_PROFILE };
    state.draftLogoUrl = "";
    $("bizLogoFile").value = "";
    saveBizProfileToStorage();
    applyBizProfileUI();
    setupPWA();
  });

  $("formBusinessProfile").addEventListener("submit", (e) => {
    e.preventDefault();
    state.bizProfile = {
      nama_usaha: $("bizNameInput").value.trim() || DEFAULT_BIZ_PROFILE.nama_usaha,
      alamat_usaha: $("bizAddressInput").value.trim() || DEFAULT_BIZ_PROFILE.alamat_usaha,
      no_hp_usaha: $("bizPhoneInput").value.trim(),
      logo_data_url: state.draftLogoUrl || ""
    };
    saveBizProfileToStorage();
    applyBizProfileUI();
    setupPWA();
    alert("Identitas usaha (nama, alamat, kontak & logo) berhasil disimpan.");
  });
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

function saveUnitTypes() {
  localStorage.setItem(UNIT_TYPES_STORAGE_KEY, JSON.stringify(state.unitTypes));
}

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
      state.unitTypes.push({
        code,
        label: code.toLowerCase(),
        locked: false
      });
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
  const usedCount = state.katalog.filter((p) => String(p.tipe_hitung || "").toUpperCase() === code).length;
  const msg = usedCount > 0
    ? `Satuan "${code} (${target.label})" sedang dipakai oleh ${usedCount} produk di katalog. Tetap hapus dari pilihan daftar satuan?`
    : `Hapus satuan "${code} (${target.label})" dari daftar?`;
  if (!confirm(msg)) return;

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
    const rawCode = $("newUnitCodeInput")?.value || "";
    const rawLabel = $("newUnitLabelInput")?.value || "";
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
    const label = rawLabel.trim() || code.toLowerCase();

    if (!code) {
      alert("Isi kode satuan terlebih dahulu (contoh: ROLL, METER, CM, RIM).");
      $("newUnitCodeInput")?.focus();
      return;
    }

    const existing = state.unitTypes.find((u) => u.code === code);
    if (existing) {
      existing.label = label;
    } else {
      state.unitTypes.push({ code, label, locked: false });
    }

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
  $("btnTheme").textContent = saved === "dark" ? "Mode Terang" : "Mode Gelap";
}

function bindTabsAndTheme() {
  $("btnTheme").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark"
      ? "light"
      : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("pos_theme", next);
    $("btnTheme").textContent = next === "dark" ? "Mode Terang" : "Mode Gelap";
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.getAttribute("data-tab");
      ["pos", "orders", "inventory", "finance", "partners", "pricelist-ai"].forEach((tab) => {
        const sec = $(`tab-${tab}`);
        if (sec) sec.classList.toggle("hidden", target !== tab);
      });
      if (target === "orders") renderOrdersTable();
      if (target === "inventory") {
        populatePartnerSelect($("katMitraId")?.value || "");
    populatePlMitraSelect($("plMitraSelect")?.value || "");
        renderInventoryTab();
      }
      if (target === "finance") renderFinanceTab();
      if (target === "partners") renderPartnersTable();
      if (target === "pricelist-ai") {
        populatePlMitraSelect($("plMitraSelect")?.value || "");
        renderPlPreviewTable();
      }
    });
  });
}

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
    const waClean = String(m.no_wa || "").replace(/\D/g, "");
    const waNorm = waClean.startsWith("0") ? "62" + waClean.slice(1) : waClean;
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
    populatePlMitraSelect($("plMitraSelect")?.value || "");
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

function getFilteredProdukByKategori() {
  const cat = $("kategoriFilter").value;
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
    const cat = $("kategoriFilter").value;
    $("produkSelect").value = "";
    nameEl.textContent = `Belum ada produk (${cat})`;
    priceEl.textContent = "Rp 0";
    listEl.innerHTML = `<div class="empty-cell">Belum ada produk di kategori ${cat}</div>`;
    return;
  }

  const currentId = $("produkSelect").value;
  const selected = filtered.find((p) => p.id_produk === currentId) || filtered[0];
  $("produkSelect").value = selected.id_produk;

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
    const subParts = [formatCategoryLabel(p.kategori)];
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
  const cat = $("kategoriFilter").value;
  const sel = $("produkSelect");
  const filtered = getFilteredProdukByKategori();

  if (filtered.length === 0) {
    sel.innerHTML = `<option value="">-- Belum ada produk di kategori ${cat} --</option>`;
    sel.disabled = true;
    $("btnAddItem").disabled = true;
    $("bannerDimsBox").classList.add("hidden");
    $("qtyLabel").textContent = "Jumlah";
    $("hargaLabel").textContent = "Harga Satuan (Rp)";
    setMoneyInput("hargaOverride", 0);
    $("itemCalcDesc").textContent = `Tidak ada layanan/produk untuk kategori ${cat}`;
    $("itemCalcTotal").textContent = "Rp 0";
    renderProductPickerList();
    return;
  }

  sel.disabled = false;
  $("btnAddItem").disabled = false;
  const prevVal = sel.value;
  sel.innerHTML = filtered.map((p) => {
    const unit = getUnitLabel(p.tipe_hitung);
    return `<option value="${p.id_produk}">${p.nama_produk} • ${fmtRp(p.harga_dasar)}/${unit}</option>`;
  }).join("");

  if (prevVal && filtered.some((p) => p.id_produk === prevVal)) {
    sel.value = prevVal;
  }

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
    $("produkSelect").value = prodId;
    renderProductPickerList();
    syncSelectedProductFields();
  });
}

function getSelectedProduct() {
  const filtered = getFilteredProdukByKategori();
  if (filtered.length === 0) return null;
  const id = $("produkSelect").value;
  return filtered.find((p) => p.id_produk === id) || filtered[0];
}

function syncSelectedProductFields() {
  const prod = getSelectedProduct();
  if (!prod) return;
  const unitLabel = getUnitLabel(prod.tipe_hitung);
  const qty = Math.max(1, Number($("qtyInput").value || 1));
  const useGrosir = prod.tipe_hitung !== "LUAS_M2"
    && qty >= 10
    && Number(prod.harga_grosir_min10) > 0;
  const defaultPrice = useGrosir ? Number(prod.harga_grosir_min10) : Number(prod.harga_dasar);

  $("qtyLabel").textContent = `Jumlah (${unitLabel})`;
  $("hargaLabel").textContent = `Harga per ${unitLabel} (Rp)`;
  setMoneyInput("hargaOverride", defaultPrice);
  $("bannerDimsBox").classList.toggle("hidden", prod.tipe_hitung !== "LUAS_M2");
  updateItemPreview();
}

function computeItemTotal(prod, qty, panjangCm, lebarCm, hargaSatuan) {
  const unitLabel = getUnitLabel(prod.tipe_hitung);
  if (prod.tipe_hitung === "LUAS_M2") {
    const rawM2 = (Number(panjangCm || 0) * Number(lebarCm || 0)) / 10000;
    const billedM2 = Math.max(1, rawM2);
    const m2Fmt = billedM2.toFixed(2).replace(".", ",");
    return {
      total: Math.round(billedM2 * qty * hargaSatuan),
      desc: `${panjangCm}x${lebarCm} cm (${m2Fmt} m² bayar) × ${qty} × ${fmtRp(hargaSatuan)}`
    };
  }
  return {
    total: Math.round(qty * hargaSatuan),
    desc: `${qty} ${unitLabel} × ${fmtRp(hargaSatuan)}`
  };
}

function updateItemPreview() {
  const prod = getSelectedProduct();
  if (!prod) return;
  const qty = Math.max(1, Number($("qtyInput").value || 1));
  const p = Number($("panjangCm").value || 0);
  const l = Number($("lebarCm").value || 0);
  const harga = getMoneyInput("hargaOverride");
  const calc = computeItemTotal(prod, qty, p, l, harga);
  $("itemCalcDesc").textContent = calc.desc;
  $("itemCalcTotal").textContent = fmtRp(calc.total);
}

function renderCart() {
  const tbody = $("cartBody");
  if (state.cart.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty-cell">Belum ada item ditambahkan</td></tr>';
    return;
  }
  tbody.innerHTML = state.cart.map((item, idx) => `
    <tr>
      <td><strong>${item.nama_item_snapshot}</strong></td>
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
  const desain = getMoneyInput("biayaDesain");
  const diskon = getMoneyInput("diskonInput");
  const grandTotal = Math.max(0, subtotal + desain - diskon);
  const bayar = Math.min(grandTotal, getMoneyInput("nominalBayar"));
  const sisa = Math.max(0, grandTotal - bayar);

  $("sumSubtotal").textContent = fmtRp(subtotal);
  $("sumDesain").textContent = fmtRp(desain);
  $("sumDiskon").textContent = "- " + fmtRp(diskon);
  $("sumGrandTotal").textContent = fmtRp(grandTotal);
  $("sumBayar").textContent = fmtRp(bayar);
  $("sumSisa").textContent = fmtRp(sisa);

  return { subtotal, desain, diskon, grandTotal, bayar, sisa };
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
  $("kategoriFilter").addEventListener("change", () => {
    if ($("produkSearchInput")) $("produkSearchInput").value = "";
    populateProdukSelect();
  });
  $("produkSelect").addEventListener("change", () => {
    renderProductPickerList();
    syncSelectedProductFields();
  });
  $("qtyInput").addEventListener("input", () => {
    const prod = getSelectedProduct();
    const qty = Math.max(1, Number($("qtyInput").value || 1));
    if (prod && prod.tipe_hitung !== "LUAS_M2") {
      const useGrosir = qty >= 10 && Number(prod.harga_grosir_min10) > 0;
      const price = useGrosir ? Number(prod.harga_grosir_min10) : Number(prod.harga_dasar);
      setMoneyInput("hargaOverride", price);
    }
    updateItemPreview();
  });
  ["panjangCm", "lebarCm", "hargaOverride"].forEach((id) => {
    $(id).addEventListener("input", updateItemPreview);
  });

  $("btnAddItem").addEventListener("click", () => {
    const prod = getSelectedProduct();
    if (!prod) return;
    const qty = Math.max(1, Number($("qtyInput").value || 1));
    const isArea = prod.tipe_hitung === "LUAS_M2";
    const p = isArea ? Number($("panjangCm").value || 0) : 0;
    const l = isArea ? Number($("lebarCm").value || 0) : 0;
    const harga = getMoneyInput("hargaOverride");
    const fallbackSpec = isArea ? `${p}x${l} cm` : "-";
    const spec = $("spesifikasiInput").value.trim() || fallbackSpec;
    const calc = computeItemTotal(prod, qty, p, l, harga);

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
      harga_satuan: harga,
      total_harga_item: calc.total
    });

    $("spesifikasiInput").value = "";
    renderCart();
    updateSummary();
  });

  $("btnClearCart").addEventListener("click", () => {
    state.cart = [];
    renderCart();
    updateSummary();
  });

  ["biayaDesain", "diskonInput", "nominalBayar"].forEach((id) => {
    $(id).addEventListener("input", updateSummary);
  });

  $("btnSaveOrder").addEventListener("click", async () => {
    if (state.cart.length === 0) {
      alert("Tambahkan minimal 1 item ke nota terlebih dahulu.");
      return;
    }
    const nama = $("namaPelanggan").value.trim();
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
    const deadlineRaw = $("deadlineInput").value || formatDateTimeLocalInput(nowObj);

    const payload = {
      no_nota: buildLocalNotaNumber(),
      tanggal_order: nowStr,
      deadline: deadlineRaw.replace("T", " "),
      nama_pelanggan: nama,
      no_wa: $("noWa").value.trim(),
      subtotal: sum.subtotal,
      biaya_desain: sum.desain,
      diskon: sum.diskon,
      grand_total: sum.grandTotal,
      nominal_bayar: sum.bayar,
      sisa_tagihan: sum.sisa,
      status_bayar: statusBayar,
      metode_bayar: $("metodeBayar").value,
      status_produksi: "ANTRE_DESAIN",
      items: [...state.cart]
    };

    if (API_URL) {
      try {
        const json = await postApi({ action: "createOrder", ...payload });
        if (!json.ok) throw new Error(json.error);
        if (json.data && json.data.no_nota) payload.no_nota = json.data.no_nota;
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
    $("namaPelanggan").value = "";
    $("noWa").value = "";
    setDefaultDateTimeInputs(new Date());
    setMoneyInput("biayaDesain", 0);
    setMoneyInput("diskonInput", 0);
    setMoneyInput("nominalBayar", 0);
    updateSummary();
  });
}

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
  const qtyText = (isArea && pCm > 0 && lCm > 0)
    ? `${it.qty} ${unitLabel} (${pCm}x${lCm} cm)`
    : `${it.qty} ${unitLabel}`;

  const rawSpec = String(it.spesifikasi_catatan || "").trim();
  const autoDimSpec = (isArea && pCm > 0 && lCm > 0) ? `${pCm}x${lCm} cm` : "";
  const hasSpec = rawSpec && rawSpec !== "-" && rawSpec.toLowerCase() !== autoDimSpec.toLowerCase();
  const specText = hasSpec ? ` — Spek: ${rawSpec}` : "";

  return `${it.nama_item_snapshot} (${qtyText})${specText}`;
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
  if (state.activeNota) {
    $("waPreviewText").value = buildWaMessage(state.activeNota, tplKey);
  }
}

async function analyzeWithGeminiVision(base64Data, mimeType, apiKey) {
  const promptText = [
    "Ekstrak seluruh daftar harga cetak/jasa dari gambar brosur/pricelist percetakan ini menjadi JSON array.",
    "Aturan ekstraksi:",
    "1. Jika satu jenis bahan memiliki varian sisi (misal '1 SISI' dan '2 SISI') atau varian jenis stiker (misal 'S. CHROMO' dan 'S. VINYL / TRANS'), pisahkan menjadi item produk tersendiri dengan nama jelas, contoh: 'Print A3+ HVS 80gr (1 Sisi)', 'Print A3+ HVS 80gr (2 Sisi)', 'Cutting A3+ Stiker Chromo', 'Cutting A3+ Stiker Vinyl / Transparan'.",
    "2. Ambil harga tier tertinggi/eceran (misal QTY 1-10) sebagai 'modal_dasar' (angka bulat tanpa titik/Rp).",
    "3. Ambil harga tier grosir (misal QTY 11-25 atau >50 jika ada) sebagai 'modal_grosir' (angka bulat tanpa titik/Rp, atau 0 jika tidak ada tier).",
    "4. Tentukan 'tipe_hitung' dari pilihan: 'LEMBAR', 'QTY_SATUAN', 'LUAS_M2', 'PACK', 'BOX', 'PAKET'. (Untuk paket 1 rim isi 500 lembar, gunakan 'PACK' atau 'PAKET' dan tulis '1 Rim / 500 Lembar' di nama_produk).",
    "5. Tentukan 'kategori' dari pilihan: 'Cetak A3', 'Banner', 'Merchandise', 'Kalender', 'Stationery', 'Jasa'.",
    "6. Jika di brosur tercantum nama vendor/percetakan (misal di header) dan nomor WA, sertakan juga di objek utama.",
    "Kembalikan HANYA JSON valid dengan format:",
    '{"nama_mitra_terdeteksi": "", "no_wa_mitra": "", "items": [{"kategori": "Cetak A3", "nama_produk": "...", "tipe_hitung": "LEMBAR", "modal_dasar": 4000, "modal_grosir": 3500}]}'
  ].join("\n");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: promptText },
            { inline_data: { mime_type: mimeType, data: base64Data } }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json"
      }
    })
  });

  const data = await resp.json();
  if (!resp.ok) {
    const errMsg = data?.error?.message || `HTTP ${resp.status}`;
    throw new Error("Gemini API Error: " + errMsg);
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
  return JSON.parse(cleaned);
}

function parsePlainPriceLines(rawText) {
  const defaultCat = $("plDefaultKategori")?.value || "Cetak A3";
  const lines = String(rawText || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const items = [];

  lines.forEach((line) => {
    if (line.includes("|")) {
      const parts = line.split("|").map((p) => p.trim());
      const nama = parts[0];
      const dasar = parseMoney(parts[1] || "0");
      const grosir = parseMoney(parts[2] || "0");
      if (nama && dasar > 0) {
        items.push({
          kategori: defaultCat,
          nama_produk: nama,
          tipe_hitung: "LEMBAR",
          modal_dasar: dasar,
          modal_grosir: grosir
        });
      }
      return;
    }

    const nums = [...line.matchAll(/\b\d{1,3}(?:[.,]\d{3})+\b|\b\d{4,7}\b/g)]
      .map((m) => parseMoney(m[0]))
      .filter((n) => n >= 500);
    if (nums.length > 0) {
      const firstNumMatch = line.match(/\b\d{1,3}(?:[.,]\d{3})+\b|\b\d{4,7}\b/);
      const nama = firstNumMatch
        ? line.slice(0, firstNumMatch.index).replace(/[:\-–|]+$/, "").trim()
        : line;
      if (nama) {
        items.push({
          kategori: defaultCat,
          nama_produk: nama,
          tipe_hitung: "LEMBAR",
          modal_dasar: nums[0],
          modal_grosir: nums.length > 1 ? nums[nums.length - 1] : 0
        });
      }
    }
  });

  return items;
}

async function runBrowserOcrFallback(dataUrl) {
  if (!window.Tesseract) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      script.onload = resolve;
      script.onerror = () => reject(new Error("Gagal memuat pustaka OCR browser."));
      document.head.appendChild(script);
    });
  }
  const result = await window.Tesseract.recognize(dataUrl, "ind+eng");
  return result?.data?.text || "";
}

function bindPricelistEvents() {
  const savedKey = localStorage.getItem(GEMINI_KEY_STORAGE_KEY) || "";
  if ($("plGeminiApiKey") && savedKey) {
    $("plGeminiApiKey").value = savedKey;
  }

  $("btnSaveGeminiKey")?.addEventListener("click", () => {
    const key = ($("plGeminiApiKey")?.value || "").trim();
    if (!key) {
      localStorage.removeItem(GEMINI_KEY_STORAGE_KEY);
      setPlStatus("Gemini API Key dihapus dari penyimpanan lokal.", "");
      return;
    }
    localStorage.setItem(GEMINI_KEY_STORAGE_KEY, key);
    setPlStatus("Gemini API Key tersimpan di browser lokal.", "success");
  });

  $("plMitraSelect")?.addEventListener("change", () => {
    updatePlNewMitraVisibility();
    recalculateAllPlRows();
    renderPlPreviewTable();
  });

  $("plNewMitraNama")?.addEventListener("input", updatePlSummary);

  $("plMarginMode")?.addEventListener("change", () => {
    const isPct = $("plMarginMode").value === "PERCENT";
    if ($("plMarginUnit")) $("plMarginUnit").textContent = isPct ? "%" : "Rp";
    if ($("plMarginValue")) $("plMarginValue").value = isPct ? "30" : "2.000";
  });

  $("plMarginValue")?.addEventListener("input", () => {
    if ($("plMarginMode")?.value === "FIXED") {
      $("plMarginValue").value = fmtNum(parseMoney($("plMarginValue").value));
    }
  });

  $("btnRecalcMargin")?.addEventListener("click", () => {
    recalculateAllPlRows();
    renderPlPreviewTable();
  });

  $("btnAddBlankPriceRow")?.addEventListener("click", () => {
    const defaultCat = $("plDefaultKategori")?.value || "Cetak A3";
    state.plRows.push({
      selected: true,
      kategori: defaultCat,
      nama_produk: "Item Baru",
      tipe_hitung: "LEMBAR",
      modal_dasar: 5000,
      modal_grosir: 4000,
      harga_jual_dasar: 6500,
      harga_jual_grosir: 5500,
      target_id_produk: "",
      manual_target: false
    });
    recalculateAllPlRows();
    renderPlPreviewTable();
  });

  $("plImageInput")?.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const parts = await fileToBase64Parts(file);
      state.plImageBase64 = parts.base64;
      state.plImageMime = parts.mimeType;
      if ($("plImagePreview")) $("plImagePreview").src = parts.dataUrl;
      if ($("plImageName")) $("plImageName").textContent = file.name;
      $("plImagePreviewWrap")?.classList.remove("hidden");
      setPlStatus("Gambar siap dianalisis. Klik tombol 'Analisis Gambar Daftar Harga'.", "");
    } catch (err) {
      setPlStatus(err.message, "error");
    }
  });

  $("btnPlClearImage")?.addEventListener("click", () => {
    state.plImageBase64 = "";
    if ($("plImageInput")) $("plImageInput").value = "";
    $("plImagePreviewWrap")?.classList.add("hidden");
    setPlStatus("");
  });

  $("btnToggleRawTextBox")?.addEventListener("click", () => {
    $("plRawTextWrap")?.classList.toggle("hidden");
  });

  $("btnParseRawText")?.addEventListener("click", () => {
    const raw = $("plRawTextInput")?.value || "";
    const extracted = normalizeExtractedItems(parsePlainPriceLines(raw));
    if (extracted.length === 0) {
      setPlStatus("Tidak ditemukan baris harga yang valid. Gunakan format: Nama Item | Harga Dasar | Harga Grosir", "error");
      return;
    }
    state.plRows = extracted;
    recalculateAllPlRows();
    renderPlPreviewTable();
    setPlStatus(`Berhasil memproses ${extracted.length} item dari teks daftar harga.`, "success");
  });

  $("btnAnalyzePriceImage")?.addEventListener("click", async () => {
    if (!state.plImageBase64) {
      alert("Silakan upload gambar daftar harga mitra terlebih dahulu.");
      return;
    }
    const apiKey = ($("plGeminiApiKey")?.value || localStorage.getItem(GEMINI_KEY_STORAGE_KEY) || "").trim();
    const btn = $("btnAnalyzePriceImage");
    if (btn) btn.disabled = true;

    try {
      if (apiKey) {
        setPlStatus("Menganalisis tabel & varian harga brosur menggunakan Gemini Vision...", "");
        const parsed = await analyzeWithGeminiVision(state.plImageBase64, state.plImageMime, apiKey);

        // Jika nama mitra terdeteksi di gambar dan opsi "+ Tambah Mitra Baru" dipilih, isi otomatis
        if (parsed.nama_mitra_terdeteksi && $("plMitraSelect")?.value === "__NEW__") {
          if ($("plNewMitraNama") && !$("plNewMitraNama").value.trim()) {
            $("plNewMitraNama").value = parsed.nama_mitra_terdeteksi;
          }
          if (parsed.no_wa_mitra && $("plNewMitraWa") && !$("plNewMitraWa").value.trim()) {
            $("plNewMitraWa").value = parsed.no_wa_mitra;
          }
        }

        const normalized = normalizeExtractedItems(parsed.items || []);
        if (normalized.length === 0) {
          throw new Error("Tidak ada daftar harga yang terbaca dari gambar.");
        }
        state.plRows = normalized;
        recalculateAllPlRows();
        renderPlPreviewTable();
        setPlStatus(
          `Analisis selesai: ${normalized.length} item harga berhasil diekstrak & dihitung marginnya.`,
          "success"
        );
      } else {
        setPlStatus("Gemini API Key kosong — menjalankan OCR browser (proses sekitar 10-20 detik)...", "");
        const dataUrl = `data:${state.plImageMime};base64,${state.plImageBase64}`;
        const ocrText = await runBrowserOcrFallback(dataUrl);
        $("plRawTextWrap")?.classList.remove("hidden");
        if ($("plRawTextInput")) $("plRawTextInput").value = ocrText;

        const normalized = normalizeExtractedItems(parsePlainPriceLines(ocrText));
        if (normalized.length > 0) {
          state.plRows = normalized;
          recalculateAllPlRows();
          renderPlPreviewTable();
          setPlStatus(
            `OCR selesai: ${normalized.length} baris harga terdeteksi. Silakan periksa hasil atau isi Gemini API Key untuk ekstraksi tabel brosur yang lebih presisi.`,
            "success"
          );
        } else {
          setPlStatus(
            "Teks OCR berhasil diambil di kotak bawah, namun format tabel kolom belum terbaca otomatis. Rapikan baris dengan format 'Nama Item | Harga Dasar | Harga Grosir' lalu klik 'Proses Teks ke Tabel', atau masukkan Gemini API Key.",
            "error"
          );
        }
      }
    } catch (err) {
      setPlStatus(err.message, "error");
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  $("plCheckAllHeader")?.addEventListener("change", (e) => {
    const checked = Boolean(e.target.checked);
    state.plRows.forEach((r) => { r.selected = checked; });
    renderPlPreviewTable();
  });

  $("btnPlSelectAll")?.addEventListener("click", () => {
    state.plRows.forEach((r) => { r.selected = true; });
    if ($("plCheckAllHeader")) $("plCheckAllHeader").checked = true;
    renderPlPreviewTable();
  });

  $("btnPlUnselectAll")?.addEventListener("click", () => {
    state.plRows.forEach((r) => { r.selected = false; });
    if ($("plCheckAllHeader")) $("plCheckAllHeader").checked = false;
    renderPlPreviewTable();
  });

  $("btnSaveAnalyzedCatalog")?.addEventListener("click", async () => {
    const selectedRows = state.plRows.filter((r) => r.selected && r.nama_produk && r.harga_jual_dasar > 0);
    if (selectedRows.length === 0) {
      alert("Pilih minimal 1 baris produk dengan harga jual > 0 untuk disimpan ke katalog.");
      return;
    }

    let mitraId = $("plMitraSelect")?.value || "";
    if (!mitraId) {
      alert("Pilih Mitra Produksi terlebih dahulu (atau pilih '+ Tambah Mitra Baru...').");
      $("plMitraSelect")?.focus();
      return;
    }

    const btn = $("btnSaveAnalyzedCatalog");
    if (btn) btn.disabled = true;

    try {
      // Jika memilih "+ Tambah Mitra Baru...", buat dan simpan mitra terlebih dahulu
      if (mitraId === "__NEW__") {
        const namaMitraBaru = ($("plNewMitraNama")?.value || "").trim();
        if (!namaMitraBaru) {
          alert("Isi nama mitra baru terlebih dahulu.");
          $("plNewMitraNama")?.focus();
          return;
        }
        const newPartner = {
          id_mitra: "MTR-" + Date.now().toString().slice(-4),
          nama_mitra: namaMitraBaru,
          no_wa: ($("plNewMitraWa")?.value || "").trim(),
          layanan: ($("plNewMitraLayanan")?.value || "").trim() || "Print A3+ & Digital Printing",
          jam_kerja: "",
          aktif: true
        };
        state.partners.unshift(newPartner);
        savePartners();
        mitraId = newPartner.id_mitra;
        populatePartnerSelect($("katMitraId")?.value || "");
        populatePlMitraSelect(mitraId);
        renderPartnersTable();

        if (API_URL) {
          const pRes = await postApi({ action: "upsertPartner", ...newPartner });
          if (pRes && pRes.ok === false) throw new Error(pRes.error);
        }
      }

      let updatedCount = 0;
      let createdCount = 0;

      for (let i = 0; i < selectedRows.length; i++) {
        const row = selectedRows[i];
        const existingProd = row.target_id_produk
          ? state.katalog.find((k) => k.id_produk === row.target_id_produk)
          : null;

        const idProduk = existingProd
          ? existingProd.id_produk
          : `PRD-${Date.now().toString().slice(-4)}${String(i + 1).padStart(2, "0")}`;

        const catalogItem = {
          id_produk: idProduk,
          kategori: formatCategoryLabel(row.kategori),
          nama_produk: row.nama_produk.trim(),
          tipe_hitung: row.tipe_hitung || "LEMBAR",
          harga_dasar: Math.round(Number(row.harga_jual_dasar || 0)),
          harga_grosir_min10: Math.round(Number(row.harga_jual_grosir || 0)),
          id_bahan_terkait: existingProd ? (existingProd.id_bahan_terkait || "") : "",
          id_mitra: mitraId,
          aktif: true
        };

        const idx = state.katalog.findIndex((k) => k.id_produk === idProduk);
        if (idx >= 0) {
          state.katalog[idx] = catalogItem;
          updatedCount += 1;
        } else {
          state.katalog.unshift(catalogItem);
          createdCount += 1;
        }

        if (API_URL) {
          const res = await postApi({ action: "upsertProduct", ...catalogItem });
          if (res && res.ok === false) {
            throw new Error(res.error || `Gagal menyimpan ${catalogItem.nama_produk}`);
          }
        }
      }

      populateProdukSelect();
      renderInventoryTab();
      recalculateAllPlRows();
      renderPlPreviewTable();

      const partnerObj = getPartnerById(mitraId);
      const partnerName = partnerObj ? partnerObj.nama_mitra : mitraId;
      setPlStatus(
        `Berhasil menyimpan ke Katalog & Google Sheets untuk Mitra "${partnerName}" (${updatedCount} produk diperbarui, ${createdCount} produk baru).`,
        "success"
      );
      alert(
        `Selesai! ${updatedCount} produk diperbarui & ${createdCount} produk baru ditambahkan ke Katalog (Mitra: ${partnerName}).`
      );
    } catch (err) {
      setPlStatus("Gagal menyimpan ke Google Sheets: " + err.message, "error");
      alert("Gagal menyimpan ke Google Sheets: " + err.message);
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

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
  bindPricelistEvents();
  bindOrderEditEvents();
  $("btnSync").addEventListener("click", syncFromSheets);

  applyBizProfileUI();
  setupPWA();
  setDefaultDateTimeInputs();
  bindMoneyInputs();
  initTheme();
  ensureUnitTypesFromKatalog();
  populateUnitTypeSelect("LUAS_M2");
  renderUnitTypeChips();
  populatePartnerSelect();
  populateProdukSelect();
  renderCart();
  updateSummary();
  renderInventoryTab();
  renderFinanceTab();
  renderPartnersTable();
  populatePlMitraSelect();
  syncFromSheets();
}

initApp();
