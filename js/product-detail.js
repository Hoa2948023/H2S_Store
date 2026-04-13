// ================= LẤY PRODUCT ID =================
const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

let selectedSize = null;
let selectedColor = null;
let currentProduct = null;

const quantityInput = document.getElementById("quantity");


// ================= HELPER: FIX IMAGE URL =================
function getImageUrl(imagePath) {
  if (!imagePath) return "";

  // nếu đã là full link thì dùng luôn
  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  // nếu chỉ là tên file thì thêm prefix backend
  return `http://localhost:3000/images/${imagePath}`;
}


// ================= LOAD PRODUCT =================
if (productId) {
  fetch(`http://localhost:3000/api/products/${productId}`)
    .then(res => {
      if (!res.ok) throw new Error("Không tìm thấy sản phẩm");
      return res.json();
    })
    .then(product => {
      currentProduct = product;
      renderProduct(product);
    })
    .catch(err => {
      console.error(err);
      document.querySelector(".product-container").innerHTML =
        "<h2>Không tìm thấy sản phẩm.</h2>";
    });
}


// ================= RENDER PRODUCT =================
function renderProduct(product) {

  if (!product || !product.variants || product.variants.length === 0) {
    document.querySelector(".product-container").innerHTML =
      "<h2>Sản phẩm không hợp lệ.</h2>";
    return;
  }

  document.getElementById("product-name").innerText = product.name;

  document.getElementById("product-price").innerText =
    product.price.toLocaleString("vi-VN") + "₫";

  document.getElementById("product-description").innerHTML =
    product.description
      ? product.description
          .split(/\n+/)
          .map(p => `<p>${p.trim()}</p>`)
          .join("")
      : "";

  // 👉 LẤY VARIANT ĐẦU TIÊN
  const firstVariant = product.variants[0];

  selectedColor = firstVariant.color;
  selectedSize = null;

  document.getElementById("main-image").src =
    getImageUrl(firstVariant.image);

  renderColors(product);
  renderSizes(firstVariant.sizes);

  setupFavoriteButton(product);
}


// ================= COLOR =================
function renderColors(product) {

  const container = document.getElementById("color-options");
  container.innerHTML = "";

  product.variants.forEach(variant => {

    const btn = document.createElement("div");
btn.className = "color-btn";
btn.innerText = variant.color;

    btn.addEventListener("click", () => {

  // nếu đang chọn -> bấm lại bỏ chọn
  if (selectedColor === variant.color) {
    selectedColor = null;
    selectedSize = null;
    btn.classList.remove("active");

    document.getElementById("size-options").innerHTML = "";
    return;
  }

  selectedColor = variant.color;
  selectedSize = null;

  document.getElementById("main-image").src =
    getImageUrl(variant.image);

  renderSizes(variant.sizes);

  document.querySelectorAll(".color-btn")
    .forEach(b => b.classList.remove("active"));

  btn.classList.add("active");
});

    container.appendChild(btn);
  });
}


// ================= SIZE =================
function renderSizes(sizes) {

  const container = document.getElementById("size-options");
  container.innerHTML = "";

  sizes.forEach(s => {

   const btn = document.createElement("div");
btn.className = "size-btn";
btn.innerText = s.size;

    if (s.quantity === 0) {
      btn.disabled = true;
    }

    btn.addEventListener("click", () => {

  // nếu đang chọn size này -> bỏ
  if (selectedSize === s.size) {
    selectedSize = null;
    btn.classList.remove("active");
    return;
  }

  selectedSize = s.size;

  document.querySelectorAll(".size-btn")
    .forEach(b => b.classList.remove("active"));

  btn.classList.add("active");
});

    container.appendChild(btn);
  });
}


// ================= FAVORITE =================
function setupFavoriteButton(product) {

  const favBtn = document.getElementById("wishlist-btn");
  if (!favBtn) return;

  // GÁN DATA giống các product-card bên dưới
  favBtn.dataset.id = product._id;
  favBtn.dataset.name = product.name;
  favBtn.dataset.image = getImageUrl(product.variants[0].image);
  favBtn.dataset.price = product.price;

  // Thêm class fav-btn để favorite.js nhận diện
  favBtn.classList.add("fav-btn");

  // Gọi lại hệ thống wishlist chung
  if (typeof syncFavButtons === "function") {
    syncFavButtons();
  }
}

// ================= QUANTITY INPUT XỬ LÝ =================

const qtyInput = document.getElementById("quantity");

// khi click vào → cho xoá
qtyInput.addEventListener("focus", () => {
  if (qtyInput.value === "1") qtyInput.value = "";
});

// khi nhập
qtyInput.addEventListener("input", () => {

  let value = parseInt(qtyInput.value);

  // nếu không phải số → bỏ
  if (isNaN(value)) return;

  // nếu chưa chọn màu hoặc size thì không check kho
  if (!selectedColor || !selectedSize) return;

  const variant = currentProduct.variants
    .find(v => v.color === selectedColor);

  const sizeData = variant.sizes
    .find(s => s.size == selectedSize);

  const max = sizeData.quantity;

  if (value > max) {
    qtyInput.value = max;   // vượt kho → set max
  }

  if (value < 1) {
    qtyInput.value = 1;
  }
});

// khi click ra ngoài
qtyInput.addEventListener("blur", () => {

  let value = parseInt(qtyInput.value);

  if (isNaN(value) || value < 1) {
    qtyInput.value = 1;
    return;
  }

  if (!selectedColor || !selectedSize) return;

  const variant = currentProduct.variants
    .find(v => v.color === selectedColor);

  const sizeData = variant.sizes
    .find(s => s.size == selectedSize);

  const max = sizeData.quantity;

  if (value > max) {
    qtyInput.value = max;
  }
});
function increaseQty() {

  let value = parseInt(qtyInput.value) || 1;

  if (!selectedColor || !selectedSize) {
    qtyInput.value = value + 1;
    return;
  }

  const variant = currentProduct.variants
    .find(v => v.color === selectedColor);

  const sizeData = variant.sizes
    .find(s => s.size == selectedSize);

  const max = sizeData.quantity;

  if (value < max) {
    qtyInput.value = value + 1;
  }
}

function decreaseQty() {
  let value = parseInt(qtyInput.value);

  if (isNaN(value) || value <= 1) {
    qtyInput.value = 1;
  } else {
    qtyInput.value = value - 1;
  }
}
// ================= ADD TO CART =================
document.querySelector(".btn-add-cart")?.addEventListener("click", () => {

  if (!isLoggedIn()) {
    document.getElementById("authOverlay")
      ?.classList.add("active");
    return;
  }

  if (!selectedColor) {
    alert("Vui lòng chọn màu!");
    return;
  }

  if (!selectedSize) {
    alert("Vui lòng chọn size!");
    return;
  }

  let quantity = parseInt(quantityInput.value);
  if (isNaN(quantity) || quantity < 1) quantity = 1;

  const cartItem = {
    id: currentProduct._id,
    name: currentProduct.name,
    price: currentProduct.price,
    image: getImageUrl(
      currentProduct.variants.find(v => v.color === selectedColor).image
    ),
    size: selectedSize,
    color: selectedColor,
    quantity: quantity
  };

  let cart = getCart();

  const existingIndex = cart.findIndex(item =>
    item.id === cartItem.id &&
    item.size === cartItem.size &&
    item.color === cartItem.color
  );

  if (existingIndex !== -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push(cartItem);
  }

  saveCart(cart);

  if (typeof updateCartCount === "function") {
    updateCartCount();
  }

  alert("Đã thêm vào giỏ hàng!");
});