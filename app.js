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

function openNotaModal(order, defaultTpl = "konfirmasi") {
  state.activeNota = order;
  const items = order.items || state.details.filter((d) => d.no_nota === order.no_nota);
  const bizName = state.bizProfile.nama_usaha || DEFAULT_BIZ_PROFILE.nama_usaha;
  const bizAddr = state.bizProfile.alamat_usaha || DEFAULT_BIZ_PROFILE.alamat_usaha;
  const bizPhone = state.bizProfile.no_hp_usaha || "";
  const logoUrl = state.bizProfile.logo_data_url || "";

  $("notaBusinessName").textContent = bizName;
  $("notaBusinessAddress").textContent = bizAddr;
  applyPhoneText($("notaBusinessPhone"), bizPhone);
  renderLogoBox($("notaLogoBox"), logoUrl, bizName);

  $("notaNomor").textContent = order.no_nota;
  $("notaTanggal").textContent = order.tanggal_order;
  $("notaPelanggan").textContent = order.nama_pelanggan;
  $("notaWa").textContent = order.no_wa || "-";
  $("notaDeadline").textContent = order.deadline || "-";
  $("notaStatusBayar").textContent = order.status_bayar;

  $("notaItemsBody").innerHTML = items.map((it) => {
    const qtyNum = Number(it.qty) || 1;
    const totalNum = Number(it.total_harga_item) || 0;
    const unitPrice = Number(it.harga_satuan) > 0
      ? Number(it.harga_satuan)
      : (qtyNum > 0 ? Math.round(totalNum / qtyNum) : totalNum);
    return `
    <tr>
      <td>${it.nama_item_snapshot}</td>
      <td>${it.spesifikasi_catatan || "-"}</td>
      <td>${it.qty} ${getUnitLabel(it.tipe_hitung)}</td>
      <td>${fmtRp(unitPrice)}</td>
      <td>${fmtRp(totalNum)}</td>
    </tr>
  `;
  }).join("");

  $("notaSubtotal").textContent = fmtRp(order.subtotal);
  $("notaDesain").textContent = fmtRp(order.biaya_desain);
  $("notaDiskon").textContent = "- " + fmtRp(order.diskon);
  $("notaGrandTotal").textContent = fmtRp(order.grand_total);
  $("notaBayar").textContent = fmtRp(order.nominal_bayar);
  $("notaSisa").textContent = fmtRp(order.sisa_tagihan);

  renderNotaPaymentBox();
  setActiveWaTemplate(defaultTpl);
  $("notaModal").classList.remove("hidden");
}

function restorePageTitle() {
  if (state.defaultPageTitle) document.title = state.defaultPageTitle;
}

function bindNotaEvents() {
  document.querySelectorAll(".wa-pill").forEach((pill) => {
    pill.addEventListener("click", () => setActiveWaTemplate(pill.getAttribute("data-tpl")));
  });

  window.addEventListener("afterprint", restorePageTitle);

  $("btnPrintNotaPdf").addEventListener("click", () => {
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

  $("btnCloseNota").addEventListener("click", () => {
    restorePageTitle();
    $("notaModal").classList.add("hidden");
  });

  $("btnWaNota").addEventListener("click", () => {
    const ord = state.activeNota;
    if (!ord) return;
    const rawWa = String(ord.no_wa || "").replace(/\D/g, "");
    const waNorm = rawWa.startsWith("0") ? "62" + rawWa.slice(1) : rawWa;
    const msg = $("waPreviewText").value || buildWaMessage(ord, state.activeWaTemplate);
    const text = encodeURIComponent(msg);
    const url = waNorm ? `https://wa.me/${waNorm}?text=${text}` : `https://wa.me/?text=${text}`;
    window.open(url, "_blank");
  });
}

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
  const q = ($("searchOrder").value || "").toLowerCase();
  const selectedDate = $("filterTanggalOrder") ? ($("filterTanggalOrder").value || "") : "";

  const filtered = state.orders
    .filter((o) => {
      const matchText = String(o.no_nota).toLowerCase().includes(q)
        || String(o.nama_pelanggan).toLowerCase().includes(q);
      const matchDate = !selectedDate || extractYmd(o.tanggal_order) === selectedDate;
      return matchText && matchDate;
    })
    .slice()
    .sort((a, b) => {
      const diff = getOrderSortTime(b) - getOrderSortTime(a);
      if (diff !== 0) return diff;
      return String(b.no_nota || "").localeCompare(String(a.no_nota || ""));
    });

  const tbody = $("ordersBody");
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Belum ada data order</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map((o) => {
    const badgeClass = o.status_bayar === "LUNAS"
      ? "lunas"
      : (o.status_bayar === "DP" ? "dp" : "");
    const statusOpts = PROD_STATUSES.map((st) =>
      `<option value="${st}" ${o.status_produksi === st ? "selected" : ""}>${st}</option>`
    ).join("");
    const lunasiBtn = Number(o.sisa_tagihan) > 0
      ? `<button type="button" class="btn btn-primary btn-sm" onclick="openBillingWaPreview('${o.no_nota}')">Lunasi</button>`
      : "";
    const tglTampil = String(o.tanggal_order || "-").slice(0, 16);

    return `
      <tr>
        <td>
          <strong>${o.no_nota}</strong>
          <div class="row-sub">${tglTampil}</div>
        </td>
        <td>${o.nama_pelanggan}</td>
        <td>
          <div>${fmtRp(o.grand_total)}</div>
          <small class="row-sub">Sisa: ${fmtRp(o.sisa_tagihan)}</small>
        </td>
        <td><span class="badge ${badgeClass}">${o.status_bayar}</span></td>
        <td>
          <select class="status-select" onchange="changeOrderStatus('${o.no_nota}', this.value)">
            ${statusOpts}
          </select>
        </td>
        <td class="nowrap-cell">
          <button type="button" class="btn btn-sm" onclick="previewOrderNota('${o.no_nota}')">Preview</button>
          <button type="button" class="btn btn-sm" onclick="editOrderData('${o.no_nota}')">Edit</button>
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

function getOrderSubtotal(noNota) {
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

function updateEditOrderPreview() {
  const noNota = $("editOrderNoNota") ? $("editOrderNoNota").value.trim() : "";
  if (!noNota) return;
  const subtotal = getOrderSubtotal(noNota);
  const desain = getMoneyInput("editOrderDesain");
  const diskon = getMoneyInput("editOrderDiskon");
  const grandTotal = Math.max(0, subtotal + desain - diskon);
  const bayar = Math.min(grandTotal, getMoneyInput("editOrderBayar"));
  const sisa = Math.max(0, grandTotal - bayar);

  if ($("editOrderCalcDesc")) {
    $("editOrderCalcDesc").textContent = `Subtotal: ${fmtRp(subtotal)}`;
  }
  if ($("editOrderCalcTotal")) {
    $("editOrderCalcTotal").textContent = `Total: ${fmtRp(grandTotal)} | Sisa: ${fmtRp(sisa)}`;
  }
}

function resetEditOrderForm() {
  if ($("formEditOrder")) $("formEditOrder").reset();
  if ($("editOrderNoNota")) $("editOrderNoNota").value = "";
  if ($("editOrderNotaBadge")) $("editOrderNotaBadge").textContent = "-";
  if ($("editOrderCard")) $("editOrderCard").classList.add("hidden");
}

window.editOrderData = function (noNota) {
  const ord = state.orders.find((o) => o.no_nota === noNota);
  if (!ord) return;

  if ($("editOrderCard")) $("editOrderCard").classList.remove("hidden");
  if ($("editOrderNotaBadge")) $("editOrderNotaBadge").textContent = noNota;
  if ($("editOrderNoNota")) $("editOrderNoNota").value = noNota;
  if ($("editOrderNama")) $("editOrderNama").value = ord.nama_pelanggan || "";
  if ($("editOrderWa")) $("editOrderWa").value = ord.no_wa || "";
  if ($("editOrderDeadline")) $("editOrderDeadline").value = ord.deadline || "";
  setMoneyInput("editOrderDesain", ord.biaya_desain || 0);
  setMoneyInput("editOrderDiskon", ord.diskon || 0);
  setMoneyInput("editOrderBayar", ord.nominal_bayar || 0);
  if ($("editOrderMetode")) $("editOrderMetode").value = ord.metode_bayar || "Tunai";
  if ($("editOrderStatusProd")) $("editOrderStatusProd").value = ord.status_produksi || "ANTRE_DESAIN";

  updateEditOrderPreview();
  if ($("editOrderCard")) {
    $("editOrderCard").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  if ($("editOrderNama")) $("editOrderNama").focus();
};

function bindOrderEditEvents() {
  if ($("btnResetEditOrder")) {
    $("btnResetEditOrder").addEventListener("click", resetEditOrderForm);
  }
  ["editOrderDesain", "editOrderDiskon", "editOrderBayar"].forEach((id) => {
    if ($(id)) $(id).addEventListener("input", updateEditOrderPreview);
  });

  if ($("formEditOrder")) {
    $("formEditOrder").addEventListener("submit", async (e) => {
      e.preventDefault();
      const noNota = ($("editOrderNoNota") ? $("editOrderNoNota").value : "").trim();
      const ord = state.orders.find((o) => o.no_nota === noNota);
      if (!ord) return;

      const namaTrim = ($("editOrderNama") ? $("editOrderNama").value : "").trim();
      if (!namaTrim) {
        alert("Nama pelanggan wajib diisi.");
        if ($("editOrderNama")) $("editOrderNama").focus();
        return;
      }

      const subtotal = getOrderSubtotal(noNota);
      const biayaDesain = getMoneyInput("editOrderDesain");
      const diskon = getMoneyInput("editOrderDiskon");
      const grandTotal = Math.max(0, subtotal + biayaDesain - diskon);
      const nominalBayar = Math.min(grandTotal, getMoneyInput("editOrderBayar"));
      const sisaTagihan = Math.max(0, grandTotal - nominalBayar);
      const statusBayar = sisaTagihan === 0 && grandTotal > 0
        ? "LUNAS"
        : (nominalBayar > 0 ? "DP" : "BELUM_BAYAR");

      ord.nama_pelanggan = namaTrim;
      ord.no_wa = ($("editOrderWa") ? $("editOrderWa").value : "").trim();
      ord.deadline = ($("editOrderDeadline") ? $("editOrderDeadline").value : "").trim();
      ord.subtotal = subtotal;
      ord.biaya_desain = biayaDesain;
      ord.diskon = diskon;
      ord.grand_total = grandTotal;
      ord.nominal_bayar = nominalBayar;
      ord.sisa_tagihan = sisaTagihan;
      ord.status_bayar = statusBayar;
      if ($("editOrderMetode")) ord.metode_bayar = $("editOrderMetode").value;
      if ($("editOrderStatusProd")) ord.status_produksi = $("editOrderStatusProd").value;

      const btnSimpan = $("btnSimpanEditOrder");
      if (btnSimpan) btnSimpan.disabled = true;

      try {
        if (API_URL) {
          const res = await postApi({
            action: "updateOrder",
            no_nota: noNota,
            nama_pelanggan: ord.nama_pelanggan,
            no_wa: ord.no_wa,
            deadline: ord.deadline,
            subtotal: ord.subtotal,
            biaya_desain: ord.biaya_desain,
            diskon: ord.diskon,
            grand_total: ord.grand_total,
            nominal_bayar: ord.nominal_bayar,
            sisa_tagihan: ord.sisa_tagihan,
            status_bayar: ord.status_bayar,
            metode_bayar: ord.metode_bayar,
            status_produksi: ord.status_produksi
          });
          if (res && res.ok === false) {
            throw new Error(res.error || "Gagal menyimpan ke Google Sheets.");
          }
        }
        renderOrdersTable();
        renderFinanceTab();
        if (state.activeNota && state.activeNota.no_nota === noNota) {
          openNotaModal(ord, state.activeWaTemplate || "konfirmasi");
        }
        resetEditOrderForm();
        alert(`Order ${noNota} berhasil disimpan dan disinkronkan.`);
      } catch (err) {
        renderOrdersTable();
        renderFinanceTab();
        alert("Perubahan tersimpan lokal, namun gagal sinkron ke Google Sheets: " + err.message);
      } finally {
        if (btnSimpan) btnSimpan.disabled = false;
      }
    });
  }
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
  setTimeout(() => {
    const waBox = $("waPreviewText");
    if (waBox) {
      waBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      waBox.focus();
    }
  }, 50);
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


function getFilteredKatalogList() {
  const q = ($("searchKatalog").value || "").trim().toLowerCase();
  const cat = $("filterKatalogKategori").value || "ALL";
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
  const filtered = getFilteredKatalogList();
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / state.katalogPageSize));
  state.katalogPage = Math.min(Math.max(1, state.katalogPage), totalPages);

  const startIdx = state.katalogShowAll ? 0 : (state.katalogPage - 1) * state.katalogPageSize;
  const visibleRows = state.katalogShowAll
    ? filtered
    : filtered.slice(startIdx, startIdx + state.katalogPageSize);

  const katBody = $("katalogTableBody");
  if (visibleRows.length === 0) {
    katBody.innerHTML = '<tr><td colspan="4" class="empty-cell">Tidak ada produk sesuai filter</td></tr>';
  } else {
    katBody.innerHTML = visibleRows.map((p) => {
      const partner = getPartnerById(p.id_mitra);
      const partnerSub = partner
        ? `<div class="row-sub">Mitra: ${partner.nama_mitra}${partner.jam_kerja ? ` • ${partner.jam_kerja}` : ""}</div>`
        : "";
      return `
        <tr>
          <td>
            <strong>${p.nama_produk}</strong>
            <div class="row-sub">${p.id_produk} • ${formatCategoryLabel(p.kategori)}</div>
            ${partnerSub}
          </td>
          <td><span class="badge">${p.tipe_hitung}</span></td>
          <td>${fmtRp(p.harga_dasar)} / ${getUnitLabel(p.tipe_hitung)}</td>
          <td><button type="button" class="btn btn-sm" onclick="editKatalog('${p.id_produk}')">Edit</button></td>
        </tr>
      `;
    }).join("");
  }

  const pageInfoEl = $("katalogPageInfo");
  if (totalItems === 0) {
    pageInfoEl.textContent = "0 produk";
  } else if (state.katalogShowAll) {
    pageInfoEl.textContent = `Menampilkan semua (${totalItems} produk)`;
  } else {
    const endIdx = Math.min(startIdx + state.katalogPageSize, totalItems);
    pageInfoEl.textContent = `Hal ${state.katalogPage}/${totalPages} (${startIdx + 1}-${endIdx} dari ${totalItems})`;
  }

  $("btnPrevKatalogPage").disabled = state.katalogShowAll || state.katalogPage <= 1;
  $("btnNextKatalogPage").disabled = state.katalogShowAll || state.katalogPage >= totalPages;
  $("btnToggleKatalogLimit").textContent = state.katalogShowAll
    ? "Ringkas (5/hal)"
    : "Tampilkan Semua";

  $("stokTableBody").innerHTML = state.stok.map((s) => {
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

window.editKatalog = function (idProduk) {
  const p = state.katalog.find((item) => item.id_produk === idProduk);
  if (!p) return;
  $("katIdProduk").value = p.id_produk;
  $("katKategori").value = formatCategoryLabel(p.kategori);
  $("katNama").value = p.nama_produk;
  populateUnitTypeSelect(p.tipe_hitung);
  setMoneyInput("katHargaDasar", p.harga_dasar);
  setMoneyInput("katHargaGrosir", p.harga_grosir_min10 || 0);
  $("katIdBahan").value = p.id_bahan_terkait || "";
  populatePartnerSelect(p.id_mitra || "");
};

function resetKatalogForm() {
  $("formKatalog").reset();
  $("katIdProduk").value = "";
  populateUnitTypeSelect("LUAS_M2");
  setMoneyInput("katHargaDasar", 15000);
  setMoneyInput("katHargaGrosir", 0);
  populatePartnerSelect("");
}

window.adjustStockUI = async function (idBahan, delta) {
  const s = state.stok.find((item) => item.id_bahan === idBahan);
  if (!s) return;
  s.stok_saat_ini = Math.max(0, Number(s.stok_saat_ini || 0) + Number(delta));
  renderInventoryTab();
  await postApi({ action: "adjustStock", id_bahan: idBahan, delta });
};

function bindInventoryEvents() {
  $("searchOrder").addEventListener("input", renderOrdersTable);
  if ($("filterTanggalOrder")) {
    $("filterTanggalOrder").addEventListener("change", renderOrdersTable);
  }
  if ($("btnResetTanggalOrder")) {
    $("btnResetTanggalOrder").addEventListener("click", () => {
      if ($("filterTanggalOrder")) $("filterTanggalOrder").value = "";
      renderOrdersTable();
    });
  }

  $("searchKatalog").addEventListener("input", () => {
    state.katalogPage = 1;
    renderInventoryTab();
  });
  $("filterKatalogKategori").addEventListener("change", () => {
    state.katalogPage = 1;
    renderInventoryTab();
  });
  $("btnPrevKatalogPage").addEventListener("click", () => {
    state.katalogPage = Math.max(1, state.katalogPage - 1);
    renderInventoryTab();
  });
  $("btnNextKatalogPage").addEventListener("click", () => {
    state.katalogPage += 1;
    renderInventoryTab();
  });
  $("btnToggleKatalogLimit").addEventListener("click", () => {
    state.katalogShowAll = !state.katalogShowAll;
    state.katalogPage = 1;
    renderInventoryTab();
  });

  $("btnResetKatalog").addEventListener("click", resetKatalogForm);

  $("formKatalog").addEventListener("submit", async (e) => {
    e.preventDefault();
    const idVal = $("katIdProduk").value.trim()
      || ("PRD-" + Date.now().toString().slice(-4));
    const item = {
      id_produk: idVal,
      kategori: formatCategoryLabel($("katKategori").value),
      nama_produk: $("katNama").value.trim(),
      tipe_hitung: $("katTipeHitung").value,
      harga_dasar: getMoneyInput("katHargaDasar"),
      harga_grosir_min10: getMoneyInput("katHargaGrosir"),
      id_bahan_terkait: $("katIdBahan").value.trim(),
      id_mitra: $("katMitraId")?.value || "",
      aktif: true
    };

    const idx = state.katalog.findIndex((k) => k.id_produk === idVal);
    if (idx >= 0) state.katalog.splice(idx, 1);
    state.katalog.unshift(item);
    state.katalogPage = 1;

    await postApi({ action: "upsertProduct", ...item });
    populateProdukSelect();
    renderInventoryTab();
    resetKatalogForm();
  });

  $("formTambahStok").addEventListener("submit", (e) => {
    e.preventDefault();
    const idBahan = $("stokIdBahan").value.trim();
    const row = {
      id_bahan: idBahan,
      nama_bahan: $("stokNamaBahan").value.trim(),
      satuan_stok: $("stokSatuan").value.trim() || "pcs",
      stok_saat_ini: Number($("stokAwal").value || 0),
      batas_minimum: Number($("stokMin").value || 0)
    };
    const idx = state.stok.findIndex((s) => s.id_bahan === idBahan);
    if (idx >= 0) state.stok.splice(idx, 1);
    state.stok.unshift(row);
    renderInventoryTab();
    $("formTambahStok").reset();
  });
}

function renderPaymentMethodsTable() {
  const body = $("paymentMethodsBody");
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
  $("payEditId").value = m.id;
  $("payKanal").value = m.kanal;
  $("payNomor").value = m.nomor;
  $("payAtasNama").value = m.atas_nama || "";
  $("payAktif").value = String(m.aktif !== false);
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
  $("formPaymentMethod").reset();
  $("payEditId").value = "";
  $("payAktif").value = "true";
}

function bindPaymentEvents() {
  $("btnResetPaymentMethod").addEventListener("click", resetPaymentMethodForm);

  $("formPaymentMethod").addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = $("payEditId").value.trim();
    const item = {
      id: editId || ("PAYM-" + Date.now().toString().slice(-5)),
      kanal: $("payKanal").value.trim(),
      nomor: $("payNomor").value.trim(),
      atas_nama: $("payAtasNama").value.trim(),
      aktif: $("payAktif").value === "true"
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
  const selectedMonth = $("filterBulanKas").value || "";
  const selectedDate = $("filterTanggalKas").value || "";

  const matchesPeriod = (dtStr) => {
    if (selectedDate) return extractYmd(dtStr) === selectedDate;
    if (selectedMonth) return extractYm(dtStr) === selectedMonth;
    return true;
  };

  const filteredOrders = state.orders.filter((o) => matchesPeriod(o.tanggal_order));
  const filteredPayments = state.pembayaran.filter((p) => matchesPeriod(p.tanggal_bayar));
  const totalOmzet = filteredOrders.reduce((acc, o) => acc + Number(o.grand_total || 0), 0);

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
    kasMasuk,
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
  $("financeReportTitle").textContent = `Rekap Keuangan & Kas Harian${suffix}`;

  $("kpiOmzet").textContent = fmtRp(data.totalOmzet);
  $("kpiOrderCount").textContent = `${data.filteredOrders.length} order tercatat`;
  $("kpiKasMasuk").textContent = fmtRp(data.kasMasuk);
  $("kpiMetodeBreakdown").textContent =
    `Tunai: ${fmtRp(data.byMetode.Tunai)} • QRIS: ${fmtRp(data.byMetode.QRIS)}`
    + ` • TF: ${fmtRp(data.byMetode["Transfer Bank"])}`;
  $("kpiPiutang").textContent = fmtRp(data.totalPiutang);
  $("kpiPiutangCount").textContent = `${data.piutangOrders.length} nota belum lunas`;
  $("kpiCollectionRate").textContent = `${data.rate}%`;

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

  renderPaymentMethodsTable();
}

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
    "STATUS BAYAR", "STATUS PRODUKSI", "GRAND TOTAL", "DIBAYAR", "SISA TAGIHAN"
  ]));
  data.filteredOrders.forEach((o) => {
    lines.push(rowJoin([
      o.no_nota, o.tanggal_order, o.nama_pelanggan, o.metode_bayar || "Tunai",
      o.status_bayar, o.status_produksi, o.grand_total || 0,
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
    const keys = ["katalog", "stok", "partners", "orders", "details", "pembayaran", "paymentMethods", "bizProfile"];
    if (!keys.some((k) => Object.prototype.hasOwnProperty.call(parsed, k))) {
      throw new Error("File JSON tidak memuat struktur backup POS yang dikenali.");
    }

    const ok = confirm(
      "Impor file JSON akan menimpa data aktif di aplikasi saat ini (katalog, stok, mitra, order, kas & pengaturan). Lanjutkan?"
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
    populatePlMitraSelect($("plMitraSelect")?.value || "");
    populateProdukSelect();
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
  $("filterBulanKas").addEventListener("change", () => {
    if ($("filterBulanKas").value) $("filterTanggalKas").value = "";
    renderFinanceTab();
  });
  $("filterTanggalKas").addEventListener("change", () => {
    if ($("filterTanggalKas").value) $("filterBulanKas").value = "";
    renderFinanceTab();
  });
  $("btnResetTanggalKas").addEventListener("click", () => {
    const now = new Date();
    $("filterTanggalKas").value = formatDateInput(now);
    $("filterBulanKas").value = formatMonthInput(now);
    renderFinanceTab();
  });
  $("btnExportCsv").addEventListener("click", exportFinanceCsv);
  $("btnExportJson").addEventListener("click", exportFinanceJson);
  $("importJsonFile").addEventListener("change", importFinanceJson);
}

function buildDefaultIconSvg() {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    "<defs>",
    '<linearGradient id="kasirGrad" x1="0%" y1="0%" x2="100%" y2="100%">',
    '<stop offset="0%" stop-color="#1d4ed8"/>',
    '<stop offset="100%" stop-color="#2563eb"/>',
    "</linearGradient>",
    "</defs>",
    '<rect width="512" height="512" rx="112" fill="url(#kasirGrad)"/>',
    '<rect x="28" y="28" width="456" height="456" rx="92" fill="none"',
    ' stroke="#dbeafe" stroke-opacity="0.35" stroke-width="6"/>',
    '<path d="M176 92 h116 v64 h-116 z" fill="#ffffff"/>',
    '<rect x="196" y="112" width="76" height="8" rx="4" fill="#2563eb"/>',
    '<rect x="196" y="130" width="52" height="8" rx="4" fill="#93c5fd"/>',
    '<rect x="308" y="116" width="64" height="40" rx="8" fill="#ffffff"/>',
    '<rect x="318" y="128" width="44" height="16" rx="4" fill="#0f172a"/>',
    '<path d="M124 176 h264 l24 148 H100 Z" fill="#eff6ff"/>',
    '<rect x="148" y="200" width="38" height="24" rx="6" fill="#2563eb"/>',
    '<rect x="200" y="200" width="38" height="24" rx="6" fill="#2563eb"/>',
    '<rect x="252" y="200" width="38" height="24" rx="6" fill="#2563eb"/>',
    '<rect x="148" y="236" width="38" height="24" rx="6" fill="#2563eb"/>',
    '<rect x="200" y="236" width="38" height="24" rx="6" fill="#2563eb"/>',
    '<rect x="252" y="236" width="38" height="24" rx="6" fill="#2563eb"/>',
    '<rect x="310" y="200" width="54" height="60" rx="8" fill="#15803d"/>',
    '<rect x="100" y="336" width="312" height="68" rx="14" fill="#ffffff"/>',
    '<rect x="224" y="362" width="64" height="16" rx="8" fill="#1d4ed8"/>',
    "</svg>"
  ].join("");
}

function renderIconToPngDataUrl(sourceUrl, size = 512) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      resolve(canvas.toDataURL("image/png"));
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

  const defaultSvgUrl =
    "data:image/svg+xml;charset=utf-8,"
    + encodeURIComponent(buildDefaultIconSvg());
  const rawSource = state.bizProfile.logo_data_url || defaultSvgUrl;

  if ($("faviconSvgLink")) {
    $("faviconSvgLink").href = rawSource;
  }

  const icon192 = await renderIconToPngDataUrl(rawSource, 192);
  const icon512 = await renderIconToPngDataUrl(rawSource, 512);

  if ($("appleIconLink")) {
    $("appleIconLink").href = icon192;
  }

  const manifestObj = {
    name: `${state.bizProfile.nama_usaha} — POS`,
    short_name: state.bizProfile.nama_usaha.slice(0, 15) || "POS Usaha",
    start_url: "./",
    display: "standalone",
    background_color: "#f1f5f9",
    theme_color: "#1d4ed8",
    icons: [
      { src: icon192, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: icon512, sizes: "512x512", type: "image/png", purpose: "any maskable" }
    ]
  };

  $("pwaManifestLink").href =
    "data:application/manifest+json;charset=utf-8,"
    + encodeURIComponent(JSON.stringify(manifestObj));
}

async function syncFromSheets() {
  const banner = $("connectionBanner");
  if (!API_URL) {
    banner.textContent = "Mode Lokal aktif: isi variabel API_URL di kode untuk menghubungkan ke Google Sheets.";
    return;
  }
  banner.textContent = "Menghubungkan ke Google Sheets...";
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(`${API_URL}?action=getDashboardData`, { signal: controller.signal });
    clearTimeout(timeoutId);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    if (Array.isArray(json.data.katalog) && json.data.katalog.length > 0) {
      state.katalog = json.data.katalog
        .map(normalizeClientKatalogItem)
        .filter((item) => item.aktif !== false)
        .reverse();
      ensureUnitTypesFromKatalog();
      populateUnitTypeSelect($("katTipeHitung")?.value || "");
      renderUnitTypeChips();
    }
    if (Array.isArray(json.data.stok) && json.data.stok.length > 0) {
      state.stok = [...json.data.stok].reverse();
    }
    if (Array.isArray(json.data.mitra)) {
      if (json.data.mitra.length > 0) {
        state.partners = [...json.data.mitra].reverse();
        savePartners();
      } else if (state.partners.length > 0) {
        for (const m of state.partners) {
          await postApi({ action: "upsertPartner", ...m });
        }
      }
    }
    state.orders = (json.data.orders || []).slice().reverse();
    state.details = json.data.details || [];
    state.pembayaran = (json.data.pembayaran || []).slice().reverse();
    state.katalogPage = 1;
    populatePartnerSelect($("katMitraId")?.value || "");
    populatePlMitraSelect($("plMitraSelect")?.value || "");
    populateProdukSelect();
    renderOrdersTable();
    renderInventoryTab();
    renderFinanceTab();
    renderPartnersTable();
    banner.textContent = "Terhubung ke Google Sheets — data katalog, stok, mitra, order & kas tersinkronisasi.";
  } catch (err) {
    banner.textContent = "Gagal sinkronisasi Google Sheets: " + err.message;
  }
}


/* ==========================================================================
   TAB 6: IMPORT, ANALISIS & REVISI DAFTAR HARGA MITRA KE KATALOG
   ========================================================================== */

function populatePlMitraSelect(selectedId = "") {
  const sel = $("plMitraSelect");
  if (!sel) return;
  const activePartners = (state.partners || []).filter((m) => m.aktif !== false);
  const options = ['<option value="">-- Pilih Mitra Produksi --</option>']
    .concat(activePartners.map((m) => `<option value="${m.id_mitra}">${m.nama_mitra}</option>`))
    .concat(['<option value="__NEW__">+ Tambah Mitra Baru...</option>']);
  sel.innerHTML = options.join("");
  if (selectedId && (selectedId === "__NEW__" || activePartners.some((m) => m.id_mitra === selectedId))) {
    sel.value = selectedId;
  } else if (activePartners.length > 0 && !selectedId) {
    sel.value = activePartners[0].id_mitra;
  }
  updatePlNewMitraVisibility();
  updatePlSummary();
}

function updatePlNewMitraVisibility() {
  const sel = $("plMitraSelect");
  const box = $("plNewMitraBox");
  if (!sel || !box) return;
  box.classList.toggle("hidden", sel.value !== "__NEW__");
}

function setPlStatus(msg, type = "") {
  const box = $("plAnalyzeStatus");
  if (!box) return;
  if (!msg) {
    box.classList.add("hidden");
    box.textContent = "";
    return;
  }
  box.className = "pl-status-box" + (type ? ` ${type}` : "");
  box.textContent = msg;
  box.classList.remove("hidden");
}

function roundUpByStep(value, step) {
  const num = Math.max(0, Number(value || 0));
  const st = Math.max(1, Number(step || 1));
  if (st <= 1) return Math.round(num);
  return Math.ceil(num / st) * st;
}

function computeSellingPrice(costPrice, mode, marginVal, roundingStep) {
  const cost = Math.max(0, Number(costPrice || 0));
  if (cost <= 0) return 0;
  const val = Math.max(0, Number(marginVal || 0));
  const rawSell = mode === "FIXED"
    ? cost + val
    : cost * (1 + val / 100);
  return roundUpByStep(rawSell, roundingStep);
}

function findMatchingCatalogProduct(itemName, mitraId = "") {
  const target = normCat(itemName);
  if (!target) return null;
  // Prioritaskan kecocokan nama + mitra yang sama
  if (mitraId && mitraId !== "__NEW__") {
    const exactPartner = state.katalog.find(
      (p) => normCat(p.nama_produk) === target && String(p.id_mitra || "") === mitraId
    );
    if (exactPartner) return exactPartner;
  }
  return state.katalog.find((p) => normCat(p.nama_produk) === target) || null;
}

function recalculateAllPlRows() {
  const mode = $("plMarginMode")?.value || "PERCENT";
  const marginVal = parseMoney($("plMarginValue")?.value || "0");
  const step = Number($("plRoundingStep")?.value || 500);
  const grosirPolicy = $("plGrosirPolicy")?.value || "FROM_TIER";
  const selectedMitraId = $("plMitraSelect")?.value || "";

  state.plRows.forEach((row) => {
    row.harga_jual_dasar = computeSellingPrice(row.modal_dasar, mode, marginVal, step);

    if (grosirPolicy === "ZERO") {
      row.harga_jual_grosir = 0;
    } else if (grosirPolicy === "DISCOUNT_10") {
      row.harga_jual_grosir = row.harga_jual_dasar > 0
        ? roundUpByStep(row.harga_jual_dasar * 0.9, step)
        : 0;
    } else {
      row.harga_jual_grosir = Number(row.modal_grosir || 0) > 0
        ? computeSellingPrice(row.modal_grosir, mode, marginVal, step)
        : 0;
    }

    if (!row.manual_target) {
      const matched = findMatchingCatalogProduct(row.nama_produk, selectedMitraId);
      row.target_id_produk = matched ? matched.id_produk : "";
    }
  });
}

function updatePlSummary() {
  const selMitra = $("plMitraSelect");
  let mitraLabel = "-";
  if (selMitra) {
    if (selMitra.value === "__NEW__") {
      mitraLabel = ($("plNewMitraNama")?.value || "").trim() || "Mitra Baru";
    } else if (selMitra.value) {
      const p = getPartnerById(selMitra.value);
      mitraLabel = p ? p.nama_mitra : selMitra.value;
    }
  }
  if ($("plSummaryMitra")) $("plSummaryMitra").textContent = mitraLabel;

  const selected = state.plRows.filter((r) => r.selected);
  const updateCount = selected.filter((r) => Boolean(r.target_id_produk)).length;
  const newCount = selected.length - updateCount;
  const totalProfit = selected.reduce(
    (acc, r) => acc + Math.max(0, Number(r.harga_jual_dasar || 0) - Number(r.modal_dasar || 0)),
    0
  );
  const avgProfit = selected.length > 0 ? Math.round(totalProfit / selected.length) : 0;

  if ($("plSummarySelected")) $("plSummarySelected").textContent = `${selected.length} item`;
  if ($("plSummaryMatch")) $("plSummaryMatch").textContent = `${updateCount} update • ${newCount} baru`;
  if ($("plSummaryAvgProfit")) $("plSummaryAvgProfit").textContent = `${fmtRp(avgProfit)} / item`;
}

function renderPlPreviewTable() {
  const tbody = $("plPreviewBody");
  if (!tbody) return;

  if (state.plRows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="11" class="empty-cell">
          Upload gambar daftar harga mitra lalu klik <strong>Analisis Gambar Daftar Harga</strong>, atau klik <strong>+ Tambah Baris Manual</strong>.
        </td>
      </tr>
    `;
    updatePlSummary();
    return;
  }

  const katOptionsHtml = (selectedCat) => KNOWN_CATEGORIES.map((c) =>
    `<option value="${c}" ${normCat(c) === normCat(selectedCat) ? "selected" : ""}>${c}</option>`
  ).join("");

  const unitOptionsHtml = (selectedUnit) => state.unitTypes.map((u) =>
    `<option value="${u.code}" ${u.code === selectedUnit ? "selected" : ""}>${u.code} (${u.label})</option>`
  ).join("");

  const catalogTargetOptionsHtml = (selectedId) => {
    const base = `<option value="" ${!selectedId ? "selected" : ""}>+ Buat Produk Baru</option>`;
    const existingOpts = state.katalog.map((k) => {
      const selAttr = k.id_produk === selectedId ? "selected" : "";
      return `<option value="${k.id_produk}" ${selAttr}>Update: ${k.nama_produk} (${k.id_produk})</option>`;
    }).join("");
    return base + existingOpts;
  };

  tbody.innerHTML = state.plRows.map((row, idx) => {
    const laba = Number(row.harga_jual_dasar || 0) - Number(row.modal_dasar || 0);
    const labaClass = laba >= 0 ? "kpi-success" : "kpi-warning";
    return `
      <tr>
        <td>
          <input type="checkbox" ${row.selected ? "checked" : ""} onchange="togglePlRowSelect(${idx}, this.checked)" />
        </td>
        <td>
          <select class="pl-cell-select" onchange="updatePlRowField(${idx}, 'kategori', this.value)">
            ${katOptionsHtml(row.kategori)}
          </select>
        </td>
        <td>
          <input type="text" class="pl-cell-input" value="${String(row.nama_produk || "").replace(/"/g, "&quot;")}" onchange="updatePlRowField(${idx}, 'nama_produk', this.value)" />
        </td>
        <td>
          <select class="pl-cell-select" onchange="updatePlRowField(${idx}, 'tipe_hitung', this.value)">
            ${unitOptionsHtml(row.tipe_hitung)}
          </select>
        </td>
        <td>
          <input type="text" class="pl-cell-num" inputmode="numeric" value="${fmtNum(row.modal_dasar)}" onchange="updatePlRowMoney(${idx}, 'modal_dasar', this.value)" />
        </td>
        <td>
          <input type="text" class="pl-cell-num" inputmode="numeric" value="${fmtNum(row.modal_grosir)}" onchange="updatePlRowMoney(${idx}, 'modal_grosir', this.value)" />
        </td>
        <td>
          <input type="text" class="pl-cell-num" inputmode="numeric" value="${fmtNum(row.harga_jual_dasar)}" onchange="updatePlRowMoney(${idx}, 'harga_jual_dasar', this.value)" />
        </td>
        <td>
          <input type="text" class="pl-cell-num" inputmode="numeric" value="${fmtNum(row.harga_jual_grosir)}" onchange="updatePlRowMoney(${idx}, 'harga_jual_grosir', this.value)" />
        </td>
        <td class="nowrap-cell"><strong class="${labaClass}">${fmtRp(laba)}</strong></td>
        <td>
          <select class="pl-cell-select" style="max-width: 190px;" onchange="updatePlRowTarget(${idx}, this.value)">
            ${catalogTargetOptionsHtml(row.target_id_produk)}
          </select>
        </td>
        <td class="nowrap-cell">
          <button type="button" class="btn btn-sm" onclick="removePlRow(${idx})">Hapus</button>
        </td>
      </tr>
    `;
  }).join("");

  updatePlSummary();
}

window.togglePlRowSelect = function (idx, checked) {
  if (!state.plRows[idx]) return;
  state.plRows[idx].selected = Boolean(checked);
  updatePlSummary();
};

window.updatePlRowField = function (idx, field, val) {
  const row = state.plRows[idx];
  if (!row) return;
  row[field] = String(val || "").trim();
  if (field === "nama_produk" && !row.manual_target) {
    const matched = findMatchingCatalogProduct(row.nama_produk, $("plMitraSelect")?.value || "");
    row.target_id_produk = matched ? matched.id_produk : "";
    renderPlPreviewTable();
  }
};

window.updatePlRowMoney = function (idx, field, rawVal) {
  const row = state.plRows[idx];
  if (!row) return;
  row[field] = parseMoney(rawVal);
  if (field === "modal_dasar" || field === "modal_grosir") {
    const mode = $("plMarginMode")?.value || "PERCENT";
    const marginVal = parseMoney($("plMarginValue")?.value || "0");
    const step = Number($("plRoundingStep")?.value || 500);
    const grosirPolicy = $("plGrosirPolicy")?.value || "FROM_TIER";
    if (field === "modal_dasar") {
      row.harga_jual_dasar = computeSellingPrice(row.modal_dasar, mode, marginVal, step);
      if (grosirPolicy === "DISCOUNT_10") {
        row.harga_jual_grosir = roundUpByStep(row.harga_jual_dasar * 0.9, step);
      }
    } else if (grosirPolicy === "FROM_TIER") {
      row.harga_jual_grosir = row.modal_grosir > 0
        ? computeSellingPrice(row.modal_grosir, mode, marginVal, step)
        : 0;
    }
  }
  renderPlPreviewTable();
};

window.updatePlRowTarget = function (idx, targetId) {
  const row = state.plRows[idx];
  if (!row) return;
  row.manual_target = true;
  row.target_id_produk = targetId;
  updatePlSummary();
};

window.removePlRow = function (idx) {
  state.plRows.splice(idx, 1);
  renderPlPreviewTable();
};

function fileToBase64Parts(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const commaIdx = dataUrl.indexOf(",");
      if (commaIdx === -1) return reject(new Error("Gagal membaca data gambar."));
      resolve({
        dataUrl,
        base64: dataUrl.slice(commaIdx + 1),
        mimeType: file.type || "image/jpeg"
      });
    };
    reader.onerror = () => reject(new Error("File gambar tidak dapat dibaca."));
    reader.readAsDataURL(file);
  });
}

function normalizeExtractedItems(rawItems) {
  const defaultCat = $("plDefaultKategori")?.value || "Cetak A3";
  const validUnits = new Set(state.unitTypes.map((u) => u.code));

  return (Array.isArray(rawItems) ? rawItems : [])
    .map((it) => {
      const nama = String(it.nama_produk || it.nama || "").trim();
      const modalDasar = Math.max(0, Math.round(Number(it.modal_dasar || it.harga_dasar || 0)));
      const modalGrosir = Math.max(0, Math.round(Number(it.modal_grosir || it.harga_grosir || 0)));
      if (!nama || modalDasar <= 0) return null;

      const rawUnit = String(it.tipe_hitung || "LEMBAR").trim().toUpperCase();
      const tipeHitung = validUnits.has(rawUnit) ? rawUnit : "LEMBAR";
      const kat = formatCategoryLabel(it.kategori || defaultCat);

      return {
        selected: true,
        kategori: kat,
        nama_produk: nama,
        tipe_hitung: tipeHitung,
        modal_dasar: modalDasar,
        modal_grosir: modalGrosir,
        harga_jual_dasar: modalDasar,
        harga_jual_grosir: modalGrosir,
        target_id_produk: "",
        manual_target: false
      };
    })
    .filter(Boolean);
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
  ].join("
");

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
  const lines = String(rawText || "").split(/?
/).map((l) => l.trim()).filter(Boolean);
  const items = [];

  lines.forEach((line) => {
    // Format dukung: "Nama Produk | 4000 | 3500" atau "Nama Produk - 4.000 / 3.500"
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

    const nums = [...line.matchAll(/\d{1,3}(?:[.,]\d{3})+|\d{4,7}/g)]
      .map((m) => parseMoney(m[0]))
      .filter((n) => n >= 500);
    if (nums.length > 0) {
      const firstNumMatch = line.match(/\d{1,3}(?:[.,]\d{3})+|\d{4,7}/);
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
