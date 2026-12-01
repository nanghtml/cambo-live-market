
/* =====================================================
   CAMBO LIVE MARKET
   COMPLETE BACKEND API
   Version: 3.0.0

   Exchange:
   - Cambodia official USD/KHR
   - Cambodian bank buy/sell rates
   - International currency rates

   Gold:
   - International XAU/USD
   - Cambodian gold reference calculator

   Oil:
   - Brent / WTI from EIA

   Fuel:
   - Cambodia MEF DataEF
===================================================== */

const VERSION = "3.0.0";

const SOURCES = {
  // International currency reference
  exchange:
    "https://open.er-api.com/v6/latest/USD",

  // Cambodia official exchange rate
  official:
    "https://www.tax.gov.kh/gdtwebsiteweb/kh/exchange-rate",

  // Cambodian bank exchange rates
  bank:
    "https://www.kbprasacbank.com.kh/en/personal/service/foreign-exchange/",

  // International gold
  gold:
    "https://api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT",

  // Cambodia fuel prices
  fuel:
    "https://data.mef.gov.kh/api/v1/public-datasets/pd_681d89b4dbc953000126f5e7/json?page=1&page_size=100",

  // International oil
  eia:
    "https://api.eia.gov/v2/petroleum/pri/spt/data/"
};

const TIMEOUT = 15000;
const OUNCE_TO_GRAM = 31.1034768;

/* =====================================================
   GOLD SETTINGS
===================================================== */

const GOLD_UNITS = {
  gram: 1,
  hun: 0.375,
  chi: 3.75,
  damlung: 37.5
};

const GOLD_KARATS = [
  {
    name: "24K",
    khmer: "ទឹក ១០",
    karat: 24,
    purity: 0.9999
  },
  {
    name: "23K",
    khmer: "ទឹក ៩,៦៥",
    karat: 23,
    purity: 0.965
  },
  {
    name: "22K",
    khmer: "ទឹក ៩,១៦",
    karat: 22,
    purity: 0.916
  },
  {
    name: "21K",
    khmer: "ទឹក ៨,៧៥",
    karat: 21,
    purity: 0.875
  },
  {
    name: "18K",
    khmer: "ទឹក ៧,៥",
    karat: 18,
    purity: 0.75
  },
  {
    name: "14K",
    khmer: "ទឹក ៥,៨៥",
    karat: 14,
    purity: 0.585
  },
  {
    name: "10K",
    khmer: "ទឹក ៤,១៧",
    karat: 10,
    purity: 0.417
  }
];

/* =====================================================
   1. HELPER FUNCTIONS
===================================================== */

async function fetchText(url, headers = {}) {
  const response = await fetch(url, {
    method: "GET",
    headers,
    signal: AbortSignal.timeout(TIMEOUT)
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return text;
}

async function fetchJSON(url, headers = {}) {
  const response = await fetch(url, {
    method: "GET",
    headers,
    signal: AbortSignal.timeout(TIMEOUT)
  });

  const text = await response.text();

  let data;

  try {
    data = JSON.parse(text);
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

  const number = Number(
    String(value)
      .replace(/,/g, "")
      .replace(/\s/g, "")
      .trim()
  );

  return Number.isFinite(number)
    ? number
    : null;
}

function statusError(error) {
  return error?.message || "Unknown error";
}

function roundPrice(value, decimals = 2) {
  if (!Number.isFinite(value)) {
    return null;
  }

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

function stripHTML(value) {
  return String(value || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function khmerDigitsToArabic(value) {
  const khmerDigits = "០១២៣៤៥៦៧៨៩";

  return String(value || "").replace(
    /[០-៩]/g,
    digit => String(
      khmerDigits.indexOf(digit)
    )
  );
}

/* =====================================================
   2. INTERNATIONAL EXCHANGE RATES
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

  const converterRates = {
    USD: 1
  };

  for (const [currency, value] of Object.entries(rates)) {
    const rate = numberOrNull(value);

    if (rate !== null && rate > 0) {
      converterRates[currency] = rate;
    }
  }

  const currencies = [
    "KHR",
    "THB",
    "EUR",
    "CNY",
    "JPY",
    "KRW",
    "VND",
    "SGD",
    "MYR",
    "GBP",
    "AUD",
    "CAD",
    "CHF",
    "HKD",
    "INR",
    "IDR",
    "LAK",
    "PHP",
    "NZD",
    "TWD",
    "AED",
    "SAR",
    "MMK"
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
          : roundPrice(
              usdKhr / rates[currency],
              6
            ),

      source: "ExchangeRate-API"
    }));

  const international = currencies
    .filter(currency =>
      numberOrNull(rates[currency]) !== null
    )
    .map(currency => ({
      currency,

      rateUsd: roundPrice(
        1 / rates[currency],
        8
      ),

      source: "ExchangeRate-API"
    }));

  return {
    usdKhr,

    source: "ExchangeRate-API",

    asOf:
      data.time_last_update_utc || null,

    status: "live",

    rates: localRates,

    international,

    converterRates
  };
}

/* =====================================================
   3. CAMBODIA OFFICIAL EXCHANGE RATE
   GDT / NATIONAL BANK OF CAMBODIA
===================================================== */

async function getOfficialExchange() {
  try {
    const html = await fetchText(
      SOURCES.official,
      {
        "User-Agent":
          "Mozilla/5.0 CAMBO-LIVE-MARKET/3.0"
      }
    );

    const pageText = khmerDigitsToArabic(
      stripHTML(html)
    );

    let officialRate = null;

    // English / numeric format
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

    let rateDate = null;

    const datePatterns = [
      /(\d{1,2}\s+[^\s]+\s+\d{4})/,
      /(\d{4}-\d{2}-\d{2})/
    ];

    for (const pattern of datePatterns) {
      const match = pageText.match(pattern);

      if (match) {
        rateDate = match[1];
        break;
      }
    }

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
        "Official published reference rate. Not a commercial bank buy/sell quote."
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

      error: statusError(error)
    };
  }
}

/* =====================================================
   4. CAMBODIA BANK EXCHANGE RATES
   KB PRASAC
===================================================== */

function extractBankRows(html) {
  const rows = html.match(
    /<tr\b[^>]*>[\s\S]*?<\/tr>/gi
  ) || [];

  const results = [];

  for (const row of rows) {
    const cells = row.match(
      /<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/gi
    ) || [];

    const values = cells.map(cell =>
      stripHTML(cell)
    );

    if (values.length < 3) continue;

    const pairText = values[0]
      .toUpperCase()
      .replace(/\s/g, "");

    const pairMatch = pairText.match(
      /^([A-Z]{3})[-/]([A-Z]{3})$/
    );

    if (!pairMatch) continue;

    const buy = numberOrNull(values[1]);
    const sell = numberOrNull(values[2]);

    if (
      buy === null ||
      sell === null ||
      buy <= 0 ||
      sell <= 0
    ) {
      continue;
    }

    results.push({
      base: pairMatch[1],
      quote: pairMatch[2],

      pair:
        `${pairMatch[1]}/${pairMatch[2]}`,

      buy,
      sell,

      source: "KB PRASAC Bank"
    });
  }

  return results;
}

async function getBankExchange() {
  try {
    const html = await fetchText(
      SOURCES.bank,
      {
        "User-Agent":
          "Mozilla/5.0 CAMBO-LIVE-MARKET/3.0",
        "Accept-Language": "en-US,en;q=0.9"
      }
    );

    const rates = extractBankRows(html);

    if (!rates.length) {
      throw new Error(
        "No bank exchange rows found on KB PRASAC page"
      );
    }

    const pageText = stripHTML(html);

    let updatedAt = null;

    const dateMatch = pageText.match(
      /Updated Date\s*:\s*([^|]+?)(?:\s{2,}|Currencies|$)/i
    );

    if (dateMatch) {
      updatedAt = dateMatch[1].trim();
    }

    const usdKhr = rates.find(
      item => item.pair === "USD/KHR"
    );

    const thbKhr = rates.find(
      item => item.pair === "THB/KHR"
    );

    return {
      name: "KB PRASAC Bank",

      source: "KB PRASAC Bank",

      sourceUrl: SOURCES.bank,

      status: "live",

      updatedAt,

      rates,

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
        "Bank buy and sell rates. Rates may change; confirm with the bank before making a transaction."
    };

  } catch (error) {
    return {
      name: "KB PRASAC Bank",

      source: "KB PRASAC Bank",

      sourceUrl: SOURCES.bank,

      status: "unavailable",

      updatedAt: null,

      rates: [],

      usdKhr: null,

      thbKhr: null,

      error: statusError(error)
    };
  }
}

/* =====================================================
   5. COMBINED EXCHANGE API
===================================================== */

async function getExchange() {
  const [
    internationalResult,
    official,
    bank
  ] = await Promise.allSettled([
    getInternationalExchange(),
    getOfficialExchange(),
    getBankExchange()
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
    official.status === "fulfilled"
      ? official.value
      : {
          value: null,
          rate: null,
          status: "unavailable",
          source: "National Bank of Cambodia",
          error: statusError(official.reason)
        };

  const bankRates =
    bank.status === "fulfilled"
      ? bank.value
      : {
          name: "KB PRASAC Bank",
          status: "unavailable",
          rates: [],
          usdKhr: null,
          error: statusError(bank.reason)
        };

  const officialUsdKhr =
    numberOrNull(officialRate.value);

  const marketUsdKhr =
    numberOrNull(international?.usdKhr);

  // Official rate is used for Cambodian gold reference
  // when available. Market rate is fallback only.
  const usdKhr =
    officialUsdKhr ||
    marketUsdKhr ||
    null;

  const converterRates =
    international?.converterRates || {
      USD: 1
    };

  // KHR converter rate uses international market rate.
  // It is not silently replaced by the official rate.
  if (marketUsdKhr) {
    converterRates.KHR = marketUsdKhr;
  }

  const overallStatus =
    international && officialRate.status === "live"
      ? "live"
      : international
        ? "partial"
        : "unavailable";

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

    // Official Cambodia rate
    localOfficial: {
      value: officialRate.value,
      rate: officialRate.rate,
      currency: "USD/KHR",
      date: officialRate.date,
      source: officialRate.source,
      sourceUrl: officialRate.sourceUrl,
      status: officialRate.status,
      note: officialRate.note || null,
      error: officialRate.error || null
    },

    // Commercial bank rates
    bank: bankRates,

    // International market reference
    market: {
      usdKhr: marketUsdKhr,

      source:
        international?.source ||
        "ExchangeRate-API",

      asOf:
        international?.asOf || null,

      status:
        international?.status ||
        "unavailable",

      error: internationalError
    },

    // Currency converter rates
    converterRates,

    // Rates expressed in KHR
    rates:
      international?.rates || [],

    // International USD reference rates
    international:
      international?.international || []
  };
}

/* =====================================================
   6. CAMBODIA GOLD CALCULATOR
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
   7. INTERNATIONAL + LOCAL GOLD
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
      throw new Error(
        "Gold XAU price not found"
      );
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

      asOf:
        item.computed_at || null,

      delayedMinutes:
        data.delayed_minutes ?? 15,

      status: "live",

      local,

      localStatus:
        local.length > 0
          ? "derived"
          : "unavailable",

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
   8. CAMBODIA FUEL PRICES
   MEF DATASET
===================================================== */

async function getFuel() {
  const source = "Ministry of Commerce";

  try {
    const data = await fetchJSON(
      SOURCES.fuel
    );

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
        source:
          selected.sourceLink || source,
        date: selected.startDate,
        endDate: selected.endDate
      });
    }

    if (selected.diesel !== null) {
      local.push({
        type: "Diesel 50ppm",
        priceKhr: selected.diesel,
        source:
          selected.sourceLink || source,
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

      localDate:
        selected.startDate,

      localEndDate:
        selected.endDate,

      source,

      sourceLink:
        selected.sourceLink,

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
   9. INTERNATIONAL OIL
   EIA API
===================================================== */

async function getEIAPrice(series) {
  const url = new URL(SOURCES.eia);

  url.searchParams.set(
    "api_key",
    process.env.EIA_API_KEY
  );

  url.searchParams.set(
    "frequency",
    "daily"
  );

  url.searchParams.set(
    "data[0]",
    "value"
  );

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

  url.searchParams.set(
    "length",
    "1"
  );

  const data = await fetchJSON(
    url.toString()
  );

  const item =
    data?.response?.data?.[0];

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

      error:
        "EIA_API_KEY is not configured",

      sources
    };
  }

  try {
    const [brent, wti] = await Promise.all([
      getEIAPrice("RBRTE"),
      getEIAPrice("RWTC")
    ]);

    const brentUsd =
      brent?.price ?? null;

    const wtiUsd =
      wti?.price ?? null;

    const hasPrice =
      brentUsd !== null ||
      wtiUsd !== null;

    return {
      brentUsd,
      wtiUsd,

      brentDate:
        brent?.date || null,

      wtiDate:
        wti?.date || null,

      status:
        hasPrice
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

      error: statusError(error),

      sources
    };
  }
}

/* =====================================================
   10. API HANDLER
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
    // Exchange rates are retrieved first.
    // Gold reference uses official USD/KHR when available.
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

        bankExchange:
          exchange.bank.status,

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

      updatedAt:
        new Date().toISOString()
    });
  }
}
