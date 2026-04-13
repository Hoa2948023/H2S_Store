// ================= DOM =================
const productList = document.getElementById("productList");
const minPriceInput = document.getElementById("minPrice");
const maxPriceInput = document.getElementById("maxPrice");
const minPriceValue = document.getElementById("minPriceValue");
const maxPriceValue = document.getElementById("maxPriceValue");
const priceWrapper = document.querySelector(".price-range-wrapper");
const sortSelect = document.getElementById("sortSelect");

let products = [];
let filteredProducts = [];

// ================= GET TYPE FROM URL =================
const urlParams = new URLSearchParams(window.location.search);
const typeFromMenu = urlParams.get("type");


// ================= LOAD PRODUCTS =================
async function loadProducts() {
  try {
    const response = await fetch("http://localhost:3000/api/products");
    const allProducts = await response.json();

    products = allProducts;

    setupPriceRange();

    setTimeout(() => {
      handleMenuType();
      filterProducts();
    }, 50);

  } catch (error) {
    console.error("Lỗi tải sản phẩm:", error);
  }
}

loadProducts();


// ================= PRICE RANGE =================
function setupPriceRange() {

  if (!products.length) return;

  const prices = products.map(p => p.price);
  const globalMinPrice = Math.min(...prices);
  const globalMaxPrice = Math.max(...prices);

  minPriceInput.min = globalMinPrice;
  minPriceInput.max = globalMaxPrice;
  minPriceInput.value = globalMinPrice;

  maxPriceInput.min = globalMinPrice;
  maxPriceInput.max = globalMaxPrice;
  maxPriceInput.value = globalMaxPrice;

  updatePriceDisplay();
  updateHighlight();
}

function formatPrice(value) {
  return Number(value).toLocaleString("vi-VN") + "đ";
}

function updatePriceDisplay() {
  minPriceValue.innerText = formatPrice(minPriceInput.value);
  maxPriceValue.innerText = formatPrice(maxPriceInput.value);
}

const highlight = document.createElement("div");
highlight.classList.add("price-highlight");
priceWrapper.appendChild(highlight);

function updateHighlight() {
  const min = Number(minPriceInput.min);
  const max = Number(minPriceInput.max);

  const minVal = Number(minPriceInput.value);
  const maxVal = Number(maxPriceInput.value);

  const percentMin = ((minVal - min) / (max - min)) * 100;
  const percentMax = ((maxVal - min) / (max - min)) * 100;

  highlight.style.left = percentMin + "%";
  highlight.style.width = (percentMax - percentMin) + "%";
}


// ================= RENDER PRODUCTS =================
function renderProducts(list) {

  productList.innerHTML = "";

  if (!list.length) {
    productList.innerHTML = `
      <div class="no-product">
        Không tìm thấy sản phẩm phù hợp.
      </div>
    `;
    return;
  }

  list.forEach(p => {

    productList.innerHTML += `
      <div class="product-card">

        <button 
          class="fav-btn"
          data-id="${p._id}"
          data-name="${p.name}"
          data-image="${p.image}"
          data-price="${p.price}"
        >
          <i class="fa-solid fa-heart"></i>
        </button>

        <a href="product-detail.html?id=${p._id}" class="product-link">
          
          <div class="product-img">
            <img src="${getImageUrl(p.variants?.[0]?.image)}" alt="${p.name}">
          </div>

          <div class="product-name">${p.name}</div>
          <div class="product-price">
            ${formatPrice(p.price)}
          </div>

        </a>

      </div>
    `;
  });

  // 🔥 Quan trọng: sync trạng thái tim theo user
  if (typeof initFavoritesForCurrentUser === "function") {
    initFavoritesForCurrentUser();
  }
}


// ================= FILTER =================
function getChecked(className) {
  return [...document.querySelectorAll(`.${className}:checked`)]
    .map(i => i.value.toLowerCase());
}

function filterProducts() {

  const subCategory = getChecked("filter-sub-category");
  const color = getChecked("filter-color");

  const minPrice = Number(minPriceInput.value);
  const maxPrice = Number(maxPriceInput.value);

  const activeSize = document.querySelector(".size-btn.active")?.innerText;

  filteredProducts = products.filter(p => {

    const pSubCategory = p.subCategory?.toLowerCase();

    let pColors = [];

if (Array.isArray(p.variants)) {
  pColors = p.variants.map(v => v.color.toLowerCase());
}

    let pSize = [];

if (Array.isArray(p.variants)) {
  p.variants.forEach(v => {
    v.sizes.forEach(s => {
      if (s.quantity > 0) {
        pSize.push(s.size.toString());
      }
    });
  });
};

    return (
      (!subCategory.length || subCategory.includes(pSubCategory)) &&
      (!color.length || color.some(c => pColors.includes(c))) &&
      (p.price >= minPrice && p.price <= maxPrice) &&
      (!activeSize || pSize.includes(activeSize))
    );
  });

  applySort();
}


// ================= SORT =================
function applySort() {

  let sorted = [...filteredProducts];

  if (sortSelect.value === "low") {
    sorted.sort((a, b) => a.price - b.price);
  } 
  else if (sortSelect.value === "high") {
    sorted.sort((a, b) => b.price - a.price);
  }

  renderProducts(sorted);
}

sortSelect.addEventListener("change", applySort);


// ================= PRICE CHANGE =================
function handlePriceChange() {

  let minVal = Number(minPriceInput.value);
  let maxVal = Number(maxPriceInput.value);

  if (minVal > maxVal) minPriceInput.value = maxVal;
  if (maxVal < minVal) maxPriceInput.value = minVal;

  updatePriceDisplay();
  updateHighlight();
  filterProducts();
}

minPriceInput.addEventListener("input", handlePriceChange);
maxPriceInput.addEventListener("input", handlePriceChange);


// ================= CHECKBOX =================
document.querySelectorAll("input[type=checkbox]").forEach(cb => {
  cb.addEventListener("change", filterProducts);
});


// ================= SIZE =================
document.querySelectorAll(".size-btn").forEach(btn => {
  btn.addEventListener("click", () => {

    if (btn.classList.contains("active")) {
      btn.classList.remove("active");
    } else {
      document.querySelectorAll(".size-btn")
        .forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    }

    filterProducts();
  });
});
function getImageUrl(imagePath) {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `http://localhost:3000/images/${imagePath}`;
}

// ================= HANDLE MENU TYPE =================
function handleMenuType() {

  const checkboxes = document.querySelectorAll(".filter-sub-category");

  if (!typeFromMenu) {
    checkboxes.forEach(cb => {
      cb.disabled = false;
      cb.checked = false;
    });
    filterProducts();
    return;
  }

  checkboxes.forEach(cb => {

    if (cb.value === typeFromMenu) {
      cb.checked = true;
    } else {
      cb.checked = false;
    }

    cb.disabled = true;
  });

  filterProducts();

  const bannerTitle = document.querySelector(".banner-text h1");

  const titleMap = {
    "co-cao": "GIÀY CỔ CAO",
    "co-thap": "GIÀY CỔ THẤP",
    "classic-chuck": "CLASSIC CHUCK",
    "run-star-trainer": "RUN STAR TRAINER",
    "de-cao": "GIÀY ĐẾ CAO"
  };

  bannerTitle.innerText = titleMap[typeFromMenu] || "GIÀY";
}