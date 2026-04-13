const form = document.getElementById("loginForm");
const errorMsg = document.getElementById("errorMsg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch("http://localhost:3000/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      errorMsg.textContent = data.message || "Đăng nhập thất bại";
      return;
    }

    // lưu token
    localStorage.setItem("adminToken", data.token);
    localStorage.setItem("adminRole", data.admin.role);
    localStorage.setItem("adminName", data.admin.name);

    // chuyển trang
    window.location.href = "/admin/dashboard.html";

  } catch (err) {
    errorMsg.textContent = "Không thể kết nối server";
  }
});
