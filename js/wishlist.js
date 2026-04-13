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

/* =====================
   ADD TO CART (NO ALERT)
===================== */
function addToCart(product, qty) {
  let cart = getCart();
  const exist = cart.find(p => p.id === product.id);

  if (exist) {
    exist.quantity += qty;
  } else {
    cart.push({
      ...product,
      quantity: qty
    });
  }

  saveCart(cart);
  updateCartCount();
}

/* =====================
   RENDER
===================== */
function renderWishlist() {
  const list = document.getElementById("wishlistList");
  const empty = document.getElementById("wishlistEmpty");

  const favs = getFavorites();
  updateFavCount();
  updateCartCount();

  if (!favs.length) {
    list.innerHTML = "";
    empty.style.display = "block";
    return;
  }

  empty.style.display = "none";

  list.innerHTML = favs.map(p => `
    <div class="wishlist-item">
      <img src="${p.image}" alt="${p.name}">

      <div class="wishlist-info">
        <div class="wishlist-name">${p.name}</div>

        <div class="wishlist-price">
          ${Number(p.price).toLocaleString("vi-VN")}₫
        </div>

        <div class="wishlist-actions">
          <input type="number" min="1" value="1" id="qty-${p.id}">
          <button onclick='addToCart({
            id: "${p.id}",
            name: "${p.name}",
            price: ${p.price},
            image: "${p.image}"
          }, Number(document.getElementById("qty-${p.id}").value))'>
            Thêm vào giỏ
          </button>
        </div>

        <div class="wishlist-links">
          <a onclick="removeFavorite('${p.id}')">Xóa sản phẩm</a>
        </div>
      </div>
    </div>
  `).join("");
}

/* =====================
   INIT
===================== */
document.addEventListener("DOMContentLoaded", () => {
  if (!isLoggedIn()) return;
  renderWishlist();
});
