/* =======================
   SCROLL RESET
======================= */
window.onbeforeunload = () => {
  window.scrollTo(0, 0);
};

document.addEventListener("DOMContentLoaded", () => {
  handleAutoLoginAfterVerify();
  initHomeBanner();
  loadTrendingProducts();
  loadNewArrivals(); // render xong sẽ tự sync fav
  initCategoryBannerSlider();
});

/* =======================
   AUTO LOGIN AFTER VERIFY
======================= */
/* =======================
   AUTO LOGIN AFTER VERIFY
======================= */
function getImageUrl(imagePath) {
  if (!imagePath) return "";

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `http://localhost:3000/images/${imagePath}`;
}
async function handleAutoLoginAfterVerify() {
  const params = new URLSearchParams(window.location.search);
  const verified = params.get("verified");
  const token = params.get("token");

  // Không có verify → bỏ qua
  if (verified !== "success" || !token) return;

  try {
    const res = await fetch("http://localhost:3000/api/auth/me", {
      headers: {
        Authorization: "Bearer " + token
      }
    });

    if (!res.ok) throw new Error("Auth failed");

    const { user } = await res.json();

    // ✅ Lưu auth
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    // ✅ Init lại favorites theo user mới
    if (typeof initFavoritesForCurrentUser === "function") {
      initFavoritesForCurrentUser();
    }

    // ✅ Update số lượng giỏ hàng trên icon
    if (typeof updateCartCount === "function") {
      updateCartCount();
    }

    // ✅ Xoá query param ?verified&token
    history.replaceState({}, "", "index.html");

  } catch (err) {
    console.error("❌ Auto login error:", err);
  }
}


/* =======================
   HERO BANNER
======================= */
function initHomeBanner() {
  const BANNER_API = "http://localhost:3000/api/banners?position=HOME";

  const bannerImage = document.getElementById("bannerImage");
  const shoeNameEl = document.getElementById("shoeName");
  const colorCard = document.querySelector(".color-card");
  const shopNowBtn = document.getElementById("shopNowBtn");

  if (!bannerImage || !shoeNameEl || !colorCard) return;

  let shoes = [];
  let index = 0;
  let timer;

  fetch(BANNER_API)
    .then(res => res.json())
    .then(banners => {
      const banner = banners.find(
        b => b.bannerType === "SHOE" && b.isActive
      );
      if (!banner?.shoeCategories) return;

      shoes = banner.shoeCategories;
      showShoe(0);
      timer = setInterval(nextShoe, 4500);
    })
    .catch(err => console.error("Banner error:", err));

  function showShoe(i) {
    const shoe = shoes[i];
    if (!shoe) return;

    bannerImage.style.opacity = 0;
    setTimeout(() => {
      bannerImage.src = shoe.imageUrl;
      shoeNameEl.textContent = shoe.name;
      colorCard.style.background = shoe.bgColor || "#f5f5f5";
      bannerImage.style.opacity = 1;
    }, 300);
  }

  function nextShoe() {
    index = (index + 1) % shoes.length;
    showShoe(index);
  }

  shopNowBtn?.addEventListener("click", () => {
    window.location.href = "/products";
  });
}

/* =======================
   TRENDING PRODUCTS
======================= */
function loadTrendingProducts() {
  const grid = document.querySelector(".trending-grid");
  if (!grid) return;

  fetch("http://localhost:3000/api/products/trending")
    .then(res => res.json())
    .then(products => {
      grid.innerHTML = products.map((p, i) => `
        <a href="product-detail.html?id=${p._id}"
           class="trending-card ${i % 2 ? "fade-right" : "fade-left"}">
          <img src="${getImageUrl(p.variants?.[0]?.image)}" alt="${p.name}">
          <h3>${p.name}</h3>
        </a>
      `).join("");

      observeTrending();
    })
    .catch(err => console.error("Trending error:", err));
}

function observeTrending() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting && e.target.classList.add("show"));
  }, { threshold: 0.2 });

  document.querySelectorAll(".trending-card")
    .forEach(card => observer.observe(card));
}

/* =======================
   NEW ARRIVALS
======================= */
function loadNewArrivals() {
  const list = document.getElementById("productList");
  if (!list) return;

  fetch("http://localhost:3000/api/products")

    .then(res => res.json())
    .then(products => {
  list.innerHTML = products.map(p => `
  <div class="product-card">
    <button class="fav-btn"
      data-id="${p._id}"
      data-name="${p.name}"
      data-image="${getImageUrl(p.variants?.[0]?.image)}"
      data-price="${p.price}">
      <i class="fa-solid fa-heart"></i>
    </button>

    <a href="product-detail.html?id=${p._id}" class="product-img">
      <img src="${getImageUrl(p.variants?.[0]?.image)}" alt="${p.name}">
    </a>

    <h3 class="product-name">${p.name}</h3>
    <p class="product-price">
      ${Number(p.price).toLocaleString("vi-VN")}₫
    </p>
  </div>
`).join("");


  // 🔥 PHẢI GỌI LẠI THEO USER HIỆN TẠI
  initFavoritesForCurrentUser();



      // sync lại tim sau khi render
      syncFavButtons();
    })
    .catch(err => console.error("New arrivals error:", err));
}

/* =======================
   CATEGORY BANNER SLIDER
======================= */
function initCategoryBannerSlider() {
  const slider = document.getElementById("bannerSlider");
  if (!slider) return;

  let index = 0;
  const total = slider.children.length;

  setInterval(() => {
    index = (index + 1) % total;
    slider.style.transform = `translateX(-${index * 100}%)`;
  }, 10000);
}

document.addEventListener("DOMContentLoaded", initCategoryBannerSlider);
document.addEventListener("DOMContentLoaded", () => {
  const list = document.getElementById("productList");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  if (!list || !prevBtn || !nextBtn) return;

  const CARD_WIDTH = 260 + 28; // card + gap

  nextBtn.addEventListener("click", () => {
    list.scrollBy({
      left: CARD_WIDTH * 2,
      behavior: "smooth"
    });
  });

  prevBtn.addEventListener("click", () => {
    list.scrollBy({
      left: -CARD_WIDTH * 2,
      behavior: "smooth"
    });
  });
});
/* =======================
   INIT CART ICON (HEADER)
======================= */
document.addEventListener("DOMContentLoaded", () => {
  // đợi browser render xong header
  setTimeout(() => {
    if (typeof updateCartCount === "function") {
      updateCartCount();
    }
  }, 0);
});
