document.addEventListener("DOMContentLoaded", () => {
  const chatToggle = document.getElementById("chatToggle");
  const chatBox = document.getElementById("chatBox");
  const chatClose = document.getElementById("chatClose");

  chatToggle.addEventListener("click", () => {
    chatBox.style.display =
      chatBox.style.display === "flex" ? "none" : "flex";
  });

  chatClose.addEventListener("click", () => {
    chatBox.style.display = "none";
  });
});
