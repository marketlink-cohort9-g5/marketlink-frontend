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

document.querySelector("#save-draft").addEventListener("click", () => {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(Object.fromEntries(new FormData(form))));
    showToast("Draft saved. You can come back and finish your product later.");
  } catch {
    showToast("Draft could not be saved in this browser. Please try again.");
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  showToast(`${form.elements.productName.value.trim()} is ready to be published.`);
  form.reset();
  syncSelectedCard("");
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
});
