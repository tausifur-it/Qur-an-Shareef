// js/main.js

const API_BASE = "https://api.alquran.cloud/v1";

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    const savedTheme = localStorage.getItem("theme") || "dark";
    document.body.classList.toggle("theme-dark", savedTheme === "dark");

    themeToggle.addEventListener("click", () => {
      document.body.classList.toggle("theme-dark");
      const isDark = document.body.classList.contains("theme-dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }

  if (document.getElementById("surahList")) {
    loadSurahList();
    setupSearch();
    loadFeaturedOnHome();
  }
});

async function loadSurahList() {
  const listEl = document.getElementById("surahList");
  const loadingEl = document.getElementById("surahLoading");
  const errorEl = document.getElementById("surahError");
  const countEl = document.getElementById("surahCount");

  try {
    const res = await fetch(`${API_BASE}/surah`);
    const json = await res.json();

    if (json.code !== 200) throw new Error("API error");

    const surahs = json.data;
    loadingEl.style.display = "none";

    countEl.textContent = `${surahs.length} Surahs`;

    surahs.forEach((s) => {
      const card = document.createElement("div");
      card.className = "surah-card";
      card.dataset.name = `${s.englishName.toLowerCase()} ${s.name.toLowerCase()}`;
      card.dataset.number = s.number;

      card.innerHTML = `
        <div class="surah-top">
          <span class="surah-number">#${s.number}</span>
          <span class="surah-name-en">${s.englishName}</span>
        </div>
        <div class="surah-name-ar">${s.name}</div>
        <div class="surah-meta">
          <span>${s.revelationType}</span>
          <span>${s.numberOfAyahs} Ayahs</span>
        </div>
      `;

      card.addEventListener("click", () => {
        window.location.href = `surah.html?id=${s.number}`;
      });

      listEl.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    loadingEl.style.display = "none";
    errorEl.style.display = "block";
  }
}

function setupSearch() {
  const input = document.getElementById("surahSearch");
  const listEl = document.getElementById("surahList");
  if (!input || !listEl) return;

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    const cards = listEl.querySelectorAll(".surah-card");
    let visibleCount = 0;

    cards.forEach((card) => {
      const match =
        card.dataset.name.includes(q) ||
        card.dataset.number.toString() === q;
      card.style.display = match ? "" : "none";
      if (match) visibleCount++;
    });
  });
}

// Featured surahs (read from localStorage)
function loadFeaturedOnHome() {
  const section = document.getElementById("featuredSection");
  const list = document.getElementById("featuredList");
  if (!section || !list) return;

  const raw = localStorage.getItem("featuredSurahs") || "[]";
  let featured = [];
  try {
    featured = JSON.parse(raw);
  } catch {
    featured = [];
  }

  if (!featured.length) {
    section.style.display = "none";
    return;
  }

  list.innerHTML = "";
  featured.forEach((num) => {
    const pill = document.createElement("a");
    pill.className = "pill";
    pill.textContent = `Surah ${num}`;
    pill.href = `surah.html?id=${num}`;
    list.appendChild(pill);
  });

  section.style.display = "block";
}
