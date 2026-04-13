// ===============================
// CONFIG
// ===============================
const API_URL = "http://localhost:3000/api/products";

// ===============================
// DOM
// ===============================
const input = document.getElementById("searchInput");
const resultBox = document.getElementById("searchResults");
const topSearches = document.getElementById("topSearches");

let products = [];

// ===============================
// REMOVE VIETNAMESE TONES
// ===============================
function removeVietnameseTones(str = "") {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase();
}

// ===============================
// FORMAT PRICE
// ===============================
function formatPrice(price) {
  return price.toLocaleString("vi-VN") + "₫";
}

// ===============================
// FETCH PRODUCTS
// ===============================
async function fetchProducts() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    // chỉ lấy sản phẩm active
    products = Array.isArray(data)
      ? data.filter(p => p.isActive === true)
      : [];
  } catch (err) {
    console.error("❌ Lỗi lấy sản phẩm:", err);
    products = [];
  }
}

// ===============================
// DEBOUNCE
// ===============================
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ===============================
// SEARCH HANDLER
// ===============================
const handleSearch = debounce(() => {
  const keyword = removeVietnameseTones(input.value.trim());
  resultBox.innerHTML = "";

  // chưa gõ → hiện TOP SEARCHES
  if (!keyword) {
    topSearches.style.display = "block";
    return;
  }

  topSearches.style.display = "none";

  const matched = products.filter(p =>
    removeVietnameseTones(p.name).includes(keyword)
  );

  if (matched.length === 0) {
    resultBox.innerHTML = `
      <p class="search-empty">Không tìm thấy sản phẩm phù hợp</p>
    `;
    return;
  }

  matched.forEach(renderProduct);
}, 300);

// ===============================
// RENDER PRODUCT
// ===============================
function renderProduct(product) {
  const div = document.createElement("div");
  div.className = "search-item";

  div.innerHTML = `
    <a href="product-detail.html?id=${product._id}">
      <div class="search-thumb">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <h3 class="search-name">${product.name}</h3>
      <p class="search-price">${formatPrice(product.price)}</p>
    </a>
  `;

  resultBox.appendChild(div);
}

// ===============================
// INIT
// ===============================
document.addEventListener("DOMContentLoaded", async () => {
  // 1️⃣ Load sản phẩm
  await fetchProducts();

  // 2️⃣ Gắn search
  if (input) {
    input.addEventListener("input", handleSearch);
  }

  // 3️⃣ INIT CART COUNT (🔥 QUAN TRỌNG)
  if (typeof updateCartCount === "function") {
    updateCartCount();
  }
});
