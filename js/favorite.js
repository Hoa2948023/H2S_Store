/* =====================
   FAVORITE CORE
===================== */

let CURRENT_FAV_USER_ID = null;

/* ===== AUTH ===== */
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("user"));
}

function isLoggedIn() {
  return !!localStorage.getItem("token") && !!getCurrentUser();
}

/* ===== STORAGE KEY (THEO USER) ===== */
function getFavKey() {
  const user = getCurrentUser();
  return user ? `favorites_${user._id}` : null;
}

/* ===== CRUD ===== */
function getFavorites() {
  const key = getFavKey();
  if (!key) return [];
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveFavorites(favs) {
  const key = getFavKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(favs));
}

/* =====================
   UI HELPERS
===================== */

function resetFavoritesUI() {
  document.querySelectorAll(".fav-btn").forEach(btn => {
    btn.classList.remove("active");
  });

  const count = document.getElementById("favCount");
  if (count) count.textContent = "0";

  const preview = document.getElementById("favPreview");
  if (preview) {
    preview.innerHTML =
      `<p class="fav-empty">Chưa có sản phẩm yêu thích</p>`;
  }
}

function updateFavCount() {
  const el = document.getElementById("favCount");
  if (!el) return;

  const count = getFavorites().length;
  el.textContent = count;
  el.style.display = count > 0 ? "flex" : "none";
}


function renderFavPreview() {
  const preview = document.getElementById("favPreview");
  if (!preview) return;

  const favs = getFavorites();
  if (!favs.length) {
    preview.innerHTML =
      `<p class="fav-empty">Chưa có sản phẩm yêu thích</p>`;
    return;
  }

  preview.innerHTML = favs.map(p => `

    <a href="product-detail.html?id=${p.id}" class="fav-item">
      <img src="${p.image}" alt="${p.name}">
      <div>
        <span class="fav-name">${p.name}</span>
        <span class="fav-price">
          ${Number(p.price).toLocaleString("vi-VN")}₫
        </span>
      </div>
    </a>
  `).join("");
}

function syncFavButtons() {
  const favs = getFavorites();

  document.querySelectorAll(".fav-btn").forEach(btn => {
    const isActive = favs.some(p => p.id === btn.dataset.id);
    btn.classList.toggle("active", isActive);
  });
}

/* =====================
   INIT PER USER (🔥 FIX LỖI TIM ĐI THEO)
===================== */
function initFavoritesForCurrentUser() {
  const user = getCurrentUser();

  // chưa login
  if (!user) {
    CURRENT_FAV_USER_ID = null;
    resetFavoritesUI();
    return;
  }

  // đổi account
  if (CURRENT_FAV_USER_ID !== user._id) {
    CURRENT_FAV_USER_ID = user._id;
    resetFavoritesUI();
  }

  syncFavButtons();
  updateFavCount();
  renderFavPreview();
}

/* =====================
   CLICK HEART
===================== */
document.addEventListener("click", e => {
  const btn = e.target.closest(".fav-btn");
  if (!btn) return;

  e.preventDefault();
  e.stopPropagation();

  if (!isLoggedIn()) {
    document.getElementById("authOverlay")
      ?.classList.add("active");
    return;
  }

  const product = {
    id: btn.dataset.id,
    name: btn.dataset.name,
    image: btn.dataset.image,
    price: btn.dataset.price
  };

  let favs = getFavorites();
  const idx = favs.findIndex(p => p.id === product.id);

  if (idx !== -1) favs.splice(idx, 1);
  else favs.push(product);

  saveFavorites(favs);
  syncFavButtons();
  updateFavCount();
  renderFavPreview();
});

/* =====================
   INIT ON LOAD
===================== */
document.addEventListener("DOMContentLoaded", () => {
  initFavoritesForCurrentUser();
});

/* =====================
   SYNC MULTI TAB
===================== */
window.addEventListener("storage", e => {
  if (e.key === "user" || e.key?.startsWith("favorites_")) {
    initFavoritesForCurrentUser();
  }
  
});
