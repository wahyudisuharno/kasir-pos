/**
 * Omah Oelin Digital Printing - Core Application Logic (app.js)
 * Fitur Lengkap:
 * - Katalog Produk/Pelayanan & Harga Modal (Hitung Laba & Margin Otomatis)
 * - Daftar Pelanggan (CRUD, Pencarian, & Pilih Cepat di Transaksi)
 * - Keranjang Transaksi, Buat Nota, & Kirim WhatsApp Otomatis
 * - Manajemen Stok Bahan & Peringatan Stok Menipis
 * - Keuangan Otomatis Alokasi 50/30/20 + Pengingat Akhir/Awal Bulan
 * - Ekspor / Impor Cadangan JSON, PWA, Tema Dark/Light, & Google Apps Script Sync
 */

const CONFIG = {
  APP_NAME: "Omah Oelin Digital Printing",
  ADDRESS: "Kitren, RT.23/RW.05, 593, Prenggan, Kec. Kotagede, Kota Yogyakarta, DIY 55172",
  DEFAULT_WA: "6287738215552",
  GAS_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbx6fnbbrFEbkxsqLElTrbOi6ujwbsPfLvgE9bTRDTzEHBajr-yVHSwPO6kPp-QAnvO_/exec", // Tempelkan URL Web App Google Apps Script Anda di sini
  STORAGE_KEY: "omah_oelin_app_state_v2",
  ALLOCATION: { needs: 0.5, wants: 0.3, savings: 0.2 }
};

let state = {
  theme: "light", // "light" | "dark"
  paymentActive: true,
  customers: [],     // { id, name, phone, address, notes }
  products: [],      // { id, name, category, unit, costPrice, sellPrice }
  materials: [],     // { id, name, stock, unit, minStock }
  cart: [],          // { productId, name, qty, costPrice, sellPrice }
  orders: [],        // { id, customerId, customerName, customerPhone, items, totalCost, subtotal, totalProfit, paymentMethod, status, date }
  finance: {
    income: 0,
    expenses: []     // { id, title, amount, bucket: 'needs'|'wants'|'savings', date }
  }
};

// ==========================================
// 1. UTILITAS FORMAT, PENYIMPANAN & TEMA
// ==========================================
const formatIDR = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(num) || 0);

const genId = (prefix = "id") =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

function normalizePhoneWA(raw) {
  let cleaned = String(raw || "").replace(/\D/g, "");
  if (!cleaned) return "";
  if (cleaned.startsWith("0")) cleaned = "62" + cleaned.slice(1);
  return cleaned;
}

function saveState() {
  localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  try {
    const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        ...state,
        ...parsed,
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        finance: { ...state.finance, ...(parsed.finance || {}) }
      };
    }
  } catch (err) {
    console.error("Gagal memuat state lokal:", err);
  }
}

function setTheme(mode) {
  state.theme = mode === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", state.theme);
  saveState();
}

function togglePaymentStatus(active) {
  state.paymentActive = Boolean(active);
  saveState();
  renderAll();
}

// ==========================================
// 2. MODUL DAFTAR PELANGGAN
// ==========================================
function addCustomer({ name, phone, address = "", notes = "" }) {
  const trimmedName = String(name || "").trim();
  if (!trimmedName) throw new Error("Nama pelanggan wajib diisi.");

  const customer = {
    id: genId("cust"),
    name: trimmedName,
    phone: normalizePhoneWA(phone),
    address: String(address || "").trim(),
    notes: String(notes || "").trim()
  };

  state.customers.unshift(customer);
  saveState();
  syncToGoogleSheets("upsertCustomer", customer);
  renderAll();
  return customer;
}

function updateCustomer(id, patch) {
  const idx = state.customers.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  state.customers[idx] = {
    ...state.customers[idx],
    ...patch,
    name: patch.name !== undefined ? String(patch.name).trim() : state.customers[idx].name,
    phone: patch.phone !== undefined ? normalizePhoneWA(patch.phone) : state.customers[idx].phone
  };
  saveState();
  syncToGoogleSheets("upsertCustomer", state.customers[idx]);
  renderAll();
  return state.customers[idx];
}

function deleteCustomer(id) {
  state.customers = state.customers.filter((c) => c.id !== id);
  saveState();
  renderAll();
}

function searchCustomers(keyword = "") {
  const q = String(keyword).toLowerCase().trim();
  if (!q) return state.customers;
  return state.customers.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.phone && c.phone.includes(q)) ||
      (c.address && c.address.toLowerCase().includes(q))
  );
}

// ==========================================
// 3. MODUL KATALOG & HARGA MODAL PELAYANAN/PRODUK
// ==========================================
function calcProductMargin(costPrice, sellPrice) {
  const modal = Number(costPrice) || 0;
  const jual = Number(sellPrice) || 0;
  const profit = jual - modal;
  const marginPct = jual > 0 ? ((profit / jual) * 100).toFixed(1) : "0.0";
  return { costPrice: modal, sellPrice: jual, profit, marginPct };
}

function addProduct({ name, category = "Layanan/Cetak", unit = "pcs", costPrice, sellPrice }) {
  const trimmedName = String(name || "").trim();
  if (!trimmedName) throw new Error("Nama produk atau pelayanan wajib diisi.");

  const modal = Number(costPrice);
  const jual = Number(sellPrice);
  if (Number.isNaN(modal) || modal < 0) throw new Error("Harga modal tidak valid.");
  if (Number.isNaN(jual) || jual < 0) throw new Error("Harga jual tidak valid.");

  const product = {
    id: genId("prod"),
    name: trimmedName,
    category: String(category || "Layanan/Cetak").trim(),
    unit: String(unit || "pcs").trim(),
    costPrice: modal,
    sellPrice: jual
  };

  state.products.unshift(product);
  saveState();
  syncToGoogleSheets("upsertProduct", product);
  renderAll();
  return product;
}

function updateProductPrices(productId, { costPrice, sellPrice }) {
  const prod = state.products.find((p) => p.id === productId);
  if (!prod) return null;

  if (costPrice !== undefined) {
    const modal = Number(costPrice);
    if (Number.isNaN(modal) || modal < 0) throw new Error("Harga modal harus berupa angka >= 0.");
    prod.costPrice = modal;
  }
  if (sellPrice !== undefined) {
    const jual = Number(sellPrice);
    if (Number.isNaN(jual) || jual < 0) throw new Error("Harga jual harus berupa angka >= 0.");
    prod.sellPrice = jual;
  }

  saveState();
  syncToGoogleSheets("upsertProduct", prod);
  renderAll();
  return prod;
}

function deleteProduct(productId) {
  state.products = state.products.filter((p) => p.id !== productId);
  saveState();
  renderAll();
}

// ==========================================
// 4. MODUL KERANJANG, TRANSAKSI NOTA & WHATSAPP
// ==========================================
function addToCart({ productId, customName = "", qty = 1, customCostPrice, customSellPrice }) {
  const prod = state.products.find((p) => p.id === productId);
  const quantity = Math.max(1, Number(qty) || 1);
  const name = String(customName || (prod ? prod.name : "")).trim();
  if (!name) throw new Error("Pilih produk/pelayanan atau isi nama item.");

  const costPrice =
    customCostPrice !== undefined && customCostPrice !== ""
      ? Number(customCostPrice)
      : prod
      ? prod.costPrice
      : 0;

  const sellPrice =
    customSellPrice !== undefined && customSellPrice !== ""
      ? Number(customSellPrice)
      : prod
      ? prod.sellPrice
      : 0;

  if (Number.isNaN(costPrice) || costPrice < 0 || Number.isNaN(sellPrice) || sellPrice < 0) {
    throw new Error("Harga modal dan harga jual item harus angka valid.");
  }

  const existing = state.cart.find(
    (c) => c.productId === (prod ? prod.id : "") && c.name === name && c.sellPrice === sellPrice && c.costPrice === costPrice
  );

  if (existing) {
    existing.qty += quantity;
  } else {
    state.cart.push({
      productId: prod ? prod.id : "",
      name,
      qty: quantity,
      costPrice,
      sellPrice
    });
  }

  saveState();
  renderCart();
}

function removeFromCart(index) {
  state.cart.splice(index, 1);
  saveState();
  renderCart();
}

function clearCart() {
  state.cart = [];
  saveState();
  renderCart();
}

function getCartTotals() {
  return state.cart.reduce(
    (acc, item) => {
      const lineCost = item.qty * item.costPrice;
      const lineSubtotal = item.qty * item.sellPrice;
      acc.totalCost += lineCost;
      acc.subtotal += lineSubtotal;
      acc.totalProfit += lineSubtotal - lineCost;
      return acc;
    },
    { totalCost: 0, subtotal: 0, totalProfit: 0 }
  );
}

function createOrderFromCart({
  customerId = "",
  customerName = "",
  customerPhone = "",
  paymentMethod = "Tunai / Transfer",
  status = "Lunas",
  autoSendWA = false
}) {
  if (!state.paymentActive) {
    throw new Error("Status pembayaran sedang nonaktif.");
  }
  if (!state.cart.length) {
    throw new Error("Keranjang pesanan masih kosong.");
  }

  let finalName = String(customerName || "").trim();
  let finalPhone = normalizePhoneWA(customerPhone);

  if (customerId) {
    const foundCust = state.customers.find((c) => c.id === customerId);
    if (foundCust) {
      finalName = finalName || foundCust.name;
      finalPhone = finalPhone || foundCust.phone;
    }
  }

  if (!finalName) finalName = "Pelanggan Umum";

  const items = state.cart.map((item) => ({
    ...item,
    lineCost: item.qty * item.costPrice,
    lineSubtotal: item.qty * item.sellPrice,
    lineProfit: item.qty * (item.sellPrice - item.costPrice)
  }));

  const totals = getCartTotals();
  const order = {
    id: `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 900)}`,
    customerId,
    customerName: finalName,
    customerPhone: finalPhone,
    items,
    totalCost: totals.totalCost,
    subtotal: totals.subtotal,
    totalProfit: totals.totalProfit,
    paymentMethod,
    status,
    date: new Date().toISOString()
  };

  state.orders.unshift(order);
  state.finance.income = (Number(state.finance.income) || 0) + totals.subtotal;
  state.cart = [];
  saveState();
  syncToGoogleSheets("createOrder", order);
  renderAll();

  if (autoSendWA) {
    sendReceiptWhatsApp(order.id);
  }
  return order;
}

function buildWhatsAppReceiptText(order) {
  const dateStr = new Date(order.date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const lines = [
    `*NOTA DIGITAL - ${CONFIG.APP_NAME.toUpperCase()}*`,
    CONFIG.ADDRESS,
    "--------------------------------",
    `No. Nota   : *${order.id}*`,
    `Tanggal    : ${dateStr}`,
    `Pelanggan  : *${order.customerName}*`,
    `Pembayaran : ${order.paymentMethod} (${order.status})`,
    "--------------------------------",
    "*Rincian Pesanan:*"
  ];

  order.items.forEach((it, idx) => {
    lines.push(
      `${idx + 1}. ${it.name}\n   ${it.qty} x ${formatIDR(it.sellPrice)} = *${formatIDR(it.lineSubtotal)}*`
    );
  });

  lines.push("--------------------------------");
  lines.push(`*TOTAL TAGIHAN : ${formatIDR(order.subtotal)}*`);
  lines.push("--------------------------------");
  lines.push("Terima kasih telah memesan di Omah Oelin Digital Printing.");
  return lines.join("\n");
}

function sendReceiptWhatsApp(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  const targetPhone = order.customerPhone || CONFIG.DEFAULT_WA;
  const text = encodeURIComponent(buildWhatsAppReceiptText(order));
  window.open(`https://wa.me/${targetPhone}?text=${text}`, "_blank", "noopener");
}

// ==========================================
// 5. MODUL STOK BAHAN & KEUANGAN 50/30/20
// ==========================================
function addMaterial({ name, stock = 0, unit = "lembar", minStock = 5 }) {
  const trimmed = String(name || "").trim();
  if (!trimmed) throw new Error("Nama bahan wajib diisi.");
  state.materials.unshift({
    id: genId("mat"),
    name: trimmed,
    stock: Number(stock) || 0,
    unit: String(unit || "lembar").trim(),
    minStock: Number(minStock) || 0
  });
  saveState();
  renderAll();
}

function adjustMaterialStock(id, delta) {
  const mat = state.materials.find((m) => m.id === id);
  if (!mat) return;
  mat.stock = Math.max(0, (Number(mat.stock) || 0) + Number(delta));
  saveState();
  renderAll();
}

function getAllocationSummary() {
  const income = Number(state.finance.income) || 0;
  const totalModal = state.orders.reduce((acc, o) => acc + (Number(o.totalCost) || 0), 0);
  const totalGrossProfit = state.orders.reduce((acc, o) => acc + (Number(o.totalProfit) || 0), 0);

  const targets = {
    needs: income * CONFIG.ALLOCATION.needs,
    wants: income * CONFIG.ALLOCATION.wants,
    savings: income * CONFIG.ALLOCATION.savings
  };

  const spent = { needs: 0, wants: 0, savings: 0 };
  (state.finance.expenses || []).forEach((exp) => {
    const b = ["needs", "wants", "savings"].includes(exp.bucket) ? exp.bucket : "needs";
    spent[b] += Number(exp.amount) || 0;
  });

  return {
    income,
    totalModal,
    totalGrossProfit,
    targets,
    spent,
    remaining: {
      needs: targets.needs - spent.needs,
      wants: targets.wants - spent.wants,
      savings: targets.savings - spent.savings
    }
  };
}

function addExpense({ title, amount, bucket = "needs" }) {
  const val = Number(amount);
  if (!String(title || "").trim() || Number.isNaN(val) || val <= 0) {
    throw new Error("Keterangan dan nominal pengeluaran wajib valid.");
  }
  state.finance.expenses.unshift({
    id: genId("exp"),
    title: String(title).trim(),
    amount: val,
    bucket,
    date: new Date().toISOString()
  });
  saveState();
  renderAll();
}

// ==========================================
// 6. EKSPOR / IMPOR JSON & GOOGLE APPS SCRIPT
// ==========================================
function exportStateJSON() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `backup-omah-oelin-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importStateJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = {
          ...state,
          ...parsed,
          cart: Array.isArray(parsed.cart) ? parsed.cart : [],
          finance: { ...state.finance, ...(parsed.finance || {}) }
        };
        saveState();
        renderAll();
        resolve(state);
      } catch (e) {
        reject(new Error("File JSON tidak valid."));
      }
    };
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsText(file);
  });
}

async function syncToGoogleSheets(action, payload) {
  if (!CONFIG.GAS_WEB_APP_URL) return;
  try {
    await fetch(CONFIG.GAS_WEB_APP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload, timestamp: new Date().toISOString() })
    });
  } catch (err) {
    console.warn("Sinkronisasi Google Sheets tertunda:", err);
  }
}

// ==========================================
// 7. RENDER UI & EVENT LISTENER TERHUBUNG
// ==========================================
function renderCustomersList(keyword = "") {
  const container = document.getElementById("customerList");
  const selectEl = document.getElementById("orderCustomerSelect");
  const list = searchCustomers(keyword);

  if (selectEl) {
    const prevVal = selectEl.value;
    selectEl.innerHTML =
      `<option value="">-- Pelanggan Umum / Input Manual --</option>` +
      state.customers
        .map((c) => `<option value="${c.id}">${c.name}${c.phone ? ` (${c.phone})` : ""}</option>`)
        .join("");
    if (prevVal) selectEl.value = prevVal;
  }

  if (!container) return;
  if (!list.length) {
    container.innerHTML = `<p class="empty-state">Belum ada data pelanggan.</p>`;
    return;
  }

  container.innerHTML = list
    .map(
      (c) => `
      <div class="customer-item" data-id="${c.id}">
        <div>
          <strong>${c.name}</strong>
          <div>${c.phone || "-"} ${c.address ? `• ${c.address}` : ""}</div>
          ${c.notes ? `<small>${c.notes}</small>` : ""}
        </div>
        <div class="actions">
          <button type="button" onclick="selectCustomerForOrder('${c.id}')">Pilih</button>
          <button type="button" onclick="deleteCustomer('${c.id}')">Hapus</button>
        </div>
      </div>`
    )
    .join("");
}

function selectCustomerForOrder(customerId) {
  const cust = state.customers.find((c) => c.id === customerId);
  if (!cust) return;
  const selectEl = document.getElementById("orderCustomerSelect");
  const nameInput = document.getElementById("orderCustomerName");
  const phoneInput = document.getElementById("orderCustomerPhone");
  if (selectEl) selectEl.value = cust.id;
  if (nameInput) nameInput.value = cust.name;
  if (phoneInput) phoneInput.value = cust.phone || "";
}

function renderProductsList() {
  const container = document.getElementById("productList");
  const selectEl = document.getElementById("orderProductSelect");

  if (selectEl) {
    selectEl.innerHTML =
      `<option value="">-- Pilih Produk / Pelayanan --</option>` +
      state.products
        .map(
          (p) =>
            `<option value="${p.id}">${p.name} — Jual ${formatIDR(p.sellPrice)} (Modal ${formatIDR(p.costPrice)})</option>`
        )
        .join("");
  }

  if (!container) return;
  if (!state.products.length) {
    container.innerHTML = `<p class="empty-state">Belum ada produk atau pelayanan.</p>`;
    return;
  }

  container.innerHTML = state.products
    .map((p) => {
      const m = calcProductMargin(p.costPrice, p.sellPrice);
      return `
        <div class="product-item" data-id="${p.id}">
          <div>
            <strong>${p.name}</strong> <small>[${p.category} / ${p.unit}]</small>
            <div>
              Modal: <strong>${formatIDR(m.costPrice)}</strong> |
              Jual: <strong>${formatIDR(m.sellPrice)}</strong> |
              Laba: <strong>${formatIDR(m.profit)}</strong> (${m.marginPct}%)
            </div>
          </div>
          <div class="actions">
            <button type="button" onclick="promptEditProductPrices('${p.id}')">Edit Harga</button>
            <button type="button" onclick="deleteProduct('${p.id}')">Hapus</button>
          </div>
        </div>`;
    })
    .join("");
}

function promptEditProductPrices(productId) {
  const prod = state.products.find((p) => p.id === productId);
  if (!prod) return;
  const newCost = prompt(`Harga MODAL baru untuk "${prod.name}":`, prod.costPrice);
  if (newCost === null) return;
  const newSell = prompt(`Harga JUAL baru untuk "${prod.name}":`, prod.sellPrice);
  if (newSell === null) return;

  try {
    updateProductPrices(productId, { costPrice: newCost, sellPrice: newSell });
  } catch (err) {
    alert(err.message);
  }
}

function renderCart() {
  const container = document.getElementById("orderCartList");
  const summaryEl = document.getElementById("orderCartSummary");
  if (!container && !summaryEl) return;

  const totals = getCartTotals();

  if (container) {
    if (!state.cart.length) {
      container.innerHTML = `<p class="empty-state">Keranjang nota masih kosong.</p>`;
    } else {
      container.innerHTML = state.cart
        .map(
          (item, idx) => `
          <div class="cart-item">
            <div>
              <strong>${item.name}</strong> (${item.qty}x)<br>
              <small>Modal: ${formatIDR(item.costPrice)} | Jual: ${formatIDR(item.sellPrice)} | Laba: ${formatIDR(
            item.qty * (item.sellPrice - item.costPrice)
          )}</small>
            </div>
            <div>
              <strong>${formatIDR(item.qty * item.sellPrice)}</strong>
              <button type="button" onclick="removeFromCart(${idx})">✕</button>
            </div>
          </div>`
        )
        .join("");
    }
  }

  if (summaryEl) {
    summaryEl.innerHTML = `
      <div>Total Modal: <strong>${formatIDR(totals.totalCost)}</strong></div>
      <div>Total Tagihan: <strong>${formatIDR(totals.subtotal)}</strong></div>
      <div>Estimasi Laba Bersih: <strong>${formatIDR(totals.totalProfit)}</strong></div>
    `;
  }
}

function renderOrdersList() {
  const container = document.getElementById("ordersList");
  if (!container) return;

  if (!state.orders.length) {
    container.innerHTML = `<p class="empty-state">Belum ada riwayat transaksi/nota.</p>`;
    return;
  }

  container.innerHTML = state.orders
    .map(
      (o) => `
      <div class="order-item" data-id="${o.id}">
        <div>
          <strong>${o.id}</strong> — ${o.customerName} (${o.status})
          <div>
            Tagihan: <strong>${formatIDR(o.subtotal)}</strong> |
            Modal: ${formatIDR(o.totalCost)} |
            Laba: <strong>${formatIDR(o.totalProfit)}</strong>
          </div>
          <small>${new Date(o.date).toLocaleString("id-ID")}</small>
        </div>
        <div class="actions">
          <button type="button" onclick="sendReceiptWhatsApp('${o.id}')">Kirim Nota WA</button>
        </div>
      </div>`
    )
    .join("");
}

function renderFinanceSummary() {
  const el = document.getElementById("finance503020Summary");
  if (!el) return;
  const s = getAllocationSummary();
  el.innerHTML = `
    <div>Omzet Pemasukan: <strong>${formatIDR(s.income)}</strong> | Total Modal: <strong>${formatIDR(
    s.totalModal
  )}</strong> | Laba Kotor: <strong>${formatIDR(s.totalGrossProfit)}</strong></div>
    <div>Kebutuhan (50%): Target ${formatIDR(s.targets.needs)} | Sisa ${formatIDR(s.remaining.needs)}</div>
    <div>Keinginan (30%): Target ${formatIDR(s.targets.wants)} | Sisa ${formatIDR(s.remaining.wants)}</div>
    <div>Tabungan (20%): Target ${formatIDR(s.targets.savings)} | Sisa ${formatIDR(s.remaining.savings)}</div>
  `;
}

function renderAll() {
  renderCustomersList(document.getElementById("customerSearchInput")?.value || "");
  renderProductsList();
  renderCart();
  renderOrdersList();
  renderFinanceSummary();
}

// ==========================================
// 8. INISIALISASI DOM & FORM HANDLERS
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  loadState();
  setTheme(state.theme);
  renderAll();

  // Form Tambah Pelanggan
  document.getElementById("customerForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    try {
      addCustomer({
        name: form.customerName?.value,
        phone: form.customerPhone?.value,
        address: form.customerAddress?.value,
        notes: form.customerNotes?.value
      });
      form.reset();
    } catch (err) {
      alert(err.message);
    }
  });

  // Pencarian Pelanggan
  document.getElementById("customerSearchInput")?.addEventListener("input", (e) => {
    renderCustomersList(e.target.value);
  });

  // Form Tambah Produk / Pelayanan & Harga Modal
  document.getElementById("productForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    try {
      addProduct({
        name: form.productName?.value,
        category: form.productCategory?.value,
        unit: form.productUnit?.value,
        costPrice: form.productCostPrice?.value,
        sellPrice: form.productSellPrice?.value
      });
      form.reset();
    } catch (err) {
      alert(err.message);
    }
  });

  // Pilih Pelanggan Otomatis Isi Nama & Nomor WA di Form Transaksi
  document.getElementById("orderCustomerSelect")?.addEventListener("change", (e) => {
    const cust = state.customers.find((c) => c.id === e.target.value);
    const nameInput = document.getElementById("orderCustomerName");
    const phoneInput = document.getElementById("orderCustomerPhone");
    if (cust) {
      if (nameInput) nameInput.value = cust.name;
      if (phoneInput) phoneInput.value = cust.phone || "";
    }
  });

  // Pilih Produk Otomatis Isi Preview Harga Modal & Jual di Form Item Transaksi
  document.getElementById("orderProductSelect")?.addEventListener("change", (e) => {
    const prod = state.products.find((p) => p.id === e.target.value);
    const costInput = document.getElementById("orderItemCostPrice");
    const sellInput = document.getElementById("orderItemSellPrice");
    if (prod) {
      if (costInput) costInput.value = prod.costPrice;
      if (sellInput) sellInput.value = prod.sellPrice;
    }
  });

  // Form Tambah Item ke Keranjang Nota
  document.getElementById("addToCartForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    try {
      addToCart({
        productId: form.orderProductSelect?.value,
        customName: form.orderCustomItemName?.value,
        qty: form.orderItemQty?.value || 1,
        customCostPrice: form.orderItemCostPrice?.value,
        customSellPrice: form.orderItemSellPrice?.value
      });
      if (form.orderItemQty) form.orderItemQty.value = 1;
      if (form.orderCustomItemName) form.orderCustomItemName.value = "";
    } catch (err) {
      alert(err.message);
    }
  });

  // Form Simpan Nota & Kirim WhatsApp
  document.getElementById("checkoutOrderForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    try {
      const order = createOrderFromCart({
        customerId: form.orderCustomerSelect?.value,
        customerName: form.orderCustomerName?.value,
        customerPhone: form.orderCustomerPhone?.value,
        paymentMethod: form.orderPaymentMethod?.value || "Tunai / Transfer",
        status: form.orderStatus?.value || "Lunas",
        autoSendWA: Boolean(form.orderAutoSendWA?.checked)
      });
      form.reset();
      alert(`Nota ${order.id} berhasil dibuat! Laba transaksi: ${formatIDR(order.totalProfit)}`);
    } catch (err) {
      alert(err.message);
    }
  });

  // Toggle Tema Dark / Light
  document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
    setTheme(state.theme === "dark" ? "light" : "dark");
  });

  // Ekspor & Impor JSON
  document.getElementById("exportJsonBtn")?.addEventListener("click", exportStateJSON);
  document.getElementById("importJsonInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importStateJSON(file);
      alert("Data JSON berhasil diimpor.");
    } catch (err) {
      alert(err.message);
    } finally {
      e.target.value = "";
    }
  });
});