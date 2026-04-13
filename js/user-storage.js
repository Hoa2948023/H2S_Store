// file dùng chung cho logic user/ favorites/ cart
/* =====================
   USER CORE
===================== */
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("user"));
}

function isLoggedIn() {
  return !!localStorage.getItem("token") && !!getCurrentUser();
}

/* =====================
   FAVORITES
===================== */
function getFavKey() {
  const user = getCurrentUser();
  return user ? `favorites_${user._id}` : null;
}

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
   CART CORE
===================== */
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

function addToCart(product, qty = 1) {
  let cart = getCart();

  const existed = cart.find(p => p.id === product.id);
  if (existed) {
    existed.quantity += qty;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: qty
    });
  }

  saveCart(cart);

  // 🔥 CHỈ UPDATE ICON – KHÔNG ALERT
  if (typeof updateCartCount === "function") {
    updateCartCount();
  }
}
function updateCartCount() {
  const el = document.getElementById("cartCount");
  if (!el) return;

  const cart = getCart();
  const total = cart.reduce((s, p) => s + p.quantity, 0);

  el.textContent = total;
  el.style.display = total > 0 ? "flex" : "none";
}
