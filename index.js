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

// Božić: the Mass times are the same every year, so the schedule is worked out
// from the calendar, following the parish's 2026 notice. Feasts that fall on a
// Sunday get the Sunday Masses. Years with a Sunday Badnjak, or with no Sunday
// between 2 and 5 January, follow the 2023 notice (static/bozic_2023.pdf).
function christmasDays(year) {
  const dec = (d) => new Date(year, 11, d);
  const jan = (d) => new Date(year + 1, 0, d);
  const isSunday = (date) => date.getDay() === 0;
  // The first Sunday on or after the given date.
  const sundayFrom = (date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + ((7 - date.getDay()) % 7));

  const feastMasses = ["8:00", "10:30", "18:00"];
  const sundayMasses = ["8:00", "10:30", "12:00", "18:00"];
  const massesOn = (date) => (isSunday(date) ? sundayMasses : feastMasses);
  const vespers = "Pjevana Večernja iz časoslova u <strong>17:30</strong>";
  const vespersOn = (date) => (isSunday(date) ? [vespers] : []);
  const sijana = "Svetište Gospe od Milosti u Šijani: misa";
  const report = "Godišnji župni statistički izvještaj";

  const badnjak = dec(24);
  const stjepan = dec(26);
  const staraGodina = dec(31);
  // Sunday between Božić and Nova godina; none when Božić itself is a Sunday.
  const obitelj = sundayFrom(stjepan);
  const hasObitelj = obitelj <= staraGodina;
  // Sunday between Nova godina and Bogojavljenje; some years have none.
  const drugaNedjelja = sundayFrom(jan(2));
  const hasDrugaNedjelja = drugaNedjelja < jan(6);
  const sameDay = (a, b) => a.getTime() === b.getTime();
  // Water is blessed on 5 January at 18:00, but when that is a Sunday it is
  // blessed at the 8:00 Mass, as in January 2025.
  const waterOnSunday = isSunday(jan(5));

  const days = [
    {
      name: "Badnjak",
      date: badnjak,
      masses: isSunday(badnjak)
        ? ["8:00", "10:30", "12:00", "21:00", "24:00"]
        : ["6:30", "21:00", "24:00"],
      notes: [
        ...(isSunday(badnjak) ? ["Nema mise u 18:00."] : ["Zornica u <strong>6:30</strong>"]),
        "Misa bdijenja u <strong>21:00</strong>, polnoćka u <strong>24:00</strong>",
        "Božićni koncert u <strong>23:30</strong>",
        `${sijana} bdijenja u <strong>20:00</strong>`,
      ],
    },
    { name: "Božić", date: dec(25), masses: sundayMasses, notes: [vespers, `${sijana} u <strong>9:30</strong>`] },
    {
      name: sameDay(obitelj, stjepan) ? "Sveta Obitelj, sv. Stjepan" : "Sv. Stjepan",
      date: stjepan,
      masses: massesOn(stjepan),
      notes: vespersOn(stjepan),
    },
  ];
  if (hasObitelj && !sameDay(obitelj, stjepan) && !sameDay(obitelj, staraGodina)) {
    days.push({ name: "Sveta Obitelj", date: obitelj, masses: sundayMasses, notes: [vespers] });
  }
  days.push(
    {
      name: isSunday(staraGodina) ? "Sveta Obitelj, Stara godina" : "Stara godina",
      date: staraGodina,
      masses: isSunday(staraGodina) ? sundayMasses : ["7:00", "18:00"],
      notes: [
        ...vespersOn(staraGodina),
        "Večernja misa je zahvalnica za proteklu godinu.",
        ...(hasDrugaNedjelja ? [] : [`${report} na misi u <strong>18:00</strong>`]),
      ],
    },
    {
      name: "Sv. Bogorodica, Nova godina",
      date: jan(1),
      masses: massesOn(jan(1)),
      notes: vespersOn(jan(1)),
    },
    ...(hasDrugaNedjelja
      ? [
          {
            name: "Druga nedjelja po Božiću",
            date: drugaNedjelja,
            masses: sundayMasses,
            notes: [
              ...(waterOnSunday ? ["Blagoslov vode na misi u <strong>8:00</strong>"] : []),
              `${report} na svim misama`,
              vespers,
            ],
          },
        ]
      : []),
    ...(waterOnSunday
      ? []
      : [
          {
            name: "Svečani blagoslov vode",
            date: jan(5),
            masses: ["18:00"],
            notes: ["Sveta misa s blagoslovom vode"],
          },
        ]),
    {
      name: "Bogojavljenje – Tri kralja",
      date: jan(6),
      masses: massesOn(jan(6)),
      notes: vespersOn(jan(6)),
    },
    {
      name: "Krštenje Gospodinovo",
      date: sundayFrom(jan(7)),
      masses: sundayMasses,
      notes: [vespers],
    }
  );
  return days;
}

// Shown from 23 December to the end of Krštenje Gospodinovo. Past days drop off.
const christmasBlock = document.getElementById("christmas-schedule");
if (christmasBlock) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  const upcoming = christmasDays(year).filter(({ date }) => date >= today);
  const isVisible = today >= new Date(year, 11, 23) && upcoming.length > 0;

  const months = ["siječnja", "prosinca"];
  const weekdays = ["Nedjelja", "Ponedjeljak", "Utorak", "Srijeda", "Četvrtak", "Petak", "Subota"];
  const dayHtml = ({ name, date, masses, notes }) => {
    const month = months[date.getMonth() === 0 ? 0 : 1];
    const when = `${weekdays[date.getDay()]}, ${date.getDate()}. ${month} ${date.getFullYear()}.`;
    const times = masses.map((time) => `<span class="mass-time">${time}</span>`).join("");
    const extra = notes.map((note) => `<dd>${note}</dd>`).join("");
    return `<div><dt>${name}<br /><strong>${when}</strong></dt><dd>${times}</dd>${extra}</div>`;
  };
  const fill = (id, days) => {
    const list = document.getElementById(id);
    list.innerHTML = days.map(dayHtml).join("");
    list.closest(".schedule-card").hidden = days.length === 0;
  };

  const newYear = new Date(year + 1, 0, 1);
  fill("christmas-december", upcoming.filter(({ date }) => date <= newYear));
  fill("christmas-january", upcoming.filter(({ date }) => date > newYear));
  document.getElementById("christmas-year").textContent = year;
  document.getElementById("christmas-new-year").textContent = year + 1;
  christmasBlock.style.display = isVisible ? "block" : "none";
}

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
