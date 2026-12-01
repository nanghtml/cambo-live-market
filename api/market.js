
/* =========================================
   CAMBO LIVE MARKET
   Vercel Backend API
   Version: 2.0.0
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

const TIMEOUT = 12000;
const OUNCE_TO_GRAM = 31.1034768;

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
      data?.error ||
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

function parseDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date;
}

function statusError(error) {
  return error?.message || "Unknown error";
}

function getFirstValue(object, keys) {
  for (const key of keys) {
    const value = numberOrNull(object?.[key]);

    if (value !== null) {
      return value;
    }
  }

  return null;
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function extractRecords(data) {
  if (Array.isArray(data)) {
    return data;
  }

  const candidates = [
    data?.data,
    data?.results,
    data?.records,
    data?.items,
    data?.data?.data,
    data?.data?.records
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  return [];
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

    const usdKhr = numberOrNull(
      rates.KHR
    );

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

        rateUsd:
          1 / rates[currency],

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
        status: "not_connected",
        note:
          "Official NBC exchange rate feed is not connected yet."
      },

      error: statusError(error)
    };
  }
}

/* =========================================
   3. INTERNATIONAL GOLD PRICE
========================================= */

async function getGold() {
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

    if (!spotUsd || item.is_stale === true) {
      throw new Error(
        "Gold price unavailable or stale"
      );
    }

    return {
      spotUsd,

      gramUsd:
        spotUsd / OUNCE_TO_GRAM,

      source: "GoldPrice.dev",

      asOf:
        item.computed_at || null,

      delayedMinutes:
        data.delayed_minutes ?? 15,

      status: "live",

      local: [],

      localStatus: "not_connected",

      localNote:
        "Cambodian gold shop prices are not connected yet."
    };

  } catch (error) {
    return {
      spotUsd: null,
      gramUsd: null,
      source: "GoldPrice.dev",
      asOf: null,
      delayedMinutes: 15,
      status: "unavailable",
      local: [],
      localStatus: "not_connected",

      localNote:
        "Cambodian gold shop prices are not connected yet.",

      error: statusError(error)
    };
  }
}

/* =========================================
   4. CAMBODIA FUEL PRICES
   Ministry of Economy and Finance
========================================= */

async function getFuel() {
  const source =
    "Ministry of Economy and Finance";

  try {
    const data = await fetchJSON(
      SOURCES.fuel
    );

    const records = extractRecords(data);

    if (records.length === 0) {
      throw new Error(
        "No fuel records found in MEF dataset"
      );
    }

    const today = getToday();

    // Read and validate dates and prices.
    const validRecords = records
      .map(record => {
        const startDate =
          record.Start_Date || null;

        const endDate =
          record.End_Date || null;

        const gasoline = getFirstValue(
          record,
          [
            "Gasoline_92_Unit_Price_Change",
            "Gasoline_92_Unit_Price",
            "Gasoline_92"
          ]
        );

        const diesel = getFirstValue(
          record,
          [
            "Gasoil_50ppm_Unit_Price_Change",
            "Gasoil_50ppm_Unit_Price",
            "Gasoil_50ppm",
            "Diesel"
          ]
        );

        return {
          record,
          startDate,
          endDate,
          gasoline,
          diesel
        };
      })
      .filter(item => {
        return (
          item.startDate &&
          item.endDate &&
          (
            item.gasoline !== null ||
            item.diesel !== null
          )
        );
      })
      .sort((a, b) =>
        String(b.startDate).localeCompare(
          String(a.startDate)
        )
      );

    if (validRecords.length === 0) {
      throw new Error(
        "No valid fuel prices found"
      );
    }

    // Find the record currently in effect.
    const active = validRecords.find(item => {
      const start = String(
        item.startDate
      ).slice(0, 10);

      const end = String(
        item.endDate
      ).slice(0, 10);

      return (
        start <= today &&
        end >= today
      );
    });

    // If no current record exists,
    // use the latest published historical record.
    const selected =
      active || validRecords[0];

    const record = selected.record;

    const gasoline = selected.gasoline;
    const diesel = selected.diesel;

    const recordSource =
      record.Source_Link || source;

    const status = active
      ? "live"
      : "stale";

    const local = [];

    if (gasoline !== null) {
      local.push({
        type: "Gasoline 92",
        priceKhr: gasoline,
        source: recordSource,
        date: selected.startDate,
        endDate: selected.endDate
      });
    }

    if (diesel !== null) {
      local.push({
        type: "Diesel 50ppm",
        priceKhr: diesel,
        source: recordSource,
        date: selected.startDate,
        endDate: selected.endDate
      });
    }

    return {
      gasoline,
      diesel,

      local,

      localStatus: status,

      localDate:
        selected.startDate,

      localEndDate:
        selected.endDate,

      source,

      note: active
        ? "Current published fuel price."
        : "Showing latest available historical fuel price. This is not confirmed as the current price."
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
   5. INTERNATIONAL OIL PRICES
   U.S. Energy Information Administration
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

  if (!item) {
    return null;
  }

  const price = numberOrNull(
    item.value
  );

  if (price === null) {
    return null;
  }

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

    const brentPrice =
      brent?.price ?? null;

    const wtiPrice =
      wti?.price ?? null;

    // Do not mark oil live when both prices are missing.
    const hasPrice =
      Number.isFinite(brentPrice) ||
      Number.isFinite(wtiPrice);

    return {
      brentUsd: brentPrice,
      wtiUsd: wtiPrice,

      brentDate:
        brent?.date ?? null,

      wtiDate:
        wti?.date ?? null,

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
   6. VERCEL API HANDLER
========================================= */

export default async function handler(req, res) {

  // CORS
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

  // Cache
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=300, stale-while-revalidate=600"
  );

  // Preflight
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  // GET only
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");

    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {

    // Fetch all market data simultaneously.
    const [
      exchange,
      gold,
      fuel,
      oil
    ] = await Promise.all([
      getExchange(),
      getGold(),
      getFuel(),
      getOil()
    ]);

    const updatedAt =
      new Date().toISOString();

    // Final API response
    const response = {
      success: true,

      updatedAt,

      exchange,

      gold,

      oil: {
        ...oil,

        // Cambodia fuel prices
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
