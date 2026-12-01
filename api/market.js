
/* =========================================
   CAMBO LIVE MARKET
   Complete Backend API
   Version: 2.2.0
========================================= */

const SOURCES = {
  exchange:
    "https://open.er-api.com/v6/latest/USD",

  gold:
    "https://api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT",

  fuel:
    "https://data.mef.gov.kh/api/v1/public-datasets/pd_681d89b4dbc953000126f5e7/json?page=1&page_size=100",

  eia:
    "https://api.eia.gov/v2/petroleum/pri/spt/data/"
};

const TIMEOUT = 15000;
const OUNCE_TO_GRAM = 31.1034768;

// Cambodian gold units
const GOLD_UNITS = {
  gram: 1,
  hun: 0.375,
  chi: 3.75,
  damlung: 37.5
};

// Gold purity
const GOLD_KARATS = [
  { name: "24K", khmer: "ទឹក ១០", karat: 24, purity: 0.9999 },
  { name: "23K", khmer: "ទឹក ៩,៦៥", karat: 23, purity: 0.965 },
  { name: "22K", khmer: "ទឹក ៩,១៦", karat: 22, purity: 0.916 },
  { name: "21K", khmer: "ទឹក ៨,៧៥", karat: 21, purity: 0.875 },
  { name: "18K", khmer: "ទឹក ៧,៥", karat: 18, purity: 0.75 },
  { name: "14K", khmer: "ទឹក ៥,៨៥", karat: 14, purity: 0.585 },
  { name: "10K", khmer: "ទឹក ៤,១៧", karat: 10, purity: 0.417 }
];

/* =========================================
   1. HELPER FUNCTIONS
========================================= */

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
    String(value).replace(/,/g, "").trim()
  );

  return Number.isFinite(number)
    ? number
    : null;
}

function statusError(error) {
  return error?.message || "Unknown error";
}

function getTodayCambodia() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

function roundPrice(value, decimals = 2) {
  if (!Number.isFinite(value)) return null;

  const factor = 10 ** decimals;

  return Math.round(value * factor) / factor;
}

/* =========================================
   2. EXCHANGE RATES
========================================= */

async function getExchange() {
  try {
    const data = await fetchJSON(
      SOURCES.exchange
    );

    if (
      data.result !== "success" ||
      !data.rates
    ) {
      throw new Error(
        "Invalid exchange rate response"
      );
    }

    const rates = data.rates;
    const usdKhr = numberOrNull(rates.KHR);

    if (!usdKhr) {
      throw new Error(
        "KHR exchange rate unavailable"
      );
    }

    const currencies = [
      "KHR",
      "THB",
      "EUR",
      "CNY",
      "JPY"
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
            : usdKhr / rates[currency],

        source: "ExchangeRate-API"
      }));

    const international = currencies
      .filter(currency =>
        numberOrNull(rates[currency]) !== null
      )
      .map(currency => ({
        currency,
        rateUsd: 1 / rates[currency],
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

      converterRates: {
        USD: 1,
        KHR: usdKhr,
        THB: numberOrNull(rates.THB),
        EUR: numberOrNull(rates.EUR),
        CNY: numberOrNull(rates.CNY),
        JPY: numberOrNull(rates.JPY)
      },

      localOfficial: {
        value: null,
        source: "National Bank of Cambodia",
        status: "not_connected",
        note:
          "Official NBC exchange rate feed is not connected yet."
      }
    };

  } catch (error) {
    return {
      usdKhr: null,
      source: "ExchangeRate-API",
      asOf: null,
      status: "unavailable",
      rates: [],
      international: [],

      converterRates: {
        USD: 1,
        KHR: null,
        THB: null,
        EUR: null,
        CNY: null,
        JPY: null
      },

      localOfficial: {
        value: null,
        source: "National Bank of Cambodia",
        status: "not_connected"
      },

      error: statusError(error)
    };
  }
}

/* =========================================
   3. CAMBODIA GOLD REFERENCE CALCULATOR
========================================= */

function calculateLocalGold(spotUsd, usdKhr) {
  if (
    !Number.isFinite(spotUsd) ||
    !Number.isFinite(usdKhr) ||
    spotUsd <= 0 ||
    usdKhr <= 0
  ) {
    return [];
  }

  // International gold spot per gram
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

      // Price per gram
      usdPerGram:
        roundPrice(usdPerGram, 4),

      khrPerGram:
        roundPrice(khrPerGram, 2),

      // Cambodian gold units
      usdPerHun:
        roundPrice(usdPerGram * GOLD_UNITS.hun, 2),

      khrPerHun:
        roundPrice(khrPerGram * GOLD_UNITS.hun, 0),

      usdPerChi:
        roundPrice(usdPerGram * GOLD_UNITS.chi, 2),

      khrPerChi:
        roundPrice(khrPerGram * GOLD_UNITS.chi, 0),

      usdPerDamlung:
        roundPrice(usdPerGram * GOLD_UNITS.damlung, 2),

      khrPerDamlung:
        roundPrice(khrPerGram * GOLD_UNITS.damlung, 0),

      source: "Calculated from XAU/USD and USD/KHR"
    };
  });
}

/* =========================================
   4. INTERNATIONAL + LOCAL GOLD
========================================= */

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

    const spotUsd = numberOrNull(
      item.price
    );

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

    // Calculate Cambodian reference prices
    const local = calculateLocalGold(
      spotUsd,
      usdKhr
    );

    const hasLocalReference =
      local.length > 0;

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

      // Cambodia gold reference prices
      local,

      localStatus:
        hasLocalReference
          ? "derived"
          : "unavailable",

      localSource:
        "Calculated from international gold spot price",

      localCurrency:
        "USD / KHR",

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

/* =========================================
   5. CAMBODIA FUEL PRICES
   MEF DATASET
========================================= */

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

/* =========================================
   6. INTERNATIONAL OIL
   EIA API
========================================= */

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

  const price = numberOrNull(
    item.value
  );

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

      status: hasPrice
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

/* =========================================
   7. API HANDLER
========================================= */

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
    // Exchange first because local gold
    // reference requires the USD/KHR rate.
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

      version: "2.2.0",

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

    return res.status(200).json(
      response
    );

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: statusError(error),
      updatedAt:
        new Date().toISOString()
    });
  }
}
