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
    window.location.href = accountTypePath;
  });
}

if (retailerBtn) {
  retailerBtn.addEventListener("click", () => {
    localStorage.setItem("selectedRole", "retailer");
    window.location.href = accountTypePath;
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

  // Helper function to verify image format, file size, and pixel clarity
  function verifyImageFile(file) {
    return new Promise((resolve) => {
      if (!file) {
        resolve({ valid: false, reason: "Missing image file" });
        return;
      }

      // 1. Check file type (must be JPEG, PNG, or WEBP)
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        resolve({ valid: false, reason: "Invalid file format (must be JPG, PNG, or WEBP)" });
        return;
      }

      // 2. Check minimum file size (reject files under 50KB as too blurry/low quality)
      const minSizeBytes = 50 * 1024;
      if (file.size < minSizeBytes) {
        resolve({ valid: false, reason: "Photo file size is too small and likely blurry" });
        return;
      }

      // 3. Check actual pixel resolution (must be at least 600x400px)
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        if (img.width < 600 || img.height < 400) {
          resolve({ valid: false, reason: "Photo resolution is too low to read signage clearly" });
        } else {
          resolve({ valid: true, reason: "Verified" });
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ valid: false, reason: "Corrupted or unreadable image file" });
      };

      img.src = objectUrl;
    });
  }

  // Handle Continue button submission
  businessForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const businessData = {
      businessName: document.getElementById("business-name").value,
      marketArea: document.getElementById("market-area").value,
      shopAddress: document.getElementById("shop-address").value,
      cacNumber: document.getElementById("cac-number").value,
    };

    localStorage.setItem("marketlinkBusinessInfo", JSON.stringify(businessData));
   
    // Check for errors (e.g., missing ID photo, missing shop photo, or empty fields)
    const hasNoIdPhoto = !validIdInput || validIdInput.files.length === 0;
    const hasNoShopPhoto = !shopPhotoInput || shopPhotoInput.files.length === 0;
    const hasEmptyFields =
      !businessData.businessName ||
      !businessData.marketArea ||
      !businessData.shopAddress;

    const idFile = validIdInput ? validIdInput.files[0] : null;
    const shopFile = shopPhotoInput ? shopPhotoInput.files[0] : null;

    // Verify both uploaded images
    const idCheck = await verifyImageFile(idFile);
    const shopCheck = await verifyImageFile(shopFile);

    businessData.rejectionReason = !shopCheck.valid ? shopCheck.reason : idCheck.reason;

    localStorage.setItem("marketlinkBusinessInfo", JSON.stringify(businessData));

    // If either image fails verification, go to Verification Not Approved page
    if (!idCheck.valid || !shopCheck.valid) {
      window.location.href = "./verification-status.html";
    } else {
      // Both photos passed verification -> continue to Step 4
      window.location.href = "./pickup-delivery.html";
    }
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
// ==========================================
// 4. WHOLESALER VERIFICATION STATUS PAGE
// ==========================================
const resubmitBtn = document.getElementById("resubmit-btn");

if (resubmitBtn) {
  const newStallPhoto = document.getElementById("new-stall-photo");
  const stallPreviewImg = document.getElementById("stall-preview-img");
  const stallFileName = document.getElementById("stall-file-name");
  const stallFileMeta = document.getElementById("stall-file-meta");
  const contactSupportBtn = document.getElementById("contact-support-btn");

  // Load saved business name & location from Step 3 if available
  const savedBusiness = JSON.parse(localStorage.getItem("marketlinkBusinessInfo"));
  if (savedBusiness) {
    const nameEl = document.getElementById("display-business-name");
    const locEl = document.getElementById("display-market-location");
    if (savedBusiness.businessName && nameEl) nameEl.textContent = savedBusiness.businessName;
    if (savedBusiness.shopAddress && locEl) {
      locEl.textContent = `${savedBusiness.shopAddress}, ${savedBusiness.marketArea || ""}`;
    }
  }

  // Preview newly uploaded shop photo
  if (newStallPhoto) {
    newStallPhoto.addEventListener("change", () => {
      const file = newStallPhoto.files[0];
      if (file) {
        stallFileName.textContent = file.name;
        const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
        stallFileMeta.textContent = `${sizeMB} MB • Ready to resubmit`;
        stallPreviewImg.src = URL.createObjectURL(file);
      }
    });
  }

  // Handle Resubmit click
  resubmitBtn.addEventListener("click", () => {
    alert("Your updated stall details have been resubmitted for review!");
    window.location.href = "./capstone/verified-wholesaler/verified wholesaler.html";
  });

  // Handle Contact Support click
  if (contactSupportBtn) {
    contactSupportBtn.addEventListener("click", () => {
      alert("MarketLink Support: Call +234 800 MARKETLINK or email support@marketlink.ng");
    });
  }
}