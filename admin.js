// js/admin.js

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const ADMIN_PASSWORD = "admin123"; // 👉 change this

  const loginSection = document.getElementById("loginSection");
  const adminContent = document.getElementById("adminContent");
  const loginInput = document.getElementById("adminPassword");
  const loginBtn = document.getElementById("loginBtn");
  const loginError = document.getElementById("loginError");
  const logoutBtn = document.getElementById("logoutBtn");

  const featuredInput = document.getElementById("featuredInput");
  const addFeaturedBtn = document.getElementById("addFeaturedBtn");
  const clearFeaturedBtn = document.getElementById("clearFeaturedBtn");
  const featuredList = document.getElementById("featuredAdminList");

  // Session check
  const isLoggedIn = sessionStorage.getItem("adminLoggedIn") === "true";
  if (isLoggedIn) {
    showAdmin();
    renderFeatured();
  }

  loginBtn.addEventListener("click", () => {
    const pwd = loginInput.value.trim();
    if (pwd === ADMIN_PASSWORD) {
      sessionStorage.setItem("adminLoggedIn", "true");
      loginError.style.display = "none";
      showAdmin();
      renderFeatured();
    } else {
      loginError.style.display = "block";
    }
  });

  logoutBtn.addEventListener("click", () => {
    sessionStorage.removeItem("adminLoggedIn");
    adminContent.style.display = "none";
    loginSection.style.display = "block";
  });

  addFeaturedBtn.addEventListener("click", () => {
    const num = parseInt(featuredInput.value, 10);
    if (!num || num < 1 || num > 114) return;

    const list = getFeatured();
    if (!list.includes(num)) {
      list.push(num);
      saveFeatured(list);
      renderFeatured();
      featuredInput.value = "";
    }
  });

  clearFeaturedBtn.addEventListener("click", () => {
    if (!confirm("Clear all featured Surahs?")) return;
    saveFeatured([]);
    renderFeatured();
  });

  function showAdmin() {
    loginSection.style.display = "none";
    adminContent.style.display = "block";
  }

  function getFeatured() {
    const raw = localStorage.getItem("featuredSurahs") || "[]";
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  function saveFeatured(list) {
    localStorage.setItem("featuredSurahs", JSON.stringify(list));
  }

  function renderFeatured() {
    const list = getFeatured();
    featuredList.innerHTML = "";

    if (!list.length) {
      featuredList.innerHTML = `<span class="status-text">No featured Surahs yet.</span>`;
      return;
    }

    list.sort((a, b) => a - b);

    list.forEach((num) => {
      const pill = document.createElement("div");
      pill.className = "pill";
      pill.textContent = `Surah ${num}`;
      pill.style.cursor = "pointer";

      pill.addEventListener("click", () => {
        if (confirm(`Remove Surah ${num} from featured?`)) {
          const updated = getFeatured().filter((n) => n !== num);
          saveFeatured(updated);
          renderFeatured();
        }
      });

      featuredList.appendChild(pill);
    });
  }
});
