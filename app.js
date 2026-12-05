const SURAH_NAMES = [
  "Al-Fatihah", "Al-Baqarah", "Ali 'Imran", "An-Nisa", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus",
  "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra", "Al-Kahf", "Maryam", "Ta-Ha",
  "Al-Anbiya", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Ash-Shu'ara", "An-Naml", "Al-Qasas", "Al-Ankabut", "Ar-Rum",
  "Luqman", "As-Sajdah", "Al-Ahzab", "Saba", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir",
  "Fussilat", "Ash-Shura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf",
  "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hashr", "Al-Mumtahanah",
  "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij",
  "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba", "An-Nazi'at", "Abasa",
  "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad",
  "Ash-Shams", "Al-Layl", "Ad-Duha", "Ash-Sharh", "At-Tin", "Al-Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-Adiyat",
  "Al-Qari'ah", "At-Takathur", "Al-Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr",
  "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"
];
const SURAH_ARABIC_NAMES = [
  "الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس",
  "هود", "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه",
  "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم",
  "لقمان", "السجدة", "الأحزاب", "سبأ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر",
  "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق",
  "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة",
  "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج",
  "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس",
  "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد",
  "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات",
  "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر",
  "المسد", "الإخلاص", "الفلق", "الناس"
];

const memoryStorage = {};
function storageGet(key, fallback = null) {
  try {
    const value = localStorage.getItem(key);
    return value !== null ? value : fallback;
  } catch {
    return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : fallback;
  }
}
function storageSet(key, value) {
  memoryStorage[key] = value;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in sandboxed iframes
  }
}

const app = {
  data: null,
  surahs: [],
  currentSurah: 1,
  currentAyah: 1,
  pageSize: 24,
  bookmarks: JSON.parse(storageGet("noor-bookmarks", "[]")),
  searchTimer: null,
  toastTimer: null
};

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const displayArabicText = (value) => String(value).replace(/[ \t]+/g, " ").trim();
const surahName = (number) => SURAH_NAMES[number - 1] || `Surah ${number}`;
const verseKey = (surah, ayah) => `${surah}:${ayah}`;

function icon(name) {
  const paths = {
    bookmark: '<path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4V4.8Z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(app.toastTimer);
  app.toastTimer = setTimeout(() => toast.classList.remove("visible"), 2300);
}

function persistReadingPosition() {
  storageSet("noor-last-read", JSON.stringify({ surah: app.currentSurah, ayah: app.currentAyah }));
}

function makeSurahList(query = "") {
  const list = $("#surah-list");
  const normalized = query.trim().toLocaleLowerCase();
  const matches = app.surahs.filter((surah) => !normalized
    || surah.name.toLocaleLowerCase().includes(normalized)
    || String(surah.number).includes(normalized));
  $("#surah-count").textContent = String(matches.length);
  if (!matches.length) {
    list.innerHTML = '<p class="surah-empty">No surahs found</p>';
    return;
  }
  list.innerHTML = matches.map((surah) => `
    <button class="surah-item${surah.number === app.currentSurah ? " active" : ""}" type="button" data-surah="${surah.number}" aria-current="${surah.number === app.currentSurah ? "page" : "false"}">
      <span class="surah-index">${surah.number}</span>
      <span class="surah-item-copy"><span class="surah-item-name">${escapeHtml(surah.name)}</span><span class="surah-item-count">${surah.verses.length} verses</span></span>
      <span class="surah-item-arabic" lang="ar" dir="rtl">${escapeHtml(surah.arabicName)}</span>
    </button>
  `).join("");
}

function makeVerseRow(verse) {
  const key = verseKey(verse.surah, verse.ayah);
  const saved = app.bookmarks.includes(key);
  return `
    <article class="verse-row${verse.ayah === app.currentAyah ? " selected" : ""}" id="verse-${verse.ayah}" data-verse="${key}" dir="rtl">
      <div class="verse-actions">
        <button class="verse-action${saved ? " saved" : ""}" type="button" data-action="bookmark" data-key="${key}" aria-label="${saved ? "Remove saved verse" : "Save verse"} ${verse.ayah}" title="${saved ? "Remove saved verse" : "Save verse"}">${icon("bookmark")}</button>
        <button class="verse-action" type="button" data-action="copy" data-key="${key}" aria-label="Copy verse ${verse.ayah}" title="Copy verse">${icon("copy")}</button>
      </div>
      <div class="verse-content">
        <div class="verse-arabic">${escapeHtml(displayArabicText(verse.text))}</div>
        <span class="verse-number">${verse.ayah}</span>
      </div>
    </article>
  `;
}

function renderVerses() {
  const surah = app.surahs[app.currentSurah - 1];
  const first = Math.floor((app.currentAyah - 1) / app.pageSize) * app.pageSize;
  const shown = surah.verses.slice(first, first + app.pageSize);
  $("#verse-list").innerHTML = shown.map(makeVerseRow).join("");

  const pagination = $("#pagination");
  const hasMore = first + shown.length < surah.verses.length;
  const hasPreviousPage = first > 0;
  pagination.innerHTML = `
    <button class="load-more ayah-navigation" id="previous-page" type="button"${hasPreviousPage ? "" : " disabled"}>← Previous page</button>
    <button class="load-more ayah-navigation" id="next-page" type="button"${hasMore ? "" : " disabled"}>Next page →</button>
  `;
  $("#reading-endnote").classList.toggle("visible", !hasMore);

  const start = first + 1;
  const end = first + shown.length;
  $("#reading-position").textContent = `Verses ${start}–${end} of ${surah.verses.length}`;
  $("#progress-fill").style.width = `${Math.min(100, Math.round((end / surah.verses.length) * 100))}%`;
  $("#bismillah").hidden = first !== 0 || app.currentSurah === 1 || app.currentSurah === 9;
}

function renderSavedVerses() {
  const list = $("#saved-list");
  const validBookmarks = app.bookmarks.filter((key) => app.data[key]);
  $("#saved-count").textContent = String(validBookmarks.length);
  if (!validBookmarks.length) {
    list.innerHTML = '<div class="saved-empty">Save a verse while reading and it will be waiting here for you.</div>';
    return;
  }
  list.innerHTML = validBookmarks.slice(0, 5).map((key) => {
    const verse = app.data[key];
    return `
      <article class="saved-verse" data-open-key="${key}" tabindex="0" role="button" aria-label="Open ${escapeHtml(surahName(verse.surah))} verse ${verse.ayah}">
        <div class="saved-verse-top"><span>${escapeHtml(surahName(verse.surah))} · ${verse.ayah}</span><button type="button" data-action="remove-bookmark" data-key="${key}" aria-label="Remove saved verse ${key}">×</button></div>
        <div class="saved-verse-text" lang="ar" dir="rtl">${escapeHtml(displayArabicText(verse.text))}</div>
      </article>
    `;
  }).join("");
}

function renderSurah() {
  const surah = app.surahs[app.currentSurah - 1];
  if (!surah) return;
  $("#surah-title").textContent = surah.name;
  $("#breadcrumb-surah").textContent = surah.name;
  $("#surah-subtitle").innerHTML = `Chapter ${surah.number} <span>·</span> ${surah.verses.length} verses`;
  $("#surah-arabic-title").textContent = surah.arabicName || "الْقُرْآن";
  $("#continue-label").textContent = `${surah.name} · ${app.currentSurah}:${app.currentAyah}`;
  makeSurahList($("#surah-filter").value);
  renderVerses();
  renderSavedVerses();
}

function goToVerse(surahNumber, ayahNumber) {
  const surah = app.surahs[surahNumber - 1];
  if (!surah || !surah.verses[ayahNumber - 1]) return;
  app.currentSurah = surahNumber;
  app.currentAyah = ayahNumber;
  persistReadingPosition();
  renderSurah();
  closeMobileMenu();
  $("#global-search").value = "";
  $("#search-results").hidden = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function navigateToPreviousPage() {
  const pageStart = Math.floor((app.currentAyah - 1) / app.pageSize) * app.pageSize;
  if (pageStart === 0) return;
  goToVerse(app.currentSurah, pageStart - app.pageSize + 1);
}

function navigateToNextPage() {
  const surah = app.surahs[app.currentSurah - 1];
  const pageStart = Math.floor((app.currentAyah - 1) / app.pageSize) * app.pageSize;
  const nextAyah = pageStart + app.pageSize + 1;
  if (nextAyah <= surah.verses.length) goToVerse(app.currentSurah, nextAyah);
}

function createSearchResult(title, subtitle, arabic, key, number) {
  return `
    <button class="search-result" type="button" role="option" data-open-key="${key}">
      <span class="search-result-number">${number}</span>
      <span class="search-result-copy"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(subtitle)}</small></span>
      ${arabic ? `<span class="search-result-arabic" lang="ar" dir="rtl">${escapeHtml(arabic)}</span>` : ""}
    </button>
  `;
}

function runSearch(rawQuery) {
  const query = rawQuery.trim();
  const results = $("#search-results");
  if (!query) {
    results.hidden = true;
    return;
  }
  const exactReference = query.match(/^(\d{1,3}):(\d{1,3})$/);
  if (exactReference) {
    const key = verseKey(Number(exactReference[1]), Number(exactReference[2]));
    const verse = app.data[key];
    results.innerHTML = verse
      ? createSearchResult(`${surahName(verse.surah)} · verse ${verse.ayah}`, `Go to ${key}`, verse.text, key, key)
      : '<div class="search-empty">No verse found for that reference.</div>';
    results.hidden = false;
    return;
  }

  const normalized = query.toLocaleLowerCase();
  const surahMatches = app.surahs.filter((surah) => surah.name.toLocaleLowerCase().includes(normalized)
    || String(surah.number) === normalized).slice(0, 5);
  const verseMatches = [];
  for (const verse of Object.values(app.data)) {
    if (verse.text.includes(query)) {
      verseMatches.push(verse);
      if (verseMatches.length === 5) break;
    }
  }
  const items = [
    ...surahMatches.map((surah) => createSearchResult(surah.name, `${surah.verses.length} verses · open surah`, surah.arabicName, verseKey(surah.number, 1), `S${surah.number}`)),
    ...verseMatches.map((verse) => createSearchResult(`${surahName(verse.surah)} · verse ${verse.ayah}`, `Go to ${verseKey(verse.surah, verse.ayah)}`, displayArabicText(verse.text), verseKey(verse.surah, verse.ayah), verseKey(verse.surah, verse.ayah)))
  ];
  results.innerHTML = items.length ? items.join("") : '<div class="search-empty">No surahs or Arabic verses found.</div>';
  results.hidden = false;
}

function toggleBookmark(key) {
  const index = app.bookmarks.indexOf(key);
  if (index >= 0) {
    app.bookmarks.splice(index, 1);
    showToast("Removed from saved verses");
  } else {
    app.bookmarks.unshift(key);
    showToast("Verse saved for later");
  }
  storageSet("noor-bookmarks", JSON.stringify(app.bookmarks));
  renderSurah();
}

function openKey(key) {
  const parts = key.split(":").map(Number);
  goToVerse(parts[0], parts[1]);
}

function closeMobileMenu() {
  $("#sidebar").classList.remove("open");
  $("#mobile-backdrop").classList.remove("visible");
  $("#mobile-menu").setAttribute("aria-expanded", "false");
}

function setupEvents() {
  $("#surah-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-surah]");
    if (button) goToVerse(Number(button.dataset.surah), 1);
  });
  $("#surah-filter").addEventListener("input", (event) => makeSurahList(event.target.value));
  $("#continue-reading").addEventListener("click", () => goToVerse(app.currentSurah, app.currentAyah));
  $("#global-search").addEventListener("input", (event) => {
    clearTimeout(app.searchTimer);
    app.searchTimer = setTimeout(() => runSearch(event.target.value), 120);
  });
  $("#global-search").addEventListener("keydown", (event) => {
    if (event.key === "Escape") $("#search-results").hidden = true;
    if (event.key === "Enter") {
      const firstResult = $("#search-results [data-open-key]");
      if (firstResult) openKey(firstResult.dataset.openKey);
    }
  });
  $("#search-results").addEventListener("click", (event) => {
    const result = event.target.closest("[data-open-key]");
    if (result) openKey(result.dataset.openKey);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".global-search-wrap")) $("#search-results").hidden = true;
  });
  $("#verse-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const verse = app.data[button.dataset.key];
    if (button.dataset.action === "bookmark") {
      toggleBookmark(button.dataset.key);
    } else if (button.dataset.action === "copy") {
      navigator.clipboard.writeText(displayArabicText(verse.text)).then(
        () => showToast("Arabic verse copied"),
        () => showToast("Copy is not available in this browser")
      );
    }
  });
  $("#saved-list").addEventListener("click", (event) => {
    const removeButton = event.target.closest('[data-action="remove-bookmark"]');
    if (removeButton) {
      event.stopPropagation();
      toggleBookmark(removeButton.dataset.key);
      return;
    }
    const savedVerse = event.target.closest("[data-open-key]");
    if (savedVerse) openKey(savedVerse.dataset.openKey);
  });
  $("#saved-list").addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".saved-verse")) {
      event.preventDefault();
      openKey(event.target.dataset.openKey);
    }
  });
  $("#pagination").addEventListener("click", (event) => {
    if (event.target.closest("#previous-page")) {
      navigateToPreviousPage();
    } else if (event.target.closest("#next-page")) {
      navigateToNextPage();
    }
  });
  $("#font-decrease").addEventListener("click", () => adjustFont(-2));
  $("#font-increase").addEventListener("click", () => adjustFont(2));
  $("#theme-toggle").addEventListener("click", () => {
    const dark = document.documentElement.classList.toggle("dark-theme");
    storageSet("noor-theme", dark ? "dark" : "light");
    $("#theme-toggle").setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  });
  $("#mobile-menu").addEventListener("click", () => {
    const isOpen = $("#sidebar").classList.toggle("open");
    $("#mobile-backdrop").classList.toggle("visible", isOpen);
    $("#mobile-menu").setAttribute("aria-expanded", String(isOpen));
  });
  $("#mobile-backdrop").addEventListener("click", closeMobileMenu);
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#global-search").focus();
    }
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      $("#surah-filter").focus();
    }
  });
}

function adjustFont(amount) {
  const current = Number.parseInt(getComputedStyle(document.documentElement).getPropertyValue("--arabic-size"), 10);
  document.documentElement.style.setProperty("--arabic-size", `${Math.min(44, Math.max(22, current + amount))}px`);
}

function startApp(data) {
  app.data = data;
  $("#bismillah-text").textContent = displayArabicText(data["1:1"].text);
  $("#welcome-arabic").textContent = displayArabicText(data["13:28"].text);
  $("#welcome-reference").textContent = "QURAN 13:28";
  const grouped = Array.from({ length: 114 }, () => []);
  for (const verse of Object.values(data)) {
    if (Number.isInteger(verse.surah) && verse.surah >= 1 && verse.surah <= 114) grouped[verse.surah - 1].push(verse);
  }
  app.surahs = grouped.map((verses, index) => ({
    number: index + 1,
    name: surahName(index + 1),
    arabicName: SURAH_ARABIC_NAMES[index],
    verses: verses.sort((left, right) => left.ayah - right.ayah)
  }));
  const lastRead = JSON.parse(storageGet("noor-last-read", '{"surah":1,"ayah":1}'));
  if (app.surahs[lastRead.surah - 1] && app.surahs[lastRead.surah - 1].verses[lastRead.ayah - 1]) {
    app.currentSurah = lastRead.surah;
    app.currentAyah = lastRead.ayah;
  }
  if (storageGet("noor-theme") === "dark") {
    document.documentElement.classList.add("dark-theme");
    $("#theme-toggle").setAttribute("aria-label", "Switch to light theme");
  }
  $("#surah-count").textContent = "114";
  setupEvents();
  renderSurah();
}

if (window.__NOOR_QURAN_DATA__) {
  startApp(window.__NOOR_QURAN_DATA__);
} else {
  fetch("./indopak-nastaleeq.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Quran text request failed (${response.status}).`);
      return response.json();
    })
    .then(startApp)
    .catch((error) => {
      $("#load-error-message").textContent = `${error.message} Make sure the file is beside index.html and open this app through a local web server.`;
      $("#load-error").hidden = false;
    });
}
