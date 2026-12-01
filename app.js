
/* =========================================
   CAMBO LIVE MARKET
   Main Application JavaScript
   Vercel API Version 2.2.0
========================================= */

const API_BASE = "https://cambo-live-market.vercel.app";
const API_ENDPOINT = "/api/market";
const AUTO_REFRESH_MS = 5 * 60 * 1000;

let currentLang = "km";
let currentPage = "dashboard";
let marketData = null;
let isLoading = false;
let lastError = null;

const $ = selector => document.querySelector(selector);

const translations = {
  km: {
    dashboard: "ផ្ទាំងគ្រប់គ្រង",
    exchange: "អត្រាប្ដូរប្រាក់",
    gold: "តម្លៃមាស",
    oil: "តម្លៃប្រេង",
    charts: "ក្រាបទីផ្សារ",
    converter: "កម្មវិធីប្ដូរប្រាក់",
    marketStatus: "ប្រព័ន្ធតាមដានទីផ្សារ",
    overview: "ទីផ្សារហិរញ្ញវត្ថុថ្ងៃនេះ",
    overviewDesc: "តាមដានអត្រាប្ដូរប្រាក់ មាស និងប្រេងនៅកម្ពុជា និងអន្តរជាតិ",
    marketOverview: "សង្ខេបទីផ្សារ",
    marketOverviewDesc: "ព័ត៌មានទីផ្សារក្នុងស្រុក និងអន្តរជាតិ",
    waiting: "កំពុងរង់ចាំទិន្នន័យ...",
    loading: "កំពុងទាញយកទិន្នន័យ...",
    updated: "អាប់ដេតចុងក្រោយ",
    unavailable: "មិនមានទិន្នន័យ",
    error: "មិនអាចភ្ជាប់ទៅ Server បានទេ",
    retry: "សូមព្យាយាមម្ដងទៀត",
    source: "ប្រភពទិន្នន័យ",
    currencyTitle: "អត្រាប្ដូរប្រាក់",
    goldTitle: "ទីផ្សារមាស",
    oilTitle: "ទីផ្សារប្រេង",
    chartsTitle: "ក្រាបទីផ្សារ",
    converterTitle: "កម្មវិធីគណនាប្ដូរប្រាក់",
    cambodia: "កម្ពុជា",
    international: "អន្តរជាតិ",
    buy: "តម្លៃទិញ",
    sell: "តម្លៃលក់",
    date: "កាលបរិច្ឆេទ",
    amount: "ចំនួនទឹកប្រាក់",
    from: "ពីរូបិយប័ណ្ណ",
    to: "ទៅរូបិយប័ណ្ណ",
    calculate: "គណនា",
    noData: "មិនទាន់មានទិន្នន័យពិតប្រាកដ",
    back: "ត្រឡប់ទៅទំព័រដើម",
    goldLocal: "តម្លៃមាសក្នុងស្រុក",
    goldGlobal: "តម្លៃមាសអន្តរជាតិ",
    oilLocal: "តម្លៃប្រេងក្នុងស្រុក",
    oilGlobal: "តម្លៃប្រេងអន្តរជាតិ",
    exchangeLocal: "អត្រាប្ដូរប្រាក់ក្នុងស្រុក",
    exchangeGlobal: "អត្រាប្ដូរប្រាក់អន្តរជាតិ",
    live: "កំពុងដំណើរការ",
    stale: "ទិន្នន័យចាស់",
    derived: "តម្លៃគណនាយោង",
    notConnected: "មិនទាន់ភ្ជាប់",
    notConfigured: "មិនទាន់កំណត់",
    unavailableStatus: "មិនមានទិន្នន័យ",
    global: "អន្តរជាតិ",
    local: "ក្នុងស្រុក",
    goldSpot: "មាស Spot",
    goldGram: "មាសក្នុងមួយក្រាម",
    brent: "ប្រេង Brent",
    wti: "ប្រេង WTI",
    fuel: "សាំងក្នុងស្រុក",
    diesel: "ម៉ាស៊ូតក្នុងស្រុក",
    dataStatus: "ស្ថានភាពទិន្នន័យ",
    lastUpdated: "ពេលអាប់ដេត",
    marketSource: "ប្រភព",
    noLocalGold: "មិនទាន់មានតម្លៃមាសក្នុងស្រុក",
    noLocalFuel: "មិនទាន់មានតម្លៃប្រេងក្នុងស្រុក",
    noOfficialRate: "មិនទាន់មានអត្រាផ្លូវការ NBC",
    chartNotice: "មិនទាន់មានទិន្នន័យប្រវត្តិសាស្ត្រសម្រាប់បង្កើតក្រាប",
    converterNotice: "គណនាតាមអត្រាប្ដូរប្រាក់ដែលទទួលបានពី API",
    refresh: "អាប់ដេតឥឡូវនេះ",
    requestError: "មានបញ្ហាក្នុងការទាញយកទិន្នន័យ",
    usdRate: "អត្រា USD/KHR",
    marketCategories: "ប្រភេទទីផ្សារ",
    localOfficial: "អត្រាផ្លូវការ NBC",
    dataDate: "កាលបរិច្ឆេទទិន្នន័យ",
    ounce: "ក្នុងមួយអោន",
    gram: "ក្នុងមួយក្រាម",
    goldPurity: "ប្រភេទមាស",
    perGram: "តម្លៃ / ក្រាម",
    perHun: "តម្លៃ / ហ៊ុន",
    perChi: "តម្លៃ / ជី",
    perDamlung: "តម្លៃ / ដំឡឹង",
    usdPerGram: "USD / ក្រាម",
    khrPerGram: "KHR / ក្រាម",
    goldCalculationNote: "តម្លៃនេះគណនាពីតម្លៃមាសអន្តរជាតិ និងអត្រា USD/KHR។ វាជាតម្លៃយោង មិនមែនតម្លៃទិញ ឬលក់ពិតពីហាងមាសទេ។",
    shopPriceUnavailable: "មិនទាន់មានទិន្នន័យតម្លៃទិញ-លក់ពីហាងមាសដែលបានផ្ទៀងផ្ទាត់",
    unitGuide: "ការបម្លែងឯកតាមាស",
    gramUnit: "1 ក្រាម",
    hunUnit: "1 ហ៊ុន = 0.375 ក្រាម",
    chiUnit: "1 ជី = 3.75 ក្រាម",
    damlungUnit: "1 ដំឡឹង = 37.5 ក្រាម",
    localGoldStatus: "តម្លៃមាសក្នុងស្រុក",
    localFuelStatus: "ប្រេងក្នុងស្រុក"
  },

  en: {
    dashboard: "Dashboard",
    exchange: "Exchange Rates",
    gold: "Gold Prices",
    oil: "Oil Prices",
    charts: "Market Charts",
    converter: "Currency Converter",
    marketStatus: "Market Monitor",
    overview: "Today's Financial Market",
    overviewDesc: "Track Cambodia and international currency, gold and oil markets",
    marketOverview: "Market Overview",
    marketOverviewDesc: "Local and international market information",
    waiting: "Waiting for data...",
    loading: "Fetching market data...",
    updated: "Last updated",
    unavailable: "Data unavailable",
    error: "Unable to connect to server",
    retry: "Please try again",
    source: "Data Sources",
    currencyTitle: "Exchange Rates",
    goldTitle: "Gold Market",
    oilTitle: "Oil Market",
    chartsTitle: "Market Charts",
    converterTitle: "Currency Converter",
    cambodia: "Cambodia",
    international: "International",
    buy: "Buy",
    sell: "Sell",
    date: "Date",
    amount: "Amount",
    from: "From Currency",
    to: "To Currency",
    calculate: "Calculate",
    noData: "No verified live data available",
    back: "Back to Dashboard",
    goldLocal: "Local Gold Prices",
    goldGlobal: "International Gold Prices",
    oilLocal: "Local Fuel Prices",
    oilGlobal: "International Oil Prices",
    exchangeLocal: "Local Exchange Rates",
    exchangeGlobal: "International Exchange Rates",
    live: "Live",
    stale: "Stale",
    derived: "Calculated Reference",
    notConnected: "Not connected",
    notConfigured: "Not configured",
    unavailableStatus: "Unavailable",
    global: "International",
    local: "Local",
    goldSpot: "Spot Gold",
    goldGram: "Gold per Gram",
    brent: "Brent Crude",
    wti: "WTI Crude",
    fuel: "Local Gasoline",
    diesel: "Local Diesel",
    dataStatus: "Data Status",
    lastUpdated: "Last Updated",
    marketSource: "Source",
    noLocalGold: "Local gold prices are not connected yet",
    noLocalFuel: "Local fuel prices are not available",
    noOfficialRate: "Official NBC rate is not connected yet",
    chartNotice: "Historical data is not available for charts yet",
    converterNotice: "Calculated using exchange rates received from the API",
    refresh: "Refresh Now",
    requestError: "Unable to fetch market data",
    usdRate: "USD/KHR Rate",
    marketCategories: "Market Categories",
    localOfficial: "NBC Official Rate",
    dataDate: "Data Date",
    ounce: "per Troy ounce",
    gram: "per gram",
    goldPurity: "Gold Purity",
    perGram: "Price / Gram",
    perHun: "Price / Hun",
    perChi: "Price / Chi",
    perDamlung: "Price / Damlung",
    usdPerGram: "USD / Gram",
    khrPerGram: "KHR / Gram",
    goldCalculationNote: "Calculated from international gold spot prices and USD/KHR exchange rates. These are reference values, not actual shop buy or sell prices.",
    shopPriceUnavailable: "Verified Cambodian gold shop buy/sell prices are not connected.",
    unitGuide: "Gold Unit Conversion",
    gramUnit: "1 gram",
    hunUnit: "1 hun = 0.375 gram",
    chiUnit: "1 chi = 3.75 grams",
    damlungUnit: "1 damlung = 37.5 grams",
    localGoldStatus: "Local Gold Prices",
    localFuelStatus: "Local Fuel Prices"
  }
};

/* =========================================
   HELPERS
========================================= */

function t(key) {
  return translations[currentLang]?.[key] || key;
}

function formatNumber(value, decimals = 2) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    !Number.isFinite(Number(value))
  ) {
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

  return date.toLocaleString(
    currentLang === "km" ? "km-KH" : "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short"
    }
  );
}

function formatDateOnly(value) {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString(
    currentLang === "km" ? "km-KH" : "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric"
    }
  );
}

function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = value;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function hasValue(value) {
  return (
    value !== null &&
    value !== undefined &&
    value !== "" &&
    Number.isFinite(Number(value))
  );
}

function getStatusLabel(status) {
  const labels = {
    live: t("live"),
    stale: t("stale"),
    derived: t("derived"),
    not_connected: t("notConnected"),
    not_configured: t("notConfigured"),
    unavailable: t("unavailableStatus")
  };

  return labels[status] || t("unavailableStatus");
}

function getStatusClass(status) {
  if (status === "live") return "status-live";
  if (status === "stale" || status === "derived") return "status-stale";
  return "status-offline";
}

function statusBadge(status) {
  return `
    <span class="status-badge ${getStatusClass(status)}">
      ${escapeHTML(getStatusLabel(status))}
    </span>
  `;
}

function numberCell(value, decimals = 2) {
  return hasValue(value) ? formatNumber(value, decimals) : "--";
}

function sourceCell(value) {
  return escapeHTML(value || "--");
}

/* =========================================
   CLOCK
========================================= */

function updateClock() {
  const now = new Date();

  setText("#currentDate", formatDate(now));
  setText("#todayDate", formatDate(now));
}

updateClock();
setInterval(updateClock, 60000);

/* =========================================
   LANGUAGE
========================================= */

function changeLanguage(language) {
  if (!translations[language]) return;

  currentLang = language;
  document.documentElement.lang = language;

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    element.textContent = t(key);
  });

  renderCurrentPage();
  updateLastUpdated();
}

$("#languageSelect")?.addEventListener("change", event => {
  changeLanguage(event.target.value);
});

/* =========================================
   MOBILE SIDEBAR
========================================= */

const sidebar = $("#sidebar");

$("#menuBtn")?.addEventListener("click", () => {
  sidebar?.classList.toggle("open");
});

document.addEventListener("click", event => {
  if (
    sidebar &&
    !sidebar.contains(event.target) &&
    !event.target.closest("#menuBtn")
  ) {
    sidebar.classList.remove("open");
  }
});

/* =========================================
   NAVIGATION
========================================= */

const pageTitles = {
  dashboard: "dashboard",
  exchange: "exchange",
  gold: "gold",
  oil: "oil",
  charts: "charts",
  converter: "converter"
};

function navigateTo(page) {
  if (!pageTitles[page]) return;

  currentPage = page;

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.page === page
    );
  });

  setText("#pageTitle", t(pageTitles[page]));

  sidebar?.classList.remove("open");

  renderCurrentPage();
}

document.addEventListener("click", event => {
  const pageElement = event.target.closest("[data-page]");

  if (!pageElement) return;

  const page = pageElement.dataset.page;

  if (pageTitles[page]) {
    navigateTo(page);
  }
});

/* =========================================
   API REQUEST
========================================= */

async function apiRequest(endpoint) {
  const separator = endpoint.includes("?") ? "&" : "?";

  const url =
    `${API_BASE}${endpoint}${separator}_=${Date.now()}`;

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 20000);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json"
      },
      cache: "no-store",
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();

    if (!data || data.success !== true) {
      throw new Error("Invalid API response");
    }

    return data;

  } finally {
    clearTimeout(timeout);
  }
}

/* =========================================
   MARKET DATA
========================================= */

async function loadMarketData() {
  if (isLoading) return;

  isLoading = true;

  setText("#lastUpdated", t("loading"));

  const refreshButton = $("#refreshBtn");

  if (refreshButton) {
    refreshButton.disabled = true;
    refreshButton.classList.add("loading");
  }

  try {
    const data = await apiRequest(API_ENDPOINT);

    marketData = data;
    lastError = null;

    updateDashboard();
    updateLastUpdated();
    renderCurrentPage();

    console.log("CAMBO LIVE MARKET:", data);

  } catch (error) {
    lastError = error;

    console.error("Market API Error:", error);

    if (!marketData) {
      renderUnavailableCards();
    }

    setText("#lastUpdated", t("error"));

  } finally {
    isLoading = false;

    if (refreshButton) {
      refreshButton.disabled = false;
      refreshButton.classList.remove("loading");
    }
  }
}

function updateLastUpdated() {
  if (!marketData?.updatedAt) return;

  setText(
    "#lastUpdated",
    `${t("updated")}: ${formatDate(marketData.updatedAt)}`
  );
}

/* =========================================
   DASHBOARD
========================================= */

function updateDashboard() {
  if (!marketData) return;

  const exchange = marketData.exchange || {};
  const gold = marketData.gold || {};
  const oil = marketData.oil || {};

  setText(
    "#usdRate",
    hasValue(exchange.usdKhr)
      ? `${formatNumber(exchange.usdKhr, 0)} ៛`
      : "--"
  );

  setText(
    "#goldPrice",
    hasValue(gold.spotUsd)
      ? `$${formatNumber(gold.spotUsd)}`
      : "--"
  );

  setText(
    "#oilPrice",
    hasValue(oil.brentUsd)
      ? `$${formatNumber(oil.brentUsd)}`
      : "--"
  );

  setText(
    "#fuelPrice",
    hasValue(oil.localGasolineKhr)
      ? `${formatNumber(oil.localGasolineKhr, 0)} ៛`
      : "--"
  );
}

function renderUnavailableCards() {
  ["#usdRate", "#goldPrice", "#oilPrice", "#fuelPrice"].forEach(id => {
    setText(id, "--");
  });
}

/* =========================================
   DASHBOARD CARD
========================================= */

function dashboardCard(icon, name, value, unit, tag, status = "live", source = "") {
  const decimals = unit === "៛" ? 0 : 2;

  let formatted = "--";

  if (hasValue(value)) {
    formatted = unit === "$"
      ? `$${formatNumber(value, decimals)}`
      : `${formatNumber(value, decimals)} ${unit}`;
  }

  return `
    <article class="market-card">
      <div class="card-top">
        <div class="asset-icon">${icon}</div>
        <span class="asset-tag">${escapeHTML(tag)}</span>
      </div>

      <p>${escapeHTML(name)}</p>

      <h2>${formatted}</h2>

      <div class="card-footer">
        ${statusBadge(status)}
        <span class="source-label">${escapeHTML(source)}</span>
      </div>
    </article>
  `;
}

function categoryCard(page, icon, name) {
  return `
    <article class="category-card" data-page="${page}">
      <div class="category-icon">${icon}</div>
      <div>
        <h3>${escapeHTML(name)}</h3>
        <p>${escapeHTML(t(page))}</p>
      </div>
      <span>→</span>
    </article>
  `;
}

/* =========================================
   DASHBOARD TEMPLATE
========================================= */

function dashboardTemplate() {
  const exchange = marketData?.exchange || {};
  const gold = marketData?.gold || {};
  const oil = marketData?.oil || {};

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">CAMBODIA & GLOBAL MARKETS</span>
        <h2>${t("overview")}</h2>
        <p>${t("overviewDesc")}</p>
      </div>

      <div class="date-chip">${formatDate()}</div>
    </div>

    <div class="section-heading">
      <div>
        <h3>${t("marketOverview")}</h3>
        <p>${t("marketOverviewDesc")}</p>
      </div>

      <span class="update-time">${t("updated")}</span>
    </div>

    <div class="market-grid">

      ${dashboardCard(
        "$",
        "USD / KHR",
        exchange.usdKhr,
        "៛",
        "EXCHANGE",
        exchange.status,
        exchange.source
      )}

      ${dashboardCard(
        "◇",
        "GOLD / USD",
        gold.spotUsd,
        "$",
        "GOLD",
        gold.status,
        gold.source
      )}

      ${dashboardCard(
        "◉",
        "BRENT CRUDE",
        oil.brentUsd,
        "$",
        "OIL",
        oil.status,
        oil.sources?.international
      )}

      ${dashboardCard(
        "៛",
        "LOCAL GASOLINE",
        oil.localGasolineKhr,
        "៛",
        "CAMBODIA",
        oil.localStatus,
        oil.fuelSource || oil.sources?.local
      )}

    </div>

    <div class="section-heading">
      <div>
        <h3>${t("marketCategories")}</h3>
        <p>${t("marketOverviewDesc")}</p>
      </div>
    </div>

    <div class="category-grid">
      ${categoryCard("exchange", "$", "Exchange Rates")}
      ${categoryCard("gold", "◇", "Gold Market")}
      ${categoryCard("oil", "◉", "Oil & Fuel")}
      ${categoryCard("charts", "⌁", "Market Charts")}
    </div>

    <div class="section-heading">
      <div>
        <h3>${t("dataStatus")}</h3>
      </div>
    </div>

    ${statusOverview()}
  `;
}

function statusOverview() {
  const statuses = marketData?.sourceStatus || {};

  const items = [
    ["Exchange", statuses.exchange],
    ["Gold", statuses.gold],
    [t("localGoldStatus"), statuses.localGold],
    ["Oil", statuses.oil],
    [t("localFuelStatus"), statuses.fuel]
  ];

  return `
    <div class="market-card">
      ${items.map(([name, status]) => `
        <div class="card-footer" style="padding:10px 0">
          <span>${escapeHTML(name)}</span>
          ${statusBadge(status)}
        </div>
      `).join("")}
    </div>
  `;
}

/* =========================================
   EXCHANGE PAGE
========================================= */

function exchangeTemplate() {
  const exchange = marketData?.exchange || {};
  const rates = exchange.rates || [];
  const international = exchange.international || [];

  const localRows = [
    [
      "USD",
      numberCell(exchange.usdKhr, 2),
      exchange.source || "--"
    ],
    ...rates
      .filter(rate => rate.currency !== "KHR")
      .map(rate => [
        rate.currency,
        numberCell(rate.rateKhr, 4),
        rate.source || "--"
      ])
  ];

  const internationalRows = international.map(rate => [
    rate.currency,
    numberCell(rate.rateUsd, 6),
    rate.source || "--"
  ]);

  const official = exchange.localOfficial || {};

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">FOREX MARKET</span>
        <h2>${t("currencyTitle")}</h2>
        <p>${t("exchangeLocal")} & ${t("exchangeGlobal")}</p>
      </div>
    </div>

    <div class="market-grid">
      ${dashboardCard(
        "$",
        "USD / KHR",
        exchange.usdKhr,
        "៛",
        "EXCHANGE",
        exchange.status,
        exchange.source
      )}
    </div>

    <div class="section-heading">
      <h3>${t("cambodia")}</h3>
    </div>

    ${dataTable(
      ["Currency", "Rate (KHR)", "Source"],
      localRows
    )}

    <div class="section-heading">
      <h3>${t("international")}</h3>
    </div>

    ${dataTable(
      ["Currency", "Rate (USD)", "Source"],
      internationalRows
    )}

    <div class="section-heading">
      <h3>${t("localOfficial")}</h3>
    </div>

    <div class="market-card">
      <div class="card-footer">
        <strong>${t("localOfficial")}</strong>
        ${statusBadge(official.status)}
      </div>

      <h2 style="margin-top:15px">
        ${hasValue(official.value)
          ? `${formatNumber(official.value, 2)} ៛`
          : "--"}
      </h2>

      <p style="color:var(--muted);margin-top:8px">
        ${escapeHTML(official.note || t("noOfficialRate"))}
      </p>
    </div>
  `;
}

/* =========================================
   GOLD PAGE - CAMBODIA LOCAL GOLD
========================================= */

function goldTemplate() {
  const gold = marketData?.gold || {};
  const local = Array.isArray(gold.local) ? gold.local : [];

  const localRows = local.map(item => [
    `${item.name || "--"} (${item.khmer || "--"})`,
    numberCell(item.usdPerGram, 2),
    numberCell(item.khrPerGram, 0),
    numberCell(item.khrPerHun, 0),
    numberCell(item.khrPerChi, 0),
    numberCell(item.khrPerDamlung, 0)
  ]);

  const units = [
    t("gramUnit"),
    t("hunUnit"),
    t("chiUnit"),
    t("damlungUnit")
  ];

  const shopPrices = gold.shopPrices || {};

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">PRECIOUS METALS</span>
        <h2>${t("goldTitle")}</h2>
        <p>${t("goldLocal")} & ${t("goldGlobal")}</p>
      </div>
    </div>

    <div class="market-grid">

      ${dashboardCard(
        "◇",
        "SPOT GOLD / OZ",
        gold.spotUsd,
        "$",
        "GLOBAL",
        gold.status,
        gold.source
      )}

      ${dashboardCard(
        "◇",
        "SPOT GOLD / GRAM",
        gold.gramUsd,
        "$",
        "GLOBAL",
        gold.status,
        gold.source
      )}

      ${dashboardCard(
        "៛",
        "PURE GOLD / GRAM",
        gold.gramKhr,
        "៛",
        "REFERENCE",
        gold.status,
        gold.source
      )}

    </div>

    <div class="market-card" style="margin-bottom:20px">
      <div class="card-footer">
        <span>${t("dataDate")}</span>
        <strong>${formatDate(gold.asOf)}</strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>${t("source")}</span>
        <strong>${escapeHTML(gold.source || "--")}</strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>Delayed</span>
        <strong>${gold.delayedMinutes ?? "--"} minutes</strong>
      </div>
    </div>

    <div class="section-heading">
      <div>
        <h3>${t("goldLocal")}</h3>
        <p>${escapeHTML(gold.localSource || "")}</p>
      </div>
      ${statusBadge(gold.localStatus)}
    </div>

    ${
      local.length
        ? `
          <div class="market-card" style="margin-bottom:15px">
            <h3>${t("goldCalculationNote")}</h3>
            <p style="color:var(--muted);margin-top:10px">
              ${escapeHTML(gold.localNote || t("goldCalculationNote"))}
            </p>
          </div>

          ${dataTable(
            [
              t("goldPurity"),
              t("usdPerGram"),
              t("khrPerGram"),
              t("perHun"),
              t("perChi"),
              t("perDamlung")
            ],
            localRows
          )}
        `
        : `
          <div class="market-card">
            <p>${escapeHTML(gold.localNote || t("noLocalGold"))}</p>
            ${statusBadge(gold.localStatus)}
          </div>
        `
    }

    <div class="section-heading">
      <h3>${t("unitGuide")}</h3>
    </div>

    <div class="market-card" style="margin-bottom:20px">
      ${units.map(unit => `
        <div class="card-footer" style="padding:10px 0">
          <span>${escapeHTML(unit)}</span>
        </div>
      `).join("")}
    </div>

    <div class="section-heading">
      <h3>${t("buy")} / ${t("sell")}</h3>
    </div>

    <div class="market-card">
      <div class="card-footer">
        <span>${t("buy")}</span>
        <strong>
          ${hasValue(shopPrices.buy)
            ? `${formatNumber(shopPrices.buy, 0)} ៛`
            : "--"}
        </strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>${t("sell")}</span>
        <strong>
          ${hasValue(shopPrices.sell)
            ? `${formatNumber(shopPrices.sell, 0)} ៛`
            : "--"}
        </strong>
      </div>

      <p style="color:var(--muted);margin-top:12px">
        ${escapeHTML(shopPrices.note || t("shopPriceUnavailable"))}
      </p>

      ${statusBadge(shopPrices.status || "not_connected")}
    </div>
  `;
}

/* =========================================
   OIL PAGE
========================================= */

function oilTemplate() {
  const oil = marketData?.oil || {};
  const local = oil.local || [];

  const localRows = local.map(item => [
    item.type || "--",
    numberCell(item.priceKhr, 0),
    item.source || "--",
    item.date || "--"
  ]);

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">ENERGY MARKET</span>
        <h2>${t("oilTitle")}</h2>
        <p>${t("oilLocal")} & ${t("oilGlobal")}</p>
      </div>
    </div>

    <div class="market-grid">

      ${dashboardCard(
        "◉",
        "BRENT CRUDE",
        oil.brentUsd,
        "$",
        "GLOBAL",
        oil.status,
        oil.sources?.international
      )}

      ${dashboardCard(
        "◉",
        "WTI CRUDE",
        oil.wtiUsd,
        "$",
        "GLOBAL",
        oil.status,
        oil.sources?.international
      )}

    </div>

    <div class="market-card" style="margin-bottom:20px">
      <h3>International Oil Data</h3>

      <div class="card-footer" style="margin-top:15px">
        <span>Brent Date</span>
        <strong>${formatDateOnly(oil.brentDate)}</strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>WTI Date</span>
        <strong>${formatDateOnly(oil.wtiDate)}</strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>${t("source")}</span>
        <strong>${escapeHTML(oil.sources?.international || "--")}</strong>
      </div>
    </div>

    <div class="section-heading">
      <h3>${t("oilLocal")}</h3>
      ${statusBadge(oil.localStatus)}
    </div>

    <div class="market-grid">

      ${dashboardCard(
        "៛",
        "LOCAL GASOLINE",
        oil.localGasolineKhr,
        "៛",
        "CAMBODIA",
        oil.localStatus,
        oil.fuelSource || oil.sources?.local
      )}

      ${dashboardCard(
        "៛",
        "LOCAL DIESEL",
        oil.localDieselKhr,
        "៛",
        "CAMBODIA",
        oil.localStatus,
        oil.fuelSource || oil.sources?.local
      )}

    </div>

    ${local.length
      ? dataTable(
          ["Fuel Type", "Price (KHR)", "Source", "Date"],
          localRows
        )
      : `<div class="market-card">
          <p>${t("noLocalFuel")}</p>
          <p style="color:var(--muted);margin-top:8px">
            ${escapeHTML(oil.fuelError || oil.localDate || "")}
          </p>
          ${statusBadge(oil.localStatus)}
        </div>`
    }
  `;
}

/* =========================================
   CHARTS PAGE
========================================= */

function chartsTemplate() {
  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">MARKET ANALYTICS</span>
        <h2>${t("chartsTitle")}</h2>
        <p>Historical market performance</p>
      </div>
    </div>

    <div class="market-card">
      <h3>Market Historical Data</h3>
      <p style="color:var(--muted);margin-top:10px">
        ${t("chartNotice")}
      </p>
    </div>

    <div class="market-card" style="margin-top:15px">
      <h3>Current Market Values</h3>

      <div class="card-footer" style="margin-top:15px">
        <span>USD / KHR</span>
        <strong>
          ${formatNumber(marketData?.exchange?.usdKhr, 2)} ៛
        </strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>Gold / USD</span>
        <strong>
          $${formatNumber(marketData?.gold?.spotUsd)}
        </strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>Brent / USD</span>
        <strong>
          $${formatNumber(marketData?.oil?.brentUsd)}
        </strong>
      </div>

      <div class="card-footer" style="margin-top:12px">
        <span>WTI / USD</span>
        <strong>
          $${formatNumber(marketData?.oil?.wtiUsd)}
        </strong>
      </div>
    </div>
  `;
}

/* =========================================
   CURRENCY CONVERTER
========================================= */

function converterTemplate() {
  const rates = marketData?.exchange?.converterRates || {};

  const currencies = Object.keys(rates);

  const options = currencies.map(currency => `
    <option value="${escapeHTML(currency)}">${escapeHTML(currency)}</option>
  `).join("");

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">CURRENCY TOOLS</span>
        <h2>${t("converterTitle")}</h2>
      </div>
    </div>

    <div class="market-card" style="max-width:550px">

      <label for="convertAmount">${t("amount")}</label>

      <input
        id="convertAmount"
        type="number"
        min="0"
        step="any"
        value="1"
        style="width:100%;padding:12px;margin:10px 0;border:1px solid var(--border);border-radius:9px"
      >

      <label for="convertFrom">${t("from")}</label>

      <select
        id="convertFrom"
        style="width:100%;padding:12px;margin:10px 0;border:1px solid var(--border);border-radius:9px"
      >
        ${options}
      </select>

      <label for="convertTo">${t("to")}</label>

      <select
        id="convertTo"
        style="width:100%;padding:12px;margin:10px 0;border:1px solid var(--border);border-radius:9px"
      >
        ${options}
      </select>

      <button
        id="calculateBtn"
        style="width:100%;padding:13px;border:0;border-radius:9px;background:var(--primary);color:white;margin-top:12px;cursor:pointer"
      >
        ${t("calculate")}
      </button>

      <h2 id="convertResult" style="margin-top:20px">--</h2>

      <p id="convertSource" style="color:var(--muted);margin-top:8px">
        ${t("converterNotice")}
      </p>

    </div>
  `;
}

/* =========================================
   TABLE
========================================= */

function dataTable(headers, rows) {
  if (!rows.length) {
    return `
      <div class="market-card">
        ${t("noData")}
      </div>
    `;
  }

  return `
    <div style="overflow-x:auto;background:var(--card,white);border:1px solid var(--border);border-radius:13px;margin-bottom:20px">

      <table style="width:100%;border-collapse:collapse;min-width:650px">

        <thead>
          <tr>
            ${headers.map(header => `
              <th style="padding:15px;text-align:left;color:var(--muted);border-bottom:1px solid var(--border);font-size:11px;white-space:nowrap">
                ${escapeHTML(header)}
              </th>
            `).join("")}
          </tr>
        </thead>

        <tbody>
          ${rows.map(row => `
            <tr>
              ${row.map(cell => `
                <td style="padding:15px;border-bottom:1px solid var(--border);font-size:12px;white-space:nowrap">
                  ${escapeHTML(cell ?? "--")}
                </td>
              `).join("")}
            </tr>
          `).join("")}
        </tbody>

      </table>
    </div>
  `;
}

/* =========================================
   PAGE RENDERING
========================================= */

function renderCurrentPage() {
  const container = $("#pageContent");

  if (!container) return;

  const templates = {
    dashboard: dashboardTemplate,
    exchange: exchangeTemplate,
    gold: goldTemplate,
    oil: oilTemplate,
    charts: chartsTemplate,
    converter: converterTemplate
  };

  const template = templates[currentPage];

  if (!template) return;

  container.innerHTML = template();

  if (currentPage === "dashboard") {
    updateDashboard();
  }

  if (currentPage === "converter") {
    attachConverterEvents();
  }
}

/* =========================================
   CURRENCY CALCULATION
========================================= */

function calculateCurrency() {
  const amount = Number($("#convertAmount")?.value);
  const from = $("#convertFrom")?.value;
  const to = $("#convertTo")?.value;

  if (
    !Number.isFinite(amount) ||
    amount < 0 ||
    !marketData
  ) {
    setText("#convertResult", "--");
    setText("#convertSource", t("noData"));
    return;
  }

  const rates = marketData.exchange?.converterRates || {};

  const fromRate = Number(rates[from]);
  const toRate = Number(rates[to]);

  if (
    !Number.isFinite(fromRate) ||
    !Number.isFinite(toRate) ||
    fromRate <= 0 ||
    toRate <= 0
  ) {
    setText("#convertResult", "--");
    setText("#convertSource", t("noData"));
    return;
  }

  const result = amount * toRate / fromRate;

  setText(
    "#convertResult",
    `${formatNumber(result, 2)} ${to}`
  );

  setText(
    "#convertSource",
    `${from} → ${to} · ${t("converterNotice")}`
  );
}

function attachConverterEvents() {
  $("#calculateBtn")?.addEventListener("click", calculateCurrency);

  $("#convertAmount")?.addEventListener("input", calculateCurrency);

  $("#convertFrom")?.addEventListener("change", calculateCurrency);

  $("#convertTo")?.addEventListener("change", calculateCurrency);

  calculateCurrency();
}

/* =========================================
   REFRESH
========================================= */

$("#refreshBtn")?.addEventListener("click", () => {
  loadMarketData();
});

/* =========================================
   AUTO REFRESH
========================================= */

setInterval(() => {
  if (!document.hidden) {
    loadMarketData();
  }
}, AUTO_REFRESH_MS);

/* =========================================
   INITIALIZE
========================================= */

function initializeApp() {
  updateClock();

  renderCurrentPage();

  loadMarketData();
}

initializeApp();
