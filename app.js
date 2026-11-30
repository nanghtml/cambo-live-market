
/* =========================================
   CAMBO LIVE MARKET
   Main Application JavaScript
========================================= */

const API_BASE = "https://YOUR-CLOUDFLARE-WORKER.workers.dev";

let currentLang = "km";
let currentPage = "dashboard";
let marketData = null;
let isLoading = false;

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
    exchangeGlobal: "អត្រាប្ដូរប្រាក់អន្តរជាតិ"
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
    exchangeGlobal: "International Exchange Rates"
  }
};

/* =========================================
   HELPERS
========================================= */

const $ = (selector) => document.querySelector(selector);

function t(key) {
  return translations[currentLang][key] || key;
}

function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return "--";
  }

  return Number(value).toLocaleString(
    currentLang === "km" ? "en-US" : "en-US",
    {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }
  );
}

function formatDate(date = new Date()) {
  return date.toLocaleString(
    currentLang === "km" ? "km-KH" : "en-US",
    {
      dateStyle: "full",
      timeStyle: "short"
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

/* =========================================
   DATE AND TIME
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

document.querySelectorAll("[data-page]").forEach(item => {
  item.addEventListener("click", () => {
    navigateTo(item.dataset.page);
  });
});

/* =========================================
   API REQUEST
========================================= */

async function apiRequest(endpoint) {
  const response = await fetch(
    `${API_BASE}${endpoint}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json"
      }
    }
  );

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
}

/* =========================================
   MARKET DATA
========================================= */

async function loadMarketData() {
  if (isLoading) return;

  isLoading = true;

  setText("#lastUpdated", t("loading"));

  try {
    const data = await apiRequest("/api/market");

    if (!data || typeof data !== "object") {
      throw new Error("Invalid market response");
    }

    marketData = data;

    updateDashboard();

    setText(
      "#lastUpdated",
      `${t("updated")}: ${formatDate(
        data.updatedAt ? new Date(data.updatedAt) : new Date()
      )}`
    );

    renderCurrentPage();

  } catch (error) {
    console.error("Market API:", error);

    setText("#lastUpdated", t("unavailable"));

    renderUnavailableCards();

  } finally {
    isLoading = false;
  }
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
    exchange.usdKhr
      ? `${formatNumber(exchange.usdKhr, 0)} ៛`
      : "--"
  );

  setText(
    "#goldPrice",
    gold.spotUsd
      ? `$${formatNumber(gold.spotUsd)}`
      : "--"
  );

  setText(
    "#oilPrice",
    oil.brentUsd
      ? `$${formatNumber(oil.brentUsd)}`
      : "--"
  );

  setText(
    "#fuelPrice",
    oil.localGasolineKhr
      ? `${formatNumber(oil.localGasolineKhr, 0)} ៛`
      : "--"
  );
}

function renderUnavailableCards() {
  if (marketData) return;

  ["#usdRate", "#goldPrice", "#oilPrice", "#fuelPrice"].forEach(id => {
    setText(id, "--");
  });
}

/* =========================================
   PAGE RENDERING
========================================= */

function renderCurrentPage() {
  const container = $("#pageContent");

  if (!container) return;

  if (currentPage === "dashboard") {
    container.innerHTML = dashboardTemplate();
    updateDashboard();
    return;
  }

  const templates = {
    exchange: exchangeTemplate,
    gold: goldTemplate,
    oil: oilTemplate,
    charts: chartsTemplate,
    converter: converterTemplate
  };

  container.innerHTML = templates[currentPage]();
  attachPageEvents();
}

/* =========================================
   DASHBOARD TEMPLATE
========================================= */

function dashboardTemplate() {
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
      ${dashboardCard("$", "USD / KHR", marketData?.exchange?.usdKhr, "៛", "EXCHANGE")}
      ${dashboardCard("◇", "GOLD / USD", marketData?.gold?.spotUsd, "$", "GOLD")}
      ${dashboardCard("◉", "BRENT CRUDE", marketData?.oil?.brentUsd, "$", "GLOBAL")}
      ${dashboardCard("៛", "FUEL PRICE", marketData?.oil?.localGasolineKhr, "៛", "CAMBODIA")}
    </div>

    <div class="section-heading">
      <div>
        <h3>Market Categories</h3>
        <p>Local and International Markets</p>
      </div>
    </div>

    <div class="category-grid">
      ${categoryCard("exchange", "$", "Exchange Rates")}
      ${categoryCard("gold", "◇", "Gold Market")}
      ${categoryCard("oil", "◉", "Oil & Fuel")}
      ${categoryCard("charts", "⌁", "Market Charts")}
    </div>
  `;
}

function dashboardCard(icon, name, value, unit, tag) {
  const formatted = value == null
    ? "--"
    : `${unit === "$" ? "$" : ""}${formatNumber(value)}${unit === "៛" ? " ៛" : ""}`;

  return `
    <article class="market-card">
      <div class="card-top">
        <div class="asset-icon">${icon}</div>
        <span class="asset-tag">${tag}</span>
      </div>
      <p>${name}</p>
      <h2>${formatted}</h2>
      <div class="card-footer">
        <span>${t("noData")}</span>
        <span class="source-label">${tag}</span>
      </div>
    </article>
  `;
}

function categoryCard(page, icon, name) {
  return `
    <article class="category-card" data-page="${page}">
      <div class="category-icon">${icon}</div>
      <div>
        <h3>${name}</h3>
        <p>${t(page)}</p>
      </div>
      <span>→</span>
    </article>
  `;
}

/* =========================================
   EXCHANGE PAGE
========================================= */

function exchangeTemplate() {
  const rates = marketData?.exchange?.rates || [];

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">FOREX MARKET</span>
        <h2>${t("currencyTitle")}</h2>
        <p>${t("exchangeLocal")} & ${t("exchangeGlobal")}</p>
      </div>
    </div>

    <div class="section-heading">
      <h3>${t("cambodia")}</h3>
    </div>

    ${dataTable(
      ["Currency", "Rate (KHR)", "Source"],
      [
        ["USD", marketData?.exchange?.usdKhr, "NBC"],
        ...rates.map(rate => [
          rate.currency,
          rate.rateKhr,
          rate.source || "API"
        ])
      ]
    )}

    <div class="section-heading">
      <h3>${t("international")}</h3>
    </div>

    ${dataTable(
      ["Currency", "Rate (USD)", "Source"],
      (marketData?.exchange?.international || []).map(rate => [
        rate.currency,
        rate.rateUsd,
        rate.source || "API"
      ])
    )}
  `;
}

/* =========================================
   GOLD PAGE
========================================= */

function goldTemplate() {
  const local = marketData?.gold?.local || [];

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">PRECIOUS METALS</span>
        <h2>${t("goldTitle")}</h2>
        <p>${t("goldLocal")} & ${t("goldGlobal")}</p>
      </div>
    </div>

    <div class="market-grid">
      ${dashboardCard("◇", "SPOT GOLD / OZ", marketData?.gold?.spotUsd, "$", "GLOBAL")}
      ${dashboardCard("◇", "SPOT GOLD / GRAM", marketData?.gold?.gramUsd, "$", "GLOBAL")}
    </div>

    <div class="section-heading">
      <h3>${t("goldLocal")}</h3>
    </div>

    ${dataTable(
      ["Purity", "Buy Price", "Sell Price", "Source"],
      local.map(item => [
        item.purity,
        item.buyPriceKhr,
        item.sellPriceKhr,
        item.source
      ])
    )}
  `;
}

/* =========================================
   OIL PAGE
========================================= */

function oilTemplate() {
  const local = marketData?.oil?.local || [];

  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">ENERGY MARKET</span>
        <h2>${t("oilTitle")}</h2>
        <p>${t("oilLocal")} & ${t("oilGlobal")}</p>
      </div>
    </div>

    <div class="market-grid">
      ${dashboardCard("◉", "BRENT CRUDE", marketData?.oil?.brentUsd, "$", "GLOBAL")}
      ${dashboardCard("◉", "WTI CRUDE", marketData?.oil?.wtiUsd, "$", "GLOBAL")}
    </div>

    <div class="section-heading">
      <h3>${t("oilLocal")}</h3>
    </div>

    ${dataTable(
      ["Fuel Type", "Price (KHR)", "Source", "Date"],
      local.map(item => [
        item.type,
        item.priceKhr,
        item.source,
        item.date
      ])
    )}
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
        ${t("noData")}
      </p>
    </div>
  `;
}

/* =========================================
   CURRENCY CONVERTER
========================================= */

function converterTemplate() {
  return `
    <div class="welcome-section">
      <div>
        <span class="eyebrow">CURRENCY TOOLS</span>
        <h2>${t("converterTitle")}</h2>
      </div>
    </div>

    <div class="market-card" style="max-width:550px">
      <label>${t("amount")}</label>
      <input id="convertAmount" type="number" min="0" value="1"
        style="width:100%;padding:12px;margin:10px 0;border:1px solid var(--border);border-radius:9px">

      <label>${t("from")}</label>
      <select id="convertFrom"
        style="width:100%;padding:12px;margin:10px 0;border:1px solid var(--border);border-radius:9px">
        <option value="USD">USD</option>
        <option value="KHR">KHR</option>
        <option value="THB">THB</option>
      </select>

      <label>${t("to")}</label>
      <select id="convertTo"
        style="width:100%;padding:12px;margin:10px 0;border:1px solid var(--border);border-radius:9px">
        <option value="KHR">KHR</option>
        <option value="USD">USD</option>
        <option value="THB">THB</option>
      </select>

      <button id="calculateBtn"
        style="width:100%;padding:13px;border:0;border-radius:9px;background:var(--primary);color:white;margin-top:12px">
        ${t("calculate")}
      </button>

      <h2 id="convertResult" style="margin-top:20px">--</h2>
      <p id="convertSource" style="color:var(--muted);margin-top:8px">
        ${t("noData")}
      </p>
    </div>
  `;
}

/* =========================================
   TABLE
========================================= */

function dataTable(headers, rows) {
  if (!rows.length) {
    return `<div class="market-card">${t("noData")}</div>`;
  }

  return `
    <div style="overflow-x:auto;background:white;border:1px solid var(--border);border-radius:13px;margin-bottom:20px">
      <table style="width:100%;border-collapse:collapse;min-width:400px">
        <thead>
          <tr>
            ${headers.map(header => `
              <th style="padding:15px;text-align:left;color:var(--muted);border-bottom:1px solid var(--border);font-size:11px">
                ${escapeHTML(header)}
              </th>
            `).join("")}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              ${row.map(cell => `
                <td style="padding:15px;border-bottom:1px solid var(--border);font-size:12px">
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
   PAGE EVENTS
========================================= */

function attachPageEvents() {
  document.querySelectorAll("[data-page]").forEach(item => {
    item.addEventListener("click", () => {
      navigateTo(item.dataset.page);
    });
  });

  $("#calculateBtn")?.addEventListener("click", calculateCurrency);
}

/* =========================================
   CURRENCY CALCULATION
========================================= */

function calculateCurrency() {
  const amount = Number($("#convertAmount")?.value);
  const from = $("#convertFrom")?.value;
  const to = $("#convertTo")?.value;

  if (!Number.isFinite(amount) || amount < 0 || !marketData) {
    setText("#convertResult", "--");
    setText("#convertSource", t("noData"));
    return;
  }

  const rates = marketData.exchange?.converterRates || {};

  const fromRate = rates[from];
  const toRate = rates[to];

  if (
    !Number.isFinite(Number(fromRate)) ||
    !Number.isFinite(Number(toRate)) ||
    Number(fromRate) <= 0 ||
    Number(toRate) <= 0
  ) {
    setText("#convertResult", "--");
    setText("#convertSource", t("noData"));
    return;
  }

  const result = amount * Number(toRate) / Number(fromRate);

  setText(
    "#convertResult",
    `${formatNumber(result, 2)} ${to}`
  );

  setText(
    "#convertSource",
    `${from} → ${to}`
  );
}

/* =========================================
   REFRESH
========================================= */

$("#refreshBtn")?.addEventListener("click", async () => {
  await loadMarketData();
});

/* =========================================
   INITIALIZE
========================================= */

function initializeApp() {
  updateClock();
  renderCurrentPage();
  loadMarketData();
}

initializeApp();
