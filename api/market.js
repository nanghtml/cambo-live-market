
const SOURCES = {
  exchange: "https://open.er-api.com/v6/latest/USD",
  gold: "https://api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT",
  fuel: "https://data.mef.gov.kh/api/v1/public-datasets/pd_681d89b4dbc953000126f5e7/json?page=1&page_size=100",
  eia: "https://api.eia.gov/v2/petroleum/pri/fut/data/"
};

const timeout = 8000;

async function fetchJSON(url, headers = {}) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(timeout)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

function numberOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function getDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function getGoldPrice(data) {
  const candidates = [
    data?.price,
    data?.price_usd,
    data?.value,
    data?.data?.price,
    data?.data?.price_usd,
    data?.data?.value
  ];

  for (const value of candidates) {
    const price = numberOrNull(value);
    if (price !== null && price > 0) return price;
  }

  return null;
}

async function getExchange() {
  try {
    const data = await fetchJSON(SOURCES.exchange);

    if (data.result !== "success" || !data.rates) {
      throw new Error("Invalid exchange response");
    }

    const rates = data.rates;
    const usdKhr = numberOrNull(rates.KHR);

    const currencies = ["KHR", "THB", "EUR", "CNY", "JPY"];
    const localRates = currencies
      .filter(currency => numberOrNull(rates[currency]) !== null)
      .map(currency => ({
        currency,
        rateKhr: currency === "KHR"
          ? 1
          : usdKhr / rates[currency],
        source: "ExchangeRate-API"
      }));

    return {
      usdKhr,
      source: "ExchangeRate-API",
      asOf: data.time_last_update_utc || null,
      status: usdKhr ? "live" : "unavailable",
      rates: localRates,
      international: currencies
        .filter(currency => numberOrNull(rates[currency]) !== null)
        .map(currency => ({
          currency,
          rateUsd: 1 / rates[currency],
          source: "ExchangeRate-API"
        })),
      converterRates: {
        USD: 1,
        KHR: usdKhr,
        THB: numberOrNull(rates.THB),
        EUR: numberOrNull(rates.EUR)
      },
      localOfficial: {
        value: null,
        source: "National Bank of Cambodia",
        status: "not_connected",
        note: "Official NBC feed has not yet been connected."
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
        EUR: null
      },
      localOfficial: {
        value: null,
        source: "National Bank of Cambodia",
        status: "not_connected",
        note: "Official NBC feed has not yet been connected."
      },
      error: error.message
    };
  }
}

async function getGold() {
  try {
    const headers = {};
    if (process.env.GOLDPRICE_API_KEY) {
      headers.Authorization = `Bearer ${process.env.GOLDPRICE_API_KEY}`;
    }

    const data = await fetchJSON(SOURCES.gold, headers);
    const spotUsd = getGoldPrice(data);

    return {
      spotUsd,
      gramUsd: spotUsd ? spotUsd / 31.1034768 : null,
      source: "GoldPrice.dev",
      asOf: data.timestamp || data.updated_at || data.data?.timestamp || null,
      delayedMinutes: process.env.GOLDPRICE_API_KEY ? null : 15,
      status: spotUsd ? "live" : "unavailable",
      local: [],
      localStatus: "not_connected",
      localNote: "Cambodian shop prices have not yet been connected."
    };
  } catch (error) {
    return {
      spotUsd: null,
      gramUsd: null,
      source: "GoldPrice.dev",
      asOf: null,
      delayedMinutes: process.env.GOLDPRICE_API_KEY ? null : 15,
      status: "unavailable",
      local: [],
      localStatus: "not_connected",
      localNote: "Cambodian shop prices have not yet been connected.",
      error: error.message
    };
  }
}

async function getFuel() {
  try {
    const data = await fetchJSON(SOURCES.fuel);

    const records = Array.isArray(data)
      ? data
      : data.data || data.results || data.records || data.items || [];

    const today = new Date().toISOString().slice(0, 10);

    const validRecords = records
      .map(record => ({
        record,
        start: getDate(record.Start_Date),
        end: getDate(record.End_Date)
      }))
      .filter(item => item.start && item.end)
      .sort((a, b) => b.start - a.start);

    const active = validRecords.find(item =>
      item.start.toISOString().slice(0, 10) <= today &&
      item.end.toISOString().slice(0, 10) >= today
    );

    if (!active) {
      return {
        gasoline: null,
        diesel: null,
        local: [],
        localStatus: "stale",
        localDate: null,
        localEndDate: null
      };
    }

    const record = active.record;
    const gasoline = numberOrNull(record.Gasoline_92_Unit_Price_Change);
    const diesel = numberOrNull(record.Gasoil_50ppm_Unit_Price_Change);

    const source = record.Source_Link || "Ministry of Economy and Finance";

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
      localEndDate: record.End_Date
    };
  } catch (error) {
    return {
      gasoline: null,
      diesel: null,
      local: [],
      localStatus: "unavailable",
      localDate: null,
      localEndDate: null,
      error: error.message
    };
  }
}

async function getOil() {
  if (!process.env.EIA_API_KEY) {
    return {
      brentUsd: null,
      wtiUsd: null,
      status: "not_configured",
      sources: {
        international: "U.S. Energy Information Administration",
        local: "Ministry of Economy and Finance"
      }
    };
  }

  try {
    const url = new URL(SOURCES.eia);
    url.searchParams.set("api_key", process.env.EIA_API_KEY);
    url.searchParams.set("frequency", "daily");
    url.searchParams.set("data[0]", "value");
    url.searchParams.set("facets[series][]", "RBRTE");
    url.searchParams.set("sort[0][column]", "period");
    url.searchParams.set("sort[0][direction]", "desc");
    url.searchParams.set("length", "1");

    const brentData = await fetchJSON(url.toString());
    const brent = numberOrNull(
      brentData?.response?.data?.[0]?.value
    );

    const wtiUrl = new URL(url);
    wtiUrl.searchParams.set("facets[series][]", "RWTC");

    const wtiData = await fetchJSON(wtiUrl.toString());
    const wti = numberOrNull(
      wtiData?.response?.data?.[0]?.value
    );

    return {
      brentUsd: brent,
      wtiUsd: wti,
      status: brent || wti ? "live" : "unavailable",
      sources: {
        international: "U.S. Energy Information Administration",
        local: "Ministry of Economy and Finance"
      }
    };
  } catch (error) {
    return {
      brentUsd: null,
      wtiUsd: null,
      status: "unavailable",
      error: error.message,
      sources: {
        international: "U.S. Energy Information Administration",
        local: "Ministry of Economy and Finance"
      }
    };
  }
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=300, stale-while-revalidate=600"
  );
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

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

  const [exchange, gold, fuel, oil] = await Promise.all([
    getExchange(),
    getGold(),
    getFuel(),
    getOil()
  ]);

  const updatedAt = new Date().toISOString();

  return res.status(200).json({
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
      localEndDate: fuel.localEndDate
    },
    sourceStatus: {
      exchange: exchange.status,
      gold: gold.status,
      fuel: fuel.localStatus,
      oil: oil.status
    }
  });
}
