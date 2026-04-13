/* =====================
   COUNT ICON
===================== */
function updateFavCount() {
  const el = document.getElementById("favCount");
  if (!el) return;

  const count = getFavorites().length;
  el.textContent = count;
  el.style.display = count > 0 ? "flex" : "none";
}

function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (!el) return;

  const cart = getCart();
  const total = cart.reduce((s, p) => s + p.quantity, 0);

  el.textContent = total;
  el.style.display = total > 0 ? "flex" : "none";
}

/* =====================
   REMOVE FAVORITE
===================== */
function removeFavorite(id) {
  let favs = getFavorites().filter(p => p.id !== id);
  saveFavorites(favs);
  renderWishlist();
}

/* ===============================
   CART STORAGE
================================ */

function getCartKey() {
  const user = getCurrentUser();
  return user ? `cart_${user._id}` : null;
}

function getCart() {
  const key = getCartKey();
  if (!key) return [];
  return JSON.parse(localStorage.getItem(key)) || [];
}

function saveCart(cart) {
  const key = getCartKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(cart));
}

/* ===============================
   CART ACTIONS
================================ */

function changeQty(id, delta) {
  let cart = getCart();
  const item = cart.find(p => p.id === id);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    cart = cart.filter(p => p.id !== id);
  }

  saveCart(cart);
  renderCart();
}

function removeItem(id) {
  const cart = getCart().filter(p => p.id !== id);
  saveCart(cart);
  renderCart();
}

/* ===============================
   RENDER CART
================================ */

function renderCart() {
  const list = document.getElementById("cartList");
  const empty = document.getElementById("cartEmpty");
  const checkout = document.getElementById("cartSummary");

  const cart = getCart();

  // 🔴 GIỎ HÀNG TRỐNG
  if (!cart.length) {
    list.innerHTML = "";
    empty.hidden = false;

    // Ẩn thanh toán + reset dữ liệu
    checkout.hidden = true;
    document.getElementById("cartTotal").textContent = "0₫";
    document.getElementById("selectedCount").textContent = "0";
    document.getElementById("checkoutBtn").disabled = true;

    return;
  }

  // 🟢 CÓ SẢN PHẨM
  empty.hidden = true;
  checkout.hidden = false;

  list.innerHTML = cart.map(p => `
    <div class="cart-item">
      <input
        type="checkbox"
        class="cart-check"
        data-id="${p.id}"
        checked
      >

      <img src="${p.image}" alt="${p.name}">

      <div class="cart-info">
        <div class="cart-name">${p.name}</div>
        <div class="cart-price-unit">
          ${p.price.toLocaleString("vi-VN")}₫
        </div>
      </div>

      <div class="cart-qty">
        <button onclick="changeQty('${p.id}', -1)">-</button>
<span>${p.quantity}</span>
<button onclick="changeQty('${p.id}', 1)">+</button>

      </div>

      <div class="cart-price">
        ${(p.price * p.quantity).toLocaleString("vi-VN")}₫
      </div>

      <div class="cart-remove" onclick="removeItem('${p.id}')">✕</div>
    </div>
  `).join("");

  updateCheckout();
}


/* ===============================
   CHECKOUT CALCULATION
================================ */

function updateCheckout() {
  const cart = getCart();

  // 🔒 Nếu cart rỗng → không tính gì cả
  if (!cart.length) return;

  const checks = document.querySelectorAll(".cart-check");
  let total = 0;
  let count = 0;

  checks.forEach(chk => {
    if (!chk.checked) return;

    const id = chk.dataset.id;
    const item = cart.find(p => p.id === id);

    if (item) {
      total += item.price * item.quantity;
      count += item.quantity;
    }
  });

  document.getElementById("cartTotal").textContent =
    total.toLocaleString("vi-VN") + "₫";

  document.getElementById("selectedCount").textContent = count;

  document.getElementById("checkoutBtn").disabled = total === 0;
}

/* ===============================
   EVENTS
================================ */

document.addEventListener("change", e => {
  if (e.target.classList.contains("cart-check")) {
    updateCheckout();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  renderCart();
});
const checkoutBtn = document.getElementById("checkoutBtn");

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
  const cart = getCart();
  if (!cart.length) return;

  // LẤY CÁC SẢN PHẨM ĐƯỢC CHECK
  const checkedIds = Array.from(
    document.querySelectorAll(".cart-check:checked")
  ).map(chk => chk.dataset.id);

  const checkoutItems = cart.filter(p =>
    checkedIds.includes(p.id)
  );

  if (!checkoutItems.length) {
    alert("Vui lòng chọn sản phẩm để thanh toán");
    return;
  }

  // 🔑 LƯU SANG CHECKOUT
  localStorage.setItem(
    "checkoutItems",
    JSON.stringify(checkoutItems)
  );

  // CHUYỂN TRANG
  window.location.href = "checkout.html";
});
}

