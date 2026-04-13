// js/auth-modal.js
document.addEventListener("DOMContentLoaded", () => {
  const openBtn = document.getElementById("openAuth");
  const closeBtn = document.getElementById("closeAuth");
  const overlay = document.getElementById("authOverlay");

  if (openBtn) {
    openBtn.onclick = (e) => {
      e.preventDefault();
      overlay.classList.add("active");
    };
  }

  if (closeBtn) {
    closeBtn.onclick = () => {
      overlay.classList.remove("active");
    };
  }

  overlay?.addEventListener("click", (e) => {
    if (e.target === overlay) {
      overlay.classList.remove("active");
    }
  });
});
