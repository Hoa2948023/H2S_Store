// js/script.js
document.addEventListener("DOMContentLoaded", function () {

  /* =======================
     LANGUAGE SWITCH (GLOBAL)
  ======================= */

  let currentLang = "vn";

  const langSwitch = document.getElementById("langSwitch");
  const langFlag = document.getElementById("langFlag");
  const langText = document.getElementById("langText");
  const txtElements = document.querySelectorAll(".txt");
  const i18nElements = document.querySelectorAll(".i18n");
  const inputs = document.querySelectorAll("input, textarea");

  const daySelect = document.getElementById("day");
  const monthSelect = document.getElementById("month");
  const yearSelect = document.getElementById("year");

  function applyLanguage(lang) {
    txtElements.forEach(el => {
      if (el.dataset[lang]) el.textContent = el.dataset[lang];
    });

    i18nElements.forEach(el => {
      const textNode = el.querySelector(".i18n-text");
      if (el.dataset[lang]) {
        textNode ? textNode.textContent = el.dataset[lang]
                 : el.textContent = el.dataset[lang];
      }
    });

    inputs.forEach(input => {
      const key = `${lang}Placeholder`;
      if (input.dataset[key]) input.placeholder = input.dataset[key];
    });

    if (daySelect) daySelect.options[0].text = lang === "vn" ? "Ngày" : "Day";
    if (monthSelect) monthSelect.options[0].text = lang === "vn" ? "Tháng" : "Month";
    if (yearSelect) yearSelect.options[0].text = lang === "vn" ? "Năm" : "Year";
  }

  langSwitch?.addEventListener("click", () => {
    currentLang = currentLang === "vn" ? "en" : "vn";

    if (langFlag) {
      langFlag.src = currentLang === "vn"
        ? "https://flagcdn.com/w20/vn.png"
        : "https://flagcdn.com/w20/gb.png";
    }

    if (langText) langText.textContent = currentLang.toUpperCase();

    applyLanguage(currentLang);
  });

  /* =======================
     DATE SELECT (REGISTER)
  ======================= */

  if (daySelect && monthSelect && yearSelect) {
    const currentYear = new Date().getFullYear();

    for (let i = 1; i <= 31; i++)
      daySelect.innerHTML += `<option value="${i}">${i}</option>`;

    for (let i = 1; i <= 12; i++)
      monthSelect.innerHTML += `<option value="${i}">${i}</option>`;

    for (let i = currentYear; i >= 1900; i--)
      yearSelect.innerHTML += `<option value="${i}">${i}</option>`;

    function isLeapYear(y) {
      return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    }

    function updateDays() {
      const m = +monthSelect.value;
      const y = +yearSelect.value;
      if (!m || !y) return;

      let days = 31;
      if ([4, 6, 9, 11].includes(m)) days = 30;
      if (m === 2) days = isLeapYear(y) ? 29 : 28;

      daySelect.innerHTML =
        `<option value="">${currentLang === "vn" ? "Ngày" : "Day"}</option>`;

      for (let i = 1; i <= days; i++) {
        daySelect.innerHTML += `<option value="${i}">${i}</option>`;
      }
    }

    monthSelect.addEventListener("change", updateDays);
    yearSelect.addEventListener("change", updateDays);
  }

  /* =======================
     TOGGLE PASSWORD
  ======================= */

  document.querySelectorAll(".toggle-password").forEach(icon => {
    icon.addEventListener("click", function () {
      const input = this.previousElementSibling;
      if (input) {
        input.type = input.type === "password" ? "text" : "password";
      }
    });
  });

  /* =======================
     REGISTER FORM
  ======================= */

  const form = document.getElementById("register-form");
  if (!form) return; // ⭐ TRANG KHÁC THÌ THOÁT

  const firstName = document.getElementById("first-name");
  const lastName = document.getElementById("last-name");
  const phone = document.getElementById("phone");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const confirmPassword = document.getElementById("confirm-password");
  const genderInputs = document.querySelectorAll('input[name="gender"]');
  const agree = document.getElementById("agree");

  function showError(id) {
    document.getElementById(id)?.style.setProperty("display", "block");
  }

  function hideError(id) {
    document.getElementById(id)?.style.setProperty("display", "none");
  }

  function validatePassword() {
    const ok = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password.value);
    ok ? hideError("password-error") : showError("password-error");
    return ok;
  }

  function validateConfirmPassword() {
    const ok = password.value === confirmPassword.value;
    ok ? hideError("confirm-password-error") : showError("confirm-password-error");
    return ok;
  }

  function validateEmail() {
    const ok = /^[^@]+@[^@]+\.[^@]+$/.test(email.value);
    ok ? hideError("email-error") : showError("email-error");
    return ok;
  }

  function validatePhone() {
    const ok = /^\d{10,11}$/.test(phone.value);
    ok ? hideError("phone-error") : showError("phone-error");
    return ok;
  }

  function validateAge() {
    if (!daySelect.value || !monthSelect.value || !yearSelect.value) return false;

    const dob = new Date(yearSelect.value, monthSelect.value - 1, daySelect.value);
    const today = new Date();

    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;

    age >= 18 ? hideError("age-error") : showError("age-error");
    return age >= 18;
  }

  password?.addEventListener("input", validatePassword);
  confirmPassword?.addEventListener("input", validateConfirmPassword);
  email?.addEventListener("input", validateEmail);
  phone?.addEventListener("input", validatePhone);
  daySelect?.addEventListener("change", validateAge);
  monthSelect?.addEventListener("change", validateAge);
  yearSelect?.addEventListener("change", validateAge);

 form.addEventListener("submit", async function (e) {
  e.preventDefault();

  // ✅ chặn submit trùng bằng dataset của form
  if (form.dataset.submitting === "true") return;
  form.dataset.submitting = "true";

  const genderChecked = [...genderInputs].some(i => i.checked);
  if (!firstName.value || !lastName.value || !genderChecked ||
      !phone.value || !email.value || !password.value ||
      !confirmPassword.value || !agree.checked) {
    alert("Vui lòng nhập đầy đủ thông tin");
    form.dataset.submitting = "false";
    return;
  }

  if (!validateAge() || !validatePhone() ||
      !validateEmail() || !validatePassword() ||
      !validateConfirmPassword()) {
    form.dataset.submitting = "false";
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: firstName.value,
        lastName: lastName.value,
        dob: `${yearSelect.value}-${monthSelect.value}-${daySelect.value}`,
        gender: document.querySelector('input[name="gender"]:checked').value,
        phone: phone.value,
        email: email.value,
        password: password.value
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Đăng ký thất bại");
      return;
    }

    alert("🎉 Đăng ký thành công! Vui lòng kiểm tra email.");
    form.reset();

  } catch {
    alert("❌ Không kết nối được server");
  } finally {
    // ✅ LUÔN MỞ LẠI SUBMIT
    form.dataset.submitting = "false";
  }
});

});
