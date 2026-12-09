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
  paraMarks: {},
  currentSurah: 1,
  currentAyah: 1,
  selectedVerse: null,
  activeNoteKey: null,
  popupAnchorX: null,
  pageSize: 24,
  bookmarks: JSON.parse(storageGet("noor-bookmarks", "[]")),
  searchTimer: null,
  toastTimer: null,
  marginFrame: null
};

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const toArabicDigits = (value) => String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);

const ANN = {
  paraQuarter: { id: "para-1-4", symbol: "", label: "الرُّبْع", title: "Para 1/4 division", kind: "para", priority: 1 },
  paraHalf: { id: "para-1-2", symbol: "", label: "النِّصْف", title: "Para 1/2 division", kind: "para", priority: 1 },
  paraThreeQuarter: { id: "para-3-4", symbol: "", label: "الثُّلَاثَة", title: "Para 3/4 division", kind: "para", priority: 1 },
  paraEnd: { id: "para-end", symbol: "", label: "تَمَّ الجُزْء", title: "End of Para", kind: "para", priority: 1 },
  sajdah: { id: "sajdah", symbol: "", label: "السَّجْدَة", title: "Sajdah (Prostration)", kind: "sajdah", priority: 2 },
  sajdahShafii: { id: "sajdah", symbol: "", label: "السَّجْدَة · الشافعي", title: "Sajdah (Imam al-Shafi'i)", kind: "sajdah", priority: 2 },
  ruku: { id: "ruku", symbol: "ع", label: "رُكُوع", title: "Ruku (Section end)", kind: "ruku", priority: 3 },
  waqfLazim: { id: "waqf-lazim", symbol: "مـ", label: "وَقْف لَازِم", title: "Waqf-e-Lazim (Compulsory stop)", kind: "lazim", priority: 4 },
  waqfMuanaqah: { id: "waqf-muanaqah", symbol: "∴", label: "مُعَانَقَة", title: "Waqf-e-Mu'anaqah (Stop at one of the two marks)", kind: "special", priority: 5 },
  saktah: { id: "saktah", symbol: "س", label: "سَكْتَة", title: "Saktah (Brief pause without breath)", kind: "special", priority: 6 },
  waqfah: { id: "waqfah", symbol: "وقفة", label: "وَقْفَة", title: "Waqfah (Longer pause without breath)", kind: "special", priority: 7 },
  qif: { id: "qif", symbol: "قف", label: "قِفْ", title: "Qif / Waqf (Stop)", kind: "special", priority: 8 },
  waqfJaiz: { id: "waqf-jaiz", symbol: "ج", label: "وَقْف جَائِز", title: "Waqf-e-Jaiz (Permissible stop)", kind: "waqf", priority: 9 },
  waqfMutlaq: { id: "waqf-mutlaq", symbol: "ط", label: "وَقْف مُطْلَق", title: "Waqf-e-Mutlaq (Good to stop)", kind: "waqf", priority: 10 },
  waqfMujawwaz: { id: "waqf-mujawwaz", symbol: "ز", label: "وَقْف مُجَوَّز", title: "Waqf-e-Mujawwaz (Permitted to pause, better to continue)", kind: "waqf", priority: 11 },
  waqfMurakhkhas: { id: "waqf-murakhkhas", symbol: "ص", label: "وَقْف مُرَخَّص", title: "Waqf-e-Murakhkhas (Licensed pause if needed)", kind: "waqf", priority: 12 },
  waqfLa: { id: "waqf-la", symbol: "لا", label: "وَقْف لَا", title: "Waqf-e-La (Do not stop)", kind: "la", priority: 13 },
  waslAwla: { id: "wasl-awla", symbol: "صلے", label: "وَصْل أَوْلَى", title: "Al-Wasl Awla (Preferable to continue)", kind: "waqf", priority: 14 },
  waqfAwla: { id: "waqf-awla", symbol: "ق", label: "وَقْف أَوْلَى", title: "Al-Waqf Awla (Preferable to stop)", kind: "waqf", priority: 15 }
};

const CODEPOINT_ANNOTATIONS = {
  0xF64C: [ANN.paraQuarter],
  0xF64D: [ANN.paraHalf],
  0xF64E: [ANN.paraThreeQuarter],
  0xF64F: [ANN.paraThreeQuarter],
  0xF650: [ANN.paraEnd],
  0xF681: [ANN.sajdah],
  0xF683: [ANN.sajdah, ANN.ruku],
  0xF684: [ANN.sajdah],
  0xF685: [ANN.sajdah],
  0xF686: [ANN.sajdah],
  0xF687: [ANN.sajdah],
  0xF688: [ANN.sajdah, ANN.ruku],
  0xF689: [ANN.sajdah, ANN.ruku],
  0xF68A: [ANN.sajdah, ANN.ruku],
  0xF68C: [ANN.sajdah, ANN.ruku],
  0xF68D: [ANN.sajdah],
  0xF68E: [ANN.sajdah, ANN.ruku],
  0xF692: [ANN.sajdah, ANN.waqfMutlaq],
  0xF693: [ANN.sajdahShafii, ANN.waqfJaiz],
  0x06E0: [ANN.ruku],
  0xF63C: [ANN.ruku, ANN.waqfJaiz],
  0x06D8: [ANN.waqfLazim],
  0xF651: [ANN.waqfLazim],
  0xF652: [ANN.waqfLazim],
  0xF662: [ANN.waqfLazim],
  0xF663: [ANN.waqfLazim],
  0x06DB: [ANN.waqfMuanaqah],
  0x06DC: [ANN.saktah],
  0xF633: [ANN.saktah],
  0xF690: [ANN.saktah],
  0x06E5: [ANN.waqfah],
  0x06EB: [ANN.qif],
  0xF631: [ANN.qif],
  0xF63E: [ANN.qif],
  0x06DA: [ANN.waqfJaiz],
  0x0615: [ANN.waqfMutlaq],
  0x0617: [ANN.waqfMujawwaz],
  0x06EA: [ANN.waqfMurakhkhas],
  0x06D9: [ANN.waqfLa],
  0x06D6: [ANN.waslAwla],
  0x06D7: [ANN.waqfAwla],
  0xF632: [ANN.waqfLa, ANN.waqfMurakhkhas],
  0xF68F: [ANN.waqfLa, ANN.waqfMurakhkhas],
  0xF697: [ANN.waqfLa, ANN.waqfMurakhkhas],
  0xF699: [ANN.waqfLa, ANN.waqfMurakhkhas],
  0xF634: [ANN.waqfLa, ANN.waqfJaiz],
  0xF638: [ANN.waqfLa, ANN.waqfJaiz],
  0xF636: [ANN.waslAwla, ANN.waqfJaiz],
  0xF639: [ANN.waslAwla, ANN.waqfJaiz],
  0xF63A: [ANN.waslAwla, ANN.waqfJaiz],
  0xF654: [ANN.waslAwla, ANN.waqfJaiz],
  0xF691: [ANN.waslAwla, ANN.waqfJaiz],
  0xF637: [ANN.waqfMujawwaz, ANN.waqfAwla],
  0xF63D: [ANN.waslAwla, ANN.waqfAwla]
};

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const displayArabicText = (value) => String(value)
  .replace(/[\uF64C-\uF64F]/g, "")
  .replace(/[ \t]+/g, " ")
  .trim();
const surahName = (number) => SURAH_NAMES[number - 1] || `Surah ${number}`;
const verseKey = (surah, ayah) => `${surah}:${ayah}`;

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

function buildParaLookup(data) {
  const ordered = Object.values(data).sort((left, right) => left.id - right.id);
  const paraMarks = {};
  let currentJuz = 1;
  for (const verse of ordered) {
    const text = verse.text || "";
    const juzHere = currentJuz;
    let hasParaEnd = false;
    if (text.includes("\uF650")) {
      hasParaEnd = true;
      currentJuz += 1;
    }
    if (
      text.includes("\uF64C")
      || text.includes("\uF64D")
      || text.includes("\uF64E")
      || text.includes("\uF64F")
      || hasParaEnd
    ) {
      paraMarks[verse.verse_key] = juzHere;
    }
  }
  return paraMarks;
}

const SCHOLARLY_SAJDAH_NOTES = {
  "38:24": "Note: In Surah Sad (38:24), according to the scholarly guidance followed here, it is advised to perform Sajdah Tilawah after completing Ayah 38:25."
};

function extractVerseAnnotations(verse) {
  const source = String(verse.text).replace(/[ \t]+/g, " ").trim();
  const tailStart = source.lastIndexOf("\u06DF");
  const key = verseKey(verse.surah, verse.ayah);
  const juzNumber = app.paraMarks[key];
  const annotations = [];
  let renderedIndex = 0;
  for (let i = 0; i < source.length; i += 1) {
    const code = source.charCodeAt(i);
    const isHiddenParaSymbol = code >= 0xF64C && code <= 0xF64F;
    const specs = CODEPOINT_ANNOTATIONS[code];
    if (specs) {
      const isEnd = tailStart !== -1 && i >= tailStart;
      for (const spec of specs) {
        let label = spec.label;
        let title = spec.title;
        if (spec.kind === "para" && juzNumber) {
          if (spec.id === "para-end") {
            label = `تَمَّ الجُزْء ${toArabicDigits(juzNumber)}`;
            title = `End of Para ${juzNumber}`;
          } else {
            title = `Para ${juzNumber} · ${spec.title.replace("Para ", "")}`;
          }
        }
        const note = spec.id === "sajdah" ? (SCHOLARLY_SAJDAH_NOTES[key] || "") : "";
        annotations.push({ ...spec, label, title, note, index: renderedIndex, isEnd });
      }
    }
    if (!isHiddenParaSymbol) renderedIndex += 1;
  }
  return annotations;
}

function measureAnnotationRect(textNode, ann) {
  const len = textNode.length;
  if (!len) return null;
  const range = document.createRange();
  const safeIndex = Math.min(len - 1, Math.max(0, ann.index));
  if (ann.isEnd) {
    range.setStart(textNode, Math.max(0, len - 1));
    range.setEnd(textNode, len);
  } else {
    range.setStart(textNode, safeIndex);
    range.setEnd(textNode, Math.min(len, safeIndex + 1));
  }
  let rects = Array.from(range.getClientRects()).filter((rect) => rect.height > 0);
  if (!rects.length && !ann.isEnd) {
    range.setStart(textNode, Math.max(0, safeIndex - 1));
    range.setEnd(textNode, Math.min(len, safeIndex + 1));
    rects = Array.from(range.getClientRects()).filter((rect) => rect.height > 0);
  }
  if (rects.length) return rects[rects.length - 1];
  const fallback = range.getBoundingClientRect();
  return fallback && fallback.height > 0 ? fallback : null;
}

function renderMarginPill(ann) {
  const symbolHtml = ann.symbol ? `<span class="margin-pill-sym" aria-hidden="true">${escapeHtml(ann.symbol)}</span>` : "";
  const pillHtml = `<span class="margin-pill margin-pill--${ann.kind}" title="${escapeHtml(ann.title)}">${symbolHtml}<span>${escapeHtml(ann.label)}</span></span>`;
  if (!ann.note) return pillHtml;
  return `${pillHtml}<button class="margin-note-btn" type="button" data-note="${escapeHtml(ann.note)}" aria-label="Scholarly note for Sajdah in Surah Sad 38:24" aria-expanded="false" title="Scholarly note">ⓘ</button>`;
}

function layoutVerseMargins() {
  const rows = document.querySelectorAll("#verse-list .verse-row");
  for (const row of rows) {
    const key = row.dataset.verse;
    const verse = app.data && app.data[key];
    const marginEl = row.querySelector(".verse-margin");
    const arabicEl = row.querySelector(".verse-arabic");
    if (!verse || !marginEl || !arabicEl) continue;

    marginEl.innerHTML = "";
    marginEl.style.minHeight = "";
    const annotations = extractVerseAnnotations(verse);
    if (!annotations.length) continue;

    const textNode = arabicEl.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) continue;

    const marginRect = marginEl.getBoundingClientRect();
    const arabicRect = arabicEl.getBoundingClientRect();
    const lineBuckets = [];

    for (const ann of annotations) {
      const rect = measureAnnotationRect(textNode, ann);
      const lineTop = rect ? rect.top : arabicRect.top;
      const lineHeight = rect ? rect.height : 32;
      let bucket = lineBuckets.find((item) => Math.abs(item.lineTop - lineTop) <= 12);
      if (!bucket) {
        bucket = { lineTop, lineHeight, items: [] };
        lineBuckets.push(bucket);
      }
      if (!bucket.items.some((existing) => existing.id === ann.id)) {
        bucket.items.push(ann);
      }
    }

    lineBuckets.sort((left, right) => left.lineTop - right.lineTop);
    let nextMinTop = 0;

    for (const bucket of lineBuckets) {
      bucket.items.sort((left, right) => left.priority - right.priority);
      const lineEl = document.createElement("div");
      lineEl.className = "margin-line";
      lineEl.innerHTML = bucket.items.map(renderMarginPill).join("");
      marginEl.appendChild(lineEl);

      const pillHeight = lineEl.offsetHeight;
      const desiredTop = Math.max(0, (bucket.lineTop - marginRect.top) + Math.max(0, (bucket.lineHeight - pillHeight) / 2));
      const top = Math.max(desiredTop, nextMinTop);
      lineEl.style.top = `${top}px`;
      nextMinTop = top + pillHeight + 4;
    }

    if (nextMinTop > 0) {
      marginEl.style.minHeight = `${Math.max(0, nextMinTop - 4)}px`;
    }
    if (app.activeNoteKey === key) {
      const noteBtn = marginEl.querySelector(".margin-note-btn");
      if (noteBtn) {
        noteBtn.classList.add("active");
        noteBtn.setAttribute("aria-expanded", "true");
      }
    }
  }
}

function scheduleMarginLayout() {
  if (app.marginFrame) cancelAnimationFrame(app.marginFrame);
  app.marginFrame = requestAnimationFrame(() => {
    app.marginFrame = null;
    layoutVerseMargins();
  });
}

function makeVerseRow(verse) {
  const key = verseKey(verse.surah, verse.ayah);
  const selected = app.selectedVerse === key;
  return `
    <article class="verse-row${selected ? " selected" : ""}" id="verse-${verse.ayah}" data-verse="${key}" dir="rtl" tabindex="0" aria-selected="${selected ? "true" : "false"}">
      <div class="verse-margin" aria-label="Quranic symbols and Para divisions"></div>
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
  scheduleMarginLayout();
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
  clearVerseSelection();
  closeNotePopup();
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
    showToast("Ayah bookmarked successfully");
  }
  storageSet("noor-bookmarks", JSON.stringify(app.bookmarks));
  renderSurah();
}

function copyVerseText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => fallbackCopyText(text)
    );
  }
  return Promise.resolve(fallbackCopyText(text));
}

function fallbackCopyText(text) {
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function updatePopupBookmarkState(key) {
  const button = $("#popup-bookmark");
  const label = $("#popup-bookmark-label");
  if (!button || !label) return;
  const saved = app.bookmarks.includes(key);
  button.classList.toggle("saved", saved);
  label.textContent = saved ? "Remove Bookmark" : "Save";
  button.setAttribute("aria-label", saved ? "Remove Bookmark" : "Save verse");
}

function positionAyahPopup() {
  const popup = $("#ayah-popup");
  if (!popup || !app.selectedVerse) return;
  const row = document.querySelector(`#verse-list .verse-row[data-verse="${app.selectedVerse}"]`);
  if (!row) {
    clearVerseSelection();
    return;
  }
  const contentEl = row.querySelector(".verse-content") || row;
  const arabicEl = row.querySelector(".verse-arabic") || contentEl;
  const topbar = $(".topbar");
  const rowRect = row.getBoundingClientRect();
  const contentRect = contentEl.getBoundingClientRect();
  const arabicRect = arabicEl.getBoundingClientRect();
  const minTop = (topbar ? topbar.getBoundingClientRect().bottom : 0) + 8;
  const popupW = popup.offsetWidth || 180;
  const popupH = popup.offsetHeight || 42;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxTop = Math.max(minTop, vh - popupH - 12);

  if (rowRect.bottom < minTop || rowRect.top > vh) {
    popup.classList.remove("visible");
    popup.setAttribute("aria-hidden", "true");
    return;
  }
  popup.classList.add("visible");
  popup.setAttribute("aria-hidden", "false");

  const centerX = app.popupAnchorX !== null
    ? Math.min(contentRect.right - popupW / 2, Math.max(contentRect.left + popupW / 2, app.popupAnchorX))
    : (contentRect.left + contentRect.right) / 2;
  const left = Math.min(vw - popupW - 12, Math.max(12, centerX - popupW / 2));

  const aboveTop = Math.min(rowRect.top - popupH - 6, arabicRect.top - popupH - 8);
  const belowTop = Math.max(rowRect.bottom + 6, arabicRect.bottom + 8);
  let top;
  if (aboveTop >= minTop && aboveTop <= maxTop) {
    top = aboveTop;
  } else if (belowTop <= maxTop && belowTop >= minTop) {
    top = belowTop;
  } else {
    top = Math.min(maxTop, Math.max(minTop, rowRect.bottom - popupH - 8));
  }

  popup.style.left = `${Math.round(left)}px`;
  popup.style.top = `${Math.round(top)}px`;
}

function clearVerseSelection() {
  app.selectedVerse = null;
  app.popupAnchorX = null;
  for (const selectedRow of document.querySelectorAll("#verse-list .verse-row.selected")) {
    selectedRow.classList.remove("selected");
    selectedRow.setAttribute("aria-selected", "false");
  }
  const popup = $("#ayah-popup");
  if (popup) {
    popup.classList.remove("visible");
    popup.setAttribute("aria-hidden", "true");
  }
}

function selectVerse(key, rowEl, clientX = null) {
  if (!key || !rowEl || !app.data[key]) return;
  const popup = $("#ayah-popup");
  if (app.selectedVerse === key && popup && popup.classList.contains("visible")) {
    clearVerseSelection();
    return;
  }
  clearVerseSelection();
  app.selectedVerse = key;
  app.popupAnchorX = typeof clientX === "number" && clientX > 0 ? clientX : null;
  rowEl.classList.add("selected");
  rowEl.setAttribute("aria-selected", "true");
  updatePopupBookmarkState(key);
  if (popup) {
    positionAyahPopup();
    popup.classList.add("visible");
    popup.setAttribute("aria-hidden", "false");
    positionAyahPopup();
  }
}

function closeNotePopup() {
  app.activeNoteKey = null;
  const popup = $("#note-popup");
  if (popup) {
    popup.classList.remove("visible");
    popup.setAttribute("aria-hidden", "true");
  }
  for (const btn of document.querySelectorAll(".margin-note-btn.active")) {
    btn.classList.remove("active");
    btn.setAttribute("aria-expanded", "false");
  }
}

function positionNotePopup(anchorBtn, hideIfOutOfView = false) {
  const popup = $("#note-popup");
  if (!popup || !anchorBtn || !anchorBtn.isConnected) {
    closeNotePopup();
    return;
  }
  const btnRect = anchorBtn.getBoundingClientRect();
  const topbar = $(".topbar");
  const minTop = (topbar ? topbar.getBoundingClientRect().bottom : 0) + 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (hideIfOutOfView && (btnRect.bottom < minTop || btnRect.top > vh)) {
    closeNotePopup();
    return;
  }
  const popupW = popup.offsetWidth || 280;
  const popupH = popup.offsetHeight || 90;
  const maxTop = Math.max(minTop, vh - popupH - 12);
  let left = btnRect.left - popupW - 10;
  if (left < 12) {
    left = Math.min(vw - popupW - 12, Math.max(12, btnRect.right - popupW));
  }
  let top = btnRect.top + (btnRect.height - popupH) / 2;
  if (left + popupW > btnRect.left - 4 && left < btnRect.right + 4) {
    const below = btnRect.bottom + 8;
    const above = btnRect.top - popupH - 8;
    top = below <= maxTop ? below : Math.max(minTop, above);
  }
  top = Math.min(maxTop, Math.max(minTop, top));
  popup.style.left = `${Math.round(left)}px`;
  popup.style.top = `${Math.round(top)}px`;
}

function toggleNotePopup(button) {
  const popup = $("#note-popup");
  const textEl = $("#note-popup-text");
  if (!popup || !textEl || !button) return;
  const row = button.closest(".verse-row");
  const key = row ? row.dataset.verse : null;
  const alreadyOpen = (app.activeNoteKey && app.activeNoteKey === key) || (button.classList.contains("active") && popup.classList.contains("visible"));
  closeNotePopup();
  if (alreadyOpen) return;
  clearVerseSelection();
  app.activeNoteKey = key;
  textEl.textContent = button.dataset.note || "";
  button.classList.add("active");
  button.setAttribute("aria-expanded", "true");
  positionNotePopup(button);
  popup.classList.add("visible");
  popup.setAttribute("aria-hidden", "false");
  positionNotePopup(button);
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
    if (app.selectedVerse && !event.target.closest("#verse-list .verse-row") && !event.target.closest("#ayah-popup")) {
      clearVerseSelection();
    }
    if (!event.target.closest("#note-popup") && !event.target.closest(".margin-note-btn")) {
      closeNotePopup();
    }
  });
  $("#verse-list").addEventListener("click", (event) => {
    const noteBtn = event.target.closest(".margin-note-btn");
    if (noteBtn) {
      event.stopPropagation();
      toggleNotePopup(noteBtn);
      return;
    }
    const row = event.target.closest(".verse-row");
    if (!row) return;
    selectVerse(row.dataset.verse, row, event.clientX);
  });
  $("#verse-list").addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".verse-row")) {
      event.preventDefault();
      selectVerse(event.target.dataset.verse, event.target);
    }
  });
  $("#ayah-popup").addEventListener("click", (event) => {
    const button = event.target.closest("[data-popup-action]");
    if (!button || !app.selectedVerse) return;
    const key = app.selectedVerse;
    const verse = app.data[key];
    if (!verse) {
      clearVerseSelection();
      return;
    }
    const action = button.dataset.popupAction;
    clearVerseSelection();
    if (action === "bookmark") {
      toggleBookmark(key);
    } else if (action === "copy") {
      copyVerseText(verse.text).then((copied) => {
        showToast(copied ? "Ayah copied successfully" : "Copy is not available in this browser");
      });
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
    if (event.key === "Escape") {
      if (app.selectedVerse) clearVerseSelection();
      closeNotePopup();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#global-search").focus();
    }
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      $("#surah-filter").focus();
    }
  });
  window.addEventListener("scroll", () => {
    if (app.selectedVerse) positionAyahPopup();
    const activeNoteBtn = $(".margin-note-btn.active");
    if (activeNoteBtn) positionNotePopup(activeNoteBtn, true);
  }, { passive: true });
  window.addEventListener("resize", () => {
    if (app.selectedVerse) positionAyahPopup();
    const activeNoteBtn = $(".margin-note-btn.active");
    if (activeNoteBtn) positionNotePopup(activeNoteBtn);
  });
}

function adjustFont(amount) {
  const current = Number.parseInt(getComputedStyle(document.documentElement).getPropertyValue("--arabic-size"), 10);
  document.documentElement.style.setProperty("--arabic-size", `${Math.min(44, Math.max(22, current + amount))}px`);
  scheduleMarginLayout();
}

function startApp(data) {
  app.data = data;
  app.paraMarks = buildParaLookup(data);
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
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => scheduleMarginLayout()).observe($("#verse-list"));
  } else {
    window.addEventListener("resize", scheduleMarginLayout);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => scheduleMarginLayout());
  }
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
