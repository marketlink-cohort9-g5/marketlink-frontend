const form = document.querySelector("#create-account-form");
const toast = document.querySelector("#toast");
const typeToggle = document.querySelector("#type-toggle");
const typeMenu = document.querySelector("#type-menu");
const typeOptions = Array.from(typeMenu.querySelectorAll("[role='option']"));
const STORAGE_KEY = "marketlink-signup";

const ACCOUNT_TYPES = {
  wholesaler: {
    label: "Wholesaler",
    title: "Grow your wholesale business with Marketlink",
    benefits: [
      ["Reach more retailers.", "Showcase your products and connect with retailers looking for reliable suppliers."],
      ["Manage orders easily.", "Receive retailer orders in one place and choose pickup or delivery options."],
      ["Grow your sales.", "Keep track of your products, stock and orders while building lasting relationships with retailers."]
    ]
  },
  retailer: {
    label: "Retailer",
    title: "Stock your shop smarter with Marketlink",
    benefits: [
      ["Find trusted wholesalers.", "Browse verified suppliers and compare prices for the products your customers need."],
      ["Order in a few taps.", "Place bulk orders in one place and choose pickup or delivery options."],
      ["Never run out of stock.", "Reorder your best sellers quickly and keep track of every order you place."]
    ]
  }
};

// ---------- Helpers ----------
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.dataset.show = "true";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.dataset.show = "false"; }, 3600);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// ---------- Account type ----------
function setAccountType(type) {
  const config = ACCOUNT_TYPES[type];
  if (!config) return;
  form.elements.accountType.value = type;
  document.querySelector("#type-label").textContent = config.label;
  document.querySelector("#benefits-title").textContent = config.title;
  document.querySelector("#benefits-list").replaceChildren(...config.benefits.map(([lead, text]) => {
    const item = createElement("li");
    item.append(createElement("span", "benefit-lead", lead), ` ${text}`);
    return item;
  }));
  typeOptions.forEach((option) => option.setAttribute("aria-selected", String(option.dataset.type === type)));
}

function setMenuOpen(open) {
  typeMenu.classList.toggle("hidden", !open);
  typeToggle.setAttribute("aria-expanded", String(open));
  if (open) typeMenu.querySelector("[aria-selected='true']").focus();
}

function chooseOption(option) {
  setAccountType(option.dataset.type);
  setMenuOpen(false);
  typeToggle.focus();
}

typeToggle.addEventListener("click", () => setMenuOpen(typeMenu.classList.contains("hidden")));
typeMenu.addEventListener("click", (event) => {
  const option = event.target.closest("[role='option']");
  if (option) chooseOption(option);
});
typeMenu.addEventListener("keydown", (event) => {
  const index = typeOptions.indexOf(document.activeElement);
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    typeOptions[(index + step + typeOptions.length) % typeOptions.length].focus();
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (index >= 0) chooseOption(typeOptions[index]);
  } else if (event.key === "Escape") {
    setMenuOpen(false);
    typeToggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest("#type-menu, #type-toggle")) setMenuOpen(false);
});

// ---------- Validation ----------
const VALIDATORS = {
  fullName: (value) => (value.trim().length >= 2 ? "" : "Please enter your full name."),
  email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ? "" : "Please enter a valid email address."),
  phone: (value) => {
    const digits = value.replace(/[\s()-]/g, "");
    return /^(\+?234|0)[789]\d{9}$/.test(digits) ? "" : "Enter a valid Nigerian phone number, e.g. 0803 123 4567.";
  },
  pin: (value) => (/^\d{4}$/.test(value) ? "" : "Your pin must be exactly 4 digits."),
  confirmPin: (value) => {
    if (!value) return "Please re-enter your pin.";
    return value === form.elements.pin.value ? "" : "Pins do not match.";
  }
};

function validateField(input) {
  const message = VALIDATORS[input.name]?.(input.value) ?? "";
  input.setAttribute("aria-invalid", String(Boolean(message)));
  document.getElementById(`${input.id}-error`).textContent = message;
  return !message;
}

const fields = Object.keys(VALIDATORS).map((name) => form.elements[name]);

fields.forEach((input) => {
  // Validate on blur; once a field has shown an error, re-check it as the user types.
  input.addEventListener("blur", () => { if (input.value) validateField(input); });
  input.addEventListener("input", () => {
    if (input.name === "pin" || input.name === "confirmPin") input.value = input.value.replace(/\D/g, "").slice(0, 4);
    if (input.getAttribute("aria-invalid") === "true") validateField(input);
    if (input.name === "pin" && form.elements.confirmPin.value) validateField(form.elements.confirmPin);
  });
});

document.querySelectorAll(".pin-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.textContent = show ? "Hide" : "Show";
    button.setAttribute("aria-label", show ? "Hide pin" : "Show pin");
  });
});

// ---------- Submit ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const results = fields.map(validateField);
  const firstInvalid = fields[results.indexOf(false)];
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // Never store the pin in the browser; keep only the profile details for the next steps.
  const { fullName, email, phone, accountType } = Object.fromEntries(new FormData(form));
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ step: 1, accountType, fullName: fullName.trim(), email: email.trim(), phone }));
  } catch {
    // Storage may be unavailable (private mode); the flow can still continue.
  }

  document.querySelector("#progress-bar").style.width = "50%";
  document.querySelector("#step-label").textContent = "Step 2 of 4";
  document.querySelector("[role='progressbar']").setAttribute("aria-valuenow", "2");
  showToast(`Thanks, ${fullName.trim().split(/\s+/)[0]}! Step 1 is complete.`);
});

// ---------- Restore ----------
try {
  const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
  if (saved) {
    setAccountType(saved.accountType);
    ["fullName", "email", "phone"].forEach((name) => { form.elements[name].value = saved[name] || ""; });
  }
} catch {
  // Ignore unreadable saved data.
}

const requestedType = new URLSearchParams(location.search).get("type");
if (requestedType) setAccountType(requestedType);

form.addEventListener("submit", (e) => {
  e.preventDefault();

  // Run validation on every field and stop if any field has an error
  const allValid = fields.map((input) => validateField(input)).every(Boolean);
  if (!allValid) return;

  // Save user data if needed
  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      accountType: form.elements.accountType.value,
      fullName: form.elements.fullName.value,
      email: form.elements.email.value,
      phone: form.elements.phone.value,
    })
  );

  // Navigate to the next page once all fields are valid
  window.location.href = "../../verify-method.html";
});
