// js/surah.js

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

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    showError("No Surah selected.");
    return;
  }

  setupFontButtons();
  loadSurah(id);
});

function setupFontButtons() {
  const wrapper = document.getElementById("ayahContainer");
  const buttons = document.querySelectorAll(".font-controls button");
  if (!wrapper) return;

  wrapper.dataset.size = "md";

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const size = btn.getAttribute("data-size");
      wrapper.dataset.size = size;
    });
  });
}

async function loadSurah(id) {
  const loadingEl = document.getElementById("surahLoading");
  const errorEl = document.getElementById("surahError");
  const ayahContainer = document.getElementById("ayahContainer");
  const titleEl = document.getElementById("surahTitle");
  const metaEl = document.getElementById("surahMeta");

  try {
    // Get Arabic + English in one call
    const res = await fetch(
      `${API_BASE}/surah/${id}/editions/quran-uthmani,en.asad`
    );
    const json = await res.json();

    if (json.code !== 200) throw new Error("API error");

    const [arabic, english] = json.data;

    titleEl.textContent = `${english.englishName} (${arabic.name})`;
    metaEl.textContent = `${english.englishNameTranslation} • ${english.revelationType} • ${english.numberOfAyahs} Ayahs`;

    ayahContainer.innerHTML = "";

    arabic.ayahs.forEach((a, index) => {
      const enAyah = english.ayahs[index];

      const block = document.createElement("div");
      block.className = "ayah-block";

      block.innerHTML = `
        <div class="ayah-header">
          <span>Ayah ${a.numberInSurah}</span>
          <span>Juz ${a.juz}</span>
        </div>
        <div class="ayah-ar">${a.text}</div>
        <div class="ayah-en">${enAyah ? enAyah.text : ""}</div>
      `;

      ayahContainer.appendChild(block);
    });

    loadingEl.style.display = "none";
    ayahContainer.style.display = "flex";
  } catch (err) {
    console.error(err);
    showError("Unable to load this Surah. Please try again later.");
  }
}

function showError(msg) {
  const loadingEl = document.getElementById("surahLoading");
  const errorEl = document.getElementById("surahError");
  if (loadingEl) loadingEl.style.display = "none";
  if (errorEl) {
    errorEl.textContent = msg;
    errorEl.style.display = "block";
  }
}
