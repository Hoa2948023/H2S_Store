// ============================
// AUTH HEADER
// ============================
document.addEventListener("DOMContentLoaded", () => {
  const userMenu = document.getElementById("userMenu");
  const userNameEl = document.getElementById("userName");
  const userIcon = document.getElementById("userIcon");
  const logoutBtn = document.getElementById("logoutBtn");
  const authOverlay = document.getElementById("authOverlay");
  const cartBtn = document.getElementById("cartBtn"); // ⭐ GIỎ HÀNG

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  /* =========================
     CHƯA ĐĂNG NHẬP
  ========================= */
  if (!user || !token) {
    if (userMenu) userMenu.style.display = "none";

    // 👉 Click icon user → mở login
    if (userIcon) {
      userIcon.onclick = () => {
        authOverlay?.classList.add("active");
      };
    }

    // 👉 Click GIỎ HÀNG → mở login
    if (cartBtn) {
      cartBtn.addEventListener("click", (e) => {
        e.preventDefault(); // ❌ không sang cart.html
        authOverlay?.classList.add("active");
      });
    }

    return;
  }

  /* =========================
     ĐÃ ĐĂNG NHẬP
  ========================= */
  if (userMenu) userMenu.style.display = "flex";

  const displayName =
    user.firstName ||
    user.lastName ||
    user.email?.split("@")[0] ||
    "User";

  if (userNameEl) {
    userNameEl.textContent = `Hi, ${displayName}`;
  }

  /* =========================
     LOGOUT
  ========================= */
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (typeof resetFavoritesUI === "function") {
        resetFavoritesUI();
      }

      window.location.href = "index.html";
    };
  }
});
