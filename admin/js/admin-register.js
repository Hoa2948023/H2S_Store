const form = document.getElementById("registerForm");
const errorMsg = document.getElementById("errorMsg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const token = localStorage.getItem("adminToken");

  try {
    const res = await fetch("http://localhost:3000/api/admin/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      errorMsg.textContent = data.message || "Không thể tạo admin";
      return;
    }

    alert("Tạo admin thành công!");
    form.reset();

  } catch (err) {
    errorMsg.textContent = "Lỗi kết nối server";
  }
});
