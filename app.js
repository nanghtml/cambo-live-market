/* =========================================
   CAMBO LIVE MARKET v3.0
   Interactive Exchange & Country SVG Flags
========================================= */

const API_BASE = "https://cambo-live-market.vercel.app";
const API_ENDPOINT = "/api/market";
const AUTO_REFRESH_MS = 5 * 60 * 1000;

let currentLang = "km";
let currentPage = "dashboard";
let marketData = null;
let isLoading = false;

// Exchange State (Interactive Input)
let exchangeAmount = 100;
let fromCurrency = "USD";
let toCurrency = "KHR";

const $ = selector => document.querySelector(selector);

/* =========================================
   CUSTOM SVG COUNTRY FLAGS & ICONS
========================================= */
const COUNTRY_FLAGS = {
  KHR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#032EA1"/><rect y="6" width="36" height="12" fill="#E00025"/><path d="M13 15h10v1.5H13zm1-2h8v2h-8zm1.5-2.5h5V13h-5zm2-2h1v2h-1z" fill="#FFF"/></svg>`,
  USD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#B22234"/><path d="M0 3.7h36M0 7.4h36M0 11.1h36M0 14.8h36M0 18.5h36M0 22.2h36" stroke="#FFF" stroke-width="1.8"/><rect width="15" height="13" fill="#3C3B6E"/></svg>`,
  EUR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#003399"/><circle cx="18" cy="12" r="6" fill="none" stroke="#FFCC00" stroke-width="1.8" stroke-dasharray="1.5 2.4"/></svg>`,
  THB: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#A51931"/><rect y="4" width="36" height="16" fill="#F4F5F8"/><rect y="8" width="36" height="8" fill="#2D2A4A"/></svg>`,
  VND: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DA251D"/><polygon points="18,6 19.8,11.2 25.3,11.2 20.8,14.4 22.5,19.6 18,16.4 13.5,19.6 15.2,14.4 10.7,11.2 16.2,11.2" fill="#FFFF00"/></svg>`,
  CNY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DE2910"/><polygon points="7,4 8.2,7.6 12,7.6 8.9,9.8 10.1,13.4 7,11.2 3.9,13.4 5.1,9.8 2,7.6 5.8,7.6" fill="#FFDE00"/></svg>`,
  JPY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFFFFF"/><circle cx="18" cy="12" r="5.5" fill="#BC002D"/></svg>`,
  KRW: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFFFFF"/><circle cx="18" cy="12" r="5.5" fill="#CD2E3A"/><path d="M12.5 12a5.5 5.5 0 0 0 11 0a2.75 2.75 0 0 1-5.5 0a2.75 2.75 0 0 0-5.5 0z" fill="#0047A0"/></svg>`,
  SGD: `<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#EF3340"/><rect y="12" width="36" height="12" fill="#FFFFFF"/><circle cx="10" cy="6" r="3.5" fill="#FFFFFF"/><circle cx="11.4" cy="6" r="3.2" fill="#EF3340"/></svg>`,
  MYR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#CC0001"/><path d="M0 3.4h36M0 6.8h36M0 10.2h36M0 13.6h36M0 17h36M0 20.4h36" stroke="#FFF" stroke-width="1.7"/><rect width="18" height="13.6" fill="#010066"/><circle cx="8" cy="6.8" r="3.6" fill="#FFCC00"/><circle cx="9.2" cy="6.8" r="3" fill="#010066"/></svg>`,
  GBP: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><path d="M0 0L36 24M36 0L0 24" stroke="#FFF" stroke-width="4"/><path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" stroke-width="2"/><path d="M18 0v24M0 12h36" stroke="#FFF" stroke-width="6"/><path d="M18 0v24M0 12h36" stroke="#C8102E" stroke-width="3.5"/></svg>`,
  AUD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#00008B"/><rect width="16" height="11" fill="#012169"/><path d="M8 0v11M0 5.5h16" stroke="#FFF" stroke-width="2.5"/><path d="M8 0v11M0 5.5h16" stroke="#C8102E" stroke-width="1.5"/><circle cx="27" cy="7" r="1.3" fill="#FFF"/><circle cx="24" cy="14" r="1.3" fill="#FFF"/><circle cx="30" cy="14" r="1.3" fill="#FFF"/><circle cx="27" cy="19" r="1.3" fill="#FFF"/></svg>`,
  CAD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FF0000"/><rect x="9" width="18" height="24" fill="#FFFFFF"/><polygon points="18,6 20,11 23,11 20.5,13.5 21.5,17 18,15 14.5,17 15.5,13.5 13,11 16,11" fill="#FF0000"/></svg>`,
  CHF: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#D52B1E"/><rect x="16" y="5" width="4" height="14" fill="#FFF"/><rect x="11" y="10" width="14" height="4" fill="#FFF"/></svg>`,
  DEFAULT: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#1e293b"/><circle cx="18" cy="12" r="6" fill="none" stroke="#38bdf8" stroke-width="1.8"/><line x1="12" y1="12" x2="24" y2="12" stroke="#38bdf8" stroke-width="1.5"/></svg>`
};

const CURRENCY_NAMES = {
  km: {
    KHR: "ប្រាក់រៀលកម្ពុជា",
    USD: "ដុល្លារអាមេរិក",
    EUR: "អឺរ៉ូ (សហភាពអឺរ៉ុប)",
    THB: "បាតថៃ",
    VND: "ដុងវៀតណាម",
    CNY: "យន់ចិន",
    JPY: "យ៉េនជប៉ុន",
    KRW: "វ៉ុនកូរ៉េខាងត្បូង",
    SGD: "ដុល្លារសិង្ហបុរី",
    MYR: "រីងហ្គីតម៉ាឡេស៊ី",
    GBP: "ផោនអង់គ្លេស",
    AUD: "ដុល្លារអូស្ត្រាលី",
    CAD: "ដុល្លារកាណាដា",
    CHF: "ហ្វ្រង់ស្វីស"
  },
  en: {
    KHR: "Cambodian Riel",
    USD: "US Dollar",
    EUR: "Euro",
    THB: "Thai Baht",
    VND: "Vietnamese Dong",
    CNY: "Chinese Yuan",
    JPY: "Japanese Yen",
    KRW: "South Korean Won",
    SGD: "Singapore Dollar",
    MYR: "Malaysian Ringgit",
    GBP: "British Pound",
    AUD: "Australian Dollar",
    CAD: "Canadian Dollar",
    CHF: "Swiss Franc"
  }
};

const ICONS = {
  dollar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  gold: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 19 21 12 17 5 21 12 2"/></svg>`,
  oil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  fuel: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 22V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M15 10h2a2 2 0 0 1 2 2v5a2 2 0 0 0 4 0V9l-3-3"/><line x1="3" y1="22" x2="15" y2="22"/></svg>`,
  swap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  arrowRight: `<svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`
};

function getFlagSVG(code) {
  const c = String(code || "").toUpperCase();
  return `<span class="flag-icon">${COUNTRY_FLAGS[c] || COUNTRY_FLAGS.DEFAULT}</span>`;
}

function getCurrencyName(code) {
  const c = String(code || "").toUpperCase();
  return CURRENCY_NAMES[currentLang]?.[c] || c;
}

/* =========================================
   TRANSLATIONS
========================================= */
const translations = {
  km: {
    dashboard: "ផ្ទាំងគ្រប់គ្រង",
    exchange: "អត្រាប្ដូរប្រាក់",
    gold: "តម្លៃមាស",
    oil: "តម្លៃប្រេង",
    charts: "សង្ខេបទីផ្សារ",
    marketStatus: "ប្រព័ន្ធដំណើរការធម្មតា",
    overview: "ទីផ្សារហិរញ្ញវត្ថុថ្ងៃនេះ",
    overviewDesc: "តាមដានអត្រាប្ដូរប្រាក់ តម្លៃមាស និងប្រេងឥន្ធនៈក្នុងស្រុក និងអន្តរជាតិ",
    marketOverview: "ទិដ្ឋភាពទូទៅនៃទីផ្សារ",
    loading: "កំពុងទាញយកទិន្នន័យ...",
    updated: "អាប់ដេតចុងក្រោយ",
    error: "មិនអាចភ្ជាប់ទៅ Server បានទេ",
    currencyTitle: "អត្រាប្ដូរប្រាក់ & កម្មវិធីគណនា",
    currencyDesc: "វាយបញ្ចូលចំនួនទឹកប្រាក់ខាងក្រោម ដើម្បីប្ដូរ និងមើលតម្លៃគ្រប់ប្រទេសភ្លាមៗ",
    enterAmount: "វាយចំនួនទឹកប្រាក់ត្រូវប្ដូរ",
    fromCurrency: "ពីរូបិយប័ណ្ណ",
    toCurrency: "ទៅរូបិយប័ណ្ណ",
    convertedResult: "លទ្ធផលប្ដូរប្រាក់",
    cambodiaRates: "អត្រាប្ដូរប្រាក់ធៀបនឹងប្រាក់រៀល (KHR)",
    intlRates: "អត្រាប្ដូរប្រាក់អន្តរជាតិ (ធៀបនឹង USD)",
    colCurrency: "រូបិយប័ណ្ណ / ប្រទេស",
    colUnitRate: "អត្រា 1 ឯកតា",
    colConvertedTotal: "តម្លៃសរុបតាមចំនួនវាយបញ្ចូល",
    colSource: "ប្រភព",
    goldTitle: "ទីផ្សារមាស",
    goldDesc: "តម្លៃមាសអន្តរជាតិ និងតម្លៃគណនាយោងតាមខ្នាតកម្ពុជា",
    oilTitle: "ទីផ្សារប្រេងឥន្ធនៈ",
    oilDesc: "តម្លៃប្រេងឆៅពិភពលោក និងតម្លៃលក់រាយនៅកម្ពុជា",
    live: "បន្តផ្ទាល់",
    stale: "ទិន្នន័យចាស់",
    derived: "តម្លៃគណនាយោង",
    notConnected: "មិនទាន់ភ្ជាប់",
    unavailableStatus: "មិនមានទិន្នន័យ",
    noData: "មិនទាន់មានទិន្នន័យ",
    goldPurity: "ប្រភេទមាស",
    usdPerGram: "USD / ក្រាម",
    khrPerGram: "KHR / ក្រាម",
    perHun: "តម្លៃ / ហ៊ុន",
    perChi: "តម្លៃ / ជី",
    perDamlung: "តម្លៃ / ដំឡឹង",
    unitGuide: "ខ្នាតរង្វាស់មាសនៅកម្ពុជា",
    gramUnit: "1 ក្រាម (Gram)",
    hunUnit: "1 ហ៊ុន = 0.375 ក្រាម",
    chiUnit: "1 ជី = 3.75 ក្រាម",
    damlungUnit: "1 ដំឡឹង = 37.5 ក្រាម",
    localOfficial: "អត្រាផ្លូវការធនាគារជាតិ (NBC)",
    noOfficialRate: "មិនទាន់មានទិន្នន័យអត្រាផ្លូវការ NBC",
    noLocalFuel: "មិនទាន់មានទិន្នន័យតម្លៃប្រេងក្នុងស្រុក",
    dataStatus: "ស្ថានភាពប្រភពទិន្នន័យ"
  },
  en: {
    dashboard: "Dashboard",
    exchange: "Exchange Rates",
    gold: "Gold Market",
    oil: "Oil & Fuel",
    charts: "Market Summary",
    marketStatus: "System Online",
    overview: "Today's Financial Market",
    overviewDesc: "Track Cambodia and international currency, gold, and fuel markets",
    marketOverview: "Market Overview",
    loading: "Fetching market data...",
    updated: "Last updated",
    error: "Unable to connect to server",
    currencyTitle: "Exchange Rates & Live Converter",
    currencyDesc: "Enter an amount below to instantly convert across all currencies",
    enterAmount: "Amount to Convert",
    fromCurrency: "From Currency",
    toCurrency: "To Currency",
    convertedResult: "Converted Result",
    cambodiaRates: "Exchange Rates in Khmer Riel (KHR)",
    intlRates: "International Rates (vs USD)",
    colCurrency: "Currency / Country",
    colUnitRate: "1 Unit Rate",
    colConvertedTotal: "Converted Total",
    colSource: "Source",
    goldTitle: "Gold Market",
    goldDesc: "Global spot gold and Cambodian gold weight reference prices",
    oilTitle: "Oil & Fuel Market",
    oilDesc: "Global crude benchmarks and Cambodia retail fuel prices",
    live: "Live",
    stale: "Stale",
    derived: "Calculated",
    notConnected: "Not connected",
    unavailableStatus: "Unavailable",
    noData: "No data available",
    goldPurity: "Gold Purity",
    usdPerGram: "USD / Gram",
    khrPerGram: "KHR / Gram",
    perHun: "Price / Hun",
    perChi: "Price / Chi",
    perDamlung: "Price / Damlung",
    unitGuide: "Cambodian Gold Unit Guide",
    gramUnit: "1 Gram",
    hunUnit: "1 Hun = 0.375 Gram",
    chiUnit: "1 Chi = 3.75 Grams",
    damlungUnit: "1 Damlung = 37.5 Grams",
    localOfficial: "NBC Official Reference Rate",
    noOfficialRate: "Official NBC rate not connected yet",
    noLocalFuel: "Local retail fuel data not available",
    dataStatus: "Data Feed Status"
  }
};

function t(key) {
  return translations[currentLang]?.[key] || key;
}

function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined || value === "" || !Number.isFinite(Number(value))) {
    return "--";
  }
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function formatDate(value = new Date()) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return date.toLocaleString(currentLang === "km" ? "km-KH" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function setText(selector, value) {
  const el = $(selector);
  if (el) el.textContent = value;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function hasValue(value) {
  return value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
}

function getStatusLabel(status) {
  const map = {
    live: t("live"),
    stale: t("stale"),
    derived: t("derived"),
    not_connected: t("notConnected"),
    unavailable: t("unavailableStatus")
  };
  return map[status] || t("unavailableStatus");
}

function getStatusClass(status) {
  if (status === "live") return "status-live";
  if (status === "stale" || status === "derived") return "status-stale";
  return "status-offline";
}

function statusBadge(status) {
  return `<span class="status-badge ${getStatusClass(status)}">${escapeHTML(getStatusLabel(status))}</span>`;
}

/* =========================================
   CLOCK, LANGUAGE & NAVIGATION
========================================= */
function updateClock() {
  setText("#currentDate", formatDate(new Date()));
}
updateClock();
setInterval(updateClock, 60000);

function changeLanguage(lang) {
  if (!translations[lang]) return;
  currentLang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  setText("#pageTitle", t(currentPage));
  renderCurrentPage();
}

$("#languageSelect")?.addEventListener("change", e => changeLanguage(e.target.value));

const sidebar = $("#sidebar");
const overlay = $("#sidebarOverlay");

function toggleSidebar(open) {
  sidebar?.classList.toggle("open", open);
  overlay?.classList.toggle("active", open);
}

$("#menuBtn")?.addEventListener("click", () => toggleSidebar(true));
overlay?.addEventListener("click", () => toggleSidebar(false));

function navigateTo(page) {
  if (!translations[currentLang][page]) return;
  currentPage = page;
  document.querySelectorAll(".nav-item, .bottom-nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === page);
  });
  setText("#pageTitle", t(page));
  toggleSidebar(false);
  renderCurrentPage();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", e => {
  const target = e.target.closest("[data-page]");
  if (target) {
    navigateTo(target.dataset.page);
  }
});

/* =========================================
   API FETCHING
========================================= */
async function loadMarketData() {
  if (isLoading) return;
  isLoading = true;
  const refreshBtn = $("#refreshBtn");
  refreshBtn?.classList.add("loading");

  try {
    const url = `${API_BASE}${API_ENDPOINT}?_=${Date.now()}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || !data.success) throw new Error("Invalid response");

    marketData = data;
    renderCurrentPage();
  } catch (err) {
    console.error("API Error:", err);
  } finally {
    isLoading = false;
    refreshBtn?.classList.remove("loading");
  }
}

$("#refreshBtn")?.addEventListener("click", loadMarketData);
setInterval(() => {
  if (!document.hidden) loadMarketData();
}, AUTO_REFRESH_MS);

/* =========================================
   COMPONENTS
========================================= */
function metricCard({ iconSvg, iconClass, titleHtml, value, unit, tag, status, source }) {
  const decimals = unit === "៛" ? 0 : 2;
  let displayVal = "--";
  if (hasValue(value)) {
    displayVal = unit === "$" ? `$${formatNumber(value, decimals)}` : `${formatNumber(value, decimals)} ${unit}`;
  }

  return `
    <article class="market-card">
      <div class="card-top">
        <div class="asset-icon ${iconClass}">${iconSvg}</div>
        <span class="asset-tag">${escapeHTML(tag)}</span>
      </div>
      <div class="card-title">${titleHtml}</div>
      <div class="card-value">${displayVal}</div>
      <div class="card-footer">
        ${statusBadge(status)}
        <span class="source-tag">${escapeHTML(source || "--")}</span>
      </div>
    </article>
  `;
}

/* =========================================
   PAGE 1: DASHBOARD
========================================= */
function dashboardTemplate() {
  const exchange = marketData?.exchange || {};
  const gold = marketData?.gold || {};
  const oil = marketData?.oil || {};
  const statuses = marketData?.sourceStatus || {};

  const updatedText = marketData?.updatedAt
    ? `${t("updated")}: ${formatDate(marketData.updatedAt)}`
    : t("loading");

  return `
    <div class="hero-banner">
      <div>
        <span class="eyebrow">CAMBODIA & GLOBAL MARKETS</span>
        <h2>${t("overview")}</h2>
        <p>${t("overviewDesc")}</p>
      </div>
      <div class="update-pill">${updatedText}</div>
    </div>

    <div class="section-header">
      <div><h3>${t("marketOverview")}</h3></div>
    </div>

    <div class="market-grid">
      ${metricCard({
        iconSvg: ICONS.dollar,
        iconClass: "icon-blue",
        titleHtml: `${getFlagSVG("USD")} <span>USD / KHR</span>`,
        value: exchange.usdKhr,
        unit: "៛",
        tag: "FOREX",
        status: exchange.status,
        source: exchange.source
      })}

      ${metricCard({
        iconSvg: ICONS.gold,
        iconClass: "icon-gold",
        titleHtml: `<span>GOLD / OZ</span>`,
        value: gold.spotUsd,
        unit: "$",
        tag: "XAU",
        status: gold.status,
        source: gold.source
      })}

      ${metricCard({
        iconSvg: ICONS.oil,
        iconClass: "icon-orange",
        titleHtml: `<span>BRENT CRUDE</span>`,
        value: oil.brentUsd,
        unit: "$",
        tag: "OIL",
        status: oil.status,
        source: oil.sources?.international
      })}

      ${metricCard({
        iconSvg: ICONS.fuel,
        iconClass: "icon-green",
        titleHtml: `${getFlagSVG("KHR")} <span>សាំងក្នុងស្រុក</span>`,
        value: oil.localGasolineKhr,
        unit: "៛",
        tag: "MOC",
        status: oil.localStatus,
        source: oil.fuelSource || oil.sources?.local
      })}
    </div>

    <div class="section-header">
      <div><h3>មុខងារសំខាន់ៗ</h3></div>
    </div>

    <div class="category-grid">
      <div class="category-card" data-page="exchange">
        <div class="asset-icon icon-blue">${ICONS.swap}</div>
        <div>
          <h4>${t("exchange")}</h4>
          <p>${t("currencyDesc")}</p>
        </div>
        ${ICONS.arrowRight}
      </div>

      <div class="category-card" data-page="gold">
        <div class="asset-icon icon-gold">${ICONS.gold}</div>
        <div>
          <h4>${t("gold")}</h4>
          <p>${t("goldDesc")}</p>
        </div>
        ${ICONS.arrowRight}
      </div>

      <div class="category-card" data-page="oil">
        <div class="asset-icon icon-orange">${ICONS.oil}</div>
        <div>
          <h4>${t("oil")}</h4>
          <p>${t("oilDesc")}</p>
        </div>
        ${ICONS.arrowRight}
      </div>

      <div class="category-card" data-page="charts">
        <div class="asset-icon icon-green">${ICONS.dollar}</div>
        <div>
          <h4>${t("dataStatus")}</h4>
          <p>NBC • XAU/USD • Brent • MOC</p>
        </div>
        ${ICONS.arrowRight}
      </div>
    </div>
  `;
}

/* =========================================
   PAGE 2: INTERACTIVE EXCHANGE RATES + SVG FLAGS
========================================= */
function getAllRatesMap() {
  const rates = { ...(marketData?.exchange?.converterRates || {}) };
  if (!rates.USD) rates.USD = 1;
  if (!rates.KHR && hasValue(marketData?.exchange?.usdKhr)) {
    rates.KHR = Number(marketData.exchange.usdKhr);
  }
  return rates;
}

function convertValue(amount, from, to, ratesMap) {
  const fromR = Number(ratesMap[from]);
  const toR = Number(ratesMap[to]);
  if (!Number.isFinite(amount) || !Number.isFinite(fromR) || !Number.isFinite(toR) || fromR <= 0) {
    return null;
  }
  return (amount * toR) / fromR;
}

function exchangeTemplate() {
  const exchange = marketData?.exchange || {};
  const ratesMap = getAllRatesMap();
  const currencies = Object.keys(ratesMap);

  if (!currencies.includes(fromCurrency) && currencies.length) fromCurrency = currencies[0];
  if (!currencies.includes(toCurrency) && currencies.length) toCurrency = currencies.includes("KHR") ? "KHR" : currencies[0];

  const optionsFrom = currencies.map(c =>
    `<option value="${c}" ${c === fromCurrency ? "selected" : ""}>${c} - ${getCurrencyName(c)}</option>`
  ).join("");

  const optionsTo = currencies.map(c =>
    `<option value="${c}" ${c === toCurrency ? "selected" : ""}>${c} - ${getCurrencyName(c)}</option>`
  ).join("");

  const localRates = exchange.rates || [];
  const intlRates = exchange.international || [];
  const official = exchange.localOfficial || {};

  // Build Local KHR Table rows (with live dynamic calculation based on typed amount)
  const khrList = [
    { currency: "USD", rateKhr: exchange.usdKhr, source: exchange.source || "Market" },
    ...localRates.filter(r => r.currency !== "KHR" && r.currency !== "USD")
  ];

  return `
    <div class="hero-banner">
      <div>
        <span class="eyebrow">LIVE CURRENCY EXCHANGE</span>
        <h2>${t("currencyTitle")}</h2>
        <p>${t("currencyDesc")}</p>
      </div>
    </div>

    <!-- INTERACTIVE CONVERTER BOX -->
    <div class="converter-panel">
      <div class="converter-grid">
        <div class="input-group">
          <label for="exAmountInput">${t("enterAmount")}</label>
          <input id="exAmountInput" class="amount-input" type="number" min="0" step="any" value="${exchangeAmount}" placeholder="0.00">
        </div>

        <div class="input-group">
          <label for="exFromSelect">${t("fromCurrency")}</label>
          <select id="exFromSelect" class="currency-select">${optionsFrom}</select>
        </div>

        <button type="button" id="exSwapBtn" class="swap-btn" aria-label="Swap">
          ${ICONS.swap}
        </button>

        <div class="input-group">
          <label for="exToSelect">${t("toCurrency")}</label>
          <select id="exToSelect" class="currency-select">${optionsTo}</select>
        </div>
      </div>

      <div class="quick-amounts">
        <button type="button" class="quick-chip" data-amt="1">1</button>
        <button type="button" class="quick-chip" data-amt="10">10</button>
        <button type="button" class="quick-chip" data-amt="100">100</button>
        <button type="button" class="quick-chip" data-amt="1000">1,000</button>
        <button type="button" class="quick-chip" data-amt="10000">10,000</button>
        <button type="button" class="quick-chip" data-amt="100000">100,000</button>
      </div>

      <div class="converter-output-banner">
        <div class="converted-main" id="converterFlagBox">
          ${getFlagSVG(toCurrency)}
          <div>
            <div style="font-size:12px;color:var(--text-secondary)" id="converterFormula">--</div>
            <div class="converted-value" id="converterResultText">--</div>
          </div>
        </div>
        ${statusBadge(exchange.status || "live")}
      </div>
    </div>

    <!-- LOCAL KHR RATES TABLE (AUTO-CALCULATES WITH TYPED AMOUNT) -->
    <div class="section-header">
      <div>
        <h3>${t("cambodiaRates")}</h3>
        <p id="khrTableSubtitle">គណនាតាមចំនួនទឹកប្រាក់ដែលបានវាយបញ្ចូលខាងលើ</p>
      </div>
    </div>

    <div class="table-card">
      <div class="table-responsive">
        <table class="market-table">
          <thead>
            <tr>
              <th>${t("colCurrency")}</th>
              <th>${t("colUnitRate")} (KHR)</th>
              <th id="dynamicKhrHeader">${t("colConvertedTotal")} (KHR)</th>
              <th>${t("colSource")}</th>
            </tr>
          </thead>
          <tbody id="khrRatesBody">
            ${khrList.length ? khrList.map(item => `
              <tr data-curr="${escapeHTML(item.currency)}" data-khr="${item.rateKhr}">
                <td>
                  <div class="currency-cell">
                    ${getFlagSVG(item.currency)}
                    <div>
                      <div class="currency-code">${escapeHTML(item.currency)}</div>
                      <div class="currency-name">${escapeHTML(getCurrencyName(item.currency))}</div>
                    </div>
                  </div>
                </td>
                <td class="mono-num">${hasValue(item.rateKhr) ? `${formatNumber(item.rateKhr, 2)} ៛` : "--"}</td>
                <td class="highlight-num dynamic-khr-cell">--</td>
                <td><span class="source-tag">${escapeHTML(item.source || "--")}</span></td>
              </tr>
            `).join("") : `<tr><td colspan="4" style="color:var(--text-secondary)">${t("noData")}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <!-- INTERNATIONAL RATES TABLE -->
    <div class="section-header">
      <div><h3>${t("intlRates")}</h3></div>
    </div>

    <div class="table-card">
      <div class="table-responsive">
        <table class="market-table">
          <thead>
            <tr>
              <th>${t("colCurrency")}</th>
              <th>1 USD =</th>
              <th id="dynamicIntlHeader">${t("colConvertedTotal")}</th>
              <th>${t("colSource")}</th>
            </tr>
          </thead>
          <tbody id="intlRatesBody">
            ${intlRates.length ? intlRates.map(item => `
              <tr data-curr="${escapeHTML(item.currency)}" data-usd="${item.rateUsd}">
                <td>
                  <div class="currency-cell">
                    ${getFlagSVG(item.currency)}
                    <div>
                      <div class="currency-code">${escapeHTML(item.currency)}</div>
                      <div class="currency-name">${escapeHTML(getCurrencyName(item.currency))}</div>
                    </div>
                  </div>
                </td>
                <td class="mono-num">${hasValue(item.rateUsd) ? formatNumber(item.rateUsd, 4) : "--"}</td>
                <td class="highlight-num dynamic-intl-cell">--</td>
                <td><span class="source-tag">${escapeHTML(item.source || "--")}</span></td>
              </tr>
            `).join("") : `<tr><td colspan="4" style="color:var(--text-secondary)">${t("noData")}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <!-- NBC OFFICIAL -->
    <div class="market-card">
      <div class="card-footer" style="border-top:none;padding-top:0">
        <div style="display:flex;align-items:center;gap:8px">
          ${getFlagSVG("KHR")}
          <strong>${t("localOfficial")}</strong>
        </div>
        ${statusBadge(official.status)}
      </div>
      <div class="card-value" style="margin-top:12px">
        ${hasValue(official.value) ? `${formatNumber(official.value, 2)} ៛` : "--"}
      </div>
      <p style="font-size:12.5px;color:var(--text-secondary)">${escapeHTML(official.note || t("noOfficialRate"))}</p>
    </div>
  `;
}

function updateExchangeCalculations() {
  const inputEl = $("#exAmountInput");
  const fromEl = $("#exFromSelect");
  const toEl = $("#exToSelect");
  if (!inputEl || !fromEl || !toEl) return;

  exchangeAmount = Number(inputEl.value);
  fromCurrency = fromEl.value;
  toCurrency = toEl.value;

  const ratesMap = getAllRatesMap();
  const converted = convertValue(exchangeAmount, fromCurrency, toCurrency, ratesMap);
  const unitRate = convertValue(1, fromCurrency, toCurrency, ratesMap);

  const flagBox = $("#converterFlagBox");
  if (flagBox) {
    const flagSpan = flagBox.querySelector(".flag-icon");
    if (flagSpan) flagSpan.outerHTML = getFlagSVG(toCurrency);
  }

  if (converted !== null && exchangeAmount >= 0) {
    const decimals = toCurrency === "KHR" || toCurrency === "VND" || toCurrency === "KRW" ? 0 : 2;
    setText("#converterResultText", `${formatNumber(converted, decimals)} ${toCurrency}`);
    setText("#converterFormula", `1 ${fromCurrency} = ${formatNumber(unitRate, 4)} ${toCurrency}`);
  } else {
    setText("#converterResultText", "--");
    setText("#converterFormula", t("noData"));
  }

  // Update dynamic converted columns in tables
  const validAmt = Number.isFinite(exchangeAmount) && exchangeAmount >= 0 ? exchangeAmount : 0;

  document.querySelectorAll("#khrRatesBody tr[data-khr]").forEach(row => {
    const rateKhr = Number(row.dataset.khr);
    const cell = row.querySelector(".dynamic-khr-cell");
    if (cell) {
      cell.textContent = Number.isFinite(rateKhr) ? `${formatNumber(validAmt * rateKhr, 0)} ៛` : "--";
    }
  });

  document.querySelectorAll("#intlRatesBody tr[data-curr]").forEach(row => {
    const targetCurr = row.dataset.curr;
    const cell = row.querySelector(".dynamic-intl-cell");
    if (cell) {
      const val = convertValue(validAmt, fromCurrency, targetCurr, ratesMap);
      cell.textContent = val !== null ? `${formatNumber(val, 2)} ${targetCurr}` : "--";
    }
  });
}

function attachExchangeEvents() {
  $("#exAmountInput")?.addEventListener("input", updateExchangeCalculations);
  $("#exFromSelect")?.addEventListener("change", updateExchangeCalculations);
  $("#exToSelect")?.addEventListener("change", updateExchangeCalculations);

  $("#exSwapBtn")?.addEventListener("click", () => {
    const temp = fromCurrency;
    fromCurrency = toCurrency;
    toCurrency = temp;
    if ($("#exFromSelect")) $("#exFromSelect").value = fromCurrency;
    if ($("#exToSelect")) $("#exToSelect").value = toCurrency;
    updateExchangeCalculations();
  });

  document.querySelectorAll(".quick-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      const amt = Number(btn.dataset.amt);
      if ($("#exAmountInput")) {
        $("#exAmountInput").value = amt;
        updateExchangeCalculations();
      }
    });
  });

  updateExchangeCalculations();
}

/* =========================================
   PAGE 3: GOLD MARKET
========================================= */
function goldTemplate() {
  const gold = marketData?.gold || {};
  const local = Array.isArray(gold.local) ? gold.local : [];

  return `
    <div class="hero-banner">
      <div>
        <span class="eyebrow">PRECIOUS METALS</span>
        <h2>${t("goldTitle")}</h2>
        <p>${t("goldDesc")}</p>
      </div>
    </div>

    <div class="market-grid">
      ${metricCard({
        iconSvg: ICONS.gold,
        iconClass: "icon-gold",
        titleHtml: `<span>SPOT GOLD / OZ</span>`,
        value: gold.spotUsd,
        unit: "$",
        tag: "GLOBAL",
        status: gold.status,
        source: gold.source
      })}
      ${metricCard({
        iconSvg: ICONS.gold,
        iconClass: "icon-gold",
        titleHtml: `<span>GOLD / GRAM (USD)</span>`,
        value: gold.gramUsd,
        unit: "$",
        tag: "1G",
        status: gold.status,
        source: gold.source
      })}
      ${metricCard({
        iconSvg: ICONS.dollar,
        iconClass: "icon-green",
        titleHtml: `${getFlagSVG("KHR")} <span>មាសសុទ្ធ / ក្រាម</span>`,
        value: gold.gramKhr,
        unit: "៛",
        tag: "KHR",
        status: gold.status,
        source: gold.source
      })}
    </div>

    <div class="section-header">
      <div><h3>តារាងតម្លៃមាសតាមខ្នាតកម្ពុជា</h3></div>
      ${statusBadge(gold.localStatus)}
    </div>

    <div class="table-card">
      <div class="table-responsive">
        <table class="market-table">
          <thead>
            <tr>
              <th>${t("goldPurity")}</th>
              <th>${t("usdPerGram")}</th>
              <th>${t("khrPerGram")}</th>
              <th>${t("perHun")}</th>
              <th>${t("perChi")}</th>
              <th>${t("perDamlung")}</th>
            </tr>
          </thead>
          <tbody>
            ${local.length ? local.map(item => `
              <tr>
                <td><strong>${escapeHTML(item.khmer || item.name || "--")}</strong></td>
                <td class="mono-num">$${formatNumber(item.usdPerGram, 2)}</td>
                <td class="mono-num">${formatNumber(item.khrPerGram, 0)} ៛</td>
                <td class="mono-num">${formatNumber(item.khrPerHun, 0)} ៛</td>
                <td class="highlight-num">${formatNumber(item.khrPerChi, 0)} ៛</td>
                <td class="highlight-num">${formatNumber(item.khrPerDamlung, 0)} ៛</td>
              </tr>
            `).join("") : `<tr><td colspan="6" style="color:var(--text-secondary)">${t("noData")}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <div class="market-card">
      <h4 style="margin-bottom:12px">${t("unitGuide")}</h4>
      <div class="card-footer" style="border-top:none;padding-top:4px"><span>${t("gramUnit")}</span><span class="mono-num">1.000 g</span></div>
      <div class="card-footer"><span>${t("hunUnit")}</span><span class="mono-num">0.375 g</span></div>
      <div class="card-footer"><span>${t("chiUnit")}</span><span class="mono-num">3.750 g</span></div>
      <div class="card-footer"><span>${t("damlungUnit")}</span><span class="mono-num">37.500 g</span></div>
    </div>
  `;
}

/* =========================================
   PAGE 4: OIL & FUEL
========================================= */
function oilTemplate() {
  const oil = marketData?.oil || {};
  const local = oil.local || [];

  return `
    <div class="hero-banner">
      <div>
        <span class="eyebrow">ENERGY & FUEL</span>
        <h2>${t("oilTitle")}</h2>
        <p>${t("oilDesc")}</p>
      </div>
    </div>

    <div class="market-grid">
      ${metricCard({
        iconSvg: ICONS.oil,
        iconClass: "icon-orange",
        titleHtml: `<span>BRENT CRUDE</span>`,
        value: oil.brentUsd,
        unit: "$",
        tag: "BARREL",
        status: oil.status,
        source: oil.sources?.international
      })}
      ${metricCard({
        iconSvg: ICONS.oil,
        iconClass: "icon-orange",
        titleHtml: `<span>WTI CRUDE</span>`,
        value: oil.wtiUsd,
        unit: "$",
        tag: "BARREL",
        status: oil.status,
        source: oil.sources?.international
      })}
      ${metricCard({
        iconSvg: ICONS.fuel,
        iconClass: "icon-green",
        titleHtml: `${getFlagSVG("KHR")} <span>សាំងធម្មតា</span>`,
        value: oil.localGasolineKhr,
        unit: "៛",
        tag: "LITER",
        status: oil.localStatus,
        source: oil.fuelSource || oil.sources?.local
      })}
      ${metricCard({
        iconSvg: ICONS.fuel,
        iconClass: "icon-blue",
        titleHtml: `${getFlagSVG("KHR")} <span>ប្រេងម៉ាស៊ូត</span>`,
        value: oil.localDieselKhr,
        unit: "៛",
        tag: "LITER",
        status: oil.localStatus,
        source: oil.fuelSource || oil.sources?.local
      })}
    </div>

    ${local.length ? `
      <div class="table-card">
        <div class="table-responsive">
          <table class="market-table">
            <thead>
              <tr>
                <th>ប្រភេទប្រេង</th>
                <th>តម្លៃ (KHR)</th>
                <th>ប្រភព</th>
                <th>កាលបរិច្ឆេទ</th>
              </tr>
            </thead>
            <tbody>
              ${local.map(item => `
                <tr>
                  <td><strong>${escapeHTML(item.type || "--")}</strong></td>
                  <td class="highlight-num">${formatNumber(item.priceKhr, 0)} ៛</td>
                  <td><span class="source-tag">${escapeHTML(item.source || "--")}</span></td>
                  <td>${escapeHTML(item.date || "--")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="market-card">
        <p style="color:var(--text-secondary)">${t("noLocalFuel")}</p>
      </div>
    `}
  `;
}

/* =========================================
   PAGE 5: SUMMARY & STATUS
========================================= */
function chartsTemplate() {
  const statuses = marketData?.sourceStatus || {};
  const list = [
    ["អត្រាប្ដូរប្រាក់ (Exchange)", statuses.exchange],
    ["តម្លៃមាសអន្តរជាតិ (Spot Gold)", statuses.gold],
    ["តម្លៃមាសកម្ពុជា (Local Gold)", statuses.localGold],
    ["តម្លៃប្រេងអន្តរជាតិ (Crude Oil)", statuses.oil],
    ["តម្លៃប្រេងកម្ពុជា (Local Fuel)", statuses.fuel]
  ];

  return `
    <div class="hero-banner">
      <div>
        <span class="eyebrow">SYSTEM & DATA FEEDS</span>
        <h2>${t("dataStatus")}</h2>
        <p>ពិនិត្យស្ថានភាពការតភ្ជាប់ទិន្នន័យពីប្រភពនីមួយៗ</p>
      </div>
    </div>

    <div class="market-card">
      ${list.map(([label, st], idx) => `
        <div class="card-footer" style="${idx === 0 ? "border-top:none;padding-top:0;" : ""}padding:14px 0">
          <strong>${escapeHTML(label)}</strong>
          ${statusBadge(st)}
        </div>
      `).join("")}
    </div>
  `;
}

/* =========================================
   RENDER ENGINE
========================================= */
function renderCurrentPage() {
  const container = $("#pageContent");
  if (!container) return;

  const views = {
    dashboard: dashboardTemplate,
    exchange: exchangeTemplate,
    gold: goldTemplate,
    oil: oilTemplate,
    charts: chartsTemplate
  };

  if (views[currentPage]) {
    container.innerHTML = views[currentPage]();
    if (currentPage === "exchange") {
      attachExchangeEvents();
    }
  }
}

renderCurrentPage();
loadMarketData();
