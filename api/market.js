
/* =====================================================
   CAMBO LIVE MARKET
   COMPLETE BACKEND API
   Version: 3.5.0

   Exchange:
   - Cambodia official USD/KHR
   - KB PRASAC Bank buy/sell rates
   - ABA Bank buy/sell rates
   - International currency rates

   Gold:
   - International XAU/USD
   - Cambodian gold reference calculator

   Oil:
   - Brent / WTI from EIA

   Fuel:
   - Cambodia MEF DataEF

   FIX v3.5.0:
   - Independent KB PRASAC + ABA bank retrieval
   - Direct + Jina Reader fallback
   - HTML + Markdown + JSON table extraction
   - Improved bank date parsing
   - Merge successful bank sources independently
   - Preserve exchange.bank compatibility
   - Add exchange.aba and exchange.banks
   - Add bankSummary and commercial bank statuses
   - No hardcoded bank rates
===================================================== */

const VERSION = "3.5.0";

const SOURCES = {
  exchange:
    "https://open.er-api.com/v6/latest/USD",

  official:
    "https://www.tax.gov.kh/gdtwebsiteweb/kh/exchange-rate",

  banks: {
    kb: {
      name: "KB PRASAC Bank",
      urls: [
        "https://www.kbprasacbank.com.kh/en/personal/service/foreign-exchange/",
        "https://www.kbprasacbank.com.kh/en/business/service/foreign-exchange/"
      ]
    },

    aba: {
      name: "ABA Bank",
      urls: [
        "https://www.ababank.com/forex-exchange/"
      ]
    }
  },

  gold:
    "https://api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT",

  fuel:
    "https://data.mef.gov.kh/api/v1/public-datasets/pd_681d89b4dbc953000126f5e7/json?page=1&page_size=100",

  eia:
    "https://api.eia.gov/v2/petroleum/pri/spt/data/"
};

const TIMEOUT = 15000;
const BANK_TIMEOUT = 18000;
const OUNCE_TO_GRAM = 31.1034768;

/* =====================================================
   1. GOLD SETTINGS
===================================================== */

const GOLD_UNITS = {
  gram: 1,
  hun: 0.375,
  chi: 3.75,
  damlung: 37.5
};

const GOLD_KARATS = [
  { name: "24K", khmer: "ទឹក ១០", karat: 24, purity: 0.9999 },
  { name: "23K", khmer: "ទឹក ៩,៦៥", karat: 23, purity: 0.965 },
  { name: "22K", khmer: "ទឹក ៩,១៦", karat: 22, purity: 0.916 },
  { name: "21K", khmer: "ទឹក ៨,៧៥", karat: 21, purity: 0.875 },
  { name: "18K", khmer: "ទឹក ៧,៥", karat: 18, purity: 0.75 },
  { name: "14K", khmer: "ទឹក ៥,៨៥", karat: 14, purity: 0.585 },
  { name: "10K", khmer: "ទឹក ៤,១៧", karat: 10, purity: 0.417 }
];

/* =====================================================
   2. GENERAL HELPERS
===================================================== */

async function fetchText(url, headers = {}, timeout = TIMEOUT) {
  const response = await fetch(url, {
    method: "GET",
    headers,
    signal: AbortSignal.timeout(timeout),
    redirect: "follow"
  });

  const body = await response.text();

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return body;
}

async function fetchJSON(url, headers = {}) {
  const response = await fetch(url, {
    method: "GET",
    headers,
    signal: AbortSignal.timeout(TIMEOUT)
  });

  const body = await response.text();

  let data;

  try {
    data = JSON.parse(body);
  } catch {
    throw new Error(
      `Invalid JSON response: HTTP ${response.status}`
    );
  }

  if (!response.ok) {
    throw new Error(
      data?.error?.message ||
      data?.message ||
      `HTTP ${response.status}`
    );
  }

  return data;
}

function numberOrNull(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const cleaned = String(value)
    .replace(/,/g, "")
    .replace(/\s/g, "")
    .replace(/[^\d.-]/g, "");

  if (!cleaned || cleaned === "-" || cleaned === ".") {
    return null;
  }

  const number = Number(cleaned);

  return Number.isFinite(number) ? number : null;
}

function statusError(error) {
  if (
    error?.name === "TimeoutError" ||
    error?.name === "AbortError"
  ) {
    return "Request timed out";
  }

  return error?.message || "Unknown error";
}

function roundPrice(value, decimals = 2) {
  if (!Number.isFinite(value)) return null;

  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}

function getTodayCambodia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function khmerDigitsToArabic(value) {
  const digits = "០១២៣៤៥៦៧៨៩";

  return String(value || "").replace(
    /[០-៩]/g,
    digit => String(digits.indexOf(digit))
  );
}

function stripHTML(value) {
  return String(value || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) =>
      String.fromCharCode(Number(code))
    )
    .replace(/\s+/g, " ")
    .trim();
}

/* =====================================================
   3. STRICT DATE VALIDATION
===================================================== */

const ENGLISH_MONTHS = {
  january: 1, jan: 1,
  february: 2, feb: 2,
  march: 3, mar: 3,
  april: 4, apr: 4,
  may: 5,
  june: 6, jun: 6,
  july: 7, jul: 7,
  august: 8, aug: 8,
  september: 9, sep: 9, sept: 9,
  october: 10, oct: 10,
  november: 11, nov: 11,
  december: 12, dec: 12
};

const KHMER_MONTHS = {
  "មករា": 1,
  "កុម្ភៈ": 2,
  "មីនា": 3,
  "មេសា": 4,
  "ឧសភា": 5,
  "មិថុនា": 6,
  "កក្កដា": 7,
  "សីហា": 8,
  "កញ្ញា": 9,
  "តុលា": 10,
  "វិច្ឆិកា": 11,
  "ធ្នូ": 12
};

function makeValidDate(year, month, day) {
  year = Number(year);
  month = Number(month);
  day = Number(day);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 2000 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0")
  ].join("-");
}

function extractOfficialDate(html, pageText) {
  const text = khmerDigitsToArabic(pageText);
  const source = khmerDigitsToArabic(html);

  const machinePatterns = [
    /datetime=["'](\d{4}-\d{2}-\d{2})/gi,
    /data-date=["'](\d{4}-\d{2}-\d{2})/gi
  ];

  for (const pattern of machinePatterns) {
    let match;

    while ((match = pattern.exec(source))) {
      const value = match[1];

      const valid = makeValidDate(
        value.slice(0, 4),
        value.slice(5, 7),
        value.slice(8, 10)
      );

      if (valid) return valid;
    }
  }

  let match;

  const isoPattern =
    /\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/g;

  while ((match = isoPattern.exec(text))) {
    const valid = makeValidDate(
      match[1], match[2], match[3]
    );

    if (valid) return valid;
  }

  const monthFirst =
    /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\s+(\d{1,2})(?:st|nd|rd|th)?[,]?\s+(20\d{2})\b/gi;

  while ((match = monthFirst.exec(text))) {
    const month = ENGLISH_MONTHS[
      match[1].toLowerCase()
    ];

    const valid = makeValidDate(
      match[3], month, match[2]
    );

    if (valid) return valid;
  }

  const dayFirst =
    /\b(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[,]?\s+(20\d{2})\b/gi;

  while ((match = dayFirst.exec(text))) {
    const month = ENGLISH_MONTHS[
      match[2].toLowerCase()
    ];

    const valid = makeValidDate(
      match[3], month, match[1]
    );

    if (valid) return valid;
  }

  const khmerPattern =
    /ថ្ងៃទី\s*(\d{1,2})\s*ខែ\s*([^\s,]+)\s*ឆ្នាំ\s*(20\d{2})/g;

  while ((match = khmerPattern.exec(text))) {
    const month = KHMER_MONTHS[match[2]];

    if (!month) continue;

    const valid = makeValidDate(
      match[3], month, match[1]
    );

    if (valid) return valid;
  }

  const numericPattern =
    /(?:date|dated|effective|ថ្ងៃ|កាលបរិច្ឆេទ)[^0-9]{0,35}(\d{1,2})[/-](\d{1,2})[/-](20\d{2})/gi;

  while ((match = numericPattern.exec(text))) {
    const valid = makeValidDate(
      match[3], match[2], match[1]
    );

    if (valid) return valid;
  }

  return null;
}

/* =====================================================
   4. INTERNATIONAL EXCHANGE
===================================================== */

async function getInternationalExchange() {
  const data = await fetchJSON(SOURCES.exchange);

  if (
    data.result !== "success" ||
    !data.rates
  ) {
    throw new Error(
      "Invalid international exchange response"
    );
  }

  const rates = data.rates;
  const usdKhr = numberOrNull(rates.KHR);

  if (!usdKhr || usdKhr <= 0) {
    throw new Error(
      "International USD/KHR rate unavailable"
    );
  }

  const converterRates = { USD: 1 };

  for (const [currency, value] of Object.entries(rates)) {
    const rate = numberOrNull(value);

    if (rate !== null && rate > 0) {
      converterRates[currency] = rate;
    }
  }

  const currencies = [
    "KHR", "THB", "EUR", "CNY", "JPY",
    "KRW", "VND", "SGD", "MYR", "GBP",
    "AUD", "CAD", "CHF", "HKD", "INR",
    "IDR", "LAK", "PHP", "NZD", "TWD",
    "AED", "SAR", "MMK"
  ];

  const localRates = currencies
    .filter(currency =>
      numberOrNull(rates[currency]) !== null
    )
    .map(currency => ({
      currency,
      rateKhr:
        currency === "KHR"
          ? 1
          : roundPrice(usdKhr / rates[currency], 6),
      source: "ExchangeRate-API"
    }));

  const international = currencies
    .filter(currency =>
      numberOrNull(rates[currency]) !== null
    )
    .map(currency => ({
      currency,
      rateUsd: roundPrice(1 / rates[currency], 8),
      source: "ExchangeRate-API"
    }));

  return {
    usdKhr,
    source: "ExchangeRate-API",
    asOf: data.time_last_update_utc || null,
    status: "live",
    rates: localRates,
    international,
    converterRates
  };
}

/* =====================================================
   5. CAMBODIA OFFICIAL EXCHANGE
===================================================== */

async function getOfficialExchange() {
  try {
    const html = await fetchText(
      SOURCES.official,
      {
        "User-Agent":
          "Mozilla/5.0 CAMBO-LIVE-MARKET/3.5",
        "Accept":
          "text/html,application/xhtml+xml",
        "Accept-Language":
          "en-US,en;q=0.9,km;q=0.8"
      }
    );

    const pageText = khmerDigitsToArabic(
      stripHTML(html)
    );

    let officialRate = null;

    const patterns = [
      /Official Rate\s*[:：]?\s*([\d,]+(?:\.\d+)?)/i,
      /អត្រាផ្លូវការ\s*[:：]?\s*([\d,]+(?:\.\d+)?)/i,
      /USD\s*\/\s*KHR\s*([\d,]+(?:\.\d+)?)/i
    ];

    for (const pattern of patterns) {
      const match = pageText.match(pattern);

      if (match) {
        officialRate = numberOrNull(match[1]);

        if (officialRate) break;
      }
    }

    if (!officialRate || officialRate <= 0) {
      throw new Error(
        "Could not read official USD/KHR rate from GDT"
      );
    }

    const rateDate = extractOfficialDate(
      html,
      pageText
    );

    return {
      currency: "USD/KHR",
      value: officialRate,
      rate: officialRate,
      date: rateDate,
      source:
        "General Department of Taxation / National Bank of Cambodia",
      sourceUrl: SOURCES.official,
      status: "live",
      note:
        "Official published reference rate. Not a commercial bank buy/sell quote.",
      dateStatus:
        rateDate ? "verified" : "unavailable"
    };

  } catch (error) {
    return {
      currency: "USD/KHR",
      value: null,
      rate: null,
      date: null,
      source:
        "General Department of Taxation / National Bank of Cambodia",
      sourceUrl: SOURCES.official,
      status: "unavailable",
      dateStatus: "unavailable",
      error: statusError(error)
    };
  }
}

/* =====================================================
   6. COMMERCIAL BANK RATE PARSER
===================================================== */

function cleanBankNumber(value) {
  if (value === null || value === undefined) {
    return null;
  }

  return numberOrNull(
    String(value)
      .replace(/<[^>]*>/g, "")
      .replace(/,/g, "")
      .replace(/\s/g, "")
      .replace(/[^\d.-]/g, "")
  );
}

function normalizeBankPair(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, "")
    .replace(/&#47;/g, "/")
    .replace(/\s/g, "")
    .replace(/[–—−]/g, "-")
    .replace(/_/g, "-");
}

function addBankRate(
  results,
  pairValue,
  buyValue,
  sellValue,
  bankName
) {
  const pairMatch = normalizeBankPair(pairValue).match(
    /^([A-Z]{3})[-/]([A-Z]{3})$/
  );

  if (!pairMatch) return;

  const buy = cleanBankNumber(buyValue);
  const sell = cleanBankNumber(sellValue);

  if (
    buy === null ||
    sell === null ||
    buy <= 0 ||
    sell <= 0
  ) {
    return;
  }

  const pair = `${pairMatch[1]}/${pairMatch[2]}`;

  if (results.some(item => item.pair === pair)) {
    return;
  }

  results.push({
    base: pairMatch[1],
    quote: pairMatch[2],
    pair,
    buy,
    sell,
    source: bankName
  });
}

/* =====================================================
   7. BANK HTML / MARKDOWN / TEXT EXTRACTION
===================================================== */

function extractBankRows(content, bankName) {
  const results = [];
  const html = String(content || "");

  // HTML table rows
  const rows = html.match(
    /<tr\b[^>]*>[\s\S]*?<\/tr>/gi
  ) || [];

  for (const row of rows) {
    const cells = row.match(
      /<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/gi
    ) || [];

    const values = cells.map(cell =>
      stripHTML(cell)
    );

    if (values.length < 3) continue;

    addBankRate(
      results,
      values[0],
      values[1],
      values[2],
      bankName
    );
  }

  // Markdown tables
  const lines = html.split(/\r?\n/);

  for (const line of lines) {
    if (!line.includes("|")) continue;

    const cells = line
      .split("|")
      .map(cell =>
        cell
          .replace(/<[^>]*>/g, "")
          .replace(/\*\*/g, "")
          .replace(/`/g, "")
          .trim()
      )
      .filter(Boolean);

    if (cells.length < 3) continue;

    if (
      cells.some(cell =>
        /^:?-{2,}:?$/.test(cell)
      )
    ) {
      continue;
    }

    addBankRate(
      results,
      cells[0],
      cells[1],
      cells[2],
      bankName
    );
  }

  // Plain text currency rows
  const plainText = stripHTML(html);

  const pairPattern =
    /\b([A-Z]{3})\s*[-/]\s*([A-Z]{3})\s+([\d,]+(?:\.\d+)?)\s+([\d,]+(?:\.\d+)?)/g;

  let match;

  while ((match = pairPattern.exec(plainText))) {
    addBankRate(
      results,
      `${match[1]}-${match[2]}`,
      match[3],
      match[4],
      bankName
    );
  }

  // Embedded JSON / script data
  const jsonPatterns = [
    /"currency"\s*:\s*"([A-Z]{3}\s*[/\-]\s*[A-Z]{3})"[\s\S]{0,500}?"(?:buy|buy_rate|buyRate|aba_buys)"\s*:\s*"?([\d,.]+)"?[\s\S]{0,300}?"(?:sell|sell_rate|sellRate|aba_sells)"\s*:\s*"?([\d,.]+)"?/gi,

    /"pair"\s*:\s*"([A-Z]{3}\s*[/\-]\s*[A-Z]{3})"[\s\S]{0,500}?"(?:buy|buy_rate|buyRate)"\s*:\s*"?([\d,.]+)"?[\s\S]{0,300}?"(?:sell|sell_rate|sellRate)"\s*:\s*"?([\d,.]+)"?/gi
  ];

  for (const pattern of jsonPatterns) {
    let jsonMatch;

    while ((jsonMatch = pattern.exec(html))) {
      addBankRate(
        results,
        jsonMatch[1],
        jsonMatch[2],
        jsonMatch[3],
        bankName
      );
    }
  }

  return results;
}

/* =====================================================
   8. BANK UPDATED DATE
===================================================== */

function extractBankUpdatedDate(content) {
  const text = stripHTML(content);

  const patterns = [
    /(?:Updated Date|Upload Date|Last Updated|Updated|Date)\s*[:：]\s*(\d{1,2}\s+[A-Za-z]{3,12}\s+20\d{2}(?:\s+\d{1,2}:\d{2}\s*(?:AM|PM)?)?)/i,

    /(?:Updated Date|Upload Date|Last Updated|Updated|Date)\s*[:：]\s*(20\d{2}-\d{1,2}-\d{1,2})/i,

    /(?:Updated Date|Upload Date|Last Updated|Updated|Date)\s*[:：]\s*(\d{1,2}[/-]\d{1,2}[/-]20\d{2})/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      return match[1]
        .replace(/\s+/g, " ")
        .trim();
    }
  }

  return null;
}

/* =====================================================
   9. BANK REQUEST STRATEGIES
===================================================== */

function getBankRequestHeaders() {
  return {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept":
      "text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.7",
    "Accept-Language":
      "en-US,en;q=0.9",
    "Cache-Control": "no-cache",
    "Pragma": "no-cache"
  };
}

function makeBankAttempts(bankConfig) {
  const attempts = [];

  for (const officialUrl of bankConfig.urls) {
    attempts.push({
      type: "direct",
      officialUrl,
      requestUrl: officialUrl
    });

    attempts.push({
      type: "reader",
      officialUrl,
      requestUrl: `https://r.jina.ai/${officialUrl}`
    });
  }

  return attempts;
}

async function fetchBankAttempt(attempt, bankName) {
  const headers = getBankRequestHeaders();

  if (attempt.type === "reader") {
    headers["X-Return-Format"] = "markdown";
  }

  const content = await fetchText(
    attempt.requestUrl,
    headers,
    BANK_TIMEOUT
  );

  if (!content || content.length < 50) {
    throw new Error(
      "Empty or incomplete bank response"
    );
  }

  const rates = extractBankRows(
    content,
    bankName
  );

  if (!rates.length) {
    throw new Error(
      "Page loaded, but no valid bank exchange table was found"
    );
  }

  return {
    content,
    rates,
    attempt
  };
}

/* =====================================================
   10. BANK RESULT BUILDER
===================================================== */

function buildBankResult(
  bankConfig,
  successfulResults,
  errors
) {
  const mergedRates = [];

  // Keep first occurrence for each currency pair.
  for (const result of successfulResults) {
    for (const rate of result.rates) {
      if (
        !mergedRates.some(
          item => item.pair === rate.pair
        )
      ) {
        mergedRates.push(rate);
      }
    }
  }

  if (!mergedRates.length) {
    return {
      name: bankConfig.name,
      source: bankConfig.name,
      sourceUrl: bankConfig.urls[0],
      status: "unavailable",
      updatedAt: null,
      rates: [],
      usdKhr: null,
      thbKhr: null,
      error: errors.length
        ? errors.join(" | ")
        : "No valid exchange rates returned"
    };
  }

  const usdKhr = mergedRates.find(
    item => item.pair === "USD/KHR"
  );

  const thbKhr = mergedRates.find(
    item => item.pair === "THB/KHR"
  );

  const primary = successfulResults[0];

  const updatedAt = successfulResults
    .map(item =>
      extractBankUpdatedDate(item.content)
    )
    .find(Boolean) || null;

  return {
    name: bankConfig.name,
    source: bankConfig.name,
    sourceUrl: primary.attempt.officialUrl,
    status: "live",
    updatedAt,
    rates: mergedRates,

    usdKhr: usdKhr
      ? {
          buy: usdKhr.buy,
          sell: usdKhr.sell
        }
      : null,

    thbKhr: thbKhr
      ? {
          buy: thbKhr.buy,
          sell: thbKhr.sell
        }
      : null,

    note:
      "Bank buy and sell rates. Rates may change without notice. Confirm with the bank before making a transaction.",

    retrievalMethod:
      successfulResults
        .map(item => item.attempt.type)
        .join(", "),

    retrievalErrors:
      errors.length ? errors : []
  };
}

/* =====================================================
   11. FETCH ONE COMMERCIAL BANK
===================================================== */

async function getCommercialBank(bankConfig) {
  const attempts = makeBankAttempts(bankConfig);
  const errors = [];

  // Run all configured sources independently.
  const settled = await Promise.allSettled(
    attempts.map(attempt =>
      fetchBankAttempt(
        attempt,
        bankConfig.name
      )
    )
  );

  const successfulResults = [];

  for (let i = 0; i < settled.length; i++) {
    const result = settled[i];

    if (result.status === "fulfilled") {
      successfulResults.push(result.value);
    } else {
      errors.push(
        `${attempts[i].type} ${attempts[i].officialUrl}: ${statusError(result.reason)}`
      );
    }
  }

  return buildBankResult(
    bankConfig,
    successfulResults,
    errors
  );
}

/* =====================================================
   12. KB PRASAC + ABA
===================================================== */

async function getBankExchange() {
  return getCommercialBank(
    SOURCES.banks.kb
  );
}

async function getABAExchange() {
  return getCommercialBank(
    SOURCES.banks.aba
  );
}

/* =====================================================
   13. COMBINED EXCHANGE
===================================================== */

async function getExchange() {
  const [
    internationalResult,
    officialResult,
    bankResult,
    abaResult
  ] = await Promise.allSettled([
    getInternationalExchange(),
    getOfficialExchange(),
    getBankExchange(),
    getABAExchange()
  ]);

  const international =
    internationalResult.status === "fulfilled"
      ? internationalResult.value
      : null;

  const internationalError =
    internationalResult.status === "rejected"
      ? statusError(internationalResult.reason)
      : null;

  const officialRate =
    officialResult.status === "fulfilled"
      ? officialResult.value
      : {
          value: null,
          rate: null,
          date: null,
          status: "unavailable",
          source:
            "General Department of Taxation / National Bank of Cambodia",
          sourceUrl: SOURCES.official,
          dateStatus: "unavailable",
          error: statusError(officialResult.reason)
        };

  const bankRates =
    bankResult.status === "fulfilled"
      ? bankResult.value
      : {
          name: "KB PRASAC Bank",
          source: "KB PRASAC Bank",
          sourceUrl: SOURCES.banks.kb.urls[0],
          status: "unavailable",
          updatedAt: null,
          rates: [],
          usdKhr: null,
          thbKhr: null,
          error: statusError(bankResult.reason)
        };

  const abaRates =
    abaResult.status === "fulfilled"
      ? abaResult.value
      : {
          name: "ABA Bank",
          source: "ABA Bank",
          sourceUrl: SOURCES.banks.aba.urls[0],
          status: "unavailable",
          updatedAt: null,
          rates: [],
          usdKhr: null,
          thbKhr: null,
          error: statusError(abaResult.reason)
        };

  const officialUsdKhr =
    numberOrNull(officialRate.value);

  const marketUsdKhr =
    numberOrNull(international?.usdKhr);

  const usdKhr =
    officialUsdKhr ||
    marketUsdKhr ||
    null;

  const converterRates = {
    ...(international?.converterRates || {
      USD: 1
    })
  };

  if (marketUsdKhr) {
    converterRates.KHR = marketUsdKhr;
  }

  const overallStatus =
    international && officialRate.status === "live"
      ? "live"
      : international
        ? "partial"
        : "unavailable";

  const banks = [
    bankRates,
    abaRates
  ];

  const liveBanks = banks.filter(
    bank => bank.status === "live"
  ).length;

  const unavailableBanks =
    banks.length - liveBanks;

  const bankSummary = {
    total: banks.length,
    live: liveBanks,
    unavailable: unavailableBanks,
    status:
      liveBanks === banks.length
        ? "live"
        : liveBanks > 0
          ? "partial"
          : "unavailable"
  };

  return {
    usdKhr,

    source:
      officialRate.status === "live"
        ? officialRate.source
        : international?.source || "Unavailable",

    asOf:
      officialRate.date ||
      international?.asOf ||
      null,

    status: overallStatus,

    localOfficial: {
      value: officialRate.value,
      rate: officialRate.rate,
      currency: "USD/KHR",
      date: officialRate.date,
      dateStatus:
        officialRate.dateStatus || "unavailable",
      source: officialRate.source,
      sourceUrl: officialRate.sourceUrl,
      status: officialRate.status,
      note: officialRate.note || null,
      error: officialRate.error || null
    },

    // Backward compatibility with older app.js
    bank: bankRates,

    // ABA Bank separate object
    aba: abaRates,

    // All commercial banks
    banks,

    bankSummary,

    market: {
      usdKhr: marketUsdKhr,
      source:
        international?.source || "ExchangeRate-API",
      asOf: international?.asOf || null,
      status:
        international?.status || "unavailable",
      error: internationalError
    },

    converterRates,

    rates: international?.rates || [],

    international:
      international?.international || []
  };
}

/* =====================================================
   14. LOCAL GOLD CALCULATOR
===================================================== */

function calculateLocalGold(spotUsd, usdKhr) {
  if (
    !Number.isFinite(spotUsd) ||
    !Number.isFinite(usdKhr) ||
    spotUsd <= 0 ||
    usdKhr <= 0
  ) {
    return [];
  }

  const pureGoldUsdPerGram =
    spotUsd / OUNCE_TO_GRAM;

  const pureGoldKhrPerGram =
    pureGoldUsdPerGram * usdKhr;

  return GOLD_KARATS.map(item => {
    const usdPerGram =
      pureGoldUsdPerGram * item.purity;

    const khrPerGram =
      pureGoldKhrPerGram * item.purity;

    return {
      name: item.name,
      khmer: item.khmer,
      karat: item.karat,
      purity: item.purity,

      usdPerGram:
        roundPrice(usdPerGram, 4),

      khrPerGram:
        roundPrice(khrPerGram, 2),

      usdPerHun:
        roundPrice(
          usdPerGram * GOLD_UNITS.hun,
          2
        ),

      khrPerHun:
        roundPrice(
          khrPerGram * GOLD_UNITS.hun,
          0
        ),

      usdPerChi:
        roundPrice(
          usdPerGram * GOLD_UNITS.chi,
          2
        ),

      khrPerChi:
        roundPrice(
          khrPerGram * GOLD_UNITS.chi,
          0
        ),

      usdPerDamlung:
        roundPrice(
          usdPerGram * GOLD_UNITS.damlung,
          2
        ),

      khrPerDamlung:
        roundPrice(
          khrPerGram * GOLD_UNITS.damlung,
          0
        ),

      source:
        "Calculated from XAU/USD and USD/KHR"
    };
  });
}

/* =====================================================
   15. INTERNATIONAL GOLD
===================================================== */

async function getGold(usdKhr) {
  try {
    const headers = {};

    if (process.env.GOLDPRICE_API_KEY) {
      headers.Authorization =
        `Bearer ${process.env.GOLDPRICE_API_KEY}`;
    }

    const data = await fetchJSON(
      SOURCES.gold,
      headers
    );

    const item = Array.isArray(data.symbols)
      ? data.symbols.find(
          symbol => symbol.symbol === "XAU"
        )
      : null;

    if (!item) {
      throw new Error("Gold XAU price not found");
    }

    const spotUsd = numberOrNull(item.price);

    if (
      spotUsd === null ||
      spotUsd <= 0 ||
      item.is_stale === true
    ) {
      throw new Error(
        "Gold price unavailable or stale"
      );
    }

    const gramUsd =
      spotUsd / OUNCE_TO_GRAM;

    const local = calculateLocalGold(
      spotUsd,
      usdKhr
    );

    return {
      spotUsd,
      gramUsd,

      gramKhr:
        usdKhr
          ? roundPrice(gramUsd * usdKhr, 2)
          : null,

      source: "GoldPrice.dev",
      asOf: item.computed_at || null,
      delayedMinutes: data.delayed_minutes ?? 15,
      status: "live",

      local,

      localStatus:
        local.length > 0 ? "derived" : "unavailable",

      localSource:
        "Calculated from international gold spot price",

      localCurrency: "USD / KHR",

      localUnits: {
        gram: "1 gram",
        hun: "1 hun = 0.375 gram",
        chi: "1 chi = 3.75 grams",
        damlung: "1 damlung = 37.5 grams"
      },

      localNote:
        "Calculated reference prices only. Not actual Cambodian gold shop buy or sell prices.",

      shopPrices: {
        buy: null,
        sell: null,
        status: "not_connected",
        note:
          "Verified Cambodian gold shop buy/sell prices are not connected."
      }
    };

  } catch (error) {
    return {
      spotUsd: null,
      gramUsd: null,
      gramKhr: null,
      source: "GoldPrice.dev",
      asOf: null,
      delayedMinutes: 15,
      status: "unavailable",
      local: [],
      localStatus: "unavailable",

      localNote:
        "Cambodia gold reference is unavailable.",

      shopPrices: {
        buy: null,
        sell: null,
        status: "not_connected"
      },

      error: statusError(error)
    };
  }
}

/* =====================================================
   16. CAMBODIA FUEL PRICES
===================================================== */

async function getFuel() {
  const source = "Ministry of Commerce";

  try {
    const data = await fetchJSON(SOURCES.fuel);

    const records = Array.isArray(data.items)
      ? data.items
      : [];

    if (!records.length) {
      throw new Error(
        "MEF returned no fuel records"
      );
    }

    const today = getTodayCambodia();

    const validRecords = records
      .map(record => ({
        startDate: record.start_date,
        endDate: record.end_date,

        gasoline: numberOrNull(
          record.gasoline_92_unit_price
        ),

        diesel: numberOrNull(
          record.gasoil_50ppm_unit_price
        ),

        sourceLink:
          record.source_link || null
      }))
      .filter(item =>
        item.startDate &&
        item.endDate &&
        (
          item.gasoline !== null ||
          item.diesel !== null
        )
      )
      .sort((a, b) =>
        String(b.startDate).localeCompare(
          String(a.startDate)
        )
      );

    if (!validRecords.length) {
      throw new Error(
        "No valid fuel prices found"
      );
    }

    const active = validRecords.find(item =>
      item.startDate <= today &&
      item.endDate >= today
    );

    const selected =
      active || validRecords[0];

    const local = [];

    if (selected.gasoline !== null) {
      local.push({
        type: "Gasoline 92",
        priceKhr: selected.gasoline,
        source: selected.sourceLink || source,
        date: selected.startDate,
        endDate: selected.endDate
      });
    }

    if (selected.diesel !== null) {
      local.push({
        type: "Diesel 50ppm",
        priceKhr: selected.diesel,
        source: selected.sourceLink || source,
        date: selected.startDate,
        endDate: selected.endDate
      });
    }

    return {
      gasoline: selected.gasoline,
      diesel: selected.diesel,
      local,

      localStatus:
        active ? "live" : "stale",

      localDate: selected.startDate,
      localEndDate: selected.endDate,
      source,
      sourceLink: selected.sourceLink,

      note: active
        ? "Official published fuel price effective today."
        : "Latest available historical fuel price. Not confirmed as current."
    };

  } catch (error) {
    return {
      gasoline: null,
      diesel: null,
      local: [],
      localStatus: "unavailable",
      localDate: null,
      localEndDate: null,
      source,
      error: statusError(error)
    };
  }
}

/* =====================================================
   17. INTERNATIONAL OIL - EIA
===================================================== */

async function getEIAPrice(series) {
  const url = new URL(SOURCES.eia);

  url.searchParams.set(
    "api_key",
    process.env.EIA_API_KEY
  );

  url.searchParams.set("frequency", "daily");
  url.searchParams.set("data[0]", "value");

  url.searchParams.append(
    "facets[series][]",
    series
  );

  url.searchParams.set(
    "sort[0][column]",
    "period"
  );

  url.searchParams.set(
    "sort[0][direction]",
    "desc"
  );

  url.searchParams.set("length", "1");

  const data = await fetchJSON(url.toString());

  const item = data?.response?.data?.[0];

  if (!item) return null;

  const price = numberOrNull(item.value);

  if (price === null) return null;

  return {
    price,
    date: item.period || null
  };
}

async function getOil() {
  const sources = {
    international:
      "U.S. Energy Information Administration",
    local:
      "Ministry of Economy and Finance"
  };

  if (!process.env.EIA_API_KEY) {
    return {
      brentUsd: null,
      wtiUsd: null,
      brentDate: null,
      wtiDate: null,
      status: "not_configured",
      error: "EIA_API_KEY is not configured",
      sources
    };
  }

  try {
    const [brent, wti] = await Promise.all([
      getEIAPrice("RBRTE"),
      getEIAPrice("RWTC")
    ]);

    const brentUsd = brent?.price ?? null;
    const wtiUsd = wti?.price ?? null;

    const hasPrice =
      brentUsd !== null || wtiUsd !== null;

    return {
      brentUsd,
      wtiUsd,
      brentDate: brent?.date || null,
      wtiDate: wti?.date || null,
      status: hasPrice ? "live" : "unavailable",
      sources
    };

  } catch (error) {
    return {
      brentUsd: null,
      wtiUsd: null,
      brentDate: null,
      wtiDate: null,
      status: "unavailable",
      error: statusError(error),
      sources
    };
  }
}

/* =====================================================
   18. API HANDLER
===================================================== */

export default async function handler(req, res) {
  res.setHeader(
    "Content-Type",
    "application/json; charset=utf-8"
  );

  res.setHeader(
    "Access-Control-Allow-Origin",
    "*"
  );

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, OPTIONS"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=120"
  );

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const exchange = await getExchange();

    const [
      gold,
      fuel,
      oil
    ] = await Promise.all([
      getGold(exchange.usdKhr),
      getFuel(),
      getOil()
    ]);

    const response = {
      success: true,

      version: VERSION,

      updatedAt:
        new Date().toISOString(),

      exchange,

      gold,

      oil: {
        ...oil,

        localGasolineKhr:
          fuel.gasoline,

        localDieselKhr:
          fuel.diesel,

        local:
          fuel.local,

        localStatus:
          fuel.localStatus,

        localDate:
          fuel.localDate,

        localEndDate:
          fuel.localEndDate,

        fuelSource:
          fuel.source,

        fuelSourceLink:
          fuel.sourceLink || null,

        fuelError:
          fuel.error || null,

        fuelNote:
          fuel.note || null
      },

      sourceStatus: {
        exchange:
          exchange.status,

        officialExchange:
          exchange.localOfficial.status,

        officialExchangeDate:
          exchange.localOfficial.dateStatus,

        // Backward compatibility
        bankExchange:
          exchange.bank.status,

        // New bank statuses
        abaExchange:
          exchange.aba.status,

        commercialBanks:
          exchange.bankSummary.status,

        internationalExchange:
          exchange.market.status,

        gold:
          gold.status,

        localGold:
          gold.localStatus,

        fuel:
          fuel.localStatus,

        oil:
          oil.status
      }
    };

    return res.status(200).json(response);

  } catch (error) {
    return res.status(500).json({
      success: false,
      version: VERSION,
      error: statusError(error),
      updatedAt: new Date().toISOString()
    });
  }
}
