
/* =========================================
   CAMBO LIVE MARKET
   Complete Backend API
   Version: 2.1.0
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
   3. INTERNATIONAL GOLD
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

    if (
      spotUsd === null ||
      item.is_stale === true
    ) {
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
   MEF DATASET
========================================= */

async function getFuel() {
  const source =
    "Ministry of Commerce";

  try {
    const data = await fetchJSON(
      SOURCES.fuel
    );

    // Actual MEF response structure:
    // { items: [...], total_items: 113 }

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

    // Find price effective today in Cambodia.
    const active = validRecords.find(item =>
      item.startDate <= today &&
      item.endDate >= today
    );

    // If no active price exists,
    // use the newest published record.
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
   5. INTERNATIONAL OIL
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
   6. API HANDLER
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

    const response = {
      success: true,

      version: "2.1.0",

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
