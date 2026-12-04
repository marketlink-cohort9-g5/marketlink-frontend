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