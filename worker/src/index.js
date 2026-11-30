
/**
 * CAMBO LIVE MARKET
 * Cloudflare Workers API
 *
 * Routes:
 * GET /api/health
 * GET /api/market
 *
 * Optional Cloudflare secrets:
 * GOLDPRICE_API_KEY
 * EIA_API_KEY
 */

const SOURCES = {
  fx: "https://open.er-api.com/v6/latest/USD",
  gold: "https://api.goldprice.dev/v1/prices?symbol=XAU-USD-SPOT",
  fuel: "https://data.mef.gov.kh/api/v1/public-datasets/pd_681d89b4dbc953000126f5e7/json?page=1&page_size=100",
  eia: "https://api.eia.gov/v2/petroleum/pri/spt/data/"
};

const CACHE_SECONDS = 300;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method !== "GET") {
      return json({
        success: false,
        error: "Method not allowed"
      }, 405, corsHeaders);
    }

    if (url.pathname === "/api/health") {
      return json({
        success: true,
        app: "CAMBO LIVE MARKET",
        status: "online",
        time: new Date().toISOString()
      }, 200, corsHeaders);
    }

    if (url.pathname === "/api/market") {
      const cache = caches.default;
      const cacheKey = new Request(
        new URL("/api/market", request.url).toString(),
        { method: "GET" }
      );

      const cached = await cache.match(cacheKey);

      if (cached) {
        const headers = new Headers(cached.headers);
        Object.entries(corsHeaders).forEach(([key, value]) => {
          headers.set(key, value);
        });

        return new Response(cached.body, {
          status: cached.status,
          headers
        });
      }

      const data = await buildMarketData(env);

      const response = json(data, 200, {
        ...corsHeaders,
        "Cache-Control": `public, max-age=${CACHE_SECONDS}`
      });

      ctx.waitUntil(
        cache.put(cacheKey, response.clone())
      );

      return response;
    }

    return json({
      success: false,
      error: "Route not found"
    }, 404, corsHeaders);
  }
};

/* =====================================
   RESPONSE HELPERS
===================================== */

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers
  });
}

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(12000),
    headers: {
      Accept: "application/json",
      "User-Agent": "CamboLiveMarket/1.0",
      ...options.headers
    }
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
}

function numberOrNull(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
}

/* =====================================
   MAIN DATA BUILDER
===================================== */

async function buildMarketData(env) {
  const [fxResult, goldResult, fuelResult, oilResult] =
    await Promise.allSettled([
      getExchangeRates(),
      getGoldPrice(env),
      getCambodiaFuel(),
      getOilPrices(env)
    ]);

  const fx = resultValue(fxResult);
  const gold = resultValue(goldResult);
  const fuel = resultValue(fuelResult);
  const oil = resultValue(oilResult);

  const usdKhr = fx?.rates?.KHR ?? null;

  const rates = fx?.rates || {};

  return {
    success: true,
    app: "CAMBO LIVE MARKET",
    updatedAt: new Date().toISOString(),

    exchange: {
      usdKhr,
      source: fx?.source || null,
      asOf: fx?.asOf || null,
      status: fx ? "available" : "unavailable",

      rates: [
        {
          currency: "THB",
          rateKhr: rates.THB && usdKhr
            ? usdKhr / rates.THB
            : null,
          source: fx?.source || null
        },
        {
          currency: "EUR",
          rateKhr: rates.EUR && usdKhr
            ? usdKhr / rates.EUR
            : null,
          source: fx?.source || null
        },
        {
          currency: "CNY",
          rateKhr: rates.CNY && usdKhr
            ? usdKhr / rates.CNY
            : null,
          source: fx?.source || null
        },
        {
          currency: "JPY",
          rateKhr: rates.JPY && usdKhr
            ? usdKhr / rates.JPY
            : null,
          source: fx?.source || null
        }
      ],

      international: [
        {
          currency: "THB",
          rateUsd: rates.THB
            ? 1 / rates.THB
            : null,
          source: fx?.source || null
        },
        {
          currency: "EUR",
          rateUsd: rates.EUR
            ? 1 / rates.EUR
            : null,
          source: fx?.source || null
        },
        {
          currency: "CNY",
          rateUsd: rates.CNY
            ? 1 / rates.CNY
            : null,
          source: fx?.source || null
        }
      ],

      converterRates: {
        USD: 1,
        KHR: usdKhr ? 1 / usdKhr : null,
        THB: rates.THB ? 1 / rates.THB : null,
        EUR: rates.EUR ? 1 / rates.EUR : null
      },

      localOfficial: {
        value: null,
        source: "National Bank of Cambodia",
        status: "not_connected",
        note: "Official NBC real-time endpoint must be connected and verified."
      }
    },

    gold: {
      spotUsd: gold?.spotUsd ?? null,
      gramUsd: gold?.spotUsd
        ? gold.spotUsd / 31.1034768
        : null,

      source: gold?.source || null,
      asOf: gold?.asOf || null,
      delayedMinutes: gold?.delayedMinutes ?? null,
      status: gold ? "available" : "unavailable",

      local: [],
      localStatus: "not_connected",
      localNote: "Cambodian shop buy/sell quotes require a verified local provider."
    },

    oil: {
      brentUsd: oil?.brentUsd ?? null,
      wtiUsd: oil?.wtiUsd ?? null,

      localGasolineKhr: fuel?.gasolineKhr ?? null,
      localDieselKhr: fuel?.dieselKhr ?? null,

      local: fuel ? [
        {
          type: "Gasoline 92",
          priceKhr: fuel.gasolineKhr,
          source: fuel.source,
          date: fuel.startDate
        },
        {
          type: "Diesel",
          priceKhr: fuel.dieselKhr,
          source: fuel.source,
          date: fuel.startDate
        }
      ] : [],

      sources: {
        international: oil?.source || null,
        local: fuel?.source || null
      },

      localStatus: fuel?.status || "unavailable",
      localDate: fuel?.startDate || null,
      localEndDate: fuel?.endDate || null,
      status: oil || fuel ? "partial" : "unavailable"
    },

    sourceStatus: {
      exchange: fx ? "available" : "unavailable",
      gold: gold ? "available" : "unavailable",
      fuel: fuel?.status || "unavailable",
      oil: oil ? "available" : "unavailable"
    }
  };
}

function resultValue(result) {
  return result.status === "fulfilled" ? result.value : null;
}

/* =====================================
   EXCHANGE RATES
===================================== */

async function getExchangeRates() {
  const data = await fetchJSON(SOURCES.fx);

  if (data.result !== "success" || !data.rates) {
    throw new Error("Exchange rate API unavailable");
  }

  return {
    rates: data.rates,
    source: "Open Exchange Rates Reference",
    asOf: data.time_last_update_utc || null
  };
}

/* =====================================
   GOLD PRICE
===================================== */

async function getGoldPrice(env) {
  const headers = {};

  if (env.GOLDPRICE_API_KEY) {
    headers.Authorization = `Bearer ${env.GOLDPRICE_API_KEY}`;
  }

  const data = await fetchJSON(SOURCES.gold, { headers });

  const symbol = data.symbols?.find(
    item => item.symbol === "XAU"
  );

  const price = numberOrNull(symbol?.price);

  if (!price) {
    throw new Error("Gold price unavailable");
  }

  return {
    spotUsd: price,
    source: "GoldPrice.dev XAU/USD Spot",
    asOf: symbol.computed_at || null,
    delayedMinutes: data.delayed_minutes ?? null
  };
}

/* =====================================
   CAMBODIA FUEL PRICES
===================================== */

function findRecords(data) {
  if (Array.isArray(data)) return data;

  if (!data || typeof data !== "object") return [];

  for (const key of ["data", "results", "records", "items"]) {
    if (Array.isArray(data[key])) {
      return data[key];
    }
  }

  return [];
}

function getField(row, candidates) {
  for (const key of candidates) {
    if (row[key] !== undefined && row[key] !== null) {
      return row[key];
    }
  }

  return null;
}

async function getCambodiaFuel() {
  const data = await fetchJSON(SOURCES.fuel);

  const records = findRecords(data);

  if (!records.length) {
    throw new Error("Fuel dataset contains no records");
  }

  const rows = records
    .map(row => ({
      startDate: getField(row, ["Start_Date", "start_date"]),
      endDate: getField(row, ["End_Date", "end_date"]),

      gasoline: numberOrNull(
        getField(row, [
          "Gasoline_92_Unit_Price_Change",
          "gasoline_92_unit_price_change"
        ])
      ),

      diesel: numberOrNull(
        getField(row, [
          "Gasoil_50ppm_Unit_Price_Change",
          "gasoil_50ppm_unit_price_change"
        ])
      ),

      sourceLink: getField(row, ["Source_Link", "source_link"])
    }))
    .filter(row => row.startDate)
    .sort((a, b) =>
      String(b.startDate).localeCompare(String(a.startDate))
    );

  const today = new Date().toISOString().slice(0, 10);

  const current = rows.find(row =>
    row.startDate <= today &&
    row.endDate &&
    row.endDate >= today &&
    row.gasoline !== null &&
    row.diesel !== null
  );

  const latest = rows[0];

  if (!current) {
    return {
      gasolineKhr: null,
      dieselKhr: null,
      startDate: latest?.startDate || null,
      endDate: latest?.endDate || null,
      source: "MEF / Ministry of Commerce",
      status: "stale",
      latestPublished: latest || null
    };
  }

  return {
    gasolineKhr: current.gasoline,
    dieselKhr: current.diesel,
    startDate: current.startDate,
    endDate: current.endDate,
    source: current.sourceLink || "MEF / Ministry of Commerce",
    status: "available"
  };
}

/* =====================================
   INTERNATIONAL OIL
===================================== */

async function getOilPrices(env) {
  if (!env.EIA_API_KEY) {
    return null;
  }

  const fetchSeries = async series => {
    const url = new URL(SOURCES.eia);

    url.searchParams.set("api_key", env.EIA_API_KEY);
    url.searchParams.set("frequency", "daily");
    url.searchParams.set("data[0]", "value");
    url.searchParams.set("facets[series][]", series);
    url.searchParams.set("sort[0][column]", "period");
    url.searchParams.set("sort[0][direction]", "desc");
    url.searchParams.set("length", "1");

    const data = await fetchJSON(url.toString());

    const item = data.response?.data?.[0];

    return {
      value: numberOrNull(item?.value),
      date: item?.period || null
    };
  };

  const [brent, wti] = await Promise.allSettled([
    fetchSeries("RBRTE"),
    fetchSeries("RWTC")
  ]);

  const b = resultValue(brent);
  const w = resultValue(wti);

  if (!b && !w) {
    throw new Error("EIA oil data unavailable");
  }

  return {
    brentUsd: b?.value ?? null,
    wtiUsd: w?.value ?? null,
    source: "U.S. Energy Information Administration (EIA)",
    asOf: b?.date || w?.date || null
  };
}
