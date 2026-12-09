const createAccountBtn = document.getElementById("create-account-btn");
const wholesalerBtn = document.getElementById("wholesaler-btn");
const retailerBtn = document.getElementById("retailer-btn");

// Helper function to verify image format, file size, and pixel clarity
function verifyImageFile(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve({ valid: false, reason: "Missing image file" });
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      resolve({ valid: false, reason: "Invalid file format (must be JPG, PNG, or WEBP)" });
      return;
    }

    const minSizeBytes = 50 * 1024;
    if (file.size < minSizeBytes) {
      resolve({ valid: false, reason: "Photo file size is too small and likely blurry" });
      return;
    }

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

const accountTypePath = "./capstone/account type/index.html";

if (createAccountBtn) {
  createAccountBtn.addEventListener("click", () => {
    window.location.href = accountTypePath;
  });
}

if (wholesalerBtn) {
  wholesalerBtn.addEventListener("click", () => {
    localStorage.setItem("selectedRole", "wholesaler");
    window.location.href = "./homepage.html";
  });
}

if (retailerBtn) {
  retailerBtn.addEventListener("click", () => {
    localStorage.setItem("selectedRole", "retailer");
    window.location.href = "./homepage.html";
  });
}
// 5. LOGIN PAGE (login.html)
const loginForm = document.getElementById("login-form");

if (loginForm) {
  const pinBoxes = document.querySelectorAll(".pin-box");

  // Auto-advance focus across the 4 PIN boxes
  pinBoxes.forEach((box, index) => {
    box.addEventListener("input", () => {
      // Allow numbers only
      box.value = box.value.replace(/[^0-9]/g, "");
      if (box.value.length === 1 && index < pinBoxes.length - 1) {
        pinBoxes[index + 1].focus();
      }
    });

    // Move focus back on Backspace
    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && box.value === "" && index > 0) {
        pinBoxes[index - 1].focus();
      }
    });
  });

  // Handle Log In submission
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const identifier = document.getElementById("login-identifier").value.trim();
    const enteredPin = Array.from(pinBoxes).map((box) => box.value).join("");

    if (!identifier || enteredPin.length < 4) {
      alert("Please enter your phone/email and all 4 digits of your PIN.");
      return;
    }

    localStorage.setItem("marketlinkLoggedInUser", identifier);

    // Redirect to Verified Wholesaler or Orders dashboard
    window.location.href = "./wholesaler dashboard.html";
  });
}
// 6. FORGOT PASSWORD / RESET PIN 4-STEP OVERLAY (login.html)
const forgotPasswordBtn = document.getElementById("forgot-password-btn");

if (forgotPasswordBtn) {
  const forgotModal = document.getElementById("forgot-modal");
  const closeForgotX = document.getElementById("close-forgot-x");
  const backToLoginBtns = document.querySelectorAll(".back-to-login-btn");

  const fpStep1 = document.getElementById("fp-step-1");
  const fpStep2 = document.getElementById("fp-step-2");
  const fpStep3 = document.getElementById("fp-step-3");
  const fpStep4 = document.getElementById("fp-step-4");

  const fpForm1 = document.getElementById("fp-form-1");
  const fpForm2 = document.getElementById("fp-form-2");
  const fpForm3 = document.getElementById("fp-form-3");

  const changeNumberBtn = document.getElementById("change-number-btn");
  const resendCodeBtn = document.getElementById("resend-code-btn");
  const otpTimerEl = document.getElementById("otp-timer");

  let countdownInterval;

  // Helper to show only one step inside the modal
  function showFpStep(stepToShow) {
    [fpStep1, fpStep2, fpStep3, fpStep4].forEach((step) => {
      step.classList.add("hidden");
      step.classList.remove("flex");
      step.style.display = "none";
    });
    stepToShow.classList.remove("hidden");
    stepToShow.classList.add("flex");
    stepToShow.style.display = "flex";
  }

  // Helper to auto-advance any group of digit inputs
  function setupDigitBoxes(selector) {
    const boxes = document.querySelectorAll(selector);
    boxes.forEach((box, index) => {
      box.addEventListener("input", () => {
        box.value = box.value.replace(/[^0-9]/g, "");
        if (box.value.length === 1 && index < boxes.length - 1) {
          boxes[index + 1].focus();
        }
      });
      box.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && box.value === "" && index > 0) {
          boxes[index - 1].focus();
        }
      });
    });
    return boxes;
  }

  const otpBoxes = setupDigitBoxes(".otp-box");
  const newPinBoxes = setupDigitBoxes(".new-pin-box");
  const confirmPinBoxes = setupDigitBoxes(".confirm-pin-box");

  // Start 45-second countdown timer for Step 2
  function startOtpTimer() {
    clearInterval(countdownInterval);
    let seconds = 45;
    otpTimerEl.textContent = `in 00:${seconds}`;

    countdownInterval = setInterval(() => {
      seconds--;
      if (seconds <= 0) {
        clearInterval(countdownInterval);
        otpTimerEl.textContent = "";
      } else {
        otpTimerEl.textContent = `in 00:${seconds < 10 ? "0" + seconds : seconds}`;
      }
    }, 1000);
  }

  // Open modal at Step 1
  forgotPasswordBtn.addEventListener("click", () => {
    showFpStep(fpStep1);
    forgotModal.classList.remove("hidden");
    forgotModal.classList.add("flex");
    forgotModal.style.display = "flex";
  });

  // Close modal helper
  function closeForgotModal() {
    clearInterval(countdownInterval);
    forgotModal.classList.add("hidden");
    forgotModal.classList.remove("flex");
    forgotModal.style.display = "none";
  }

  if (closeForgotX) closeForgotX.addEventListener("click", closeForgotModal);
  backToLoginBtns.forEach((btn) => btn.addEventListener("click", closeForgotModal));

  // Step 1 Submit -> Go to Step 2 (Verification Code)
  fpForm1.addEventListener("submit", (e) => {
    e.preventDefault();
    const contactVal = document.getElementById("fp-contact").value.trim();
    if (!contactVal) return;

    document.getElementById("fp-sent-target").textContent = contactVal;
    showFpStep(fpStep2);
    startOtpTimer();
    if (otpBoxes[0]) otpBoxes[0].focus();
  });

  // Change Number -> Go back to Step 1
  if (changeNumberBtn) {
    changeNumberBtn.addEventListener("click", () => {
      clearInterval(countdownInterval);
      showFpStep(fpStep1);
    });
  }
  // Resend Code -> Restart timer
  if (resendCodeBtn) {
    resendCodeBtn.addEventListener("click", () => {
      startOtpTimer();
      alert("A new 6-digit verification code has been sent!");
    });
  }

  // Step 2 Submit -> Go to Step 3 (Reset PIN)
  fpForm2.addEventListener("submit", (e) => {
    e.preventDefault();
    const enteredOtp = Array.from(otpBoxes).map((b) => b.value).join("");
    if (enteredOtp.length < 6) {
      alert("Please enter the complete 6-digit verification code.");
      return;
    }
    clearInterval(countdownInterval);
    showFpStep(fpStep3);
    if (newPinBoxes[0]) newPinBoxes[0].focus();
  });

  // Step 3 Submit -> Validate matching 4-digit PINs -> Go to Step 4 (Success)
  fpForm3.addEventListener("submit", (e) => {
    e.preventDefault();
    const newPin = Array.from(newPinBoxes).map((b) => b.value).join("");
    const confirmPin = Array.from(confirmPinBoxes).map((b) => b.value).join("");

    if (newPin.length < 4 || confirmPin.length < 4) {
      alert("Please enter all 4 digits for both PIN fields.");
      return;
    }

    if (newPin !== confirmPin) {
      alert("Your new PINs do not match. Please try again.");
      return;
    }

    localStorage.setItem("marketlinkResetPin", newPin);
    showFpStep(fpStep4);
  });
}
// Auto-open the Forgot/Reset PIN modal if coming from My Account (?reset=true)
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("reset") === "true") {
    const openFpTrigger = document.getElementById("forgot-password-btn") || document.querySelector('[href="#forgot-password"]');
    if (openFpTrigger) {
      openFpTrigger.click();
    } else if (typeof fpModal !== "undefined" && fpModal) {
      fpModal.classList.remove("hidden");
      fpModal.classList.add("flex");
      if (typeof showFpStep === "function" && typeof fpStep1 !== "undefined") {
        showFpStep(fpStep1);
      }
    }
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
// 3. PICKUP & DELIVERY PAGE CODE (Step 4 of 4)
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
// 4. WHOLESALER VERIFICATION STATUS & MODAL
const resubmitBtn = document.getElementById("resubmit-btn");

if (resubmitBtn) {
  const resubmitModal = document.getElementById("resubmit-modal");
  const closeModalX = document.getElementById("close-modal-x");
  const cancelModalBtn = document.getElementById("cancel-modal-btn");
  const modalResubmitForm = document.getElementById("modal-resubmit-form");

  const modalBusinessName = document.getElementById("modal-business-name");
  const modalMarketLocation = document.getElementById("modal-market-location");
  const modalPhotoInput = document.getElementById("modal-photo-input");
  const modalPhotoName = document.getElementById("modal-photo-name");

  // Load saved business info from localStorage into both the page and modal
  const savedBusiness = JSON.parse(localStorage.getItem("marketlinkBusinessInfo"));
  if (savedBusiness) {
    const nameEl = document.getElementById("display-business-name");
    const locEl = document.getElementById("display-market-location");
    const fullLocation = `${savedBusiness.shopAddress || ""}, ${savedBusiness.marketArea || ""}`.replace(/^, |, $/g, "");

    if (savedBusiness.businessName) {
      if (nameEl) nameEl.textContent = savedBusiness.businessName;
      if (modalBusinessName) modalBusinessName.value = savedBusiness.businessName;
    }
    if (fullLocation) {
      if (locEl) locEl.textContent = fullLocation;
      if (modalMarketLocation) modalMarketLocation.value = fullLocation;
    }
  }

  // Open the pop-up modal
  resubmitBtn.addEventListener("click", () => {
    if (resubmitModal) {
      resubmitModal.classList.remove("hidden");
      resubmitModal.classList.add("flex");
      resubmitModal.style.display = "flex";
    }
  });

  // Close modal helper function
  function closeResubmitModal() {
    if (resubmitModal) {
      resubmitModal.classList.add("hidden");
      resubmitModal.classList.remove("flex");
      resubmitModal.style.display = "none";
    }
  }

  if (closeModalX) closeModalX.addEventListener("click", closeResubmitModal);
  if (cancelModalBtn) cancelModalBtn.addEventListener("click", closeResubmitModal);

  // Close modal if user clicks on the dark background outside the white card
  if (resubmitModal) {
    resubmitModal.addEventListener("click", (e) => {
      if (e.target === resubmitModal) closeResubmitModal();
    });
  }

  // Update file name when user clicks "Replace Photo" inside the modal
  if (modalPhotoInput && modalPhotoName) {
    modalPhotoInput.addEventListener("change", () => {
      if (modalPhotoInput.files.length > 0) {
        modalPhotoName.textContent = modalPhotoInput.files[0].name;
      }
    });
  }

  // Handle "Resubmit for Verification" form submit inside modal
  if (modalResubmitForm) {
    modalResubmitForm.addEventListener("submit", async (e) => {
      e.preventEvent();

      const newPhotoFile = modalPhotoInput ? modalPhotoInput.files[0] : null;

      // 1. Check that the user actually selected a replacement photo
      if (!newPhotoFile) {
        alert("Please upload a clearer replacement photo of your stall before resubmitting.");
        return;
      }

      // 2. Verify image format, file size (>50KB), and pixel clarity (>600x400px)
      const photoCheck = await verifyImageFile(newPhotoFile);

      if (!photoCheck.valid) {
        alert(`Photo rejected: ${photoCheck.reason}. Please take a clearer, well-lit photo.`);
        return;
      }

      // 3. Save updated business details once the photo passes verification
      const updatedInfo = {
        businessName: modalBusinessName.value.trim(),
        shopAddress: modalMarketLocation.value.trim(),
        marketArea: "",
      };
      localStorage.setItem("marketlinkBusinessInfo", JSON.stringify(updatedInfo));

      closeResubmitModal();
      alert("Clear photo verified! Your stall details have been resubmitted.");

      // Redirect to Step 4 (Pickup & Delivery)
      window.location.href = "./pickup-delivery.html";
    });
  }
}
// 7. WHOLESALER DASHBOARD (wholesaler-dashboard.html)
const dashboardSubtitle = document.getElementById("dashboard-store-subtitle");

if (dashboardSubtitle) {
  // 1. Load saved business name & stall address from Step 3 if available
  const savedBusiness = JSON.parse(localStorage.getItem("marketlinkBusinessInfo"));
  if (savedBusiness && savedBusiness.businessName) {
    const locationPart = [savedBusiness.shopAddress, savedBusiness.marketArea]
      .filter(Boolean)
      .join(", ");
    dashboardSubtitle.textContent = locationPart
      ? `${savedBusiness.businessName} • ${locationPart}`
      : savedBusiness.businessName;
  }

  // 2. Save the specific Order ID when "View Details" is clicked
  const viewDetailLinks = document.querySelectorAll('a[href="./order-details.html"]');
  viewDetailLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const row = link.closest("tr");
      if (row) {
        const orderId = row.querySelector("td").textContent.trim();
        localStorage.setItem("selectedOrderId", orderId);
      }
    });
  });
}
// MY ACCOUNT PAGE (my-account.html)
const openOrdersToggle = document.getElementById("open-orders-toggle");

if (openOrdersToggle) {
  const logoutBtn = document.getElementById("logout-btn");
  const editHoursBtn = document.getElementById("edit-hours-btn");

  // 1. Load saved business name & location from localStorage
  const savedBusiness = JSON.parse(localStorage.getItem("marketlinkBusinessInfo"));
  if (savedBusiness) {
    const bizNameEl = document.getElementById("account-business-name");
    const bizLocEl = document.getElementById("account-market-location");

    if (savedBusiness.businessName && bizNameEl) {
      bizNameEl.textContent = savedBusiness.businessName;
    }
    if (savedBusiness.shopAddress && bizLocEl) {
      bizLocEl.textContent = `Jakande Market • ${savedBusiness.shopAddress}`;
    }
  }

  // 2. Restore saved toggle state on page load
  const savedStoreOpen = localStorage.getItem("marketlinkStoreOpen");
  if (savedStoreOpen !== null) {
    openOrdersToggle.checked = savedStoreOpen === "true";
  }

  // 3. Toggle "Open for Orders Today" status
  openOrdersToggle.addEventListener("change", () => {
    const isOpen = openOrdersToggle.checked;
    localStorage.setItem("marketlinkStoreOpen", isOpen);
    alert(isOpen ? "Your shop is now OPEN for orders today." : "Your shop is now PAUSED for orders today.");
  });

  // 4. Edit Business Hours button
  if (editHoursBtn) {
    editHoursBtn.addEventListener("click", () => {
      window.location.href = "./pickup-delivery.html";
    });
  }


// 5. Log Out button
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("marketlinkLoggedInUser");
      window.location.href = "./logout.html";
    });
  }
}
// =========================================================
// 7. YOUR PRODUCTS PAGE (products.html)
// =========================================================
const productsTableBody = document.getElementById("products-table-body");

if (productsTableBody) {
  const closeBannerBtn = document.getElementById("close-published-banner");
  const publishedBanner = document.getElementById("published-banner");
  const searchInput = document.getElementById("product-search-input");
  const statusSelect = document.getElementById("status-filter-select");
  const categoryPills = document.querySelectorAll(".cat-pill");
  const addNewProductBtn = document.getElementById("add-new-product-btn");

  let selectedCategory = "ALL";

  // 1. Load any new products saved from verified wholesaler.html
  const savedCustomProducts = JSON.parse(localStorage.getItem("marketlinkCustomProducts")) || [];

  // 2. Combine custom products + default products
  let wholesalerProducts = [
    ...savedCustomProducts,
    {
      id: 1,
      image: "./capstone/verified-wholesaler/assets/originals/noodles.png",
      name: "Indomie Instant Noodles (Hungryman Pack)",
      brand: "Brand: Indomie",
      category: "Noodles",
      price: "₦18,200",
      unit: "/ carton",
      moq: "10 cartons",
      stock: "120 cartons",
      status: "In Stock",
    },
    {
      id: 2,
      image: "./capstone/verified-wholesaler/assets/originals/grains-rice.png",
      name: "Golden Penny Long Grain Rice (50kg)",
      brand: "Brand: Golden Penny",
      category: "Grains & Rice",
      price: "₦74,500",
      unit: "/ bag",
      moq: "5 bags",
      stock: "45 bags",
      status: "In Stock",
    },
    {
      id: 3,
      image: "./capstone/verified-wholesaler/assets/originals/beverages.png",
      name: "Coca-Cola 50cl (Pack of 12)",
      brand: "Brand: Coca-Cola",
      category: "Beverages",
      price: "₦4,200",
      unit: "/ pack",
      moq: "20 packs",
      stock: "200 packs",
      status: "In Stock",
    },
    {
      id: 4,
      image: "./capstone/verified-wholesaler/assets/originals/detergent.png",
      name: "Ariel Washing Powder (900g x 12)",
      brand: "Brand: Ariel",
      category: "Detergent",
      price: "₦26,800",
      unit: "/ carton",
      moq: "5 cartons",
      stock: "4 cartons",
      status: "Low Stock",
    },
    {
      id: 5,
      image: "./capstone/verified-wholesaler/assets/originals/cereals.png",
      name: "Kellogg's Corn Flakes (300g x 12)",
      brand: "Brand: Kellogg's",
      category: "Cereals",
      price: "₦31,000",
      unit: "/ carton",
      moq: "4 cartons",
      stock: "30 cartons",
      status: "In Stock",
    },
    {
      id: 6,
      image: "./capstone/verified-wholesaler/assets/originals/baby-care.png",
      name: "Peak Evaporated Milk (160g x 24)",
      brand: "Brand: Peak",
      category: "Beverages",
      price: "₦24,500",
      unit: "/ carton",
      moq: "5 cartons",
      stock: "0 cartons",
      status: "Draft",
    },
  ];

  // Dismiss banner
  if (closeBannerBtn && publishedBanner) {
    closeBannerBtn.addEventListener("click", () => {
      publishedBanner.style.display = "none";
    });
  }

  // Update summary stat cards
  function updateProductStats() {
    const totalEl = document.getElementById("stat-total");
    const inStockEl = document.getElementById("stat-instock");
    const draftsEl = document.getElementById("stat-drafts");

    const draftsCount = wholesalerProducts.filter((p) => p.status === "Draft").length;
    const inStockCount = wholesalerProducts.filter((p) => p.status !== "Draft").length;

    if (totalEl) totalEl.textContent = wholesalerProducts.length;
    if (inStockEl) inStockEl.textContent = inStockCount;
    if (draftsEl) draftsEl.textContent = draftsCount;
  }

  // Render rows into table
  function renderProductsTable() {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const statusFilter = statusSelect ? statusSelect.value : "ALL";

    const filtered = wholesalerProducts.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(query) || item.brand.toLowerCase().includes(query);
      const matchesCategory = selectedCategory === "ALL" || item.category === selectedCategory;
      const matchesStatus = statusFilter === "ALL" || item.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });

    productsTableBody.innerHTML = filtered
      .map((item) => {
        let badgeStyle = "bg-[#DCFCE7] text-[#15803D]";
        if (item.status === "Low Stock") badgeStyle = "bg-[#FEF3C7] text-[#B45309]";
        if (item.status === "Draft") badgeStyle = "bg-gray-100 text-[#475569]";

        const publishBtn =
          item.status === "Draft"
            ? `<button type="button" onclick="publishDraftProduct(${item.id})" class="bg-[#F59E0B] hover:bg-[#D97706] text-white text-[11px] font-semibold px-2.5 py-1 rounded mr-2 cursor-pointer">Publish</button>`
            : "";

        return `
          <tr class="hover:bg-gray-50 transition">
            <td class="py-4 px-5">
              <div class="flex items-center gap-3">
                <img src="${item.image}" alt="${item.name}" class="w-10 h-10 rounded-lg border border-gray-200 object-cover shrink-0 bg-gray-50">
                <div>
                  <p class="font-bold text-[#111827]">${item.name}</p>
                  <p class="text-[11px] text-[#475569]">${item.brand}</p>
                </div>
              </div>
            </td>
            <td class="py-4 px-4 text-[#475569]">${item.category}</td>
            <td class="py-4 px-4">
              <span class="font-bold text-[#111827]">${item.price}</span>
              <span class="text-[11px] text-[#475569]">${item.unit}</span>
            </td>
            <td class="py-4 px-4 text-[#475569]">${item.moq}</td>
            <td class="py-4 px-4 text-[#475569]">${item.stock}</td>
            <td class="py-4 px-4">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${badgeStyle}">
                &bull; ${item.status}
              </span>
            </td>
            <td class="py-4 px-5 text-right whitespace-nowrap">
              ${publishBtn}
              <button type="button" onclick="alert('Editing: ${item.name}')" class="text-[#1D4ED8] font-semibold hover:underline mr-3 cursor-pointer">Edit</button>
              <button type="button" onclick="deleteProductRow(${item.id})" class="text-[#DC2626] font-semibold hover:underline cursor-pointer">Delete</button>
            </td>
          </tr>
        `;
      })
      .join("");

    updateProductStats();
  }

  window.publishDraftProduct = function (id) {
    const product = wholesalerProducts.find((p) => p.id === id);
    if (product) {
      product.status = "In Stock";
      product.stock = "25 cartons";
      if (publishedBanner) publishedBanner.style.display = "flex";
      renderProductsTable();
    }
  };

  window.deleteProductRow = function (id) {
    wholesalerProducts = wholesalerProducts.filter((p) => p.id !== id);
    localStorage.setItem("marketlinkCustomProducts", JSON.stringify(wholesalerProducts.filter((p) => p.id > 100)));
    renderProductsTable();
  };

  if (searchInput) searchInput.addEventListener("input", renderProductsTable);
  if (statusSelect) statusSelect.addEventListener("change", renderProductsTable);

  categoryPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      categoryPills.forEach((p) => {
        p.classList.remove("bg-[#1D4ED8]", "text-white", "font-semibold");
        p.classList.add("text-[#475569]");
      });
      pill.classList.add("bg-[#1D4ED8]", "text-white", "font-semibold");
      pill.classList.remove("text-[#475569]");

      selectedCategory = pill.dataset.category;
      renderProductsTable();
    });
  });

  if (addNewProductBtn) {
    addNewProductBtn.addEventListener("click", () => {
      window.location.href = "./capstone/verified-wholesaler/verified%20wholesaler.html";
    });
  }

  renderProductsTable();
}
