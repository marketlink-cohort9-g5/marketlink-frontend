const form = document.querySelector("#product-form");
const categorySelect = form.elements.category;
const categoryCards = document.querySelectorAll(".category-card");
const toast = document.querySelector("#toast");
const DRAFT_KEY = "marketlink-product-draft";
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.dataset.show = "true";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.dataset.show = "false"; }, 3200);
}

function syncSelectedCard(category) {
  categoryCards.forEach((card) => card.setAttribute("aria-pressed", String(card.dataset.category === category)));
}

// Restore a previously saved draft, if any.
try {
  const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
  if (draft) {
    Object.entries(draft).forEach(([name, value]) => {
      if (form.elements[name]) form.elements[name].value = value;
    });
    syncSelectedCard(categorySelect.value);
  }
} catch {
  // Ignore unreadable drafts.
}

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    categorySelect.value = card.dataset.category;
    syncSelectedCard(card.dataset.category);
    form.elements.productName.focus({ preventScroll: true });
  });
});

categorySelect.addEventListener("change", () => syncSelectedCard(categorySelect.value));

const oldSaveDraft = document.querySelector("#save-draft");
if (oldSaveDraft) {
  oldSaveDraft.addEventListener("click", () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(Object.fromEntries(new FormData(form))));
      showToast("Draft saved. You can come back and finish your product later.");
    } catch {
      showToast("Draft could not be saved in this browser. Please try again.");
    }
  });
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    showToast(`${form.elements.productName.value.trim()} is ready to be published.`);
    form.reset();
    syncSelectedCard("");
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
  });
}
// ADD NEW PRODUCT PAGE -> SAVE TO LOCALSTORAGE & REDIRECT

const publishProductBtn = document.getElementById("publish-product-btn");
const saveDraftBtn = document.getElementById("save-draft-btn");

function handleNewProductSave(productStatus) {
  const name = (document.getElementById("productName") || document.getElementById("product-name") || document.querySelector('[name="productName"]'))?.value.trim() || "New Wholesale Product";
  const brand = (document.getElementById("brand") || document.getElementById("product-brand") || document.querySelector('[name="brand"]'))?.value.trim() || "MarketLink Supplier";
  const category = (document.getElementById("category") || document.getElementById("product-category") || document.querySelector('[name="category"]'))?.value || "Beverages";
  const productPrice = (document.getElementById("price") || document.getElementById("product-price") || document.querySelector('[name="price"]'))?.value.trim() || "15,000";
  const unit = (document.getElementById("unit") || document.getElementById("product-unit") || document.querySelector('[name="unit"]'))?.value || "carton";
  const moq = (document.getElementById("moq") || document.getElementById("product-moq") || document.querySelector('[name="moq"]'))?.value.trim() || "5";
  const availability = document.getElementById("availability")?.value || "In Stock";

  const existingCustomProducts = JSON.parse(localStorage.getItem("marketlinkCustomProducts")) || [];

  const newProduct = {
    id: Date.now(),
    image: "./assets/beverages.png",
    name: name,
    brand: `Brand: ${brand}`,
    category: category,
    price: productPrice.startsWith("₦") ? productPrice : `₦${productPrice}`,
    unit: `/ ${unit}`,
    moq: `${moq} ${unit}s`,
    stock: productStatus === "Draft" ? `0 ${unit}s` : availability,
    status: productStatus === "Draft" ? "Draft" : availability,
  };

  existingCustomProducts.unshift(newProduct);
  localStorage.setItem("marketlinkCustomProducts", JSON.stringify(existingCustomProducts));

  window.location.href = "../../your products.html";
}

if (publishProductBtn) {
  publishProductBtn.addEventListener("click", (e) => {
    e.preventDefault();
    handleNewProductSave("In Stock");
  });
}

if (saveDraftBtn) {
  saveDraftBtn.addEventListener("click", (e) => {
    e.preventDefault();
    handleNewProductSave("Draft");
  });
}