// Open a topic when following a direct link, including browser back/forward.
function openParishTopic() {
  const topic = document.getElementById(window.location.hash.slice(1));
  if (topic && topic.matches(".parish-info details")) {
    topic.open = true;
    requestAnimationFrame(() => topic.scrollIntoView({ block: "start" }));
  }
}

window.addEventListener("hashchange", openParishTopic);
openParishTopic();

// Summer/winter times. The HTML holds the summer (ljetno) times; elements
// with data-winter show that value instead while Croatia is on winter time
// (zimsko računanje vremena). EU rule: summer time runs from the last Sunday
// of March to the last Sunday of October, switching at 01:00 UTC. Using UTC
// keeps the result correct whatever time zone the visitor's device is in.
function lastSundayUtc(year, monthIndex) {
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0, 1));
  lastDay.setUTCDate(lastDay.getUTCDate() - lastDay.getUTCDay());
  return lastDay;
}

function isCroatianSummerTime(date) {
  const year = date.getUTCFullYear();
  return date >= lastSundayUtc(year, 2) && date < lastSundayUtc(year, 9);
}

function applySeasonalTimes(date) {
  const summer = isCroatianSummerTime(date);
  document.querySelectorAll("[data-winter]").forEach((el) => {
    if (!el.dataset.summer) el.dataset.summer = el.textContent;
    el.textContent = summer ? el.dataset.summer : el.dataset.winter;
  });
}

applySeasonalTimes(new Date());

const easterDatesByYear = {
  2024: "2024-03-31",
  2025: "2025-04-20",
  2026: "2026-04-05",
  2027: "2027-03-28",
  2028: "2028-04-16",
};

const now = new Date();
const currentYear = now.getFullYear();
const easterStr = easterDatesByYear[currentYear];

const plakat2026 = document.getElementById("plakat-2026");
if (plakat2026) {
  const plakat2026VisibleUntil = new Date(2026, 5, 14);
  plakat2026.style.display = now < plakat2026VisibleUntil ? "inline" : "none";
}

if (!easterStr) {
  console.warn("Easter date not defined for year", currentYear);
} else {
  const easter = new Date(easterStr);
  const oneDay = 86400000;

  const visibleFrom = new Date(easter.getTime() - 8 * oneDay); // Saturday before Cvjetnica
  const visibleTo = new Date(easter.getTime() + 6 * oneDay); // Tuesday after Uskrs
  const isVisible = now >= visibleFrom && now <= visibleTo;

  document.getElementById("easter-schedule").style.display = isVisible
    ? "block"
    : "none";

  const dates = {
    "cvjetnica-date": new Date(easter.getTime() - 7 * oneDay),
    "veliki-ponedjeljak-date": new Date(easter.getTime() - 6 * oneDay),
    "veliki-utorak-date": new Date(easter.getTime() - 5 * oneDay),
    "velika-srijeda-date": new Date(easter.getTime() - 4 * oneDay),
    "veliki-cetvrtak-date": new Date(easter.getTime() - 3 * oneDay),
    "veliki-cetvrtak-ispovijed-date": new Date(easter.getTime() - 3 * oneDay),
    "veliki-petak-date": new Date(easter.getTime() - 2 * oneDay),
    "veliki-petak-ispovijed-date": new Date(easter.getTime() - 2 * oneDay),
    "velika-subota-date": new Date(easter.getTime() - 1 * oneDay),
    "velika-subota-ispovijed-date": new Date(easter.getTime() - 1 * oneDay),
    "uskrs-date": easter,
    "uskrsni-ponedjeljak-date": new Date(easter.getTime() + 1 * oneDay),
    "uskrsni-utorak-date": new Date(easter.getTime() + 2 * oneDay),
    "od-date": new Date(easter.getTime() + 3 * oneDay),
    "do-date": new Date(easter.getTime() + 6 * oneDay),
    "ispovijed-djeca-date": new Date(easter.getTime() - 3 * oneDay),
  };

  const formatDate = (d) =>
    d.toLocaleDateString("hr-HR", {
      day: "numeric",
      month: "long",
    });

  Object.entries(dates).forEach(([id, date]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = formatDate(date);
  });
}

const christmasVisibilityRanges = [
  {
    year: 2024,
    from: new Date("2024-12-23"),
    to: new Date("2025-01-12"),
  },
  {
    year: 2025,
    from: new Date("2025-12-23"),
    to: new Date("2026-01-11"),
  },
  {
    year: 2026,
    from: new Date("2026-12-23"),
    to: new Date("2027-01-10"),
  },
  {
    year: 2027,
    from: new Date("2027-12-23"),
    to: new Date("2028-01-09"),
  },
  {
    year: 2028,
    from: new Date("2028-12-23"),
    to: new Date("2029-01-07"),
  },
];

const isChristmasVisible = christmasVisibilityRanges.some(({ from, to }) => {
  // "to" is the last day shown, so hide only once that day has ended.
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1);
  return now >= from && now < end;
});

const container = document.getElementById("christmas-schedule");
if (container) container.style.display = isChristmasVisible ? "block" : "none";

const dateMap = {
  "stjepan-date": "2026-12-26",
  "sveta-obitelj-date": "2026-12-27",
  "stara-godina-date": "2026-12-31",
  "nova-godina-date": "2027-01-01",
  "druga-nedjelja-date": "2027-01-03",
  "bogojavljenje-date": "2027-01-06",
  "krstenje-gospodinovo-date": "2027-01-10",
};

const format = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("hr-HR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

Object.entries(dateMap).forEach(([id, dateStr]) => {
  const el = document.getElementById(id);
  if (el) el.textContent = format(dateStr);
});

// Korizma: from Ash Wednesday (Easter - 46 days) to Saturday before Cvjetnica (Easter - 8 days)
let isKorizmaVisible = false;
if (easterStr) {
  const easter = new Date(easterStr);
  const oneDay = 86400000;
  const korizmaFrom = new Date(easter.getTime() - 46 * oneDay);
  const korizmaTo = new Date(easter.getTime() - 8 * oneDay);
  isKorizmaVisible = now >= korizmaFrom && now <= korizmaTo;
}

const korizmaBlock = document.getElementById("korizma-schedule");
if (korizmaBlock) {
  korizmaBlock.style.display = isKorizmaVisible ? "block" : "none";
}

// Došašće: from the Saturday before the first Sunday of Advent to Badnjak
// (24. prosinca). The first Sunday of Advent is four Sundays before Christmas.
function adventRange(year) {
  const christmas = new Date(year, 11, 25);
  const fourthSunday = new Date(year, 11, 25 - (christmas.getDay() || 7));
  const firstSunday = new Date(year, 11, fourthSunday.getDate() - 21);
  return {
    from: new Date(year, firstSunday.getMonth(), firstSunday.getDate() - 1),
    to: new Date(year, 11, 25), // exclusive: hidden from Božić onwards
  };
}

const advent = adventRange(now.getFullYear());
const isAdvent = now >= advent.from && now < advent.to;

// The notice's text is written for one year, so only show it in that year.
const adventBlock = document.getElementById("advent-schedule");
if (adventBlock) {
  const sameYear = Number(adventBlock.dataset.year) === now.getFullYear();
  adventBlock.style.display = isAdvent && sameYear ? "block" : "none";
}

// During Advent the weekday and Saturday morning Mass is the zornica.
if (isAdvent) {
  document.querySelectorAll("[data-advent]").forEach((el) => {
    el.textContent = el.dataset.advent;
    if (el.dataset.adventNote) {
      const note = document.createElement("small");
      note.textContent = el.dataset.adventNote;
      el.append(" ", note);
    }
  });
}

// Raspored blagoslova obitelji: shown until the last listed day, with today
// highlighted and past days faded. The search box filters by street name.
const blessingBlock = document.getElementById("blessing-schedule");
if (blessingBlock) {
  const pad = (n) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const rows = [...blessingBlock.querySelectorAll("[data-date]")];
  const lastDay = rows.length ? rows[rows.length - 1].dataset.date : "";
  blessingBlock.style.display = today <= lastDay ? "block" : "none";
  rows.forEach((row) => {
    row.classList.toggle("is-past", row.dataset.date < today);
    row.classList.toggle("is-today", row.dataset.date === today);
  });

  // Case- and diacritic-insensitive, so "sisanska" finds "Šišanska".
  const fold = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  const search = document.getElementById("blessing-search");
  const empty = document.getElementById("blessing-empty");
  const streetsOf = rows.map((row) => {
    const p = row.querySelector(".blessing-streets");
    return { p, text: p.textContent };
  });
  const escapeHtml = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  if (search) {
    search.addEventListener("input", () => {
      const q = fold(search.value.trim());
      let shown = 0;
      rows.forEach((row, i) => {
        const { p, text } = streetsOf[i];
        const at = q ? fold(text).indexOf(q) : -1;
        const match = !q || at !== -1;
        row.hidden = !match;
        if (match) shown++;
        p.innerHTML = at === -1 ? escapeHtml(text)
          : escapeHtml(text.slice(0, at)) + "<mark>" + escapeHtml(text.slice(at, at + q.length)) + "</mark>" + escapeHtml(text.slice(at + q.length));
      });
      if (empty) empty.hidden = shown > 0;
    });
  }
}
