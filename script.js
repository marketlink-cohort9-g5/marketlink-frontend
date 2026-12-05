const createAccountBtn = document.getElementById("create-account-btn");
const wholesalerBtn = document.getElementById("wholesaler-btn");
const retailerBtn = document.getElementById("retailer-btn");

const accountTypePath = "./capstone/account type/index.html";

if (createAccountBtn) {
  createAccountBtn.addEventListener("click", () => {
    window.location.href = accountTypePath;
  });
}

if (wholesalerBtn) {
  wholesalerBtn.addEventListener("click", () => {
    localStorage.setItem("selectedRole", "wholesaler");
    window.location.href = "./capstone/account type/index.html";
  });
}

if (retailerBtn) {
  retailerBtn.addEventListener("click", () => {
    localStorage.setItem("selectedRole", "retailer");
    window.location.href = "./capstone/account type/index.html";
  });
}
// --- BUSINESS DETAILS PAGE (Step 3 of 4) ---
const businessForm = document.getElementById("business-form");

if (businessForm) {
  const validIdInput = document.getElementById("valid-id-input");
  const idFileName = document.getElementById("id-file-name");
  const shopPhotoInput = document.getElementById("shop-photo-input");
  const shopPhotoName = document.getElementById("shop-photo-name");

  // Show selected Valid ID file name
  if (validIdInput && idFileName) {
    validIdInput.addEventListener("change", () => {
      if (validIdInput.files.length > 0) {
        idFileName.textContent = validIdInput.files[0].name;
        idFileName.classList.replace("text-[#475569]", "text-[#111827]");
      }
    });
  }

  // Show selected Shop Photo file name
  if (shopPhotoInput && shopPhotoName) {
    shopPhotoInput.addEventListener("change", () => {
      if (shopPhotoInput.files.length > 0) {
        shopPhotoName.textContent = shopPhotoInput.files[0].name;
        shopPhotoName.classList.replace("text-[#475569]", "text-[#111827]");
      }
    });
  }

  // Handle Continue button submission
  businessForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const businessData = {
      businessName: document.getElementById("business-name").value,
      marketArea: document.getElementById("market-area").value,
      shopAddress: document.getElementById("shop-address").value,
      cacNumber: document.getElementById("cac-number").value,
    };

    localStorage.setItem("marketlinkBusinessInfo", JSON.stringify(businessData));
    window.location.href = "./pickup-delivery.html";
  });
}
// ==========================================
// 3. PICKUP & DELIVERY PAGE CODE (Step 4 of 4)
// ==========================================
const pickupDeliveryForm = document.getElementById("pickup-delivery-form");

if (pickupDeliveryForm) {
  const deliverCheckbox = document.getElementById("deliver-checkbox");
  const deliveryAreasSection = document.getElementById("delivery-areas-section");

  // Dim or enable delivery areas based on "I deliver to retailers"
  if (deliverCheckbox && deliveryAreasSection) {
    deliverCheckbox.addEventListener("change", () => {
      deliveryAreasSection.style.opacity = deliverCheckbox.checked ? "1" : "0.4";
    });
  }

  // Handle Continue button submission
  pickupDeliveryForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const orderMethods = Array.from(
      document.querySelectorAll('input[name="orderMethod"]:checked')
    ).map((cb) => cb.value);

    const deliveryAreas = Array.from(
      document.querySelectorAll('input[name="deliveryArea"]:checked')
    ).map((cb) => cb.value);

    const deliveryFees = Array.from(
      document.querySelectorAll('input[name="deliveryFee"]:checked')
    ).map((cb) => cb.value);

    const pickupDeliveryData = {
      orderMethods,
      deliveryAreas,
      deliveryFees,
    };

    localStorage.setItem("marketlinkDeliveryInfo", JSON.stringify(pickupDeliveryData));

    // Redirect to the next page (e.g., Add Products / Dashboard)
    window.location.href = "./capstone/verified-wholesaler/verified wholesaler.html";
  });
}