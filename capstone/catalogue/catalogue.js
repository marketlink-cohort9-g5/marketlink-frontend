const productForm = document.querySelector("#product-form");
const productRows = document.querySelector("#product-rows");
const filterPills = document.querySelector("#filter-pills");
const sortSelect = document.querySelector("#sort-products");
const submitLabel = document.querySelector("#submit-label");
const csvFile = document.querySelector("#csv-file");
const toast = document.querySelector("#toast");

const CATEGORIES = Array.from(productForm.elements.category.options, (option) => option.value);
const REQUIRED_CSV_COLUMNS = ["category", "name", "pack", "price", "minimum", "stock"];
const CATALOGUE_LINK = "https://marketlink.ng/stalls/manna-bisi";

const ICON_PATHS = {
  "Grains & Rice": '<path d="m2 5 6-3 6 3v8l-6 2-6-2V5Z" stroke-linejoin="round"/><path d="M2 5l6 3 6-3M8 8v7"/>',
  "Provisions & Snacks": '<rect x="3" y="2" width="10" height="12" rx="1"/><path d="M5 5h6M5 8h6M5 11h3" stroke-linecap="round"/>',
  "Cooking Oil": '<path d="M8 2S4 7 4 9.5a4 4 0 1 0 8 0C12 7 8 2 8 2Z"/><path d="M6.5 10.5c.2 1 1 1.5 2 1.5" stroke-linecap="round"/>',
  "Drinks & Beverages": '<path d="M3 5h8v8H3zM5 3h8v8M6 8h2m-2 2h3" stroke-linejoin="round" stroke-linecap="round"/>',
  default: '<path d="M4 3h8l1 2v9H3V5l1-2Z" stroke-linejoin="round"/><path d="M4 6h8m-6 3h4" stroke-linecap="round"/>'
};

const moneyFormat = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });
const money = (value) => `₦${moneyFormat.format(value)}`;

let nextId = 0;
const withId = (product) => ({ ...product, id: ++nextId });

let products = [
  { category: "Drinks & Beverages", name: "Milo Chocolate Malt Drink Refill", pack: "800g x 10 packs/carton", price: 34000, minimum: "4 cartons", stock: "In Stock (Ready for pickup/dispatch)" },
  { category: "Provisions & Snacks", name: "Dano Full Cream Milk Powder", pack: "500g x 20 pouches/carton", price: 38500, minimum: "3 cartons", stock: "In Stock (Ready for pickup/dispatch)" },
  { category: "Cooking Oil", name: "Kings Vegetable Cooking Oil", pack: "25L Heavy Duty Jerrycan", price: 56000, minimum: "2 jerrycans", stock: "In Stock (Ready for pickup/dispatch)" },
  { category: "Provisions & Snacks", name: "Indomie Instant Noodles - Hungry Man Pack", pack: "24 packets (70g each)", price: 18200, minimum: "10 cartons", stock: "In Stock (Ready for pickup/dispatch)" },
  { category: "Grains & Rice", name: "Golden Penny Long Grain Rice", pack: "50kg Silver Pouch / Penny Bag", price: 74500, minimum: "5 bags", stock: "In Stock (Ready for pickup/dispatch)" }
].map(withId);

let editingId = null;
let activeFilter = "all";
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.dataset.show = "true";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.dataset.show = "false"; }, 3600);
}

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ESCAPES[character]);

// "5 bags" -> "bag"
const unitFromMinimum = (minimum) => minimum.trim().split(/\s+/).slice(1).join(" ").replace(/s$/, "") || "unit";

function rowHtml(product) {
  const name = escapeHtml(product.name);
  const inStock = product.stock.startsWith("In Stock");
  return `<tr data-id="${product.id}">
    <td class="px-2 py-2"><div class="flex items-center gap-2">
      <span class="grid h-6 w-6 shrink-0 place-items-center rounded bg-blue-50 text-market-600"><svg class="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">${ICON_PATHS[product.category] || ICON_PATHS.default}</svg></span>
      <span class="min-w-0"><span class="cell-text text-[8px] font-bold text-slate-800">${name}</span><span class="cell-text mt-0.5 text-[7px] text-slate-500">${escapeHtml(product.pack)}</span></span>
    </div></td>
    <td class="px-2 py-2"><span class="category-pill">${escapeHtml(product.category)}</span></td>
    <td class="whitespace-nowrap px-2 py-2 text-[8px] font-bold text-slate-800">${money(product.price)} <span class="font-normal text-slate-500">/ ${escapeHtml(unitFromMinimum(product.minimum))}</span></td>
    <td class="whitespace-nowrap px-2 py-2 text-[8px] font-semibold text-amber-700">${escapeHtml(product.minimum)}</td>
    <td class="px-2 py-2"><span class="${inStock ? "stock-pill" : "stock-pill-out"}"><span aria-hidden="true">●</span> ${escapeHtml(product.stock.split(" (")[0])}</span></td>
    <td class="whitespace-nowrap px-2 py-2 text-right"><button class="row-action" type="button" data-action="edit" aria-label="Edit ${name}">✎ Edit</button><button class="row-delete" type="button" data-action="delete" aria-label="Delete ${name}">▤</button></td>
  </tr>`;
}

const SORTERS = {
  recent: (a, b) => b.id - a.id,
  name: (a, b) => a.name.localeCompare(b.name),
  "price-low": (a, b) => a.price - b.price,
  "price-high": (a, b) => b.price - a.price
};

function renderFilters() {
  const counts = products.reduce((totals, { category }) => totals.set(category, (totals.get(category) || 0) + 1), new Map());
  filterPills.innerHTML = [["all", "All Products", products.length], ...CATEGORIES.map((category) => [category, category, counts.get(category) || 0])]
    .map(([value, label, count]) => `<button class="filter-pill" type="button" data-filter="${escapeHtml(value)}" aria-pressed="${value === activeFilter}">${escapeHtml(label)} <span>${count}</span></button>`)
    .join("");
}

function render() {
  const visible = products
    .filter((product) => activeFilter === "all" || product.category === activeFilter)
    .sort(SORTERS[sortSelect.value] || SORTERS.recent);
  productRows.innerHTML = visible.map(rowHtml).join("");
  renderFilters();
  document.querySelector("#published-count").textContent = products.length;
  document.querySelector("#catalogue-count").textContent = products.length;
}

function resetForm() {
  productForm.reset();
  editingId = null;
  submitLabel.textContent = "Save & Publish Item";
}

productForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!productForm.reportValidity()) return;

  const values = new FormData(productForm);
  const product = {
    category: String(values.get("category")),
    name: String(values.get("name")).trim(),
    pack: String(values.get("pack")).trim(),
    price: Number(values.get("price")),
    minimum: String(values.get("minimum")).trim(),
    stock: String(values.get("stock"))
  };

  if (editingId !== null) {
    products = products.map((item) => (item.id === editingId ? { ...product, id: item.id } : item));
    showToast(`${product.name} has been updated in your catalogue.`);
  } else {
    products.push(withId(product));
    showToast(`${product.name} has been published to your catalogue.`);
  }

  resetForm();
  activeFilter = "all";
  render();
});

filterPills.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  render();
});

sortSelect.addEventListener("change", render);

productRows.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.closest("tr").dataset.id);
  const product = products.find((item) => item.id === id);
  if (!product) return;

  if (button.dataset.action === "delete") {
    if (id === editingId) resetForm();
    products = products.filter((item) => item.id !== id);
    render();
    showToast(`${product.name} has been removed from your catalogue.`);
    return;
  }

  ["category", "name", "pack", "price", "minimum", "stock"].forEach((field) => {
    productForm.elements[field].value = product[field];
  });
  editingId = id;
  submitLabel.textContent = "Update Item";
  document.querySelector("#add-product-title").scrollIntoView({ behavior: "smooth", block: "center" });
  productForm.elements.name.focus({ preventScroll: true });
});

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  const endValue = () => { row.push(value.trim()); value = ""; };
  const endRow = () => { endValue(); if (row.some(Boolean)) rows.push(row); row = []; };

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"' && quoted && text[index + 1] === '"') {
      value += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === "," && !quoted) {
      endValue();
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index += 1;
      endRow();
    } else {
      value += character;
    }
  }
  endRow();
  return rows;
}

document.querySelector("#upload-csv").addEventListener("click", () => csvFile.click());

csvFile.addEventListener("change", async () => {
  const file = csvFile.files?.[0];
  if (!file) return;

  try {
    const [headerRow, ...rows] = parseCsv(await file.text());
    if (!headerRow) throw new Error("The CSV file is empty.");
    const headers = headerRow.map((header) => header.replace(/^﻿/, "").toLowerCase());
    const missing = REQUIRED_CSV_COLUMNS.filter((header) => !headers.includes(header));
    if (missing.length) throw new Error(`Missing CSV columns: ${missing.join(", ")}.`);

    const imported = rows.flatMap((values) => {
      const record = Object.fromEntries(headers.map((header, index) => [header, values[index] || ""]));
      const price = Number(record.price.replace(/[^\d.]/g, ""));
      const valid = price > 0 && REQUIRED_CSV_COLUMNS.every((column) => record[column]);
      return valid ? [withId({ category: record.category, name: record.name, pack: record.pack, price, minimum: record.minimum, stock: record.stock })] : [];
    });

    if (!imported.length) throw new Error("No valid product rows were found in the CSV.");
    products.push(...imported);
    render();
    showToast(`${imported.length} product${imported.length === 1 ? "" : "s"} imported from ${file.name}.`);
  } catch (error) {
    showToast(`CSV upload failed: ${error.message}`);
  } finally {
    csvFile.value = "";
  }
});

document.querySelector(".copy-link").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(CATALOGUE_LINK);
    showToast("Catalogue link copied to clipboard.");
  } catch {
    showToast(`Unable to copy the link. You can copy it manually: ${CATALOGUE_LINK}`);
  }
});

document.querySelector("#preview-stall").addEventListener("click", () => {
  showToast("Your wholesale stall preview is ready.");
});

render();
