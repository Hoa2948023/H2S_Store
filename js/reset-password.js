const form = document.getElementById("resetForm");
const msg = document.getElementById("msg");

// ======================
// LẤY TOKEN TỪ URL
// ======================
const params = new URLSearchParams(window.location.search);
const token = params.get("token");

if (!token) {
  msg.style.color = "red";
  msg.innerText = "❌ Link không hợp lệ hoặc đã hết hạn";
  form.style.display = "none";
}

// ======================
// TOGGLE HIỆN / ẨN MẬT KHẨU
// ======================
document.querySelectorAll(".toggle").forEach(icon => {
  icon.addEventListener("click", () => {
    const input = document.getElementById(icon.dataset.target);

    if (input.type === "password") {
      input.type = "text";
      icon.textContent = "🙈";
    } else {
      input.type = "password";
      icon.textContent = "👁";
    }
  });
});

// ======================
// SUBMIT RESET PASSWORD
// ======================
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const password = document.getElementById("password").value.trim();
  const confirm = document.getElementById("confirmPassword").value.trim();

 // Ít nhất 8 ký tự, có chữ và số
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

if (!passwordRegex.test(password)) {
  msg.style.color = "red";
  msg.innerText =
    "❌ Mật khẩu phải có ít nhất 8 ký tự, bao gồm cả chữ và số";
  return;
}


  if (password !== confirm) {
    msg.style.color = "red";
    msg.innerText = "❌ Mật khẩu xác nhận không khớp";
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password })
    });

    const data = await res.json();

    if (!res.ok) {
      msg.style.color = "red";
      msg.innerText = data.message || "❌ Reset mật khẩu thất bại";
      return;
    }

    msg.style.color = "green";
    msg.innerText = "✅ Đổi mật khẩu thành công! Đang chuyển hướng...";

    setTimeout(() => {
      window.location.href = "index.html";
    }, 2000);

  } catch (err) {
    msg.style.color = "red";
    msg.innerText = "❌ Lỗi kết nối server";
  }
});
