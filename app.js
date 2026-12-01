
/* =====================================================
   CAMBO LIVE MARKET
   PREMIUM MARKET FRONTEND
   Version: 6.0.0
   Cambodia Official + Bank Market Data
===================================================== */

"use strict";

/* =====================================================
   CONFIGURATION
===================================================== */

const API_BASE = "https://cambo-live-market.vercel.app/api/market";
const REFRESH_INTERVAL = 5 * 60 * 1000;

let marketData = null;
let currentLang = "km";
let isLoading = false;

/* =====================================================
   LANGUAGE
===================================================== */

const TEXT = {
  km: {
    loading: "កំពុងទាញយកទិន្នន័យ...",
    unavailable: "មិនមានទិន្នន័យ",
    official: "អត្រាយោងផ្លូវការ",
    market: "អត្រាទីផ្សារយោង",
    bankRates: "អត្រាទិញ និងលក់របស់ធនាគារ",
    bank: "ធនាគារ",
    currency: "រូបិយប័ណ្ណ",
    buy: "ទិញចូល",
    sell: "លក់ចេញ",
    date: "កាលបរិច្ឆេទ",
    source: "ប្រភពទិន្នន័យ",
    status: "ស្ថានភាព",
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
    officialSource: "ធនាគារជាតិនៃកម្ពុជា / MEF",
    marketSource: "អត្រាទីផ្សារអន្តរជាតិ",
    derived: "គណនាយោង",
    notConfigured: "មិនទាន់កំណត់ API",
    noValue: "មិនមានតម្លៃ",
    marketOverview: "សង្ខេបទីផ្សារ",
    goldSource: "ប្រភពមាស",
    fuelSource: "ក្រសួងពាណិជ្ជកម្ម / MEF",
    internationalSource: "ប្រភពអន្តរជាតិ",
    usdKhr: "អត្រា USD / KHR",
    noRecords: "មិនមានទិន្នន័យដែលអាចបង្ហាញបានទេ។"
  },

  en: {
    loading: "Loading market data...",
    unavailable: "Unavailable",
    official: "Official reference rate",
    market: "Market reference rate",
    bankRates: "Bank buy and sell rates",
    bank: "Bank",
    currency: "Currency",
    buy: "Buy",
    sell: "Sell",
    date: "Date",
    source: "Data source",
    status: "Status",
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
    officialSource: "National Bank of Cambodia / MEF",
    marketSource: "International market reference",
    derived: "Calculated reference",
    notConfigured: "API not configured",
    noValue: "No value",
    marketOverview: "Market overview",
    goldSource: "Gold source",
    fuelSource: "Ministry of Commerce / MEF",
    internationalSource: "International source",
    usdKhr: "USD / KHR rate",
    noRecords: "No records available."
  }
};

/* =====================================================
   HELPERS
===================================================== */

const $ = id => document.getElementById(id);

function t(key) {
  return TEXT[currentLang]?.[key] || TEXT.km[key] || key;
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

function number(value, decimals = 2) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const result = Number(value);

  return Number.isFinite(result)
    ? result
    : null;
}

function money(value, decimals = 2) {
  const n = number(value);

  if (n === null) return "--";

  return new Intl.NumberFormat(
    currentLang === "km" ? "en-US" : "en-US",
    {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals
    }
  ).format(n);
}

function khr(value) {
  const n = number(value);

  return n === null
    ? "--"
    : money(n, 0) + " ៛";
}

function usd(value, decimals = 2) {
  const n = number(value);

  return n === null
    ? "--"
    : "$" + money(n, decimals);
}

function formatDate(value) {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return escapeHTML(value);
  }

  return new Intl.DateTimeFormat(
    currentLang === "km" ? "km-KH" : "en-GB",
    {
      timeZone: "Asia/Phnom_Penh",
      year: "numeric",
      month: "short",
      day: "numeric"
    }
  ).format(date);
}

function formatDateTime(value) {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return escapeHTML(value);
  }

  return new Intl.DateTimeFormat(
    currentLang === "km" ? "km-KH" : "en-GB",
    {
      timeZone: "Asia/Phnom_Penh",
      dateStyle: "medium",
      timeStyle: "short"
    }
  ).format(date);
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

function statusClass(status) {
  return status === "live" || status === "derived"
    ? "pill pill-ok"
    : "pill pill-warn";
}

function statusBadge(status) {
  return `
    <span class="${statusClass(status)}">
      ${escapeHTML(statusText(status))}
    </span>
  `;
}

function table(headers, rows) {
  if (!rows || !rows.length) {
    return `<div class="empty-state">${escapeHTML(t("noRecords"))}</div>`;
  }

  return `
    <div class="table-box">
      <table>
        <thead>
          <tr>
            ${headers.map(h => `<th>${escapeHTML(h)}</th>`).join("")}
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

function sectionTitle(title, subtitle = "") {
  return `
    <h3 class="sec-title">${escapeHTML(title)}</h3>
    ${subtitle ? `<p class="data-subtitle">${escapeHTML(subtitle)}</p>` : ""}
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
  const element = $(id);

  if (element) {
    element.textContent = value ?? "--";
  }
}

function setHTML(id, value) {
  const element = $(id);

  if (element) {
    element.innerHTML = value;
  }
}

/* =====================================================
   API REQUEST
===================================================== */

async function fetchMarketData() {
  const response = await fetch(API_BASE + "?_=" + Date.now(), {
    method: "GET",
    cache: "no-store",
    headers: {
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error("API HTTP " + response.status);
  }

  const data = await response.json();

  if (!data || data.success !== true) {
    throw new Error(data?.error || "Invalid API response");
  }

  return data;
}

/* =====================================================
   DASHBOARD
===================================================== */

function renderDashboard() {
  if (!marketData) return;

  const exchange = marketData.exchange || {};
  const gold = marketData.gold || {};
  const oil = marketData.oil || {};

  const fuelPrice =
    number(oil.localGasolineKhr) ??
    number(oil.localDieselKhr);

  /* USD / KHR */

  setText(
    "vUsdKhr",
    exchange.usdKhr
      ? money(exchange.usdKhr, 0) + " ៛"
      : "--"
  );

  setText(
    "srcEx",
    exchange.localOfficial?.status === "live"
      ? t("officialSource")
      : t("marketSource")
  );

  setText(
    "stEx",
    exchange.localOfficial?.status === "live"
      ? t("official")
      : t("reference")
  );

  /* GOLD */

  setText(
    "vGold",
    gold.spotUsd
      ? usd(gold.spotUsd, 2)
      : "--"
  );

  setText(
    "srcGd",
    gold.source || t("goldSource")
  );

  setText(
    "stGd",
    statusText(gold.status)
  );

  /* INTERNATIONAL OIL */

  setText(
    "vBrent",
    oil.brentUsd !== null && oil.brentUsd !== undefined
      ? usd(oil.brentUsd, 2)
      : "--"
  );

  setText(
    "srcOil",
    oil.sources?.international || t("internationalSource")
  );

  setText(
    "stOil",
    statusText(oil.status)
  );

  /* LOCAL FUEL */

  setText(
    "vFuel",
    fuelPrice !== null
      ? khr(fuelPrice)
      : "--"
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
   CURRENCY CONVERTER
===================================================== */

function getConverterRates() {
  const rates = marketData?.exchange?.converterRates || {};

  return Object.fromEntries(
    Object.entries(rates)
      .map(([code, value]) => [code, number(value)])
      .filter(([, value]) => value !== null && value > 0)
  );
}

function renderConverterOptions() {
  const from = $("cFrom");
  const to = $("cTo");

  if (!from || !to) return;

  const rates = getConverterRates();
  const currencies = Object.keys(rates);

  const labels = {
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
    AUD: "Australian Dollar"
  };

  const currentFrom = from.value || "USD";
  const currentTo = to.value || "KHR";

  const options = currencies.map(code => `
    <option value="${escapeHTML(code)}">
      ${escapeHTML(code)} - ${escapeHTML(labels[code] || code)}
    </option>
  `).join("");

  from.innerHTML = options;
  to.innerHTML = options;

  from.value = currencies.includes(currentFrom)
    ? currentFrom
    : currencies.includes("USD") ? "USD" : currencies[0];

  to.value = currencies.includes(currentTo)
    ? currentTo
    : currencies.includes("KHR") ? "KHR" : currencies[0];
}

function renderConverter() {
  if (!marketData) return;

  const amountInput = $("cAmt");
  const fromInput = $("cFrom");
  const toInput = $("cTo");

  if (!amountInput || !fromInput || !toInput) return;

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
    return;
  }

  const result = amount / fromRate * toRate;

  setText(
    "cRes",
    money(result, 2) + " " + to
  );

  setText(
    "cRate",
    `1 ${from} = ${money(toRate / fromRate, 4)} ${to}`
  );

  setText(
    "cFlag",
    ""
  );
}

/* =====================================================
   EXCHANGE PAGE
===================================================== */

function renderOfficialExchange(exchange) {
  const official = exchange.localOfficial || {};

  return `
    ${sectionTitle(t("official"))}

    <div class="stat">
      <div class="stat-label">USD / KHR</div>
      <div class="stat-val">
        ${official.value ? money(official.value, 0) + " ៛" : "--"}
      </div>
      <div class="stat-sub">
        ${escapeHTML(official.source || t("officialSource"))}
      </div>
      <div class="stat-sub">
        ${escapeHTML(t("date"))}: ${escapeHTML(formatDate(official.date))}
      </div>
      ${statusBadge(official.status)}
    </div>

    ${official.bid !== null && official.bid !== undefined
      ? `<p class="data-subtitle">Bid: ${money(official.bid, 2)} KHR</p>`
      : ""}

    ${official.ask !== null && official.ask !== undefined
      ? `<p class="data-subtitle">Ask: ${money(official.ask, 2)} KHR</p>`
      : ""}

    ${official.error
      ? `<p class="data-subtitle">${escapeHTML(official.error)}</p>`
      : ""}
  `;
}

function renderBankRates(banks) {
  if (!Array.isArray(banks)) return emptyState(t("noBankData"));

  let html = sectionTitle(t("bankRates"));

  banks.forEach(bank => {
    html += `
      <div class="bank-rate-block">
        <h3 class="sec-title">${escapeHTML(bank.bank || t("bank"))}</h3>

        ${statusBadge(bank.status)}

        <p class="data-subtitle">
          ${escapeHTML(t("date"))}: ${escapeHTML(formatDate(bank.asOf))}
        </p>
    `;

    if (Array.isArray(bank.rates) && bank.rates.length) {
      const rows = bank.rates.map(rate => [
        `<strong>${escapeHTML(rate.pair || rate.base + "/" + rate.quote)}</strong>`,
        `<span class="bold-num">${money(rate.buy, 4)}</span>`,
        `<span class="blue-num">${money(rate.sell, 4)}</span>`
      ]);

      html += table(
        [t("currency"), t("buy"), t("sell")],
        rows
      );
    } else {
      html += emptyState(
        bank.error || t("noBankData")
      );
    }

    html += `
      <p class="data-subtitle">
        ${escapeHTML(bank.note || bank.source || "")}
      </p>
      </div>
    `;
  });

  return html;
}

function renderExchange() {
  if (!marketData) return;

  const exchange = marketData.exchange || {};

  let html = renderOfficialExchange(exchange);

  html += `
    ${sectionTitle(t("market"))}
  `;

  const reference = exchange.marketReference || {};

  html += `
    <div class="stat">
      <div class="stat-label">USD / KHR</div>
      <div class="stat-val">
        ${reference.value ? money(reference.value, 2) + " ៛" : "--"}
      </div>
      <div class="stat-sub">
        ${escapeHTML(reference.source || t("marketSource"))}
      </div>
      <div class="stat-sub">
        ${escapeHTML(t("date"))}: ${escapeHTML(formatDate(reference.asOf))}
      </div>
      ${statusBadge(reference.status)}
    </div>
  `;

  html += sectionTitle(
    currentLang === "km"
      ? "អត្រាប្តូរប្រាក់យោងជា រៀល"
      : "Currency reference in KHR"
  );

  const localRows = Array.isArray(exchange.rates)
    ? exchange.rates.map(item => [
        `<strong>${escapeHTML(item.currency)}</strong>`,
        item.rateKhr !== null && item.rateKhr !== undefined
          ? `<span class="bold-num">${money(item.rateKhr, 4)} ៛</span>`
          : "--",
        escapeHTML(item.source || "")
      ])
    : [];

  html += table(
    [t("currency"), "KHR", t("source")],
    localRows
  );

  html += sectionTitle(
    currentLang === "km"
      ? "អត្រាប្តូរប្រាក់អន្តរជាតិ"
      : "International currency reference"
  );

  const internationalRows = Array.isArray(exchange.international)
    ? exchange.international.map(item => [
        `<strong>${escapeHTML(item.currency)}</strong>`,
        item.rateUsd !== null && item.rateUsd !== undefined
          ? `<span class="bold-num">${money(item.rateUsd, 6)} USD</span>`
          : "--",
        escapeHTML(item.source || "")
      ])
    : [];

  html += table(
    [t("currency"), "USD", t("source")],
    internationalRows
  );

  html += renderBankRates(exchange.bankRates);

  html += `
    <p class="data-subtitle">
      ${escapeHTML(currentLang === "km"
        ? "ចំណាំ៖ អត្រាធនាគារអាចខុសគ្នាតាមសាខា និងពេលវេលាប្រតិបត្តិការ។ សូមផ្ទៀងផ្ទាត់ជាមួយធនាគារមុនធ្វើប្រតិបត្តិការ។"
        : "Note: Bank rates may vary by branch and transaction time. Confirm with the bank before transacting.")}
    </p>
  `;

  setHTML("exchangeContent", html);
}

/* =====================================================
   GOLD PAGE
===================================================== */

function renderGold() {
  if (!marketData) return;

  const gold = marketData.gold || {};

  setText(
    "goldSpotValue",
    gold.spotUsd
      ? usd(gold.spotUsd, 2) + " / oz"
      : "--"
  );

  setText(
    "goldSpotSource",
    `${gold.source || t("goldSource")} · ${formatDateTime(gold.asOf)}`
  );

  let html = `
    ${sectionTitle(t("localGold"))}
  `;

  if (Array.isArray(gold.local) && gold.local.length) {
    const rows = gold.local.map(item => [
      `<strong>${escapeHTML(item.name || item.karat + "K")}</strong>
       <div class="stat-sub">${escapeHTML(item.khmer || "")}</div>`,
      `${money(item.khrPerGram, 0)} ៛`,
      `${money(item.khrPerHun, 0)} ៛`,
      `${money(item.khrPerChi, 0)} ៛`,
      `${money(item.khrPerDamlung, 0)} ៛`
    ]);

    html += table(
      [
        t("goldPurity"),
        t("gram"),
        t("hun"),
        t("chi"),
        t("damlung")
      ],
      rows
    );
  } else {
    html += emptyState(
      gold.error || t("noGoldData")
    );
  }

  html += `
    ${sectionTitle(t("shopPrice"))}

    <div class="stat">
      <div class="stat-label">${escapeHTML(t("shopNotConnected"))}</div>
      <div class="stat-val">--</div>
      <div class="stat-sub">
        ${escapeHTML(gold.shopPrices?.note || t("shopNotConnected"))}
      </div>
      ${statusBadge(gold.shopPrices?.status || "not_connected")}
    </div>

    <div class="gold-disclaimer">
      ${escapeHTML(gold.localNote || t("goldWarning"))}
    </div>
  `;

  setHTML("goldContent", html);
}

/* =====================================================
   INTERNATIONAL OIL PAGE
===================================================== */

function renderOil() {
  if (!marketData) return;

  const oil = marketData.oil || {};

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
          <div class="stat-label">${escapeHTML(item.title)}</div>
          <div class="stat-val">
            ${item.value !== null && item.value !== undefined
              ? usd(item.value, 2)
              : "--"}
          </div>
          <div class="stat-sub">${escapeHTML(t("barrel"))}</div>
          <div class="stat-sub">
            ${escapeHTML(t("date"))}: ${escapeHTML(formatDate(item.date))}
          </div>
        </div>
      `).join("")}
    </div>
  `;

  html += `
    <p class="data-subtitle">
      ${escapeHTML(oil.sources?.international || t("internationalSource"))}
    </p>
    ${statusBadge(oil.status)}
  `;

  if (oil.note) {
    html += `<p class="data-subtitle">${escapeHTML(oil.note)}</p>`;
  }

  if (oil.error) {
    html += `<p class="data-subtitle">${escapeHTML(oil.error)}</p>`;
  }

  setHTML("oilContent", html);
}

/* =====================================================
   CAMBODIA LOCAL FUEL
===================================================== */

function renderFuel() {
  if (!marketData) return;

  const oil = marketData.oil || {};

  let html = `
    <div class="grid-2">
      <div class="stat">
        <div class="stat-label">${escapeHTML(t("gasoline"))}</div>
        <div class="stat-val">
          ${oil.localGasolineKhr !== null &&
            oil.localGasolineKhr !== undefined
              ? khr(oil.localGasolineKhr)
              : "--"}
        </div>
        <div class="stat-sub">${escapeHTML(t("liter"))}</div>
      </div>

      <div class="stat">
        <div class="stat-label">${escapeHTML(t("diesel"))}</div>
        <div class="stat-val">
          ${oil.localDieselKhr !== null &&
            oil.localDieselKhr !== undefined
              ? khr(oil.localDieselKhr)
              : "--"}
        </div>
        <div class="stat-sub">${escapeHTML(t("liter"))}</div>
      </div>
    </div>
  `;

  html += `
    ${sectionTitle(t("localFuel"))}
  `;

  if (Array.isArray(oil.local) && oil.local.length) {
    const rows = oil.local.map(item => [
      `<strong>${escapeHTML(item.type || "--")}</strong>`,
      `<span class="blue-num">${khr(item.priceKhr)}</span>`,
      escapeHTML(formatDate(item.date)),
      escapeHTML(formatDate(item.endDate))
    ]);

    html += table(
      [
        t("currency"),
        t("liter"),
        currentLang === "km" ? "ថ្ងៃចាប់ផ្តើម" : "Start date",
        currentLang === "km" ? "ថ្ងៃបញ្ចប់" : "End date"
      ],
      rows
    );
  } else {
    html += emptyState(
      oil.fuelError || t("noFuelData")
    );
  }

  html += `
    <p class="data-subtitle">
      ${escapeHTML(oil.fuelSource || t("fuelSource"))}
    </p>

    <p class="data-subtitle">
      ${escapeHTML(t("effective"))}:
      ${escapeHTML(formatDate(oil.localDate))}
      –
      ${escapeHTML(formatDate(oil.localEndDate))}
    </p>

    ${statusBadge(oil.localStatus)}

    ${oil.fuelNote
      ? `<p class="data-subtitle">${escapeHTML(oil.fuelNote)}</p>`
      : ""}
  `;

  setHTML("fuelContent", html);
}

/* =====================================================
   LAST UPDATED
===================================================== */

function renderUpdatedTime() {
  const text = marketData?.updatedAt
    ? `${t("updated")}: ${formatDateTime(marketData.updatedAt)}`
    : t("unavailable");

  setText("updatedText", text);
}

/* =====================================================
   RENDER ALL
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
   ERROR HANDLING
===================================================== */

function showError(error) {
  const message = `
    <div class="error-state">
      <strong>${escapeHTML(t("connectionError"))}</strong>
      <p>${escapeHTML(error?.message || "Network error")}</p>
      <p>${escapeHTML(t("retry"))}</p>
    </div>
  `;

  [
    "exchangeContent",
    "goldContent",
    "oilContent",
    "fuelContent"
  ].forEach(id => setHTML(id, message));

  setText("vUsdKhr", "--");
  setText("vGold", "--");
  setText("vBrent", "--");
  setText("vFuel", "--");

  setText("updatedText", t("connectionError"));
  setText("cRes", "--");
  setText("cRate", t("unavailable"));
}

/* =====================================================
   REFRESH DATA
===================================================== */

async function refreshMarketData() {
  if (isLoading) return;

  isLoading = true;

  const refreshButton = $("refreshBtn");

  if (refreshButton) {
    refreshButton.classList.add("is-loading");
    refreshButton.disabled = true;
  }

  try {
    const data = await fetchMarketData();

    marketData = data;

    renderAll();

    console.info(
      "[CAMBO LIVE MARKET] Updated:",
      data.updatedAt,
      "Version:",
      data.version
    );

  } catch (error) {
    console.error(
      "[CAMBO LIVE MARKET] API Error:",
      error
    );

    showError(error);

  } finally {
    isLoading = false;

    if (refreshButton) {
      refreshButton.classList.remove("is-loading");
      refreshButton.disabled = false;
    }
  }
}

/* =====================================================
   EVENT LISTENERS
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

  $("cSwap")?.addEventListener("click", () => {
    const from = $("cFrom");
    const to = $("cTo");

    if (!from || !to) return;

    const oldFrom = from.value;

    from.value = to.value;
    to.value = oldFrom;

    renderConverter();
  });

  document.querySelectorAll(".q-btn").forEach(button => {
    button.addEventListener("click", () => {
      const input = $("cAmt");

      if (!input) return;

      input.value = button.dataset.n || "100";

      renderConverter();
    });
  });

  $("langSelect")?.addEventListener("change", event => {
    currentLang = event.target.value === "en" ? "en" : "km";

    if (marketData) {
      renderAll();
    }
  });
}

/* =====================================================
   INITIALIZATION
===================================================== */

function initMarketApp() {
  currentLang = $("langSelect")?.value === "en"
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
