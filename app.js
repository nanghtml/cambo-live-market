
/* =====================================================
   CAMBO LIVE MARKET
   PREMIUM MARKET APPLICATION
   Version: 6.2.0

   API v3.0.0 Compatible
   - Official Exchange Rate
   - International Market Reference
   - Bank Buy / Sell Rates
   - Currency Converter
   - SVG Currency Flags
   - Gold / Oil / Fuel
   - Khmer / English
===================================================== */

"use strict";

/* =====================================================
   1. CONFIGURATION
===================================================== */

const API_BASE =
  "https://cambo-live-market.vercel.app/api/market";

const REFRESH_INTERVAL = 5 * 60 * 1000;

let marketData = null;
let currentLang = "km";
let isLoading = false;

const $ = id => document.getElementById(id);

/* =====================================================
   2. TRANSLATIONS
===================================================== */

const TEXT = {
  km: {
    loading: "កំពុងទាញយកទិន្នន័យ...",
    unavailable: "មិនមានទិន្នន័យ",
    official: "អត្រាប្តូរប្រាក់ផ្លូវការ",
    market: "អត្រាទីផ្សារយោង",
    bankRates: "អត្រាប្តូរប្រាក់ធនាគារ",
    bank: "ធនាគារ",
    currency: "រូបិយប័ណ្ណ",
    buy: "ទិញចូល",
    sell: "លក់ចេញ",
    date: "កាលបរិច្ឆេទ",
    source: "ប្រភពទិន្នន័យ",
    live: "មានទិន្នន័យ",
    stale: "ទិន្នន័យចាស់",
    unavailableStatus: "មិនអាចភ្ជាប់បាន",
    reference: "តម្លៃយោង",
    notConnected: "មិនទាន់ភ្ជាប់",
    noBankData: "មិនទាន់ទទួលបានអត្រាពីធនាគារនេះទេ។",
    noGoldData: "មិនទាន់មានទិន្នន័យមាសទេ។",
    noFuelData: "មិនទាន់មានតម្លៃប្រេងឥន្ធនៈទេ។",
    noOilData: "មិនទាន់មានតម្លៃប្រេងអន្តរជាតិទេ។",
    noExchangeData: "មិនទាន់មានអត្រាប្តូរប្រាក់ទេ។",
    goldPurity: "កម្រិតមាស",
    gram: "ក្រាម",
    hun: "ហ៊ុន",
    chi: "ជី",
    damlung: "ដំឡឹង",
    internationalGold: "តម្លៃមាសអន្តរជាតិ",
    localGold: "តម្លៃមាសគណនាយោងក្នុងស្រុក",
    goldWarning: "តម្លៃនេះជាការគណនាយោង មិនមែនជាតម្លៃទិញចូល ឬលក់ចេញរបស់ហាងមាសទេ។",
    shopPrice: "តម្លៃហាងមាស",
    shopNotConnected: "មិនទាន់មានប្រភពតម្លៃហាងដែលបានផ្ទៀងផ្ទាត់",
    brent: "ប្រេង Brent",
    wti: "ប្រេង WTI",
    barrel: "ដុល្លារ / បារ៉ែល",
    localFuel: "តម្លៃប្រេងឥន្ធនៈកម្ពុជា",
    gasoline: "សាំងធម្មតា 92",
    diesel: "ម៉ាស៊ូត 50ppm",
    liter: "រៀល / លីត្រ",
    effective: "មានសុពលភាព",
    updated: "បានធ្វើបច្ចុប្បន្នភាព",
    retry: "សូមចុច Refresh ដើម្បីសាកល្បងម្ដងទៀត។",
    connectionError: "មានបញ្ហាក្នុងការទាញយកទិន្នន័យ",
    converter: "កម្មវិធីប្តូរប្រាក់",
    amount: "ចំនួនទឹកប្រាក់",
    from: "ពី",
    to: "ទៅ",
    result: "លទ្ធផល",
    rate: "អត្រាប្តូរ",
    officialSource: "អគ្គនាយកដ្ឋានពន្ធដារ / ធនាគារជាតិនៃកម្ពុជា",
    marketSource: "អត្រាទីផ្សារអន្តរជាតិ",
    derived: "គណនាយោង",
    notConfigured: "មិនទាន់កំណត់ API",
    noValue: "មិនមានតម្លៃ",
    goldSource: "ប្រភពមាស",
    fuelSource: "ក្រសួងពាណិជ្ជកម្ម / MEF",
    internationalSource: "ប្រភពអន្តរជាតិ",
    noRecords: "មិនមានទិន្នន័យដែលអាចបង្ហាញបានទេ។",
    bankNote: "អត្រាធនាគារអាចខុសគ្នាតាមសាខា និងពេលវេលាប្រតិបត្តិការ។ សូមផ្ទៀងផ្ទាត់ជាមួយធនាគារមុនធ្វើប្រតិបត្តិការ។",
    referenceKhr: "អត្រាប្តូរប្រាក់យោងជា រៀល",
    internationalRates: "អត្រាប្តូរប្រាក់អន្តរជាតិ",
    unavailableReason: "ប្រភពមិនអាចផ្តល់ទិន្នន័យនៅពេលនេះទេ។",
    officialNote: "អត្រាយោងផ្លូវការ មិនមែនជាតម្លៃទិញ/លក់របស់ធនាគារពាណិជ្ជទេ។",
    startDate: "ថ្ងៃចាប់ផ្តើម",
    endDate: "ថ្ងៃបញ្ចប់",
    bankUnavailable: "ធនាគារមិនទាន់អាចផ្តល់ទិន្នន័យបានទេ។",
    bankError: "មូលហេតុ",
    status: "ស្ថានភាព"
  },

  en: {
    loading: "Loading market data...",
    unavailable: "Unavailable",
    official: "Official exchange rate",
    market: "Market reference rate",
    bankRates: "Bank exchange rates",
    bank: "Bank",
    currency: "Currency",
    buy: "Buy",
    sell: "Sell",
    date: "Date",
    source: "Data source",
    live: "Available",
    stale: "Outdated",
    unavailableStatus: "Unavailable",
    reference: "Reference",
    notConnected: "Not connected",
    noBankData: "No bank rate data received.",
    noGoldData: "Gold data is unavailable.",
    noFuelData: "Local fuel prices are unavailable.",
    noOilData: "International oil prices are unavailable.",
    noExchangeData: "Exchange rates are unavailable.",
    goldPurity: "Gold purity",
    gram: "Gram",
    hun: "Hun",
    chi: "Chi",
    damlung: "Damlung",
    internationalGold: "International gold price",
    localGold: "Cambodia calculated gold reference",
    goldWarning: "Calculated reference only. Not a verified gold shop buy or sell quote.",
    shopPrice: "Gold shop prices",
    shopNotConnected: "No verified gold shop price source connected.",
    brent: "Brent Crude",
    wti: "WTI Crude",
    barrel: "USD / barrel",
    localFuel: "Cambodia local fuel prices",
    gasoline: "Gasoline 92",
    diesel: "Diesel 50ppm",
    liter: "KHR / liter",
    effective: "Effective",
    updated: "Last updated",
    retry: "Press Refresh to try again.",
    connectionError: "Unable to load market data",
    converter: "Currency Converter",
    amount: "Amount",
    from: "From",
    to: "To",
    result: "Result",
    rate: "Exchange rate",
    officialSource: "General Department of Taxation / National Bank of Cambodia",
    marketSource: "International market reference",
    derived: "Calculated reference",
    notConfigured: "API not configured",
    noValue: "No value",
    goldSource: "Gold source",
    fuelSource: "Ministry of Commerce / MEF",
    internationalSource: "International source",
    noRecords: "No records available.",
    bankNote: "Bank rates may vary by branch and transaction time. Confirm with the bank before transacting.",
    referenceKhr: "Currency reference in KHR",
    internationalRates: "International currency reference",
    unavailableReason: "This source cannot provide data right now.",
    officialNote: "Official reference rate, not a commercial bank buy/sell quote.",
    startDate: "Start date",
    endDate: "End date",
    bankUnavailable: "The bank cannot provide rate data right now.",
    bankError: "Reason",
    status: "Status"
  }
};

function t(key) {
  return TEXT[currentLang]?.[key] ||
    TEXT.km[key] ||
    key;
}

/* =====================================================
   3. GENERAL HELPERS
===================================================== */

function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]
  );
}

function number(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) return null;

  const n = Number(value);

  return Number.isFinite(n) ? n : null;
}

function money(value, decimals = 2) {
  const n = number(value);

  if (n === null) return "--";

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals
  }).format(n);
}

function khr(value) {
  const n = number(value);

  return n === null
    ? "--"
    : `${money(n, 0)} ៛`;
}

function usd(value, decimals = 2) {
  const n = number(value);

  return n === null
    ? "--"
    : `$${money(n, decimals)}`;
}

/*
  API date can contain malformed text such as:
  "26 2025 2024"

  Do not convert malformed dates into fake dates.
  Display the original source text instead.
*/

function formatDate(value) {
  if (!value) return "--";

  const raw = String(value).trim();

  if (/^\d{1,2}\s+\d{4}\s+\d{4}$/.test(raw)) {
    return escapeHTML(raw);
  }

  const d = new Date(raw);

  if (Number.isNaN(d.getTime())) {
    return escapeHTML(raw);
  }

  return new Intl.DateTimeFormat(
    currentLang === "km" ? "km-KH" : "en-GB",
    {
      timeZone: "Asia/Phnom_Penh",
      year: "numeric",
      month: "short",
      day: "numeric"
    }
  ).format(d);
}

function formatDateTime(value) {
  if (!value) return "--";

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) {
    return escapeHTML(value);
  }

  return new Intl.DateTimeFormat(
    currentLang === "km" ? "km-KH" : "en-GB",
    {
      timeZone: "Asia/Phnom_Penh",
      dateStyle: "medium",
      timeStyle: "short"
    }
  ).format(d);
}

function statusText(status) {
  if (status === "live" || status === "derived") {
    return t("live");
  }

  if (status === "stale") {
    return t("stale");
  }

  if (status === "not_configured") {
    return t("notConfigured");
  }

  if (status === "not_connected") {
    return t("notConnected");
  }

  return t("unavailableStatus");
}

function statusBadge(status) {
  const good =
    status === "live" ||
    status === "derived";

  return `
    <span class="pill ${good ? "pill-ok" : "pill-warn"}">
      ${escapeHTML(statusText(status))}
    </span>
  `;
}

function sectionTitle(title, subtitle = "") {
  return `
    <h3 class="sec-title">${escapeHTML(title)}</h3>
    ${subtitle
      ? `<p class="data-subtitle">${escapeHTML(subtitle)}</p>`
      : ""}
  `;
}

function emptyState(message) {
  return `
    <div class="empty-state">
      <p>${escapeHTML(message)}</p>
    </div>
  `;
}

function setText(id, value) {
  const el = $(id);

  if (el) el.textContent = value ?? "--";
}

function setHTML(id, value) {
  const el = $(id);

  if (el) el.innerHTML = value;
}

/* =====================================================
   4. SVG CURRENCY FLAGS
===================================================== */

const FLAG_SVG = {
  USD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><path fill="#c83b45" d="M0 0h36v2H0zm0 4h36v2H0zm0 8h36v2H0zm0 16h36v2H0zm0-8h36v2H0zm0-4h36v2H0z"/><rect width="16" height="13" fill="#24436b"/><g fill="#fff"><circle cx="3" cy="3" r=".7"/><circle cx="7" cy="3" r=".7"/><circle cx="11" cy="3" r=".7"/><circle cx="3" cy="7" r=".7"/><circle cx="7" cy="7" r=".7"/><circle cx="11" cy="7" r=".7"/></g></svg>`,
  KHR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#032ea5"/><rect y="6" width="36" height="12" fill="#d21f3c"/><path fill="#fff" d="M12 14h12l-1-2h-2l-3-4-3 4h-2z"/></svg>`,
  THB: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><rect width="36" height="4" fill="#b51f36"/><rect y="6" width="36" height="12" fill="#253b80"/><rect y="20" width="36" height="4" fill="#b51f36"/></svg>`,
  EUR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#17458f"/><g fill="#ffdf00"><circle cx="18" cy="4" r="1"/><circle cx="24" cy="6" r="1"/><circle cx="27" cy="12" r="1"/><circle cx="24" cy="18" r="1"/><circle cx="18" cy="20" r="1"/><circle cx="12" cy="18" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="12" cy="6" r="1"/></g></svg>`,
  CNY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#de2910"/><path fill="#ffde00" d="m7 3 1.2 3.5L12 6.5 9 8.7l1.2 3.5L7 10l-3.2 2.2L5 8.7 2 6.5l3.8 0z"/></svg>`,
  JPY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><circle cx="18" cy="12" r="6" fill="#bc002d"/></svg>`,
  VND: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#da251d"/><path fill="#ff0" d="m18 4 2.2 5.5 5.8.4-4.5 3.7 1.5 5.6-5-3.2-5 3.2 1.5-5.6-4.5-3.7 5.8-.4z"/></svg>`,
  KRW: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><path fill="#cd2e3a" d="M18 6a6 6 0 0 1 0 12 3 3 0 0 0 0-6 3 3 0 0 1 0-6z"/><path fill="#0047a0" d="M18 18a6 6 0 0 1 0-12 3 3 0 0 0 0 6 3 3 0 0 1 0 6z"/></svg>`,
  SGD: `<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#ed2939"/><rect y="12" width="36" height="12" fill="#fff"/><circle cx="9" cy="6" r="3.4" fill="#fff"/><circle cx="10.5" cy="5.3" r="3" fill="#ed2939"/></svg>`,
  MYR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><path fill="#cc0001" d="M0 0h36v2H0zm0 4h36v2H0zm0 8h36v2H0zm0 16h36v2H0zm0-8h36v2H0zm0-4h36v2H0z"/><rect width="16" height="12" fill="#010066"/><path fill="#ffcc00" d="M10 3a4 4 0 1 0 0 6 3 3 0 1 1 0-6z"/></svg>`,
  GBP: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><path stroke="#fff" stroke-width="6" d="M0 0 36 24M36 0 0 24"/><path stroke="#c8102e" stroke-width="2.4" d="M0 0 36 24M36 0 0 24"/><path stroke="#fff" stroke-width="8" d="M18 0v24M0 12h36"/><path stroke="#c8102e" stroke-width="4" d="M18 0v24M0 12h36"/></svg>`,
  AUD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><path stroke="#fff" stroke-width="5" d="M0 0 18 12M18 0 0 12"/><path stroke="#c8102e" stroke-width="2" d="M0 0 18 12M18 0 0 12"/></svg>`,
  CAD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><rect width="9" height="24" fill="#d80621"/><rect x="27" width="9" height="24" fill="#d80621"/><path fill="#d80621" d="m18 5 1.4 4 2.8-1-1 3 2.8 1.5-3.5 1.1.5 4.4-3-2-3 2 .5-4.4-3.5-1.1 2.8-1.5-1-3 2.8 1z"/></svg>`,
  CHF: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#d52b1e"/><path fill="#fff" d="M15 4h6v6h6v4h-6v6h-6v-6H9v-4h6z"/></svg>`,
  HKD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#de2910"/><g fill="#fff"><circle cx="18" cy="12" r="3"/><path d="M18 5c-4 0-5 5-1 7-2-4 1-5 1-7zm0 14c4 0 5-5 1-7 2 4-1 5-1 7z"/></g></svg>`,
  INR: `<svg viewBox="0 0 36 24"><rect width="36" height="8" fill="#ff9933"/><rect y="8" width="36" height="8" fill="#fff"/><rect y="16" width="36" height="8" fill="#138808"/><circle cx="18" cy="12" r="3" fill="none" stroke="#000080" stroke-width="1"/></svg>`,
  IDR: `<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#ce1126"/><rect y="12" width="36" height="12" fill="#fff"/></svg>`,
  LAK: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#ce1126"/><rect y="6" width="36" height="12" fill="#002868"/><circle cx="18" cy="12" r="4.2" fill="#fff"/></svg>`,
  PHP: `<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#0038a8"/><rect y="12" width="36" height="12" fill="#ce1126"/><path fill="#fff" d="M0 0v24l17-12z"/><circle cx="5" cy="12" r="1.5" fill="#fcd116"/></svg>`,
  NZD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><path stroke="#fff" stroke-width="5" d="M0 0 18 12M18 0 0 12"/><path stroke="#c8102e" stroke-width="2" d="M0 0 18 12M18 0 0 12"/></svg>`,
  TWD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fe0000"/><rect width="16" height="12" fill="#000095"/><circle cx="8" cy="6" r="3.3" fill="#fff"/></svg>`,
  AED: `<svg viewBox="0 0 36 24"><rect width="36" height="8" fill="#009a49"/><rect y="8" width="36" height="8" fill="#fff"/><rect y="16" width="36" height="8" fill="#000"/><rect width="8" height="24" fill="#ff0000"/></svg>`,
  SAR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#006c35"/><path stroke="#fff" stroke-width="1.4" d="M8 15h20M11 18h14"/></svg>`,
  MMK: `<svg viewBox="0 0 36 24"><rect width="36" height="8" fill="#fecb00"/><rect y="8" width="36" height="8" fill="#34b233"/><rect y="16" width="36" height="8" fill="#ea2839"/><path fill="#fff" d="m18 3 2.5 6 6.5.5-5 4.2 1.7 6.3-5.7-3.5-5.7 3.5 1.7-6.3-5-4.2 6.5-.5z"/></svg>`
};

const CURRENCY_NAMES = {
  USD: "US Dollar",
  KHR: "Cambodian Riel",
  THB: "Thai Baht",
  EUR: "Euro",
  CNY: "Chinese Yuan",
  JPY: "Japanese Yen",
  VND: "Vietnamese Dong",
  KRW: "South Korean Won",
  SGD: "Singapore Dollar",
  MYR: "Malaysian Ringgit",
  GBP: "British Pound",
  AUD: "Australian Dollar",
  CAD: "Canadian Dollar",
  CHF: "Swiss Franc",
  HKD: "Hong Kong Dollar",
  INR: "Indian Rupee",
  IDR: "Indonesian Rupiah",
  LAK: "Lao Kip",
  PHP: "Philippine Peso",
  NZD: "New Zealand Dollar",
  TWD: "Taiwan Dollar",
  AED: "UAE Dirham",
  SAR: "Saudi Riyal",
  MMK: "Myanmar Kyat"
};

function flagSVG(code) {
  return FLAG_SVG[code] ||
    `<svg viewBox="0 0 36 24"><rect width="36" height="24" rx="3" fill="#9aa4b2"/></svg>`;
}

function flagMarkup(code, extraClass = "") {
  return `
    <span class="currency-flag ${extraClass}"
          role="img"
          aria-label="${escapeHTML(code)}">
      ${flagSVG(code)}
    </span>
  `;
}

/* =====================================================
   5. TABLE HELPERS
===================================================== */

function table(headers, rows, options = {}) {
  if (!rows || !rows.length) {
    return emptyState(t("noRecords"));
  }

  const compact =
    options.compact ? " table-compact" : "";

  return `
    <div class="table-box${compact}">
      <table>
        <thead>
          <tr>
            ${headers.map(header =>
              `<th>${escapeHTML(header)}</th>`
            ).join("")}
          </tr>
        </thead>
        <tbody>
          ${rows.map(row => `
            <tr>
              ${row.map(cell => `<td>${cell}</td>`).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function currencyCell(code) {
  return `
    <span class="currency-cell">
      ${flagMarkup(code)}
      <strong>${escapeHTML(code)}</strong>
    </span>
  `;
}

/* =====================================================
   6. API REQUEST
===================================================== */

async function fetchMarketData() {
  const response = await fetch(
    `${API_BASE}?_=${Date.now()}`,
    {
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json"
      }
    }
  );

  if (!response.ok) {
    throw new Error(`API HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!data || data.success !== true) {
    throw new Error(
      data?.error || "Invalid API response"
    );
  }

  return data;
}

/* =====================================================
   7. DASHBOARD
===================================================== */

function renderDashboard() {
  if (!marketData) return;

  const exchange = marketData.exchange || {};
  const gold = marketData.gold || {};
  const oil = marketData.oil || {};

  const officialValue =
    number(
      exchange.localOfficial?.value ??
      exchange.localOfficial?.rate
    );

  const marketValue =
    number(
      exchange.market?.usdKhr ??
      exchange.marketReference?.usdKhr ??
      exchange.market?.value ??
      exchange.marketReference?.value
    );

  const displayedUsdKhr =
    officialValue ??
    number(exchange.usdKhr) ??
    marketValue;

  setText(
    "vUsdKhr",
    displayedUsdKhr === null
      ? "--"
      : `${money(displayedUsdKhr, 0)} ៛`
  );

  setText(
    "srcEx",
    officialValue !== null
      ? (exchange.localOfficial?.source || t("officialSource"))
      : t("marketSource")
  );

  setText(
    "stEx",
    officialValue !== null
      ? t("official")
      : t("reference")
  );

  setText(
    "vGold",
    number(gold.spotUsd) === null
      ? "--"
      : usd(gold.spotUsd, 2)
  );

  setText(
    "srcGd",
    gold.source || t("goldSource")
  );

  setText(
    "stGd",
    statusText(gold.status)
  );

  setText(
    "vBrent",
    number(oil.brentUsd) === null
      ? "--"
      : usd(oil.brentUsd, 2)
  );

  setText(
    "srcOil",
    oil.sources?.international ||
    t("internationalSource")
  );

  setText(
    "stOil",
    statusText(oil.status)
  );

  const fuel =
    number(oil.localGasolineKhr) ??
    number(oil.localDieselKhr);

  setText(
    "vFuel",
    fuel === null ? "--" : khr(fuel)
  );

  setText(
    "srcFuel",
    oil.fuelSource || t("fuelSource")
  );

  setText(
    "stFuel",
    statusText(oil.localStatus)
  );
}

/* =====================================================
   8. CURRENCY CONVERTER
===================================================== */

function getConverterRates() {
  const raw =
    marketData?.exchange?.converterRates || {};

  return Object.fromEntries(
    Object.entries(raw)
      .map(([code, value]) => [
        code,
        number(value)
      ])
      .filter(([, value]) =>
        value !== null && value > 0
      )
  );
}

function renderConverterOptions() {
  const from = $("cFrom");
  const to = $("cTo");

  if (!from || !to) return;

  const rates = getConverterRates();

  const codes = Object.keys(rates).sort(
    (a, b) =>
      a === "USD"
        ? -1
        : b === "USD"
          ? 1
          : a.localeCompare(b)
  );

  const oldFrom = from.value || "USD";
  const oldTo = to.value || "KHR";

  const options = codes.map(code => `
    <option value="${escapeHTML(code)}">
      ${escapeHTML(code)} - ${escapeHTML(
        CURRENCY_NAMES[code] || code
      )}
    </option>
  `).join("");

  from.innerHTML = options;
  to.innerHTML = options;

  from.value = codes.includes(oldFrom)
    ? oldFrom
    : codes.includes("USD")
      ? "USD"
      : codes[0] || "";

  to.value = codes.includes(oldTo)
    ? oldTo
    : codes.includes("KHR")
      ? "KHR"
      : codes[0] || "";
}

function renderConverter() {
  if (!marketData) return;

  const amountInput = $("cAmt");
  const fromInput = $("cFrom");
  const toInput = $("cTo");

  if (!amountInput || !fromInput || !toInput) {
    return;
  }

  const amount = number(amountInput.value);
  const from = fromInput.value;
  const to = toInput.value;

  const rates = getConverterRates();

  const fromRate = rates[from];
  const toRate = rates[to];

  if (
    amount === null ||
    amount < 0 ||
    !fromRate ||
    !toRate
  ) {
    setText("cRes", "--");
    setText("cRate", t("unavailable"));
    setHTML("cFlag", "");
    return;
  }

  const result =
    amount / fromRate * toRate;

  setText(
    "cRes",
    `${money(result, 2)} ${to}`
  );

  setText(
    "cRate",
    `1 ${from} = ${money(
      toRate / fromRate,
      5
    )} ${to}`
  );

  setHTML(
    "cFlag",
    flagMarkup(to, "result-flag")
  );
}

/* =====================================================
   9. OFFICIAL EXCHANGE RATE
===================================================== */

function renderOfficialExchange(exchange) {
  const official =
    exchange.localOfficial || {};

  const value = number(
    official.value ?? official.rate
  );

  const dateValue =
    official.date || official.createdAt;

  return `
    ${sectionTitle(t("official"))}

    <div class="stat official-rate-card">

      <div class="stat-label">
        ${currencyCell("USD")}
        USD / KHR
      </div>

      <div class="stat-val">
        ${value === null
          ? "--"
          : `${money(value, 0)} ៛`}
      </div>

      <div class="stat-sub">
        ${escapeHTML(
          official.source || t("officialSource")
        )}
      </div>

      <div class="stat-sub">
        ${escapeHTML(t("date"))}:
        ${formatDate(dateValue)}
      </div>

      ${statusBadge(official.status)}

      ${official.bid !== null &&
        official.bid !== undefined
        ? `<p class="data-subtitle">
            ${escapeHTML(t("buy"))}:
            ${money(official.bid, 2)} KHR
          </p>`
        : ""}

      ${official.ask !== null &&
        official.ask !== undefined
        ? `<p class="data-subtitle">
            ${escapeHTML(t("sell"))}:
            ${money(official.ask, 2)} KHR
          </p>`
        : ""}

      <p class="data-subtitle">
        ${escapeHTML(t("officialNote"))}
      </p>

      ${official.note
        ? `<p class="data-subtitle">
            ${escapeHTML(official.note)}
          </p>`
        : ""}

      ${official.sourceUrl
        ? `<p class="data-subtitle">
            <a href="${escapeHTML(official.sourceUrl)}"
               target="_blank"
               rel="noopener noreferrer">
              ${escapeHTML(official.sourceUrl)}
            </a>
          </p>`
        : ""}

    </div>
  `;
}

/* =====================================================
   10. INTERNATIONAL MARKET REFERENCE
===================================================== */

function renderMarketReference(exchange) {
  const reference =
    exchange.market ||
    exchange.marketReference ||
    {};

  const value = number(
    reference.usdKhr ?? reference.value
  );

  return `
    ${sectionTitle(t("market"))}

    <div class="stat">

      <div class="stat-label">
        ${currencyCell("USD")}
        USD / KHR
      </div>

      <div class="stat-val">
        ${value === null
          ? "--"
          : `${money(value, 3)} ៛`}
      </div>

      <div class="stat-sub">
        ${escapeHTML(
          reference.source || t("marketSource")
        )}
      </div>

      <div class="stat-sub">
        ${escapeHTML(t("date"))}:
        ${formatDate(reference.asOf)}
      </div>

      ${statusBadge(reference.status)}

    </div>
  `;
}

/* =====================================================
   11. BANK BUY / SELL RATES
   Supports:
   - exchange.bank (API v3.0.0)
   - exchange.bankRates (older API)
===================================================== */

function renderSingleBank(bank) {
  if (!bank || typeof bank !== "object") {
    return "";
  }

  const rates =
    Array.isArray(bank.rates)
      ? bank.rates
      : [];

  let html = `
    <section class="bank-rate-block panel">

      <div class="bank-rate-heading">
        <h3 class="sec-title">
          ${escapeHTML(
            bank.bank ||
            bank.name ||
            t("bank")
          )}
        </h3>

        ${statusBadge(bank.status)}
      </div>

      <p class="data-subtitle">
        ${escapeHTML(t("date"))}:
        ${formatDate(
          bank.asOf || bank.updatedAt
        )}
      </p>

      <p class="data-subtitle">
        ${escapeHTML(t("source"))}:
        ${escapeHTML(bank.source || bank.name || bank.bank || "--")}
      </p>
  `;

  if (rates.length) {
    const rows = rates.map(rate => {
      const pair =
        rate.pair ||
        `${rate.base || ""}/${rate.quote || ""}`;

      return [
        `<strong>${escapeHTML(pair)}</strong>`,
        `<span class="bold-num">${money(rate.buy, 4)}</span>`,
        `<span class="blue-num">${money(rate.sell, 4)}</span>`
      ];
    });

    html += table(
      [
        t("currency"),
        t("buy"),
        t("sell")
      ],
      rows,
      { compact: true }
    );

  } else {
    html += emptyState(
      bank.error || t("bankUnavailable")
    );
  }

  if (bank.usdKhr !== null && bank.usdKhr !== undefined) {
    html += `
      <p class="data-subtitle">
        USD / KHR:
        <strong>${money(bank.usdKhr, 2)} ៛</strong>
      </p>
    `;
  }

  if (bank.thbKhr !== null && bank.thbKhr !== undefined) {
    html += `
      <p class="data-subtitle">
        THB / KHR:
        <strong>${money(bank.thbKhr, 2)} ៛</strong>
      </p>
    `;
  }

  if (bank.error) {
    html += `
      <p class="data-subtitle">
        ${escapeHTML(t("bankError"))}:
        ${escapeHTML(bank.error)}
      </p>
    `;
  }

  if (bank.note) {
    html += `
      <p class="data-subtitle">
        ${escapeHTML(bank.note)}
      </p>
    `;
  }

  if (bank.sourceUrl) {
    html += `
      <p class="data-subtitle">
        <a href="${escapeHTML(bank.sourceUrl)}"
           target="_blank"
           rel="noopener noreferrer">
          ${escapeHTML(bank.sourceUrl)}
        </a>
      </p>
    `;
  }

  html += `</section>`;

  return html;
}

function renderBankRates(bankData) {
  let banks = [];

  if (Array.isArray(bankData)) {
    banks = bankData;
  } else if (
    bankData &&
    typeof bankData === "object"
  ) {
    banks = [bankData];
  }

  if (!banks.length) {
    return `
      ${sectionTitle(t("bankRates"))}
      ${emptyState(t("noBankData"))}
    `;
  }

  let html = sectionTitle(t("bankRates"));

  banks.forEach(bank => {
    html += renderSingleBank(bank);
  });

  return html;
}

/* =====================================================
   12. EXCHANGE PAGE
===================================================== */

function renderExchange() {
  if (!marketData) return;

  const exchange =
    marketData.exchange || {};

  let html =
    renderOfficialExchange(exchange);

  html +=
    renderMarketReference(exchange);

  /* KHR reference rates */

  html += sectionTitle(
    t("referenceKhr")
  );

  const localRows =
    (Array.isArray(exchange.rates)
      ? exchange.rates
      : []
    ).map(item => [
      currencyCell(item.currency),

      number(item.rateKhr) !== null
        ? `<span class="bold-num">
            ${money(item.rateKhr, 4)} ៛
          </span>`
        : "--",

      escapeHTML(item.source || "")
    ]);

  html += table(
    [
      t("currency"),
      "KHR",
      t("source")
    ],
    localRows
  );

  /* International USD reference */

  html += sectionTitle(
    t("internationalRates")
  );

  const internationalRows =
    (Array.isArray(exchange.international)
      ? exchange.international
      : []
    ).map(item => [
      currencyCell(item.currency),

      number(item.rateUsd) !== null
        ? `<span class="bold-num">
            ${money(item.rateUsd, 7)} USD
          </span>`
        : "--",

      escapeHTML(item.source || "")
    ]);

  html += table(
    [
      t("currency"),
      "USD",
      t("source")
    ],
    internationalRows
  );

  /*
    API v3.0.0:
    exchange.bank

    Older API:
    exchange.bankRates
  */

  const bankData =
    exchange.bank ??
    exchange.bankRates;

  html += renderBankRates(bankData);

  html += `
    <p class="data-subtitle">
      ${escapeHTML(t("bankNote"))}
    </p>
  `;

  setHTML(
    "exchangeContent",
    html
  );
}

/* =====================================================
   13. GOLD PAGE
===================================================== */

function renderGold() {
  if (!marketData) return;

  const gold =
    marketData.gold || {};

  setText(
    "goldSpotValue",
    number(gold.spotUsd) === null
      ? "--"
      : `${usd(gold.spotUsd, 2)} / oz`
  );

  setText(
    "goldSpotSource",
    `${gold.source || t("goldSource")} · ${
      formatDateTime(gold.asOf)
    }`
  );

  let html =
    sectionTitle(t("localGold"));

  if (
    Array.isArray(gold.local) &&
    gold.local.length
  ) {
    const rows = gold.local.map(item => [
      `
        <strong>
          ${escapeHTML(item.name || `${item.karat || ""}K`)}
        </strong>
        <div class="stat-sub">
          ${escapeHTML(item.khmer || "")}
        </div>
      `,

      `<span class="gold-price">
        ${money(item.khrPerGram, 0)} ៛
      </span>`,

      `<span class="gold-price">
        ${money(item.khrPerHun, 0)} ៛
      </span>`,

      `<span class="gold-price">
        ${money(item.khrPerChi, 0)} ៛
      </span>`,

      `<span class="gold-price">
        ${money(item.khrPerDamlung, 0)} ៛
      </span>`
    ]);

    html += table(
      [
        t("goldPurity"),
        t("gram"),
        t("hun"),
        t("chi"),
        t("damlung")
      ],
      rows,
      { compact: true }
    );

  } else {
    html += emptyState(
      gold.error || t("noGoldData")
    );
  }

  html += `
    ${sectionTitle(t("shopPrice"))}

    <div class="stat">

      <div class="stat-label">
        ${escapeHTML(t("shopNotConnected"))}
      </div>

      <div class="stat-val">--</div>

      <div class="stat-sub">
        ${escapeHTML(
          gold.shopPrices?.note ||
          t("shopNotConnected")
        )}
      </div>

      ${statusBadge(
        gold.shopPrices?.status ||
        "not_connected"
      )}

    </div>

    <div class="gold-disclaimer">
      ${escapeHTML(
        gold.localNote || t("goldWarning")
      )}
    </div>
  `;

  setHTML(
    "goldContent",
    html
  );
}

/* =====================================================
   14. OIL PAGE
===================================================== */

function renderOil() {
  if (!marketData) return;

  const oil =
    marketData.oil || {};

  const cards = [
    {
      title: t("brent"),
      value: oil.brentUsd,
      date: oil.brentDate
    },
    {
      title: t("wti"),
      value: oil.wtiUsd,
      date: oil.wtiDate
    }
  ];

  let html = `
    <div class="grid-2">

      ${cards.map(item => `
        <div class="stat">

          <div class="stat-label">
            ${escapeHTML(item.title)}
          </div>

          <div class="stat-val">
            ${number(item.value) === null
              ? "--"
              : usd(item.value, 2)}
          </div>

          <div class="stat-sub">
            ${escapeHTML(t("barrel"))}
          </div>

          <div class="stat-sub">
            ${escapeHTML(t("date"))}:
            ${formatDate(item.date)}
          </div>

        </div>
      `).join("")}

    </div>

    <p class="data-subtitle">
      ${escapeHTML(
        oil.sources?.international ||
        t("internationalSource")
      )}
    </p>

    ${statusBadge(oil.status)}

    ${oil.error
      ? `<p class="data-subtitle">
          ${escapeHTML(oil.error)}
        </p>`
      : ""}
  `;

  setHTML(
    "oilContent",
    html
  );
}

/* =====================================================
   15. LOCAL FUEL PAGE
===================================================== */

function renderFuel() {
  if (!marketData) return;

  const oil =
    marketData.oil || {};

  let html = `
    <div class="grid-2">

      <div class="stat">

        <div class="stat-label">
          ${escapeHTML(t("gasoline"))}
        </div>

        <div class="stat-val">
          ${number(oil.localGasolineKhr) === null
            ? "--"
            : khr(oil.localGasolineKhr)}
        </div>

        <div class="stat-sub">
          ${escapeHTML(t("liter"))}
        </div>

      </div>

      <div class="stat">

        <div class="stat-label">
          ${escapeHTML(t("diesel"))}
        </div>

        <div class="stat-val">
          ${number(oil.localDieselKhr) === null
            ? "--"
            : khr(oil.localDieselKhr)}
        </div>

        <div class="stat-sub">
          ${escapeHTML(t("liter"))}
        </div>

      </div>

    </div>

    ${sectionTitle(t("localFuel"))}
  `;

  if (
    Array.isArray(oil.local) &&
    oil.local.length
  ) {
    const rows = oil.local.map(item => [
      `<strong>${escapeHTML(item.type || "--")}</strong>`,

      `<span class="blue-num">
        ${khr(item.priceKhr)}
      </span>`,

      formatDate(item.date),

      formatDate(item.endDate)
    ]);

    html += table(
      [
        t("currency"),
        t("liter"),
        t("startDate"),
        t("endDate")
      ],
      rows,
      { compact: true }
    );

  } else {
    html += emptyState(
      oil.fuelError || t("noFuelData")
    );
  }

  html += `
    <p class="data-subtitle">
      ${escapeHTML(
        oil.fuelSource || t("fuelSource")
      )}
    </p>

    <p class="data-subtitle">
      ${escapeHTML(t("effective"))}:
      ${formatDate(oil.localDate)}
      –
      ${formatDate(oil.localEndDate)}
    </p>

    ${statusBadge(oil.localStatus)}

    ${oil.fuelNote
      ? `<p class="data-subtitle">
          ${escapeHTML(oil.fuelNote)}
        </p>`
      : ""}
  `;

  setHTML(
    "fuelContent",
    html
  );
}

/* =====================================================
   16. UPDATED TIME
===================================================== */

function renderUpdatedTime() {
  const value = marketData?.updatedAt
    ? `${t("updated")}: ${
        formatDateTime(marketData.updatedAt)
      }`
    : t("unavailable");

  setText(
    "updatedText",
    value
  );
}

/* =====================================================
   17. RENDER ALL
===================================================== */

function renderAll() {
  renderDashboard();
  renderConverterOptions();
  renderConverter();
  renderExchange();
  renderGold();
  renderOil();
  renderFuel();
  renderUpdatedTime();
}

/* =====================================================
   18. ERROR DISPLAY
===================================================== */

function showError(error) {
  const message = `
    <div class="error-state">

      <strong>
        ${escapeHTML(t("connectionError"))}
      </strong>

      <p>
        ${escapeHTML(
          error?.message || "Network error"
        )}
      </p>

      <p>
        ${escapeHTML(t("retry"))}
      </p>

    </div>
  `;

  [
    "exchangeContent",
    "goldContent",
    "oilContent",
    "fuelContent"
  ].forEach(id => {
    setHTML(id, message);
  });

  [
    "vUsdKhr",
    "vGold",
    "vBrent",
    "vFuel"
  ].forEach(id => {
    setText(id, "--");
  });

  setText(
    "updatedText",
    t("connectionError")
  );

  setText("cRes", "--");
  setText("cRate", t("unavailable"));
  setHTML("cFlag", "");
}

/* =====================================================
   19. REFRESH MARKET DATA
===================================================== */

async function refreshMarketData() {
  if (isLoading) return;

  isLoading = true;

  const button = $("refreshBtn");

  if (button) {
    button.classList.add("is-loading");
    button.disabled = true;
  }

  try {
    marketData = await fetchMarketData();

    renderAll();

    console.info(
      "[CAMBO LIVE MARKET] Updated:",
      marketData.updatedAt,
      "Version:",
      marketData.version
    );

  } catch (error) {
    console.error(
      "[CAMBO LIVE MARKET] API Error:",
      error
    );

    showError(error);

  } finally {
    isLoading = false;

    if (button) {
      button.classList.remove("is-loading");
      button.disabled = false;
    }
  }
}

/* =====================================================
   20. EVENT LISTENERS
===================================================== */

function setupEvents() {
  $("refreshBtn")?.addEventListener(
    "click",
    refreshMarketData
  );

  $("cAmt")?.addEventListener(
    "input",
    renderConverter
  );

  $("cFrom")?.addEventListener(
    "change",
    renderConverter
  );

  $("cTo")?.addEventListener(
    "change",
    renderConverter
  );

  $("cSwap")?.addEventListener(
    "click",
    () => {
      const from = $("cFrom");
      const to = $("cTo");

      if (!from || !to) return;

      const previous = from.value;

      from.value = to.value;
      to.value = previous;

      renderConverter();
    }
  );

  document.querySelectorAll(".q-btn")
    .forEach(button => {
      button.addEventListener(
        "click",
        () => {
          const input = $("cAmt");

          if (!input) return;

          input.value =
            button.dataset.n || "100";

          renderConverter();
        }
      );
    });

  $("langSelect")?.addEventListener(
    "change",
    event => {
      currentLang =
        event.target.value === "en"
          ? "en"
          : "km";

      if (marketData) {
        renderAll();
      }
    }
  );
}

/* =====================================================
   21. INITIALIZATION
===================================================== */

function initMarketApp() {
  currentLang =
    $("langSelect")?.value === "en"
      ? "en"
      : "km";

  setupEvents();

  refreshMarketData();

  window.setInterval(
    refreshMarketData,
    REFRESH_INTERVAL
  );
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initMarketApp,
    { once: true }
  );
} else {
  initMarketApp();
}

/* =====================================================
   END CAMBO LIVE MARKET APP v6.2.0
===================================================== */
