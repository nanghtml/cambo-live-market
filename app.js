
/* =========================================================
   CAMBO LIVE MARKET
   PREMIUM FINANCE UI v4
   API v2.2.0
   Khmer + English | Light + Dark
========================================================= */

(function () {
  "use strict";

  /* CONFIG */

  var API = "https://cambo-live-market.vercel.app/api/market";

  var lang = "km";
  var page = "dashboard";
  var market = null;
  var isLoading = false;

  var REFRESH_INTERVAL = 300000;

  /* SVG FLAGS */

  var FLAGS = {
    KHR: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#032EA1"/><rect y="6" width="36" height="12" fill="#E00025"/><rect x="13" y="13" width="10" height="3" fill="#FFF"/><rect x="15" y="10" width="6" height="3" fill="#FFF"/></svg>',
    USD: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#B22234"/><rect y="4" width="36" height="3" fill="#FFF"/><rect y="11" width="36" height="3" fill="#FFF"/><rect y="18" width="36" height="3" fill="#FFF"/><rect width="15" height="13" fill="#3C3B6E"/></svg>',
    EUR: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#003399"/><circle cx="18" cy="12" r="6" fill="none" stroke="#FFCC00" stroke-width="2"/></svg>',
    THB: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#A51931"/><rect y="4" width="36" height="16" fill="#F4F5F8"/><rect y="8" width="36" height="8" fill="#2D2A4A"/></svg>',
    VND: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DA251D"/><circle cx="18" cy="12" r="5" fill="#FFFF00"/></svg>',
    CNY: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DE2910"/><circle cx="9" cy="9" r="3.5" fill="#FFDE00"/></svg>',
    JPY: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFFFFF"/><circle cx="18" cy="12" r="5.5" fill="#BC002D"/></svg>',
    KRW: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFFFFF"/><circle cx="18" cy="12" r="5.5" fill="#CD2E3A"/></svg>',
    SGD: '<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#EF3340"/><rect y="12" width="36" height="12" fill="#FFFFFF"/></svg>',
    MYR: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#CC0001"/><rect width="18" height="13" fill="#010066"/><circle cx="8" cy="6.5" r="3.5" fill="#FFCC00"/></svg>',
    GBP: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><rect x="15" width="6" height="24" fill="#FFF"/><rect y="9" width="36" height="6" fill="#FFF"/><rect x="16.5" width="3" height="24" fill="#C8102E"/><rect y="10.5" width="36" height="3" fill="#C8102E"/></svg>',
    AUD: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#00008B"/><rect width="16" height="11" fill="#012169"/><circle cx="26" cy="12" r="3" fill="#FFF"/></svg>',
    DEFAULT: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#1e293b"/><circle cx="18" cy="12" r="5" fill="none" stroke="#60a5fa" stroke-width="2"/></svg>'
  };

  /* CURRENCY NAMES */

  var NAMES = {
    km: {
      KHR: "រៀល (កម្ពុជា)",
      USD: "ដុល្លារ (អាមេរិក)",
      EUR: "អឺរ៉ូ",
      THB: "បាត (ថៃ)",
      VND: "ដុង (វៀតណាម)",
      CNY: "យន់ (ចិន)",
      JPY: "យ៉េន (ជប៉ុន)",
      KRW: "វ៉ុន (កូរ៉េ)",
      SGD: "ដុល្លារ (សិង្ហបុរី)",
      MYR: "រីងហ្គីត (ម៉ាឡេស៊ី)",
      GBP: "ផោន (អង់គ្លេស)",
      AUD: "ដុល្លារ (អូស្ត្រាលី)"
    },
    en: {
      KHR: "Cambodian Riel",
      USD: "US Dollar",
      EUR: "Euro",
      THB: "Thai Baht",
      VND: "Vietnamese Dong",
      CNY: "Chinese Yuan",
      JPY: "Japanese Yen",
      KRW: "Korean Won",
      SGD: "Singapore Dollar",
      MYR: "Malaysian Ringgit",
      GBP: "British Pound",
      AUD: "Australian Dollar"
    }
  };

  /* TRANSLATIONS */

  var T = {
    km: {
      nav: ["ទំព័រដើម", "ប្ដូរប្រាក់", "មាស", "ប្រេង"],

      dashH1: "ទីផ្សារថ្ងៃនេះ",
      dashSub: "ព័ត៌មានទីផ្សារកម្ពុជា និងអន្តរជាតិ",
      exH1: "ប្ដូរប្រាក់",
      exSub: "អត្រាប្ដូរប្រាក់ និងការគណនា",
      goldH1: "ទីផ្សារមាស",
      goldSub: "តម្លៃមាសអន្តរជាតិ និងខ្នាតមាសកម្ពុជា",
      oilH1: "ទីផ្សារប្រេង",
      oilSub: "តម្លៃប្រេងអន្តរជាតិ និងតម្លៃប្រេងក្នុងស្រុក",

      amt: "ចំនួនលុយ",
      from: "ពី",
      to: "ទៅ",

      live: "ផ្ទាល់",
      ref: "យោង",
      noData: "មិនមានទិន្នន័យ",
      updated: "អាប់ដេតចុងក្រោយ",
      loading: "កំពុងទាញយកទិន្នន័យ...",
      error: "មិនអាចទាញយកទិន្នន័យបានទេ",
      retry: "ព្យាយាមម្ដងទៀត",

      marketSnapshot: "ទីផ្សារសំខាន់ៗ",
      exchange: "អត្រាប្ដូរប្រាក់",
      gold: "តម្លៃមាស",
      oil: "តម្លៃប្រេង",
      fuel: "តម្លៃប្រេងឥន្ធនៈ",
      brent: "ប្រេង Brent",
      wti: "ប្រេង WTI",
      gasoline: "សាំងធម្មតា 92",
      diesel: "ម៉ាស៊ូត 50ppm",

      goldLocal: "តម្លៃមាសតាមប្រភេទទឹក",
      goldInternational: "តម្លៃមាសអន្តរជាតិ",
      spotPrice: "តម្លៃមាស Spot",
      perOunce: "ក្នុងមួយអោន",
      perGram: "ក្នុងមួយក្រាម",
      perHun: "ក្នុងមួយហ៊ុន",
      perChi: "ក្នុងមួយជី",
      perDamlung: "ក្នុងមួយដំឡឹង",

      purity: "ប្រភេទមាស",
      buy: "ហាងទិញ",
      sell: "ហាងលក់",
      reference: "តម្លៃយោង",
      shopPrice: "តម្លៃហាងមាស",
      shopUnavailable: "មិនទាន់មានតម្លៃហាងដែលបានផ្ទៀងផ្ទាត់",
      derivedNote: "តម្លៃនេះគណនាពីតម្លៃមាសអន្តរជាតិ និងអត្រាប្ដូរប្រាក់។ មិនមែនជាតម្លៃទិញ/លក់ពិតពីហាងមាសទេ។",
      goldDelay: "ពេលពន្យារទិន្នន័យ",
      unitGuide: "ការណែនាំខ្នាតមាស",
      source: "ប្រភពទិន្នន័យ",
      localGoldSource: "ប្រភពតម្លៃមាសក្នុងស្រុក",

      exchangeTable: "អត្រាប្ដូរប្រាក់ធៀបនឹងប្រាក់រៀល",
      currency: "រូបិយប័ណ្ណ",
      oneUnit: "អត្រា 1 ឯកតា",
      calculation: "លទ្ធផលគណនា",
      internationalTable: "អត្រាប្ដូរប្រាក់អន្តរជាតិ",
      oneUsd: "1 USD =",

      localFuel: "តម្លៃប្រេងក្នុងស្រុក",
      internationalOil: "តម្លៃប្រេងអន្តរជាតិ",
      priceDate: "កាលបរិច្ឆេទតម្លៃ",
      dataStatus: "ស្ថានភាពទិន្នន័យ",
      official: "ផ្លូវការ",
      derived: "តម្លៃគណនាយោង",
      unavailable: "មិនទាន់ភ្ជាប់",
      disclaimer: "តម្លៃអាចផ្លាស់ប្ដូរតាមប្រភព និងពេលវេលាអាប់ដេត។ សូមពិនិត្យប្រភពដើមមុនធ្វើប្រតិបត្តិការ។"
    },

    en: {
      nav: ["Home", "Exchange", "Gold", "Oil"],

      dashH1: "Market Today",
      dashSub: "Cambodia and global market information",
      exH1: "Currency Exchange",
      exSub: "Exchange rates and currency calculator",
      goldH1: "Gold Market",
      goldSub: "International gold and Cambodian gold units",
      oilH1: "Oil Market",
      oilSub: "International oil and local fuel prices",

      amt: "Amount",
      from: "From",
      to: "To",

      live: "Live",
      ref: "Reference",
      noData: "No data",
      updated: "Last updated",
      loading: "Loading market data...",
      error: "Unable to load market data",
      retry: "Try again",

      marketSnapshot: "Market Overview",
      exchange: "Exchange Rate",
      gold: "Gold Price",
      oil: "Oil Price",
      fuel: "Fuel Price",
      brent: "Brent Crude",
      wti: "WTI Crude",
      gasoline: "Gasoline 92",
      diesel: "Diesel 50ppm",

      goldLocal: "Cambodian Gold Purity Prices",
      goldInternational: "International Gold Price",
      spotPrice: "Gold Spot Price",
      perOunce: "Per Ounce",
      perGram: "Per Gram",
      perHun: "Per Hun",
      perChi: "Per Chi",
      perDamlung: "Per Damlung",

      purity: "Gold Purity",
      buy: "Shop Buy",
      sell: "Shop Sell",
      reference: "Reference Price",
      shopPrice: "Gold Shop Prices",
      shopUnavailable: "Verified shop prices are not available",
      derivedNote: "Calculated from international gold spot and exchange rates. These are not actual Cambodian gold shop buy/sell prices.",
      goldDelay: "Data delay",
      unitGuide: "Gold Unit Guide",
      source: "Data Source",
      localGoldSource: "Local Gold Source",

      exchangeTable: "Exchange Rates Against KHR",
      currency: "Currency",
      oneUnit: "Rate per Unit",
      calculation: "Converted Amount",
      internationalTable: "International Exchange Rates",
      oneUsd: "1 USD =",

      localFuel: "Local Fuel Prices",
      internationalOil: "International Oil Prices",
      priceDate: "Price Date",
      dataStatus: "Data Status",
      official: "Official",
      derived: "Calculated Reference",
      unavailable: "Not Connected",
      disclaimer: "Prices may change according to their sources and update times. Verify the original source before making transactions."
    }
  };

  /* HELPERS */

  function tr(key) {
    return T[lang] && T[lang][key] !== undefined ? T[lang][key] : key;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function hasN(value) {
    return value !== null &&
      value !== undefined &&
      value !== "" &&
      isFinite(Number(value));
  }

  function fmt(value, decimals) {
    if (!hasN(value)) return "--";

    var d = typeof decimals === "number" ? decimals : 2;

    return Number(value).toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function fmtDate(value) {
    if (!value) return "--";

    var date = new Date(value);

    if (isNaN(date.getTime())) return "--";

    return date.toLocaleString(
      lang === "km" ? "km-KH" : "en-US",
      {
        dateStyle: "medium",
        timeStyle: "short"
      }
    );
  }

  function flagSvg(code) {
    var key = String(code || "").toUpperCase();
    return FLAGS[key] || FLAGS.DEFAULT;
  }

  function cName(code) {
    var key = String(code || "").toUpperCase();
    return (NAMES[lang] && NAMES[lang][key]) || key;
  }

  function getEl(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    var el = getEl(id);
    if (el) el.textContent = value;
  }

  function sourceText(value) {
    return value || "--";
  }

  function statusClass(status) {
    var s = String(status || "").toLowerCase();

    if (s === "live" || s === "success" || s === "ok") {
      return "pill-success";
    }

    if (s === "error" || s === "offline" || s === "failed") {
      return "pill-danger";
    }

    return "pill-warn";
  }

  function statusLabel(status) {
    var s = String(status || "").toLowerCase();

    if (s === "live" || s === "success" || s === "ok") {
      return tr("live");
    }

    if (s === "derived") {
      return tr("derived");
    }

    if (s === "not_connected" || s === "unavailable") {
      return tr("unavailable");
    }

    return tr("ref");
  }

  function setPill(id, status) {
    var el = getEl(id);
    if (!el) return;

    el.className = "pill " + statusClass(status);
    el.textContent = statusLabel(status);
  }

  function getValue(object, keys) {
    if (!object) return null;

    for (var i = 0; i < keys.length; i++) {
      if (hasN(object[keys[i]])) {
        return Number(object[keys[i]]);
      }
    }

    return null;
  }

  function getString(object, keys) {
    if (!object) return "";

    for (var i = 0; i < keys.length; i++) {
      if (object[keys[i]]) return object[keys[i]];
    }

    return "";
  }

  /* API DATA ACCESS */

  function getExchange() {
    return (market && market.exchange) || {};
  }

  function getGold() {
    return (market && market.gold) || {};
  }

  function getOil() {
    return (market && market.oil) || {};
  }

  function getFuel() {
    if (!market) return {};

    return market.fuel ||
      market.localFuel ||
      market.oil ||
      {};
  }

  function getRates() {
    var ex = getExchange();
    var rates = {};
    var base = ex.converterRates || {};

    Object.keys(base).forEach(function (code) {
      if (hasN(base[code])) {
        rates[code.toUpperCase()] = Number(base[code]);
      }
    });

    rates.USD = 1;

    if (hasN(ex.usdKhr)) {
      rates.KHR = Number(ex.usdKhr);
    }

    (ex.rates || []).forEach(function (item) {
      if (!item || !item.currency) return;

      var code = String(item.currency).toUpperCase();

      if (code === "KHR" && hasN(item.rateKhr)) {
        rates.KHR = Number(item.rateKhr);
      }

      if (code !== "KHR" && hasN(item.rateKhr) && hasN(ex.usdKhr)) {
        if (!hasN(rates[code])) {
          rates[code] = Number(item.rateKhr) / Number(ex.usdKhr);
        }
      }
    });

    return rates;
  }

  /* CURRENCY CONVERTER */

  function conv(amount, from, to, rates) {
    var fromRate = Number(rates[from]);
    var toRate = Number(rates[to]);

    if (
      !isFinite(amount) ||
      !isFinite(fromRate) ||
      !isFinite(toRate) ||
      fromRate <= 0
    ) {
      return null;
    }

    return amount * toRate / fromRate;
  }

  function populateSelects() {
    var fromEl = getEl("cFrom");
    var toEl = getEl("cTo");

    if (!fromEl || !toEl) return;

    var oldFrom = fromEl.value || "USD";
    var oldTo = toEl.value || "KHR";

    var rates = getRates();
    var codes = Object.keys(rates);

    if (!codes.length) {
      codes = ["USD", "KHR"];
    }

    codes.sort(function (a, b) {
      if (a === "USD") return -1;
      if (b === "USD") return 1;
      if (a === "KHR") return -1;
      if (b === "KHR") return 1;
      return a.localeCompare(b);
    });

    function options(selected) {
      return codes.map(function (code) {
        return '<option value="' + esc(code) + '"' +
          (code === selected ? " selected" : "") +
          ">" + esc(code) + " - " + esc(cName(code)) +
          "</option>";
      }).join("");
    }

    if (!rates[oldFrom]) oldFrom = "USD";
    if (!rates[oldTo]) oldTo = "KHR";

    fromEl.innerHTML = options(oldFrom);
    toEl.innerHTML = options(oldTo);
  }

  function calcAll() {
    var amountEl = getEl("cAmt");
    var fromEl = getEl("cFrom");
    var toEl = getEl("cTo");

    if (!amountEl || !fromEl || !toEl) return;

    var amount = Number(amountEl.value);
    var from = fromEl.value;
    var to = toEl.value;

    var rates = getRates();
    var result = conv(amount, from, to, rates);
    var oneRate = conv(1, from, to, rates);

    var flag = getEl("cFlag");
    var resultEl = getEl("cRes");
    var rateEl = getEl("cRate");

    if (flag) flag.innerHTML = flagSvg(to);

    if (result !== null && amount >= 0) {
      var decimals =
        ["KHR", "VND", "KRW", "JPY"].indexOf(to) >= 0 ? 0 : 2;

      if (resultEl) {
        resultEl.textContent = fmt(result, decimals) + " " + to;
      }

      if (rateEl) {
        rateEl.textContent =
          "1 " + from + " = " + fmt(oneRate, 4) + " " + to;
      }
    } else {
      if (resultEl) resultEl.textContent = "--";
      if (rateEl) rateEl.textContent = tr("noData");
    }

    updateQuickButtons();
  }

  function updateQuickButtons() {
    var amountEl = getEl("cAmt");
    if (!amountEl) return;

    var value = String(amountEl.value);

    document.querySelectorAll(".q-btn").forEach(function (button) {
      button.classList.toggle(
        "active",
        String(button.getAttribute("data-n")) === value
      );
    });
  }

  /* HEADER AND NAVIGATION */

  function applyTexts() {
    var navLabels = tr("nav");

    document.querySelectorAll(".nav-btn").forEach(function (button, index) {
      var span = button.querySelector("span");

      if (span && navLabels[index]) {
        span.textContent = navLabels[index];
      }

      button.classList.toggle(
        "active",
        button.getAttribute("data-page") === page
      );
    });

    var pageTitles = {
      dashboard: ["dashH1", "dashSub"],
      exchange: ["exH1", "exSub"],
      gold: ["goldH1", "goldSub"],
      oil: ["oilH1", "oilSub"]
    };

    var selected = pageTitles[page] || pageTitles.dashboard;

    setText("h1Title", tr(selected[0]));
    setText("h1Sub", tr(selected[1]));

    setText("lblAmt", tr("amt"));
    setText("lblFrom", tr("from"));
    setText("lblTo", tr("to"));

    if (market && market.updatedAt) {
      setText(
        "updatedText",
        tr("updated") + ": " + fmtDate(market.updatedAt)
      );
    }

    var langSelect = getEl("langSelect");
    if (langSelect && langSelect.value !== lang) {
      langSelect.value = lang;
    }
  }

  /* DASHBOARD CARDS */

  function updateCards() {
    var ex = getExchange();
    var gd = getGold();
    var ol = getOil();
    var fuel = getFuel();

    var gasoline = getValue(fuel, [
      "gasoline92Khr",
      "gasoline92",
      "localGasolineKhr",
      "gasoline_92_unit_price"
    ]);

    var diesel = getValue(fuel, [
      "diesel50ppmKhr",
      "diesel50ppm",
      "localDieselKhr",
      "gasoil_50ppm_unit_price"
    ]);

    var usdKhr = getValue(ex, ["usdKhr"]);
    var goldSpot = getValue(gd, ["spotUsd"]);
    var brent = getValue(ol, ["brentUsd"]);

    setText(
      "vUsdKhr",
      usdKhr !== null ? fmt(usdKhr, 0) + " ៛" : "--"
    );

    setText(
      "vGold",
      goldSpot !== null ? "$" + fmt(goldSpot, 2) : "--"
    );

    setText(
      "vBrent",
      brent !== null ? "$" + fmt(brent, 2) : "--"
    );

    setText(
      "vFuel",
      gasoline !== null ? fmt(gasoline, 0) + " ៛" : "--"
    );

    setText("srcEx", sourceText(ex.source));
    setText("srcGd", sourceText(gd.source));
    setText(
      "srcOil",
      sourceText(
        (ol.sources && ol.sources.international) ||
        ol.source
      )
    );
    setText(
      "srcFuel",
      sourceText(
        fuel.source ||
        fuel.fuelSource ||
        (ol.sources && ol.sources.local)
      )
    );

    setPill("stEx", ex.status);
    setPill("stGd", gd.status);
    setPill("stOil", ol.status);
    setPill("stFuel", fuel.status || fuel.localStatus);

    return {
      gasoline: gasoline,
      diesel: diesel
    };
  }

  /* HTML BUILDERS */

  function sectionTitle(title, subtitle) {
    return '<div class="section-heading market-heading">' +
      "<div>" +
      '<div class="eyebrow">CAMBO LIVE MARKET</div>' +
      "<h2>" + esc(title) + "</h2>" +
      (subtitle ? "<p>" + esc(subtitle) + "</p>" : "") +
      "</div>" +
      "</div>";
  }

  function tableWrap(content) {
    return '<div class="table-wrap"><table>' + content +
      "</table></div>";
  }

  function sourceCard(label, source, status) {
    return '<div class="source-card">' +
      '<span class="status-dot"></span>' +
      '<div class="source-label">' +
      "<strong>" + esc(label) + "</strong>" +
      "<div>" + esc(source || "--") + "</div>" +
      "</div>" +
      '<span class="pill ' + statusClass(status) + '">' +
      esc(statusLabel(status)) +
      "</span></div>";
  }

  /* DASHBOARD PAGE */

  function renderDashboard() {
    var ex = getExchange();
    var gd = getGold();
    var ol = getOil();
    var fuel = getFuel();

    var localGold = Array.isArray(gd.local) ? gd.local : [];

    var gasoline = getValue(fuel, [
      "gasoline92Khr",
      "gasoline92",
      "localGasolineKhr",
      "gasoline_92_unit_price"
    ]);

    var diesel = getValue(fuel, [
      "diesel50ppmKhr",
      "diesel50ppm",
      "localDieselKhr",
      "gasoil_50ppm_unit_price"
    ]);

    var html = "";

    html += sectionTitle(tr("marketSnapshot"));

    html += '<div class="market-grid">';

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/></svg>' +
      '</div><span class="asset-tag">USD / KHR</span></div>' +
      '<div class="stat-val">' +
      (hasN(ex.usdKhr) ? fmt(ex.usdKhr, 0) + " ៛" : "--") +
      "</div><div class=\"card-footer\"><span>" +
      esc(ex.source || "--") + "</span><span>" +
      esc(statusLabel(ex.status)) + "</span></div></div>";

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="m12 3 8 5-3 12H7L4 8l8-5Z"/><path d="m4 8 8 5 8-5"/></svg>' +
      '</div><span class="asset-tag">GOLD / OZ</span></div>' +
      '<div class="stat-val">' +
      (hasN(gd.spotUsd) ? "$" + fmt(gd.spotUsd, 2) : "--") +
      "</div><div class=\"card-footer\"><span>" +
      esc(gd.source || "--") + "</span><span>" +
      esc(statusLabel(gd.status)) + "</span></div></div>";

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/></svg>' +
      '</div><span class="asset-tag">BRENT / USD</span></div>' +
      '<div class="stat-val">' +
      (hasN(ol.brentUsd) ? "$" + fmt(ol.brentUsd, 2) : "--") +
      "</div><div class=\"card-footer\"><span>" +
      esc((ol.sources && ol.sources.international) || ol.source || "--") +
      "</span><span>" + esc(statusLabel(ol.status)) +
      "</span></div></div>";

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/></svg>' +
      '</div><span class="asset-tag">FUEL / KHR</span></div>' +
      '<div class="stat-val">' +
      (gasoline !== null ? fmt(gasoline, 0) + " ៛" : "--") +
      "</div><div class=\"card-footer\"><span>" +
      esc(tr("gasoline")) + "</span><span>" +
      esc(fuel.source || fuel.fuelSource || "--") +
      "</span></div></div>";

    html += "</div>";

    html += sectionTitle(tr("goldLocal"));

    if (localGold.length) {
      html += tableWrap(
        "<thead><tr>" +
        "<th>" + esc(tr("purity")) + "</th>" +
        "<th>" + esc(tr("perGram")) + "</th>" +
        "<th>" + esc(tr("perChi")) + "</th>" +
        "</tr></thead><tbody>" +
        localGold.map(function (item) {
          return "<tr>" +
            "<td><strong>" + esc(item.khmer || item.name) + "</strong></td>" +
            "<td>" + fmt(item.khrPerGram, 0) + " ៛</td>" +
            "<td>" + fmt(item.khrPerChi, 0) + " ៛</td>" +
            "</tr>";
        }).join("") +
        "</tbody>"
      );
    } else {
      html += '<div class="empty-state">' + esc(tr("noData")) + "</div>";
    }

    html += '<p class="source-label" style="margin-top:12px">' +
      esc(gd.localNote || tr("derivedNote")) + "</p>";

    html += sectionTitle(tr("source"));

    html += '<div class="source-grid">';
    html += sourceCard(tr("exchange"), ex.source, ex.status);
    html += sourceCard(tr("gold"), gd.source, gd.status);
    html += sourceCard(
      tr("localGoldSource"),
      gd.localSource || gd.source,
      gd.localStatus
    );
    html += sourceCard(
      tr("oil"),
      (ol.sources && ol.sources.international) || ol.source,
      ol.status
    );
    html += "</div>";

    html += '<p class="source-label" style="margin-top:18px">' +
      esc(tr("disclaimer")) + "</p>";

    return html;
  }

  /* EXCHANGE PAGE */

  function renderExchange() {
    var ex = getExchange();

    var localRates = [];

    if (hasN(ex.usdKhr)) {
      localRates.push({
        currency: "USD",
        rateKhr: ex.usdKhr
      });
    }

    (ex.rates || []).forEach(function (item) {
      if (!item || !item.currency) return;

      var found = localRates.some(function (r) {
        return r.currency === item.currency;
      });

      if (!found) localRates.push(item);
    });

    var international = Array.isArray(ex.international)
      ? ex.international
      : [];

    var rates = getRates();

    var localRows = localRates.map(function (item) {
      var rate = Number(item.rateKhr);

      return "<tr>" +
        "<td><strong>" + esc(item.currency) + "</strong> " +
        esc(cName(item.currency)) + "</td>" +
        "<td>" + (hasN(rate) ? fmt(rate, 0) + " ៛" : "--") + "</td>" +
        '<td class="khr-val">' +
        (hasN(rate) && hasN(getEl("cAmt") && getEl("cAmt").value)
          ? fmt(Number(getEl("cAmt").value) * rate / (rates[getEl("cFrom") ? getEl("cFrom").value : "USD"] || 1), 0) + " ៛"
          : "--") +
        "</td></tr>";
    }).join("");

    var internationalRows = international.map(function (item) {
      return "<tr>" +
        "<td><strong>" + esc(item.currency) + "</strong> " +
        esc(cName(item.currency)) + "</td>" +
        "<td>" + (hasN(item.rateUsd) ? fmt(item.rateUsd, 4) : "--") + "</td>" +
        "<td class=\"usd-val\">" + (hasN(rates[item.currency])
          ? fmt(rates[item.currency] * Number(getEl("cAmt") ? getEl("cAmt").value : 0), 4)
          : "--") + "</td></tr>";
    }).join("");

    var html = "";

    html += sectionTitle(tr("exchangeTable"));

    html += tableWrap(
      "<thead><tr>" +
      "<th>" + esc(tr("currency")) + "</th>" +
      "<th>" + esc(tr("oneUnit")) + "</th>" +
      "<th>" + esc(tr("calculation")) + "</th>" +
      "</tr></thead><tbody>" +
      (localRows || '<tr><td colspan="3">--</td></tr>') +
      "</tbody>"
    );

    html += sectionTitle(tr("internationalTable"));

    html += tableWrap(
      "<thead><tr>" +
      "<th>" + esc(tr("currency")) + "</th>" +
      "<th>" + esc(tr("oneUsd")) + "</th>" +
      "<th>" + esc(tr("calculation")) + "</th>" +
      "</tr></thead><tbody>" +
      (internationalRows || '<tr><td colspan="3">--</td></tr>') +
      "</tbody>"
    );

    html += '<p class="source-label" style="margin-top:16px">' +
      esc(tr("source")) + ": " + esc(ex.source || "--") +
      "</p>";

    return html;
  }

  /* GOLD PAGE */

  function renderGold() {
    var gd = getGold();
    var local = Array.isArray(gd.local) ? gd.local : [];
    var shop = gd.shopPrices || {};

    var html = "";

    html += '<div class="market-grid">';

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="m12 3 8 5-3 12H7L4 8l8-5Z"/></svg>' +
      '</div><span class="asset-tag">XAU / USD</span></div>' +
      '<div class="stat-val">' +
      (hasN(gd.spotUsd) ? "$" + fmt(gd.spotUsd, 2) : "--") +
      "</div><div class=\"card-footer\"><span>" +
      esc(tr("perOunce")) + "</span><span>" +
      esc(gd.source || "--") + "</span></div></div>";

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="m12 3 8 5-3 12H7L4 8l8-5Z"/></svg>' +
      '</div><span class="asset-tag">GOLD / KHR</span></div>' +
      '<div class="stat-val">' +
      (hasN(gd.gramKhr) ? fmt(gd.gramKhr, 0) + " ៛" : "--") +
      "</div><div class=\"card-footer\"><span>" +
      esc(tr("perGram")) + "</span><span>" +
      esc(statusLabel(gd.localStatus)) + "</span></div></div>";

    html += "</div>";

    html += sectionTitle(tr("shopPrice"));

    var buy = getValue(shop, ["buy", "buyPrice", "buyKhr"]);
    var sell = getValue(shop, ["sell", "sellPrice", "sellKhr"]);

    html += '<div class="market-grid">';

    html += '<div class="market-card">' +
      '<div class="stat-label">' + esc(tr("buy")) + "</div>" +
      '<div class="stat-val">' +
      (buy !== null ? fmt(buy, 0) + " ៛" : "--") +
      "</div></div>";

    html += '<div class="market-card">' +
      '<div class="stat-label">' + esc(tr("sell")) + "</div>" +
      '<div class="stat-val">' +
      (sell !== null ? fmt(sell, 0) + " ៛" : "--") +
      "</div></div>";

    html += "</div>";

    if (buy === null || sell === null) {
      html += '<div class="empty-state" style="margin-top:12px">' +
        esc(tr("shopUnavailable")) +
        "<br>" +
        esc(shop.note || "") +
        "</div>";
    }

    html += sectionTitle(tr("goldLocal"));

    var rows = local.map(function (item) {
      return "<tr>" +
        "<td><strong>" + esc(item.khmer || item.name) + "</strong>" +
        '<div class="source-label">' + esc(item.karat || "") + "</div></td>" +
        "<td>" + fmt(item.khrPerGram, 0) + " ៛</td>" +
        "<td>" + fmt(item.khrPerHun, 0) + " ៛</td>" +
        "<td>" + fmt(item.khrPerChi, 0) + " ៛</td>" +
        "<td>" + fmt(item.khrPerDamlung, 0) + " ៛</td>" +
        "</tr>";
    }).join("");

    html += tableWrap(
      "<thead><tr>" +
      "<th>" + esc(tr("purity")) + "</th>" +
      "<th>" + esc(tr("perGram")) + "</th>" +
      "<th>" + esc(tr("perHun")) + "</th>" +
      "<th>" + esc(tr("perChi")) + "</th>" +
      "<th>" + esc(tr("perDamlung")) + "</th>" +
      "</tr></thead><tbody>" +
      (rows || '<tr><td colspan="5">' + esc(tr("noData")) + "</td></tr>") +
      "</tbody>"
    );

    html += sectionTitle(tr("unitGuide"));

    html += '<div class="category-grid">';

    [
      ["1 ហ៊ុន", "0.375 gram"],
      ["1 ជី", "3.75 grams"],
      ["1 ដំឡឹង", "37.5 grams"]
    ].forEach(function (item) {
      html += '<div class="category-card">' +
        '<div class="category-icon">' +
        '<svg viewBox="0 0 24 24"><path d="m12 3 8 5-3 12H7L4 8l8-5Z"/></svg>' +
        "</div><strong>" + esc(item[0]) + "</strong>" +
        '<p class="source-label">' + esc(item[1]) + "</p></div>";
    });

    html += "</div>";

    html += '<p class="source-label" style="margin-top:16px">' +
      esc(gd.localNote || tr("derivedNote")) +
      "</p>";

    html += '<div class="source-grid">';

    html += sourceCard(
      tr("goldInternational"),
      gd.source,
      gd.status
    );

    html += sourceCard(
      tr("localGoldSource"),
      gd.localSource || gd.local && gd.local[0] && gd.local[0].source,
      gd.localStatus
    );

    html += "</div>";

    if (hasN(gd.delayedMinutes)) {
      html += '<p class="source-label" style="margin-top:12px">' +
        esc(tr("goldDelay")) + ": " +
        esc(gd.delayedMinutes) + " minutes" +
        "</p>";
    }

    html += '<p class="source-label" style="margin-top:15px">' +
      esc(tr("disclaimer")) +
      "</p>";

    return html;
  }

  /* OIL AND FUEL PAGE */

  function renderOil() {
    var ol = getOil();
    var fuel = getFuel();

    var gasoline = getValue(fuel, [
      "gasoline92Khr",
      "gasoline92",
      "localGasolineKhr",
      "gasoline_92_unit_price"
    ]);

    var diesel = getValue(fuel, [
      "diesel50ppmKhr",
      "diesel50ppm",
      "localDieselKhr",
      "gasoil_50ppm_unit_price"
    ]);

    var html = "";

    html += sectionTitle(tr("internationalOil"));

    html += '<div class="market-grid">';

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/></svg>' +
      '</div><span class="asset-tag">BRENT</span></div>' +
      '<div class="stat-val">' +
      (hasN(ol.brentUsd) ? "$" + fmt(ol.brentUsd, 2) : "--") +
      "</div><div class=\"card-footer\"><span>USD / Barrel</span>" +
      "<span>" + esc(ol.asOf || ol.date || "--") + "</span></div></div>";

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/></svg>' +
      '</div><span class="asset-tag">WTI</span></div>' +
      '<div class="stat-val">' +
      (hasN(ol.wtiUsd) ? "$" + fmt(ol.wtiUsd, 2) : "--") +
      "</div><div class=\"card-footer\"><span>USD / Barrel</span>" +
      "<span>" + esc(ol.asOf || ol.date || "--") + "</span></div></div>";

    html += "</div>";

    html += sectionTitle(tr("localFuel"));

    html += '<div class="market-grid">';

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/></svg>' +
      '</div><span class="asset-tag">GASOLINE 92</span></div>' +
      '<div class="stat-val">' +
      (gasoline !== null ? fmt(gasoline, 0) + " ៛" : "--") +
      '</div><div class="card-footer"><span>' +
      esc(tr("gasoline")) + "</span><span>KHR / L</span></div></div>";

    html += '<div class="market-card">' +
      '<div class="card-top"><div class="asset-icon">' +
      '<svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/></svg>' +
      '</div><span class="asset-tag">DIESEL 50PPM</span></div>' +
      '<div class="stat-val">' +
      (diesel !== null ? fmt(diesel, 0) + " ៛" : "--") +
      '</div><div class="card-footer"><span>' +
      esc(tr("diesel")) + "</span><span>KHR / L</span></div></div>";

    html += "</div>";

    html += '<div class="source-grid">';

    html += sourceCard(
      tr("internationalOil"),
      (ol.sources && ol.sources.international) || ol.source,
      ol.status
    );

    html += sourceCard(
      tr("localFuel"),
      fuel.source || fuel.fuelSource || (ol.sources && ol.sources.local),
      fuel.status || fuel.localStatus
    );

    html += "</div>";

    var startDate = getString(fuel, ["startDate", "start_date"]);
    var endDate = getString(fuel, ["endDate", "end_date"]);

    if (startDate || endDate) {
      html += '<p class="source-label" style="margin-top:14px">' +
        esc(tr("priceDate")) + ": " +
        esc(startDate || "--") + " – " + esc(endDate || "--") +
        "</p>";
    }

    html += '<p class="source-label" style="margin-top:15px">' +
      esc(tr("disclaimer")) +
      "</p>";

    return html;
  }

  /* RENDER PAGE */

  function renderExtra() {
    var extra = getEl("extraSection");
    if (!extra) return;

    if (!market) {
      extra.innerHTML =
        '<div class="loading-state">' +
        esc(tr("loading")) +
        "</div>";
      return;
    }

    if (page === "dashboard") {
      extra.innerHTML = renderDashboard();
    } else if (page === "exchange") {
      extra.innerHTML = renderExchange();
    } else if (page === "gold") {
      extra.innerHTML = renderGold();
    } else if (page === "oil") {
      extra.innerHTML = renderOil();
    } else {
      extra.innerHTML = renderDashboard();
    }

    calcAll();
  }

  /* LANGUAGE */

  function setLanguage(value) {
    lang = value === "en" ? "en" : "km";

    document.documentElement.lang = lang;

    populateSelects();
    applyTexts();
    renderExtra();
    calcAll();
  }

  /* FETCH MARKET API */

  function fetchMarket() {
    if (isLoading) return;

    isLoading = true;

    var refresh = getEl("refreshBtn");

    if (refresh) {
      refresh.classList.add("loading");
    }

    fetch(API + "?_=" + Date.now(), {
      method: "GET",
      cache: "no-store"
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        return response.json();
      })
      .then(function (data) {
        if (!data || data.success !== true) {
          throw new Error("Invalid market response");
        }

        market = data;

        populateSelects();
        updateCards();
        applyTexts();
        renderExtra();
        calcAll();

        setText(
          "updatedText",
          tr("updated") + ": " + fmtDate(data.updatedAt)
        );
      })
      .catch(function (error) {
        console.error("CAMBO LIVE MARKET API:", error);

        setText("updatedText", tr("error"));

        var extra = getEl("extraSection");

        if (!market && extra) {
          extra.innerHTML =
            '<div class="error-message">' +
            esc(tr("error")) +
            '<br><button type="button" class="primary-btn" id="retryMarket">' +
            esc(tr("retry")) +
            "</button></div>";

          var retry = getEl("retryMarket");

          if (retry) {
            retry.addEventListener("click", fetchMarket);
          }
        }
      })
      .finally(function () {
        isLoading = false;

        if (refresh) {
          refresh.classList.remove("loading");
        }
      });
  }

  /* EVENTS */

  document.querySelectorAll(".nav-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var selectedPage = button.getAttribute("data-page");

      if (
        ["dashboard", "exchange", "gold", "oil"].indexOf(selectedPage) < 0
      ) {
        return;
      }

      page = selectedPage;

      applyTexts();
      renderExtra();

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  });

  var langSelect = getEl("langSelect");

  if (langSelect) {
    langSelect.addEventListener("change", function () {
      setLanguage(langSelect.value);
    });
  }

  var amountInput = getEl("cAmt");
  var fromSelect = getEl("cFrom");
  var toSelect = getEl("cTo");
  var swapButton = getEl("cSwap");
  var refreshButton = getEl("refreshBtn");

  if (amountInput) {
    amountInput.addEventListener("input", calcAll);
  }

  if (fromSelect) {
    fromSelect.addEventListener("change", calcAll);
  }

  if (toSelect) {
    toSelect.addEventListener("change", calcAll);
  }

  if (swapButton) {
    swapButton.addEventListener("click", function () {
      if (!fromSelect || !toSelect) return;

      var oldFrom = fromSelect.value;

      fromSelect.value = toSelect.value;
      toSelect.value = oldFrom;

      calcAll();
    });
  }

  document.querySelectorAll(".q-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      if (!amountInput) return;

      amountInput.value = button.getAttribute("data-n");
      calcAll();
    });
  });

  if (refreshButton) {
    refreshButton.addEventListener("click", fetchMarket);
  }

  /* INITIALIZE */

  applyTexts();
  populateSelects();
  calcAll();

  fetchMarket();

  /* AUTO REFRESH EVERY 5 MINUTES */

  window.setInterval(function () {
    if (!document.hidden) {
      fetchMarket();
    }
  }, REFRESH_INTERVAL);

})();
