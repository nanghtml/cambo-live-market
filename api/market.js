
const SOURCES = {
  exchange: "https://open.er-api.com/v6/latest/USD",
  gold: "https://api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT",
  fuel: "https://data.mef.gov.kh/api/v1/public-datasets/pd_681d89b4dbc953000126f5e7/json?page=1&page_size=100",
  eia: "https://api.eia.gov/v2/petroleum/pri/spt/data/"
};

const TIMEOUT = 12000;
const OUNCE_TO_GRAM = 31.1034768;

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
    throw new Error(`Invalid JSON response: HTTP ${response.status}`);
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

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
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

// ======================================
// 1. EXCHANGE RATES
// ======================================

async function getExchange() {
  try {
    const data = await fetchJSON(SOURCES.exchange);

    if (
      data.result !== "success" ||
      !data.rates
    ) {
      throw new Error("Invalid exchange rate response");
    }

    const rates = data.rates;
    const usdKhr = numberOrNull(rates.KHR);

    if (!usdKhr) {
      throw new Error("KHR exchange rate unavailable");
    }

    const currencies = [
      "KHR",
      "THB",
      "EUR",
      "CNY",
      "JPY"
    ];

    const localRates = currencies
      .filter(currency => numberOrNull(rates[currency]) !== null)
      .map(currency => ({
        currency,
        rateKhr:
          currency === "KHR"
            ? 1
            : usdKhr / rates[currency],
        source: "ExchangeRate-API"
      }));

    const international = currencies
      .filter(currency => numberOrNull(rates[currency]) !== null)
      .map(currency => ({
        currency,
        rateUsd: 1 / rates[currency],
        source: "ExchangeRate-API"
      }));

    return {
      usdKhr,
      source: "ExchangeRate-API",
      asOf: data.time_last_update_utc || null,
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
        note: "Official NBC exchange rate feed is not connected yet."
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
        note: "Official NBC exchange rate feed is not connected yet."
      },
      error: statusError(error)
    };
  }
}

// ======================================
// 2. GOLD PRICE
// ======================================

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
      throw new Error("Gold XAU price not found");
    }

    const spotUsd = numberOrNull(item.price);

    if (!spotUsd || item.is_stale === true) {
      throw new Error("Gold price unavailable or stale");
    }

    return {
      spotUsd,
      gramUsd: spotUsd / OUNCE_TO_GRAM,
      source: "GoldPrice.dev",
      asOf: item.computed_at || null,
      delayedMinutes: data.delayed_minutes ?? 15,
      status: "live",
      local: [],
      localStatus: "not_connected",
      localNote: "Cambodian gold shop prices are not connected yet."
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
      localNote: "Cambodian gold shop prices are not connected yet.",
      error: statusError(error)
    };
  }
}

// ======================================
// 3. CAMBODIA FUEL PRICES
// ======================================

async function getFuel() {
  try {
    const data = await fetchJSON(SOURCES.fuel);

    const records = Array.isArray(data)
      ? data
      : (
          data.data ||
          data.results ||
          data.records ||
          data.items ||
          []
        );

    if (!Array.isArray(records)) {
      throw new Error("Invalid MEF dataset format");
    }

    const today = new Date()
      .toISOString()
      .slice(0, 10);

    const validRecords = records
      .map(record => ({
        record,
        start: parseDate(record.Start_Date),
        end: parseDate(record.End_Date)
      }))
      .filter(item => item.start && item.end)
      .sort((a, b) => b.start - a.start);

    const active = validRecords.find(item => {
      const start = item.start.toISOString().slice(0, 10);
      const end = item.end.toISOString().slice(0, 10);

      return start <= today && end >= today;
    });

    if (!active) {
      return {
        gasoline: null,
        diesel: null,
        local: [],
        localStatus: "stale",
        localDate: null,
        localEndDate: null,
        source: "Ministry of Economy and Finance"
      };
    }

    const record = active.record;

    const gasoline = numberOrNull(
      record.Gasoline_92_Unit_Price_Change
    );

    const diesel = numberOrNull(
      record.Gasoil_50ppm_Unit_Price_Change
    );

    const source =
      record.Source_Link ||
      "Ministry of Economy and Finance";

    return {
      gasoline,
      diesel,
      local: [
        {
          type: "Gasoline 92",
          priceKhr: gasoline,
          source,
          date: record.Start_Date
        },
        {
          type: "Diesel 50ppm",
          priceKhr: diesel,
          source,
          date: record.Start_Date
        }
      ].filter(item => item.priceKhr !== null),
      localStatus: "live",
      localDate: record.Start_Date,
      localEndDate: record.End_Date,
      source: "Ministry of Economy and Finance"
    };

  } catch (error) {
    return {
      gasoline: null,
      diesel: null,
      local: [],
      localStatus: "unavailable",
      localDate: null,
      localEndDate: null,
      source: "Ministry of Economy and Finance",
      error: statusError(error)
    };
  }
}

// ======================================
// 4. INTERNATIONAL OIL PRICES
// ======================================

async function getEIAPrice(series) {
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

  return {
    price: numberOrNull(item.value),
    date: item.period || null
  };
}

async function getOil() {
  if (!process.env.EIA_API_KEY) {
    return {
      brentUsd: null,
      wtiUsd: null,
      brentDate: null,
      wtiDate: null,
      status: "not_configured",
      error: "EIA_API_KEY is not configured",
      sources: {
        international: "U.S. Energy Information Administration",
        local: "Ministry of Economy and Finance"
      }
    };
  }

  try {
    const [brent, wti] = await Promise.all([
      getEIAPrice("RBRTE"),
      getEIAPrice("RWTC")
    ]);

    return {
      brentUsd: brent?.price ?? null,
      wtiUsd: wti?.price ?? null,
      brentDate: brent?.date ?? null,
      wtiDate: wti?.date ?? null,
      status:
        brent?.price !== null || wti?.price !== null
          ? "live"
          : "unavailable",
      sources: {
        international: "U.S. Energy Information Administration",
        local: "Ministry of Economy and Finance"
      }
    };

  } catch (error) {
    return {
      brentUsd: null,
      wtiUsd: null,
      brentDate: null,
      wtiDate: null,
      status: "unavailable",
      error: statusError(error),
      sources: {
        international: "U.S. Energy Information Administration",
        local: "Ministry of Economy and Finance"
      }
    };
  }
}

// ======================================
// 5. API HANDLER
// ======================================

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

    const updatedAt = new Date().toISOString();

    const response = {
      success: true,
      updatedAt,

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
        fuelError: fuel.error || null
      },

      sourceStatus: {
        exchange: exchange.status,
        gold: gold.status,
        fuel: fuel.localStatus,
        oil: oil.status
      }
    };

    return res.status(200).json(response);

  } catch (error) {
    return res.status(500).json({
      success: false,
      error: statusError(error),
      updatedAt: new Date().toISOString()
    });
  }
}
