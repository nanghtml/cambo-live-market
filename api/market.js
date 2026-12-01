
/* =====================================================
   CAMBO LIVE MARKET
   CAMBODIA MARKET DATA BACKEND
   Version: 3.0.0
   Official NBC + ABA + KB PRASAC
===================================================== */

const SOURCES = {
  officialNBC:
    "https://data.mef.gov.kh/api/v1/realtime-api/exchange-rate?currency_id=USD",

  marketExchange:
    "https://open.er-api.com/v6/latest/USD",

  aba:
    "https://www.ababank.com/forex-exchange/",

  kbprasac:
    "https://www.kbprasacbank.com.kh/en/personal/service/foreign-exchange/",

  gold:
    "https://api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT",

  fuel:
    "https://data.mef.gov.kh/api/v1/public-datasets/pd_681d89b4dbc953000126f5e7/json?page=1&page_size=100",

  eia:
    "https://api.eia.gov/v2/petroleum/pri/spt/data/"
};

const TIMEOUT = 15000;
const OUNCE_TO_GRAM = 31.1034768;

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
   HELPERS
===================================================== */

async function fetchJSON(url, headers = {}) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT)
  });

  const text = await response.text();

  let data;

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Invalid JSON response: HTTP " + response.status);
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.error?.message ||
      "HTTP " + response.status
    );
  }

  return data;
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 CAMBO-LIVE-MARKET/3.0",
      "Accept": "text/html"
    },
    signal: AbortSignal.timeout(TIMEOUT)
  });

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  return response.text();
}

function num(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const n = Number(String(value).replace(/,/g, "").trim());

  return Number.isFinite(n) ? n : null;
}

function round(value, decimals = 2) {
  if (!Number.isFinite(value)) return null;

  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}

function todayCambodia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function errorMessage(error) {
  return error?.message || "Unknown error";
}

function cleanHTML(value) {
  return String(value || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function parseHTMLTables(html) {
  const tables = html.match(/<table\b[\s\S]*?<\/table>/gi) || [];

  return tables.map(table => {
    const rows = table.match(/<tr\b[\s\S]*?<\/tr>/gi) || [];

    return rows.map(row => {
      const cells = row.match(/<(?:td|th)\b[\s\S]*?<\/(?:td|th)>/gi) || [];
      return cells.map(cleanHTML);
    });
  });
}

function parseRate(value) {
  if (!value) return null;

  const cleaned = String(value)
    .replace(/,/g, "")
    .replace(/[^\d.-]/g, "");

  return num(cleaned);
}

/* =====================================================
   1. OFFICIAL NBC EXCHANGE RATE
   Source: MEF DataEF / National Bank of Cambodia
===================================================== */

async function getOfficialNBC() {
  try {
    const result = await fetchJSON(SOURCES.officialNBC);
    const item = result?.data;

    const bid = num(item?.bid);
    const ask = num(item?.ask);
    const average = num(item?.average);

    const value = average ?? (
      bid !== null && ask !== null
        ? (bid + ask) / 2
        : bid ?? ask
    );

    if (!value || value <= 0) {
      throw new Error("NBC rate not found");
    }

    return {
      value,
      bid,
      ask,
      average: value,
      date: item.valid_date || null,
      createdAt: item.created_at || null,
      currency: item.currency || "USD",
      unit: num(item.unit) || 1,
      source: "National Bank of Cambodia / MEF DataEF",
      sourceUrl: SOURCES.officialNBC,
      status: "live"
    };
  } catch (error) {
    return {
      value: null,
      bid: null,
      ask: null,
      average: null,
      date: null,
      source: "National Bank of Cambodia / MEF DataEF",
      sourceUrl: SOURCES.officialNBC,
      status: "unavailable",
      error: errorMessage(error)
    };
  }
}

/* =====================================================
   2. BANK BUY / SELL RATES
===================================================== */

function extractBankRows(html, bank, sourceUrl, datePattern) {
  const tables = parseHTMLTables(html);

  let selectedTable = null;

  for (const table of tables) {
    const joined = table.flat().join(" ").toLowerCase();

    const hasUSD = joined.includes("usd");
    const hasKHR = joined.includes("khr");

    if (hasUSD && hasKHR) {
      selectedTable = table;
      break;
    }
  }

  if (!selectedTable) {
    throw new Error(bank + " rate table not found");
  }

  const rates = [];

  for (const row of selectedTable) {
    if (row.length < 3) continue;

    const pairText = row[0]
      .toUpperCase()
      .replace(/\s+/g, "")
      .replace("-", "/");

    const match = pairText.match(/^([A-Z]{3})\/([A-Z]{3})$/);

    if (!match) continue;

    const buy = parseRate(row[1]);
    const sell = parseRate(row[2]);

    if (buy === null || sell === null) continue;

    rates.push({
      pair: match[1] + "/" + match[2],
      base: match[1],
      quote: match[2],
      buy,
      sell
    });
  }

  if (!rates.length) {
    throw new Error(bank + " rates could not be parsed");
  }

  const dateMatch = html.match(datePattern);

  return {
    bank,
    rates,
    asOf: dateMatch ? cleanHTML(dateMatch[1]) : null,
    source: bank,
    sourceUrl,
    status: "live",
    note: "Published bank buy/sell rates. Confirm with the bank before a transaction."
  };
}

async function getABARates() {
  try {
    const html = await fetchText(SOURCES.aba);

    return extractBankRows(
      html,
      "ABA Bank",
      SOURCES.aba,
      /Upload Date\s*:\s*([^<\n]+)/i
    );
  } catch (error) {
    return {
      bank: "ABA Bank",
      rates: [],
      asOf: null,
      source: "ABA Bank",
      sourceUrl: SOURCES.aba,
      status: "unavailable",
      error: errorMessage(error)
    };
  }
}

async function getKBPRASACRates() {
  try {
    const html = await fetchText(SOURCES.kbprasac);

    return extractBankRows(
      html,
      "KB PRASAC Bank",
      SOURCES.kbprasac,
      /Updated Date\s*:\s*([^<\n]+)/i
    );
  } catch (error) {
    return {
      bank: "KB PRASAC Bank",
      rates: [],
      asOf: null,
      source: "KB PRASAC Bank",
      sourceUrl: SOURCES.kbprasac,
      status: "unavailable",
      error: errorMessage(error)
    };
  }
}

/* =====================================================
   3. EXCHANGE DATA
===================================================== */

async function getMarketExchange() {
  try {
    const data = await fetchJSON(SOURCES.marketExchange);

    if (data.result !== "success" || !data.rates) {
      throw new Error("Market exchange data unavailable");
    }

    return {
      usdKhr: num(data.rates.KHR),
      rates: data.rates,
      asOf: data.time_last_update_utc || null,
      source: "ExchangeRate-API",
      status: "live"
    };
  } catch (error) {
    return {
      usdKhr: null,
      rates: {},
      asOf: null,
      source: "ExchangeRate-API",
      status: "unavailable",
      error: errorMessage(error)
    };
  }
}

async function getExchange() {
  const [official, market, aba, kbprasac] = await Promise.all([
    getOfficialNBC(),
    getMarketExchange(),
    getABARates(),
    getKBPRASACRates()
  ]);

  // Prefer official NBC rate.
  // Market exchange is used only as a clearly identified fallback.
  const usdKhr = official.value ?? market.usdKhr;

  const marketRates = market.rates || {};

  const currencies = [
    "KHR",
    "THB",
    "EUR",
    "CNY",
    "JPY",
    "VND",
    "KRW",
    "SGD",
    "MYR",
    "GBP",
    "AUD"
  ];

  const localRates = currencies
    .filter(code => num(marketRates[code]) !== null)
    .map(code => ({
      currency: code,
      rateKhr: code === "KHR"
        ? 1
        : usdKhr && num(marketRates[code])
          ? usdKhr / marketRates[code]
          : null,
      source: official.value
        ? "NBC reference + market cross rates"
        : "ExchangeRate-API indicative"
    }));

  const international = currencies
    .filter(code => num(marketRates[code]) !== null)
    .map(code => ({
      currency: code,
      rateUsd: 1 / marketRates[code],
      source: market.source
    }));

  return {
    usdKhr: usdKhr ?? null,

    source: official.value
      ? official.source
      : market.source,

    asOf: official.date || market.asOf || null,

    status: official.value
      ? "live"
      : market.status,

    localOfficial: official,

    marketReference: {
      value: market.usdKhr,
      source: market.source,
      asOf: market.asOf,
      status: market.status
    },

    bankRates: [aba, kbprasac],

    rates: localRates,
    international,

    converterRates: {
      USD: 1,
      KHR: usdKhr ?? null,
      THB: num(marketRates.THB),
      EUR: num(marketRates.EUR),
      CNY: num(marketRates.CNY),
      JPY: num(marketRates.JPY),
      VND: num(marketRates.VND),
      KRW: num(marketRates.KRW),
      SGD: num(marketRates.SGD),
      MYR: num(marketRates.MYR),
      GBP: num(marketRates.GBP),
      AUD: num(marketRates.AUD)
    }
  };
}

/* =====================================================
   4. CAMBODIAN GOLD REFERENCE CALCULATOR
===================================================== */

function calculateLocalGold(spotUsd, usdKhr) {
  if (!spotUsd || !usdKhr) return [];

  const pureGoldUsdPerGram = spotUsd / OUNCE_TO_GRAM;
  const pureGoldKhrPerGram = pureGoldUsdPerGram * usdKhr;

  return GOLD_KARATS.map(item => {
    const usdPerGram = pureGoldUsdPerGram * item.purity;
    const khrPerGram = pureGoldKhrPerGram * item.purity;

    return {
      name: item.name,
      khmer: item.khmer,
      karat: item.karat,
      purity: item.purity,

      usdPerGram: round(usdPerGram, 4),
      khrPerGram: round(khrPerGram, 2),

      usdPerHun: round(usdPerGram * GOLD_UNITS.hun, 2),
      khrPerHun: round(khrPerGram * GOLD_UNITS.hun, 0),

      usdPerChi: round(usdPerGram * GOLD_UNITS.chi, 2),
      khrPerChi: round(khrPerGram * GOLD_UNITS.chi, 0),

      usdPerDamlung: round(usdPerGram * GOLD_UNITS.damlung, 2),
      khrPerDamlung: round(khrPerGram * GOLD_UNITS.damlung, 0),

      source: "Calculated from XAU/USD and NBC USD/KHR"
    };
  });
}

async function getGold(usdKhr) {
  try {
    const headers = {};

    if (process.env.GOLDPRICE_API_KEY) {
      headers.Authorization =
        "Bearer " + process.env.GOLDPRICE_API_KEY;
    }

    const data = await fetchJSON(SOURCES.gold, headers);

    const item = Array.isArray(data.symbols)
      ? data.symbols.find(x => x.symbol === "XAU")
      : null;

    const spotUsd = num(item?.price);

    if (!spotUsd || item?.is_stale === true) {
      throw new Error("Gold spot price unavailable or stale");
    }

    const gramUsd = spotUsd / OUNCE_TO_GRAM;

    const local = calculateLocalGold(spotUsd, usdKhr);

    return {
      spotUsd,
      gramUsd,
      gramKhr: usdKhr ? round(gramUsd * usdKhr, 2) : null,
      source: "GoldPrice.dev",
      asOf: item.computed_at || null,
      delayedMinutes: data.delayed_minutes ?? 15,
      status: "live",

      local,
      localStatus: local.length ? "derived" : "unavailable",
      localSource: "Calculated reference using NBC USD/KHR",
      localUnits: {
        gram: "1 gram",
        hun: "1 hun = 0.375 gram",
        chi: "1 chi = 3.75 grams",
        damlung: "1 damlung = 37.5 grams"
      },

      localNote:
        "Reference calculation only. This is not a verified Cambodian gold shop buy/sell quote.",

      shopPrices: {
        buy: null,
        sell: null,
        status: "not_connected",
        note: "Verified Cambodian gold shop prices are not connected."
      }
    };
  } catch (error) {
    return {
      spotUsd: null,
      gramUsd: null,
      gramKhr: null,
      source: "GoldPrice.dev",
      asOf: null,
      status: "unavailable",
      local: [],
      localStatus: "unavailable",
      shopPrices: {
        buy: null,
        sell: null,
        status: "not_connected"
      },
      error: errorMessage(error)
    };
  }
}

/* =====================================================
   5. CAMBODIA OFFICIAL FUEL PRICES
===================================================== */

async function getFuel() {
  try {
    const data = await fetchJSON(SOURCES.fuel);
    const records = Array.isArray(data.items) ? data.items : [];

    const today = todayCambodia();

    const valid = records
      .map(record => ({
        startDate: record.start_date,
        endDate: record.end_date,
        gasoline: num(record.gasoline_92_unit_price),
        diesel: num(record.gasoil_50ppm_unit_price),
        sourceLink: record.source_link || null
      }))
      .filter(item =>
        item.startDate &&
        item.endDate &&
        (item.gasoline !== null || item.diesel !== null)
      )
      .sort((a, b) =>
        String(b.startDate).localeCompare(String(a.startDate))
      );

    const active = valid.find(item =>
      item.startDate <= today && item.endDate >= today
    );

    const selected = active || valid[0];

    if (!selected) {
      throw new Error("No fuel price records found");
    }

    const local = [];

    if (selected.gasoline !== null) {
      local.push({
        type: "Gasoline 92",
        priceKhr: selected.gasoline,
        date: selected.startDate,
        endDate: selected.endDate
      });
    }

    if (selected.diesel !== null) {
      local.push({
        type: "Diesel 50ppm",
        priceKhr: selected.diesel,
        date: selected.startDate,
        endDate: selected.endDate
      });
    }

    return {
      gasoline: selected.gasoline,
      diesel: selected.diesel,
      local,
      localStatus: active ? "live" : "stale",
      localDate: selected.startDate,
      localEndDate: selected.endDate,
      source: "Ministry of Commerce / MEF DataEF",
      sourceLink: selected.sourceLink,
      note: active
        ? "Official published price effective today."
        : "Latest available record. Not confirmed as current."
    };
  } catch (error) {
    return {
      gasoline: null,
      diesel: null,
      local: [],
      localStatus: "unavailable",
      localDate: null,
      localEndDate: null,
      source: "Ministry of Commerce / MEF DataEF",
      error: errorMessage(error)
    };
  }
}

/* =====================================================
   6. INTERNATIONAL OIL
===================================================== */

async function getEIAPrice(series) {
  if (!process.env.EIA_API_KEY) return null;

  const url = new URL(SOURCES.eia);

  url.searchParams.set("api_key", process.env.EIA_API_KEY);
  url.searchParams.set("frequency", "daily");
  url.searchParams.set("data[0]", "value");
  url.searchParams.append("facets[series][]", series);
  url.searchParams.set("sort[0][column]", "period");
  url.searchParams.set("sort[0][direction]", "desc");
  url.searchParams.set("length", "1");

  const data = await fetchJSON(url.toString());
  const item = data?.response?.data?.[0];

  if (!item) return null;

  const price = num(item.value);

  return price === null
    ? null
    : { price, date: item.period || null };
}

async function getOil() {
  const sources = {
    international: "U.S. Energy Information Administration",
    local: "Ministry of Commerce / MEF DataEF"
  };

  if (!process.env.EIA_API_KEY) {
    return {
      brentUsd: null,
      wtiUsd: null,
      brentDate: null,
      wtiDate: null,
      status: "not_configured",
      sources,
      note: "EIA_API_KEY is not configured."
    };
  }

  try {
    const [brent, wti] = await Promise.all([
      getEIAPrice("RBRTE"),
      getEIAPrice("RWTC")
    ]);

    const brentUsd = brent?.price ?? null;
    const wtiUsd = wti?.price ?? null;

    return {
      brentUsd,
      wtiUsd,
      brentDate: brent?.date || null,
      wtiDate: wti?.date || null,
      status: brentUsd !== null || wtiUsd !== null
        ? "live"
        : "unavailable",
      sources
    };
  } catch (error) {
    return {
      brentUsd: null,
      wtiUsd: null,
      brentDate: null,
      wtiDate: null,
      status: "unavailable",
      sources,
      error: errorMessage(error)
    };
  }
}

/* =====================================================
   7. API HANDLER
===================================================== */

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=300, stale-while-revalidate=600"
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

    const [gold, fuel, oil] = await Promise.all([
      getGold(exchange.usdKhr),
      getFuel(),
      getOil()
    ]);

    const response = {
      success: true,
      version: "3.0.0",
      updatedAt: new Date().toISOString(),

      exchange,

      gold,

      oil: {
        ...oil,

        localGasolineKhr: fuel.gasoline,
        localDieselKhr: fuel.diesel,
        local: fuel.local,

        localStatus: fuel.localStatus,
        localDate: fuel.localDate,
        localEndDate: fuel.localEndDate,

        fuelSource: fuel.source,
        fuelSourceLink: fuel.sourceLink || null,
        fuelError: fuel.error || null,
        fuelNote: fuel.note || null
      },

      sourceStatus: {
        officialNBC: exchange.localOfficial.status,
        exchange: exchange.status,

        aba: exchange.bankRates[0].status,
        kbprasac: exchange.bankRates[1].status,

        gold: gold.status,
        localGold: gold.localStatus,
        fuel: fuel.localStatus,
        oil: oil.status
      }
    };

    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({
      success: false,
      version: "3.0.0",
      error: errorMessage(error),
      updatedAt: new Date().toISOString()
    });
  }
}
