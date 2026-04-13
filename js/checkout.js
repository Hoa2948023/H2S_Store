/* =========================
   GET CHECKOUT ITEMS
========================= */
function getCheckoutItems() {
  // Ưu tiên checkoutItems (nếu có)
  const checkoutItems = localStorage.getItem("checkoutItems");
  if (checkoutItems) return JSON.parse(checkoutItems);

  // Fallback: lấy toàn bộ giỏ hàng
  const user = JSON.parse(localStorage.getItem("currentUser"));
  if (!user) return [];

  const cartKey = `cart_${user._id}`;
  return JSON.parse(localStorage.getItem(cartKey)) || [];
}

/* =========================
   RENDER ORDER ITEMS
========================= */
function renderOrder() {
  const items = getCheckoutItems();
  const list = document.getElementById("orderItems");
  let subtotal = 0;

  if (!items.length) {
    list.innerHTML = "<p>Không có sản phẩm</p>";
    return;
  }

  list.innerHTML = items.map(p => {
    const price = p.price * p.quantity;
    subtotal += price;

    return `
      <div class="order-item">
        <img src="${p.image}" alt="${p.name}">
        <div class="order-info">
          <div class="name">${p.name}</div>
          <div class="qty">Số lượng: ${p.quantity}</div>
        </div>
        <div class="order-price">
          ${price.toLocaleString("vi-VN")}₫
        </div>
      </div>
    `;
  }).join("");

  document.getElementById("subTotal").textContent =
    subtotal.toLocaleString("vi-VN") + "₫";

  updateTotal();
}

/* =========================
   SHIPPING LOGIC
========================= */
function normalizeProvince(name = "") {
  return name
    .replace("Thành phố", "")
    .replace("Tỉnh", "")
    .trim();
}

function calcShip(province) {
  if (!province) return 0;

  const p = normalizeProvince(province);

  // Miễn phí nội thành Hà Nội
  if (p === "Hà Nội") return 0;

  const north = [
    "Hải Phòng", "Bắc Ninh", "Hưng Yên",
    "Hải Dương", "Vĩnh Phúc", "Nam Định",
    "Thái Bình", "Ninh Bình", "Quảng Ninh"
  ];

  const central = [
    "Thanh Hóa", "Nghệ An", "Hà Tĩnh",
    "Quảng Bình", "Quảng Trị", "Huế",
    "Đà Nẵng", "Quảng Nam", "Quảng Ngãi"
  ];

  if (north.includes(p)) return 15000;
  if (central.includes(p)) return 20000;

  // Các tỉnh còn lại (miền Nam)
  return 29000;
}

/* =========================
   UPDATE TOTAL
========================= */
function updateTotal() {
  const sub =
    parseInt(document.getElementById("subTotal").textContent.replace(/\D/g, "")) || 0;
  const ship =
    parseInt(document.getElementById("shipFee").textContent.replace(/\D/g, "")) || 0;

  document.getElementById("totalPrice").textContent =
    (sub + ship).toLocaleString("vi-VN") + "₫";
}

/* =========================
   LOAD PROVINCES API
========================= */
async function loadAddress() {
  const provinceEl = document.getElementById("province");
  const districtEl = document.getElementById("district");
  const wardEl = document.getElementById("ward");

  const res = await fetch("https://provinces.open-api.vn/api/?depth=3");
  const data = await res.json();

  provinceEl.innerHTML = `<option value="">Chọn Tỉnh / Thành</option>`;

  data.forEach(p => {
    provinceEl.innerHTML += `<option value="${p.name}">${p.name}</option>`;
  });

  provinceEl.onchange = () => {
    districtEl.innerHTML = `<option value="">Chọn Quận / Huyện</option>`;
    wardEl.innerHTML = `<option value="">Chọn Phường / Xã</option>`;
    districtEl.disabled = true;
    wardEl.disabled = true;

    if (!provinceEl.value) return;

    const province = data.find(p => p.name === provinceEl.value);
    if (!province) return;

    districtEl.disabled = false;
    province.districts.forEach(d => {
      districtEl.innerHTML += `<option value="${d.name}">${d.name}</option>`;
    });

    // Tính phí ship
    const shipFee = calcShip(province.name);
    document.getElementById("shipFee").textContent =
      shipFee.toLocaleString("vi-VN") + "₫";

    updateTotal();

    districtEl.onchange = () => {
      wardEl.innerHTML = `<option value="">Chọn Phường / Xã</option>`;
      wardEl.disabled = false;

      const district = province.districts.find(d => d.name === districtEl.value);
      if (!district) return;

      district.wards.forEach(w => {
        wardEl.innerHTML += `<option value="${w.name}">${w.name}</option>`;
      });
    };
  };
}

/* =========================
   FORM SUBMIT
========================= */
document.getElementById("checkoutForm")?.addEventListener("submit", e => {
  e.preventDefault();
  alert("✅ Đặt hàng thành công (demo)");
  localStorage.removeItem("checkoutItems");
});

/* =========================
   INIT
========================= */
document.addEventListener("DOMContentLoaded", () => {
  renderOrder();
  loadAddress();
});
