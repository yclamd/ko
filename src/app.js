import {
  places,
  routes,
  days,
  checklist,
  families,
  flights,
  stays,
} from "./data.js";
import { renderMap } from "./map.js";
import { dayColor } from "./map-art.js";
import {
  formatDate,
  readDay,
  mapURL,
  directionsURL,
  makeCalendar,
} from "./utils.js";

const icons = {
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  share:
    '<path d="M12 16V3m-4 4 4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-12 4h2m3 0h2"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  route:
    '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h9a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h9"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  train:
    '<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 10h14m-7-7v7m-4 5h.01M16 15h.01M8 18l-2 3m10-3 2 3"/>',
  cloud:
    '<path d="M7 17a5 5 0 1 1 1-10 6 6 0 0 1 11 4 3 3 0 0 1-1 6ZM8 20l-1 2m6-2-1 2m6-2-1 2"/>',
  external:
    '<path d="M14 3h7v7m0-7L10 14M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};
const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.pin}</svg>`;
document.querySelectorAll("[data-icon]").forEach((el) => {
  el.innerHTML = icon(el.dataset.icon);
});

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
let selectedDay = readDay(location.search, days.length);
let selectedFamily = families.some(
  (family) => family.id === params.get("family"),
)
  ? params.get("family")
  : "all";
let selectedPlace =
  places.find((place) => place.id === params.get("spot"))?.id || "gion";
let selectedRoute =
  routes.find((route) => route.id === params.get("route"))?.id || null;
let currentRegion = "all";
let toastTimer;
const checked = new Set(readChecks());

function readChecks() {
  try {
    const value = JSON.parse(
      localStorage.getItem("kansai-2027-checks") || "[]",
    );
    return Array.isArray(value)
      ? value.filter((id) => checklist.some((item) => item.id === id))
      : [];
  } catch {
    return [];
  }
}

function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 3500);
}

function updateURL() {
  const url = new URL(location.href);
  url.searchParams.set("day", String(selectedDay));
  if (selectedFamily === "all") url.searchParams.delete("family");
  else url.searchParams.set("family", selectedFamily);
  url.searchParams.delete("spot");
  url.searchParams.delete("route");
  url.searchParams.set(
    selectedRoute ? "route" : "spot",
    selectedRoute || selectedPlace,
  );
  history.replaceState(null, "", url);
}

const familyName = (id) =>
  families.find((family) => family.id === id)?.name || "全體旅伴";
const statusName = (status) =>
  ({
    confirmed: "已定安排",
    intent: "分組意向",
    review: "待核對",
    suggested: "交通建議",
  })[status] || "行程提案";
const visibleEvents = (day) =>
  day.events.filter(
    (event) =>
      selectedFamily === "all" ||
      !event.family ||
      event.family === selectedFamily,
  );

const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );

function photoCredit(credit) {
  if (!credit) return "";
  const text = `${credit.author} · ${credit.license}`;
  return `<a class="photo-credit" href="${escapeHTML(credit.source)}" target="_blank" rel="noopener noreferrer" title="${escapeHTML(text)}">照片：${escapeHTML(text)} ↗</a>`;
}

function routePhoto(route) {
  return `<figure class="route-photo"><a href="./public/images/${route.image}" target="_blank" rel="noopener noreferrer" aria-label="開啟交通實景照片"><img src="./public/images/${route.image}" alt="${escapeHTML(route.imageAlt)}" loading="lazy"></a><figcaption>${escapeHTML(route.imageAlt)}</figcaption></figure>${photoCredit(route.imageCredit)}`;
}

function renderTravelInfo() {
  $("#travel-info-content").innerHTML = `<div class="family-grid">${families
    .map(
      (family) => `
    <article class="family-card family-${family.id}"><div class="family-card-heading"><h3>${family.name}</h3><span>${family.members.length} 人同行</span></div>
    <p class="family-members">${family.members
      .map((name) => {
        const child = family.children?.find((child) => child.name === name);
        return child ? `${name}（${child.ageLabel}${child.gender}）` : name;
      })
      .join("・")}</p>
    ${flights
      .filter((flight) => flight.family === family.id)
      .map(
        (flight) =>
          `<div class="flight-row ${flight.needsReview ? "flight-review" : ""}" data-flight="${flight.id}"><div class="flight-row-heading"><span>${flight.direction === "outbound" ? "去程" : "回程"} ${formatDate(flight.date)}</span><span>${flight.needsReview ? "時刻待核對" : "已提供時刻"}</span></div><div class="flight-airports"><span><strong>${flight.departure}</strong><b>${flight.from}</b><small>${flight.fromName}・${flight.departureZone}</small></span><span class="flight-arrow">→</span><span><strong>${flight.arrival}</strong><b>${flight.to}</b><small>${flight.toName}・${flight.arrivalZone}</small></span></div><p>${flight.note}${flight.reference ? ` <a class="flight-reference" href="${flight.reference}" target="_blank" rel="noopener noreferrer">查閱公開班表 ↗</a>` : ""}</p></div>`,
      )
      .join("")}
    </article>`,
    )
    .join("")}</div>
    <p class="flight-time-note">航班為各機場當地時間：台灣 UTC+8、日本 UTC+9。未以時間相近的公開航班代替電子機票；航空公司、編號、航廈與行李額度待核對。</p>
    <div class="stay-grid">${stays.map((stay) => `<article class="stay-card" data-stay="${stay.id}"><img class="stay-photo" src="./public/images/${places.find((place) => place.id === stay.id).image}" alt="${escapeHTML(stay.name)}住宿實景" loading="lazy">${photoCredit(places.find((place) => place.id === stay.id).imageCredit)}<span class="eyebrow">${stay.region === "kyoto" ? "KYOTO · 3 NIGHTS" : "OSAKA · 4 NIGHTS"}</span><h3>${stay.name}</h3><p class="stay-dates">${formatDate(stay.checkIn)} 入住 → ${formatDate(stay.checkOut)} 退房</p><p>${stay.address}</p><p>${stay.access}</p><p class="stay-hours">${stay.hours}</p><ul>${stay.notes.map((note) => `<li>${note}</li>`).join("")}</ul>${stay.office ? `<p class="stay-office">辦理入住的事務所：${stay.office}</p>` : ""}<div class="stay-links"><a href="${stay.mapUrl}" target="_blank" rel="noopener noreferrer">開啟提供的住宿地圖 ↗</a><a href="${stay.source}" target="_blank" rel="noopener noreferrer">住宿官方資訊 ↗</a>${stay.guide ? `<a href="${stay.guide}" target="_blank" rel="noopener noreferrer">入住通用指南 ↗</a>` : ""}</div></article>`).join("")}</div>`;
}

function renderFamilyFilter() {
  $("#family-filter").innerHTML = [{ id: "all", name: "全部旅伴" }, ...families]
    .map(
      (family) =>
        `<button data-family="${family.id}" class="${selectedFamily === family.id ? "selected" : ""}" aria-pressed="${selectedFamily === family.id}">${family.name}</button>`,
    )
    .join("");
}

function selectPlace(id, update = true) {
  const place = places.find((place) => place.id === id);
  if (!place) return;
  selectedPlace = id;
  selectedRoute = null;
  if (currentRegion !== "all" && currentRegion !== place.region)
    setRegion("all", false);
  $("#map-detail").innerHTML = `
    <div class="detail-visual ${place.image ? "has-photo" : ""}">${place.image ? `<img src="./public/images/${place.image}" alt="${escapeHTML(place.imageAlt || place.name + "實景照片")}" loading="lazy">` : `<svg viewBox="0 0 240 145" aria-hidden="true"><circle cx="120" cy="80" r="64" fill="#e0e5cc"/><use href="#art-${place.symbol}" x="68" y="20" width="104" height="104"/></svg>`}<span class="detail-region">${place.region === "kyoto" ? "京都 KYOTO" : "大阪 OSAKA"}</span><span class="detail-number">DAY ${String(place.day).padStart(2, "0")}</span></div>
    <div class="detail-body">${photoCredit(place.imageCredit)}<span class="eyebrow">${place.en}</span><h3>${place.name}</h3><p class="detail-subtitle">${place.subtitle}</p><div class="detail-meta"><div>${icon("calendar")}<span>${formatDate(days[place.day - 1].date)}<small>${statusName(place.status)}</small></span></div><div>${icon("clock")}<span>${place.time}<small>${place.duration}</small></span></div></div><p class="detail-description">${place.description}</p><div class="booking-status">${icon("info")}<span>${place.booking}</span></div>${
      place.stay
        ? `<div class="place-stay-notes">${stays
            .find((stay) => stay.id === place.stay)
            .notes.map((note) => `<p>${note}</p>`)
            .join("")}</div>`
        : ""
    }${place.tips ? `<ul class="place-tips">${place.tips.map((tip) => `<li>${tip}</li>`).join("")}</ul><div class="place-reference-links"><a href="${place.ticketSource}" target="_blank" rel="noopener noreferrer">官方購票資訊 ↗</a>${place.extraSource ? `<a href="${place.extraSource}" target="_blank" rel="noopener noreferrer">區域整理券說明 ↗</a>` : ""}</div>` : ""}${place.route ? `<button class="inline-link place-route-link" data-route="${place.route}">查看前往這裡的交通 ${icon("arrow")}</button>` : ""}<div class="detail-actions"><a class="button button-primary" href="${place.mapUrl || mapURL(place.query)}" target="_blank" rel="noopener noreferrer">在地圖中開啟 ${icon("external")}</a><button class="text-button" data-goto-day="${place.day}">看這天的行程 ${icon("arrow")}</button></div><a class="detail-source" href="${place.source}" target="_blank" rel="noopener noreferrer">官方景點資訊 ↗</a></div>`;
  markMapSelection();
  if (update) updateURL();
}

function routeContent(route, isDialog = false) {
  return `<div class="route-detail-body">${routePhoto(route)}<span class="route-kicker" style="--day-color: ${dayColor(route.day)}">${icon("train")} ${route.line}</span><h3 ${isDialog ? 'id="route-dialog-title"' : ""}>${route.name}</h3><p class="route-status">${statusName(route.status)}${route.family ? `・${familyName(route.family)}` : ""} · 班次／票券另確認</p><div class="route-stations"><strong>${route.from}</strong><span>↓ <em>${route.duration}</em></span><strong>${route.to}</strong></div><div class="route-date">${icon("calendar")} ${formatDate(days[route.day - 1].date)} · Day ${route.day}<br><span>${route.time} · 日本時間</span></div><ol class="route-steps">${route.steps.map((step) => `<li>${step}</li>`).join("")}</ol><p class="route-note">${icon("info")}${route.note}</p><a class="button button-primary" href="${directionsURL(route.queryFrom, route.queryTo)}" target="_blank" rel="noopener noreferrer">查詢實際交通 ${icon("external")}</a><a class="detail-source" href="${route.source}" target="_blank" rel="noopener noreferrer">官方交通資訊 ↗</a></div>`;
}

function selectRoute(id, modal = false, update = true) {
  const route = routes.find((route) => route.id === id);
  if (!route) return;
  selectedRoute = id;
  $("#map-detail").innerHTML = routeContent(route);
  markMapSelection();
  if (update) updateURL();
  if (modal) {
    $("#route-dialog-content").innerHTML = routeContent(route, true);
    $("#route-dialog").showModal();
  }
}

function markMapSelection() {
  document
    .querySelectorAll("[data-map-place], [data-map-route], [data-quick-place]")
    .forEach((el) => {
      const selected = el.dataset.mapRoute
        ? selectedRoute === el.dataset.mapRoute
        : !selectedRoute &&
          selectedPlace === (el.dataset.mapPlace || el.dataset.quickPlace);
      el.classList.toggle("is-selected", selected);
      el.setAttribute("aria-pressed", String(selected));
    });
}

function setRegion(region, choose = true) {
  currentRegion = region;
  document.querySelectorAll("[data-region]").forEach((button) => {
    const active = button.dataset.region === region;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll("[data-map-region]").forEach((el) => {
    el.classList.toggle(
      "map-muted",
      region !== "all" && el.dataset.mapRegion !== region,
    );
    document
      .querySelector(
        `.map-place-label[data-map-place="${el.dataset.mapPlace}"]`,
      )
      ?.classList.toggle(
        "map-muted",
        region !== "all" && el.dataset.mapRegion !== region,
      );
  });
  const visiblePlaces = places.filter(
    (place) => region === "all" || place.region === region,
  );
  $("#map-quick-links").innerHTML =
    `<span class="quick-label">想去這裡</span>${visiblePlaces.map((place) => `<button data-quick-place="${place.id}">${place.name}</button>`).join("")}`;
  if (choose && region !== "all") selectPlace(visiblePlaces[0].id);
  markMapSelection();
}

function renderDayTabs() {
  $("#day-tabs").innerHTML = days
    .map(
      (day, i) =>
        `<button class="day-tab${selectedDay === i + 1 ? " selected" : ""}" id="day-tab-${i + 1}" role="tab" aria-selected="${selectedDay === i + 1}" aria-controls="day-panel" tabindex="${selectedDay === i + 1 ? "0" : "-1"}" data-day="${i + 1}"><span>DAY ${String(i + 1).padStart(2, "0")}</span><strong>${day.date.slice(5).replace("-", ".")} <small>${["日", "一", "二", "三", "四", "五", "六"][new Date(day.date + "T00:00:00Z").getUTCDay()]}</small></strong><em>${day.region.split(" → ")[0]}</em></button>`,
    )
    .join("");
}

function renderDay() {
  renderDayTabs();
  renderFamilyFilter();
  const day = days[selectedDay - 1];
  $("#day-panel").setAttribute("aria-labelledby", `day-tab-${selectedDay}`);
  const events = visibleEvents(day);
  $("#day-panel").innerHTML = `
    <div class="day-intro"><div><span class="day-region">${icon("pin")}${day.region}</span><h3>${day.title}</h3><p>${day.theme}</p></div><div class="day-count"><span>${String(selectedDay).padStart(2, "0")}</span> / 08</div></div>
    ${day.split ? `<div class="split-day-banner">${icon("route")} 分組日・${selectedFamily === "all" ? "多多家去環球影城／木須龍木蘭家去海遊館" : familyName(selectedFamily) + "的行程"}</div>` : ""}
    <div class="day-content"><div class="timeline">${events
      .map(
        (event, i) => `
      <div class="timeline-row"><span class="timeline-time">${event.time}</span><span class="timeline-dot ${event.route ? "is-transit" : ""}">${icon(event.route ? "train" : event.flight ? "sun" : "pin")}</span>
      <div class="timeline-content"><div class="event-labels">${event.family ? `<span class="family-tag ${event.family}">${familyName(event.family)}</span>` : ""}<span class="event-status ${event.status || "proposal"}">${event.flight && event.status === "confirmed" ? "已提供時刻" : statusName(event.status)}</span></div><h4>${event.title}</h4><p>${event.text}</p>
      ${event.route ? `<button class="inline-link" data-route="${event.route}">查看交通指引 ${icon("arrow")}</button>` : event.place ? `<button class="inline-link" data-show-place="${event.place}">在插畫地圖看看 ${icon("arrow")}</button>` : ""}</div></div>`,
      )
      .join("")}</div>
    <div class="day-side"><div class="rain-card"><span>${icon("cloud")} 雨天也有好安排</span><p>${day.rain}</p></div><div class="day-side-note">${icon("info")}<p>${day.notice || "景點與遊玩時段為提案；住宿與跨城交通已另標已定安排，尚不代表票券或班次已預約。"}</p></div><button class="text-button" data-show-place="${day.split && selectedFamily === "mulan" ? "kaiyukan" : day.place}">看看這天的目的地 ${icon("arrow")}</button></div></div>`;
}

function setDay(number, focus = false) {
  if (number < 1 || number > days.length) return;
  selectedDay = number;
  renderDay();
  updateURL();
  if (focus) {
    $(`#day-tab-${number}`).focus();
    $(`#day-tab-${number}`).scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }
}

function renderTransport() {
  $("#transport-grid").innerHTML = routes
    .map(
      (route, i) =>
        `<button class="transport-card" data-route="${route.id}"><div class="transport-top"><span class="transport-icon" style="--day-color: ${dayColor(route.day)}">${icon("train")}</span><span>DAY ${String(route.day).padStart(2, "0")} · ${days[route.day - 1].date.slice(5).replace("-", ".")}</span><span class="transport-index">0${i + 1}</span></div><span class="transport-line">${route.line}</span><strong>${route.from} <span>→</span> ${route.to}</strong><span class="transport-bottom"><span>${icon("clock")} ${route.duration}</span><span class="transport-arrow">${icon("arrow")}</span></span></button>`,
    )
    .join("");
}

function renderChecklist() {
  $("#checklist").innerHTML = checklist
    .map(
      (item) =>
        `<label class="check-item"><input type="checkbox" data-check="${item.id}" ${checked.has(item.id) ? "checked" : ""}><span class="custom-check">${icon("check")}</span><span><strong>${item.title}</strong><small>${item.text}</small></span></label>`,
    )
    .join("");
  updateProgress();
}

function updateProgress() {
  $("#check-count").textContent =
    `${checked.size} / ${checklist.length} 項準備完成`;
  $("#check-progress").style.width =
    `${(checked.size / checklist.length) * 100}%`;
}

$("#illustrated-map").innerHTML = renderMap();
setRegion("all", false);
if (selectedRoute) selectRoute(selectedRoute, false, false);
else selectPlace(selectedPlace, false);
renderDay();
renderTransport();
renderChecklist();
renderTravelInfo();
const uniquePhotos = new Map(
  [...places, ...routes].map((item) => [item.image, item]),
);
$("#photo-credits-list").innerHTML = [...uniquePhotos.values()]
  .map(
    (item) =>
      `<li><strong>${escapeHTML(item.name)}</strong>${photoCredit(item.imageCredit)}</li>`,
  )
  .join("");

document.addEventListener("click", (event) => {
  const target = event.target.closest(
    "button, a, [data-map-place], [data-map-route], [data-map-family]",
  );
  if (!target) return;
  if (target.dataset.mapFamily) {
    $(".travel-disclosure").open = true;
    $("#travel-info").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (target.dataset.family) {
    selectedFamily = target.dataset.family;
    renderDay();
    updateURL();
    $(`[data-family="${selectedFamily}"]`).focus();
  }
  if (target.dataset.region) setRegion(target.dataset.region);
  if (target.dataset.mapPlace || target.dataset.quickPlace) {
    selectPlace(target.dataset.mapPlace || target.dataset.quickPlace);
    if (matchMedia("(max-width: 900px)").matches)
      $("#map-detail").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (target.dataset.mapRoute) {
    selectRoute(target.dataset.mapRoute);
    if (matchMedia("(max-width: 900px)").matches)
      $("#map-detail").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  if (target.dataset.route) selectRoute(target.dataset.route, true);
  if (target.dataset.day) setDay(Number(target.dataset.day), true);
  if (target.dataset.gotoDay) {
    setDay(Number(target.dataset.gotoDay));
    $("#itinerary").scrollIntoView({ behavior: "smooth" });
  }
  if (target.dataset.showPlace) {
    selectPlace(target.dataset.showPlace);
    $("#explore").scrollIntoView({ behavior: "smooth" });
  }
  if (target.hasAttribute("data-close-dialog"))
    target.closest("dialog").close();
  if (target.hasAttribute("data-share")) {
    const url = new URL(location.href);
    url.hash = selectedRoute ? "transport" : "explore";
    $("#share-url").value = url.toString();
    $("#local-share-note").textContent = [
      "localhost",
      "127.0.0.1",
      "0.0.0.0",
    ].includes(location.hostname)
      ? "目前是本機預覽。部署成公開網址後，旅伴就能從自己的手機或電腦開啟。"
      : "把這個網址傳給旅伴，就能開啟目前選取的景點或交通路線。";
    $("#share-dialog").showModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.target.matches(
      "[data-map-place][role=button], [data-map-route][role=button], [data-map-family][role=button]",
    ) &&
    ["Enter", " "].includes(event.key)
  ) {
    event.preventDefault();
    event.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
  if (event.target.matches("[data-day]")) {
    let next;
    if (event.key === "ArrowRight") next = (selectedDay % days.length) + 1;
    if (event.key === "ArrowLeft")
      next = ((selectedDay + days.length - 2) % days.length) + 1;
    if (event.key === "Home") next = 1;
    if (event.key === "End") next = days.length;
    if (next) {
      event.preventDefault();
      setDay(next, true);
    }
  }
});

$("#checklist").addEventListener("change", (event) => {
  const id = event.target.dataset.check;
  if (!id) return;
  event.target.checked ? checked.add(id) : checked.delete(id);
  updateProgress();
  try {
    localStorage.setItem("kansai-2027-checks", JSON.stringify([...checked]));
  } catch {
    toast("這個瀏覽器無法儲存勾選；關閉頁面後可能不會保留。");
  }
});

$("#copy-link").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("#share-url").value);
    toast("旅帖連結已複製");
    $("#copy-link").textContent = "已複製 ✓";
    setTimeout(() => {
      $("#copy-link").textContent = "複製連結";
    }, 2500);
  } catch {
    $("#share-url").focus();
    $("#share-url").select();
    toast("請長按或使用複製快捷鍵，複製已選取的連結。");
  }
});

$("#download-calendar").addEventListener("click", () => {
  const url = URL.createObjectURL(
    new Blob(
      [
        makeCalendar(
          days.map((day) => ({ ...day, events: visibleEvents(day) })),
        ),
      ],
      { type: "text/calendar;charset=utf-8" },
    ),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "京都大阪-2027-行程提案.ics";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("已下載目前家庭篩選的 8 天行程，可匯入行事曆");
});

document.querySelectorAll("dialog").forEach((dialog) =>
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom)
    )
      dialog.close();
  }),
);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting)
        document
          .querySelectorAll(".nav-link")
          .forEach((link) =>
            link.classList.toggle(
              "active",
              link.hash === `#${entry.target.id}`,
            ),
          );
    });
  },
  { rootMargin: "-15% 0px -60% 0px", threshold: 0 },
);
["explore", "itinerary", "transport", "prepare"].forEach((id) =>
  observer.observe(document.getElementById(id)),
);

$("#map-zoom").addEventListener("click", () => {
  const zoomed = $(".map-scroll").classList.toggle("is-zoomed");
  $("#map-zoom").setAttribute("aria-pressed", String(zoomed));
  $("#map-zoom").setAttribute(
    "aria-label",
    zoomed ? "顯示完整插畫地圖" : "放大插畫地圖",
  );
  $("#map-zoom").textContent = zoomed ? "－ 地圖總覽" : "＋ 放大探索";
  if (!zoomed) $(".map-scroll").scrollLeft = 0;
});
