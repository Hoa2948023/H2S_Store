// js/login.js
import { auth, googleProvider } from "./firebase-auth.js";
import {
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/* ================= EMAIL LOGIN ================= */
document.addEventListener("submit", async (e) => {
  if (e.target.id !== "loginForm") return;

  e.preventDefault();

  const email = e.target.querySelector('input[type="email"]').value.trim();
  const password = e.target.querySelector('input[type="password"]').value.trim();

  try {
    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    document.getElementById("authOverlay").classList.remove("active");
    window.location.href = "index.html";

  } catch (err) {
    alert(err.message);
  }
});

/* ================= GOOGLE LOGIN ================= */
document.getElementById("googleLoginBtn")?.addEventListener("click", async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    const idToken = await user.getIdToken();

    const res = await fetch("http://localhost:3000/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: idToken })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    document.getElementById("authOverlay").classList.remove("active");
    window.location.href = "index.html";

  } catch (err) {
    alert(err.message || "Đăng nhập Google thất bại");
  }
});
document.getElementById("forgotPass")?.addEventListener("click", async (e) => {
  e.preventDefault();

  const email = prompt("Nhập email đăng nhập:");
  if (!email) return;

  try {
    const res = await fetch("http://localhost:3000/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    const data = await res.json();
    alert(data.message);

  } catch {
    alert("❌ Lỗi hệ thống");
  }
});
