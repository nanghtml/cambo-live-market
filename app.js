
/* =========================================================
   CAMBO LIVE MARKET
   PREMIUM FINANCE UI v5
   API v2.2.0
   Khmer + English | Light + Dark
========================================================= */

(function () {
  "use strict";

  /* CONFIG */
  var API = "https://cambo-live-market.vercel.app/api/market";
  var REFRESH_INTERVAL = 300000;

  var lang = "km";
  var page = "dashboard";
  var market = null;
  var isLoading = false;
  var lastError = false;

  /* CURRENCY FLAGS */
  var FLAGS = {
    KHR: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#032EA1"/><rect y="6" width="36" height="12" fill="#E00025"/><rect x="13" y="13" width="10" height="3" fill="#FFF"/></svg>',
    USD: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#B22234"/><path stroke="#fff" stroke-width="3" d="M0 4h36M0 10h36M0 16h36M0 22h36"/><rect width="15" height="13" fill="#3C3B6E"/></svg>',
    EUR: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#003399"/><circle cx="18" cy="12" r="6" fill="none" stroke="#FFCC00" stroke-width="2"/></svg>',
    THB: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#A51931"/><rect y="4" width="36" height="16" fill="#F4F5F8"/><rect y="8" width="36" height="8" fill="#2D2A4A"/></svg>',
    VND: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DA251D"/><circle cx="18" cy="12" r="5" fill="#FFFF00"/></svg>',
    CNY: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DE2910"/><circle cx="9" cy="9" r="3.5" fill="#FFDE00"/></svg>',
    JPY: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><circle cx="18" cy="12" r="5.5" fill="#BC002D"/></svg>',
    KRW: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#fff"/><circle cx="18" cy="12" r="5.5" fill="#CD2E3A"/></svg>',
    SGD: '<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#EF3340"/><rect y="12" width="36" height="12" fill="#fff"/></svg>',
    MYR: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#CC0001"/><rect width="18" height="13" fill="#010066"/><circle cx="8" cy="6.5" r="3.5" fill="#FFCC00"/></svg>',
    GBP: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><path stroke="#fff" stroke-width="7" d="M0 0l36 24M36 0L0 24"/><path stroke="#C8102E" stroke-width="3" d="M0 0l36 24M36 0L0 24"/><path stroke="#fff" stroke-width="9" d="M18 0v24M0 12h36"/><path stroke="#C8102E" stroke-width="4" d="M18 0v24M0 12h36"/></svg>',
    AUD: '<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#00008B"/><rect width="16" height="11" fill="#012169"/><circle cx="26" cy="12" r="3" fill="#fff"/></svg>'
  };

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
      oilSub: "តម្លៃប្រេងអន្តរជាតិ និងក្នុងស្រុក",
      amt: "ចំនួនលុយ",
      from: "ពី",
      to: "ទៅ",
      live: "ផ្ទាល់",
      ref: "តម្លៃយោង",
      noData: "មិនមានទិន្នន័យ",
      updated: "អាប់ដេតចុងក្រោយ",
      loading: "កំពុងទាញយកទិន្នន័យ...",
      error: "មិនអាចទាញយកទិន្នន័យបានទេ",
      retry: "ព្យាយាមម្ដងទៀត",
      marketSnapshot: "សង្ខេបទីផ្សារ",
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
      disclaimer: "តម្លៃអាចផ្លាស់ប្ដូរតាមប្រភព និងពេលវេលាអាប់ដេត។ សូមពិនិត្យប្រភពដើមមុនធ្វើប្រតិបត្តិការ។",
      perBarrel: "ដុល្លារ / ធុង",
      perLiter: "រៀល / លីត្រ",
      referencePrice: "តម្លៃគណនាយោង",
      official: "ផ្លូវការ",
      unavailable: "មិនទាន់ភ្ជាប់",
      derived: "តម្លៃគណនាយោង"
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
      disclaimer: "Prices may change according to their sources and update times. Verify the original source before making transactions.",
      perBarrel: "USD / Barrel",
      perLiter: "KHR / Liter",
      referencePrice: "Calculated Reference",
      official: "Official",
      unavailable: "Not Connected",
      derived: "Calculated Reference"
    }
  };

  /* HELPERS */
  function tr(key) {
    return T[lang][key] !== undefined ? T[lang][key] : key;
  }

  function el(id) {
    return document.getElementById(id);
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

  function setText(id, value) {
    var node = el(id);
    if (node) node.textContent = value;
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
      if (object[keys[i]]) return String(object[keys[i]]);
    }

    return "";
  }

  function getExchange() {
    return market && market.exchange || {};
  }

  function getGold() {
    return market && market.gold || {};
  }

  function getOil() {
    return market && market.oil || {};
  }

  function getFuel() {
    if (!market) return {};

    return market.fuel ||
      market.localFuel ||
      {};
  }

  function statusClass(status) {
    var s = String(status || "").toLowerCase();

    if (["live", "success", "ok"].indexOf(s) >= 0) {
      return "pill-success";
    }

    if (["error", "offline", "failed"].indexOf(s) >= 0) {
      return "pill-danger";
    }

    return "pill-warn";
  }

  function statusLabel(status) {
    var s = String(status || "").toLowerCase();

    if (["live", "success", "ok"].indexOf(s) >= 0) {
      return tr("live");
    }

    if (s === "derived") return tr("derived");

    if (["not_connected", "unavailable"].indexOf(s) >= 0) {
      return tr("unavailable");
    }

    return tr("ref");
  }

  function setPill(id, status) {
    var node = el(id);
    if (!node) return;

    node.className = "pill " + statusClass(status);
    node.textContent = statusLabel(status);
  }

  function flagSvg(code) {
    return FLAGS[String(code || "").toUpperCase()] ||
      '<svg viewBox="0 0 36 24"><rect width="36" height="24" rx="3" fill="#64748b"/></svg>';
  }

  function cName(code) {
    code = String(code || "").toUpperCase();
    return NAMES[lang][code] || code;
  }

  /* EXCHANGE RATES */
  function getRates() {
    var ex = getExchange();
    var rates = {};
    var base = ex.converterRates || {};

    Object.keys(base).forEach(function (code) {
      if (hasN(base[code]) && Number(base[code]) > 0) {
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
      } else if (
        hasN(item.rateKhr) &&
        hasN(ex.usdKhr) &&
        !hasN(rates[code])
      ) {
        rates[code] = Number(item.rateKhr) / Number(ex.usdKhr);
      }
    });

    return rates;
  }

  function convert(amount, from, to) {
    var rates = getRates();
    var a = Number(rates[from]);
    var b = Number(rates[to]);

    if (
      !isFinite(amount) ||
      !isFinite(a) ||
      !isFinite(b) ||
      a <= 0 ||
      b <= 0
    ) {
      return null;
    }

    return amount * b / a;
  }

  function populateSelects() {
    var from = el("cFrom");
    var to = el("cTo");

    if (!from || !to) return;

    var oldFrom = from.value || "USD";
    var oldTo = to.value || "KHR";
    var rates = getRates();
    var codes = Object.keys(rates);

    if (!codes.length) codes = ["USD", "KHR"];

    codes.sort(function (a, b) {
      var priority = ["USD", "KHR"];
      var ai = priority.indexOf(a);
      var bi = priority.indexOf(b);

      if (ai >= 0 || bi >= 0) {
        if (ai < 0) return 1;
        if (bi < 0) return -1;
        return ai - bi;
      }

      return a.localeCompare(b);
    });

    if (!rates[oldFrom]) oldFrom = "USD";
    if (!rates[oldTo]) oldTo = "KHR";

    function build(selected) {
      return codes.map(function (code) {
        return '<option value="' + esc(code) + '"' +
          (code === selected ? " selected" : "") +
          ">" + esc(code + " - " + cName(code)) +
          "</option>";
      }).join("");
    }

    from.innerHTML = build(oldFrom);
    to.innerHTML = build(oldTo);
  }

  function updateQuickButtons() {
    var amount = el("cAmt");
    if (!amount) return;

    document.querySelectorAll(".q-btn").forEach(function (button) {
      button.classList.toggle(
        "active",
        String(button.getAttribute("data-n")) === String(amount.value)
      );
    });
  }

  function calcAll() {
    var amountEl = el("cAmt");
    var fromEl = el("cFrom");
    var toEl = el("cTo");

    if (!amountEl || !fromEl || !toEl) return;

    var amount = Number(amountEl.value);
    var from = fromEl.value;
    var to = toEl.value;

    var result = convert(amount, from, to);
    var rate = convert(1, from, to);

    var resultEl = el("cRes");
    var rateEl = el("cRate");
    var flagEl = el("cFlag");

    if (flagEl) flagEl.innerHTML = flagSvg(to);

    if (result !== null && amount >= 0) {
      var decimals = ["KHR", "VND", "KRW", "JPY"].indexOf(to) >= 0 ? 0 : 2;

      if (resultEl) {
        resultEl.textContent = fmt(result, decimals) + " " + to;
      }

      if (rateEl) {
        rateEl.textContent =
          "1 " + from + " = " + fmt(rate, 4) + " " + to;
      }
    } else {
      if (resultEl) resultEl.textContent = "--";
      if (rateEl) rateEl.textContent = tr("noData");
    }

    updateQuickButtons();
  }

  /* PAGE TEXT */
  function applyTexts() {
    var labels = tr("nav");

    document.querySelectorAll(".nav-btn").forEach(function (button, index) {
      var span = button.querySelector("span");

      if (span && labels[index]) {
        span.textContent = labels[index];
      }

      button.classList.toggle(
        "active",
        button.getAttribute("data-page") === page
      );
    });

    var titles = {
      dashboard: ["dashH1", "dashSub"],
      exchange: ["exH1", "exSub"],
      gold: ["goldH1", "goldSub"],
      oil: ["oilH1", "oilSub"]
    };

    var selected = titles[page] || titles.dashboard;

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

    var langSelect = el("langSelect");
    if (langSelect) langSelect.value = lang;
  }

  /* HTML BUILDERS */
  function sectionTitle(title, subtitle) {
    return '<div class="section-heading market-heading">' +
      '<div><div class="eyebrow">CAMBO LIVE MARKET</div>' +
      "<h2>" + esc(title) + "</h2>" +
      (subtitle ? "<p>" + esc(subtitle) + "</p>" : "") +
      "</div></div>";
  }

  function tableWrap(content) {
    return '<div class="table-wrap"><table>' +
      content +
      "</table></div>";
  }

  function sourceCard(label, source, status) {
    return '<div class="source-card">' +
      '<span class="status-dot"></span>' +
      '<div class="source-label"><strong>' + esc(label) +
      "</strong><div>" + esc(source || "--") + "</div></div>" +
      '<span class="pill ' + statusClass(status) + '">' +
      esc(statusLabel(status)) +
      "</span></div>";
  }

  function marketCard(icon, tag, value, label, source, status) {
    return '<div class="market-card">' +
      '<div class="card-top">' +
      '<div class="asset-icon">' + icon + "</div>" +
      '<span class="asset-tag">' + esc(tag) + "</span></div>" +
      '<div class="stat-val">' + value + "</div>" +
      '<div class="card-footer"><span>' + esc(label) +
      "</span><span>" + esc(source || status || "--") +
      "</span></div></div>";
  }

  var ICONS = {
    exchange: '<svg viewBox="0 0 24 24"><path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4"/></svg>',
    gold: '<svg viewBox="0 0 24 24"><path d="m12 3 8 5-3 12H7L4 8l8-5Z"/><path d="m4 8 8 5 8-5"/></svg>',
    oil: '<svg viewBox="0 0 24 24"><path d="M12 3s7 7.2 7 12a7 7 0 1 1-14 0c0-4.8 7-12 7-12Z"/></svg>'
  };

  /* DASHBOARD: SUMMARY ONLY */
  function renderDashboard() {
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

    var html = sectionTitle(tr("marketSnapshot"));

    html += '<div class="market-grid">';

    html += marketCard(
      ICONS.exchange,
      "USD / KHR",
      hasN(ex.usdKhr) ? fmt(ex.usdKhr, 0) + " ៛" : "--",
      tr("exchange"),
      ex.source,
      ex.status
    );

    html += marketCard(
      ICONS.gold,
      "GOLD / OZ",
      hasN(gd.spotUsd) ? "$" + fmt(gd.spotUsd, 2) : "--",
      tr("gold"),
      gd.source,
      gd.status
    );

    html += marketCard(
      ICONS.oil,
      "BRENT / USD",
      hasN(ol.brentUsd) ? "$" + fmt(ol.brentUsd, 2) : "--",
      tr("brent"),
      (ol.sources && ol.sources.international) || ol.source,
      ol.status
    );

    html += marketCard(
      ICONS.oil,
      "GASOLINE 92",
      gasoline !== null ? fmt(gasoline, 0) + " ៛" : "--",
      tr("gasoline"),
      fuel.source || fuel.fuelSource,
      fuel.status || fuel.localStatus
    );

    html += "</div>";

    html += '<p class="source-label" style="margin-top:18px">' +
      esc(tr("disclaimer")) + "</p>";

    return html;
  }

  /* EXCHANGE PAGE */
  function renderExchange() {
    var ex = getExchange();
    var rates = getRates();
    var amount = el("cAmt") ? Number(el("cAmt").value) : 1;
    var from = el("cFrom") ? el("cFrom").value : "USD";

    var localRates = [];

    if (hasN(ex.usdKhr)) {
      localRates.push({ currency: "USD", rateKhr: ex.usdKhr });
    }

    (ex.rates || []).forEach(function (item) {
      if (!item || !item.currency) return;

      if (!localRates.some(function (r) {
        return r.currency === item.currency;
      })) {
        localRates.push(item);
      }
    });

    var localRows = localRates.map(function (item) {
      var rate = Number(item.rateKhr);
      var amountInKhr = null;

      if (hasN(rate) && hasN(rates[from]) && rates[from] > 0) {
        amountInKhr = amount * rate / rates[from];
      }

      return "<tr><td><strong>" + esc(item.currency) +
        "</strong> " + esc(cName(item.currency)) + "</td>" +
        "<td>" + (hasN(rate) ? fmt(rate, 0) + " ៛" : "--") +
        "</td><td>" +
        (amountInKhr !== null ? fmt(amountInKhr, 0) + " ៛" : "--") +
        "</td></tr>";
    }).join("");

    var international = Array.isArray(ex.international)
      ? ex.international
      : [];

    var internationalRows = international.map(function (item) {
      var code = String(item.currency || "").toUpperCase();

      return "<tr><td><strong>" + esc(code) +
        "</strong> " + esc(cName(code)) + "</td>" +
        "<td>" + (hasN(item.rateUsd) ? fmt(item.rateUsd, 4) : "--") +
        "</td><td>" +
        (hasN(rates[code]) ? fmt(amount * rates[code], 4) : "--") +
        "</td></tr>";
    }).join("");

    var html = "";

    html += sectionTitle(tr("exchangeTable"));

    html += tableWrap(
      "<thead><tr><th>" + esc(tr("currency")) +
      "</th><th>" + esc(tr("oneUnit")) +
      "</th><th>" + esc(tr("calculation")) +
      "</th></tr></thead><tbody>" +
      (localRows || '<tr><td colspan="3">--</td></tr>') +
      "</tbody>"
    );

    html += sectionTitle(tr("internationalTable"));

    html += tableWrap(
      "<thead><tr><th>" + esc(tr("currency")) +
      "</th><th>" + esc(tr("oneUsd")) +
      "</th><th>" + esc(tr("calculation")) +
      "</th></tr></thead><tbody>" +
      (internationalRows || '<tr><td colspan="3">--</td></tr>') +
      "</tbody>"
    );

    html += '<div class="source-grid">' +
      sourceCard(tr("exchange"), ex.source, ex.status) +
      "</div>";

    html += '<p class="source-label" style="margin-top:16px">' +
      esc(tr("disclaimer")) + "</p>";

    return html;
  }

  /* GOLD PAGE */
  function renderGold() {
    var gd = getGold();
    var local = Array.isArray(gd.local) ? gd.local : [];
    var shop = gd.shopPrices || {};

    var html = '<div class="market-grid">';

    html += marketCard(
      ICONS.gold,
      "XAU / USD",
      hasN(gd.spotUsd) ? "$" + fmt(gd.spotUsd, 2) : "--",
      tr("perOunce"),
      gd.source,
      gd.status
    );

    html += marketCard(
      ICONS.gold,
      "GOLD / KHR",
      hasN(gd.gramKhr) ? fmt(gd.gramKhr, 0) + " ៛" : "--",
      tr("perGram"),
      gd.localSource,
      gd.localStatus
    );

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
        (shop.note ? "<br>" + esc(shop.note) : "") +
        "</div>";
    }

    html += sectionTitle(tr("goldLocal"));

    var rows = local.map(function (item) {
      return "<tr>" +
        "<td><strong>" + esc(item.khmer || item.name || "--") +
        "</strong><div class=\"source-label\">" +
        esc(item.karat || "") + "</div></td>" +
        "<td>" + fmt(item.khrPerGram, 0) + " ៛</td>" +
        "<td>" + fmt(item.khrPerHun, 0) + " ៛</td>" +
        "<td>" + fmt(item.khrPerChi, 0) + " ៛</td>" +
        "<td>" + fmt(item.khrPerDamlung, 0) + " ៛</td>" +
        "</tr>";
    }).join("");

    html += tableWrap(
      "<thead><tr><th>" + esc(tr("purity")) +
      "</th><th>" + esc(tr("perGram")) +
      "</th><th>" + esc(tr("perHun")) +
      "</th><th>" + esc(tr("perChi")) +
      "</th><th>" + esc(tr("perDamlung")) +
      "</th></tr></thead><tbody>" +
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
        '<div class="category-icon">' + ICONS.gold + "</div>" +
        "<strong>" + esc(item[0]) + "</strong>" +
        '<p class="source-label">' + esc(item[1]) + "</p></div>";
    });

    html += "</div>";

    html += '<p class="source-label" style="margin-top:16px">' +
      esc(gd.localNote || tr("derivedNote")) + "</p>";

    html += '<div class="source-grid">' +
      sourceCard(tr("goldInternational"), gd.source, gd.status) +
      sourceCard(
        tr("localGoldSource"),
        gd.localSource || (local[0] && local[0].source),
        gd.localStatus
      ) +
      "</div>";

    if (hasN(gd.delayedMinutes)) {
      html += '<p class="source-label" style="margin-top:12px">' +
        esc(tr("goldDelay")) + ": " +
        esc(gd.delayedMinutes) + " minutes</p>";
    }

    html += '<p class="source-label" style="margin-top:15px">' +
      esc(tr("disclaimer")) + "</p>";

    return html;
  }

  /* OIL PAGE */
  function renderOil() {
    var oil = getOil();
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

    var html = sectionTitle(tr("internationalOil"));

    html += '<div class="market-grid">';

    html += marketCard(
      ICONS.oil,
      "BRENT",
      hasN(oil.brentUsd) ? "$" + fmt(oil.brentUsd, 2) : "--",
      tr("perBarrel"),
      oil.asOf || oil.date,
      oil.status
    );

    html += marketCard(
      ICONS.oil,
      "WTI",
      hasN(oil.wtiUsd) ? "$" + fmt(oil.wtiUsd, 2) : "--",
      tr("perBarrel"),
      oil.asOf || oil.date,
      oil.status
    );

    html += "</div>";

    html += sectionTitle(tr("localFuel"));

    html += '<div class="market-grid">';

    html += marketCard(
      ICONS.oil,
      "GASOLINE 92",
      gasoline !== null ? fmt(gasoline, 0) + " ៛" : "--",
      tr("gasoline"),
      tr("perLiter"),
      fuel.status || fuel.localStatus
    );

    html += marketCard(
      ICONS.oil,
      "DIESEL 50PPM",
      diesel !== null ? fmt(diesel, 0) + " ៛" : "--",
      tr("diesel"),
      tr("perLiter"),
      fuel.status || fuel.localStatus
    );

    html += "</div>";

    html += '<div class="source-grid">';

    html += sourceCard(
      tr("internationalOil"),
      (oil.sources && oil.sources.international) || oil.source,
      oil.status
    );

    html += sourceCard(
      tr("localFuel"),
      fuel.source || fuel.fuelSource ||
        (oil.sources && oil.sources.local),
      fuel.status || fuel.localStatus
    );

    html += "</div>";

    var start = getString(fuel, ["startDate", "start_date"]);
    var end = getString(fuel, ["endDate", "end_date"]);

    if (start || end) {
      html += '<p class="source-label" style="margin-top:14px">' +
        esc(tr("priceDate")) + ": " +
        esc(start || "--") + " – " + esc(end || "--") +
        "</p>";
    }

    html += '<p class="source-label" style="margin-top:15px">' +
      esc(tr("disclaimer")) + "</p>";

    return html;
  }

  /* RENDER CURRENT PAGE */
  function renderExtra() {
    var extra = el("extraSection");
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

  /* UPDATE HEADER CARDS */
  function updateCards() {
    var ex = getExchange();
    var gd = getGold();
    var oil = getOil();
    var fuel = getFuel();

    var gasoline = getValue(fuel, [
      "gasoline92Khr",
      "gasoline92",
      "localGasolineKhr",
      "gasoline_92_unit_price"
    ]);

    setText(
      "vUsdKhr",
      hasN(ex.usdKhr) ? fmt(ex.usdKhr, 0) + " ៛" : "--"
    );

    setText(
      "vGold",
      hasN(gd.spotUsd) ? "$" + fmt(gd.spotUsd, 2) : "--"
    );

    setText(
      "vBrent",
      hasN(oil.brentUsd) ? "$" + fmt(oil.brentUsd, 2) : "--"
    );

    setText(
      "vFuel",
      gasoline !== null ? fmt(gasoline, 0) + " ៛" : "--"
    );

    setText("srcEx", ex.source || "--");
    setText("srcGd", gd.source || "--");
    setText("srcOil", (oil.sources && oil.sources.international) || oil.source || "--");
    setText("srcFuel", fuel.source || fuel.fuelSource || "--");

    setPill("stEx", ex.status);
    setPill("stGd", gd.status);
    setPill("stOil", oil.status);
    setPill("stFuel", fuel.status || fuel.localStatus);
  }

  /* FETCH API */
  function fetchMarket() {
    if (isLoading) return;

    isLoading = true;

    var refresh = el("refreshBtn");

    if (refresh) {
      refresh.classList.add("loading");
      refresh.disabled = true;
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
        lastError = false;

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

        lastError = true;

        if (!market) {
          var extra = el("extraSection");

          if (extra) {
            extra.innerHTML =
              '<div class="error-message">' +
              esc(tr("error")) +
              '<br><button type="button" class="primary-btn" id="retryMarket">' +
              esc(tr("retry")) +
              "</button></div>";

            var retry = el("retryMarket");

            if (retry) {
              retry.addEventListener("click", fetchMarket);
            }
          }
        }

        setText("updatedText", tr("error"));
      })
      .finally(function () {
        isLoading = false;

        if (refresh) {
          refresh.classList.remove("loading");
          refresh.disabled = false;
        }
      });
  }

  /* EVENTS */
  document.querySelectorAll(".nav-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      var selected = button.getAttribute("data-page");

      if (["dashboard", "exchange", "gold", "oil"].indexOf(selected) < 0) {
        return;
      }

      page = selected;

      applyTexts();
      renderExtra();

      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  });

  var langSelect = el("langSelect");

  if (langSelect) {
    langSelect.addEventListener("change", function () {
      setLanguage(langSelect.value);
    });
  }

  var amountInput = el("cAmt");
  var fromSelect = el("cFrom");
  var toSelect = el("cTo");
  var swapButton = el("cSwap");
  var refreshButton = el("refreshBtn");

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

  /* AUTO REFRESH: 5 MINUTES */
  window.setInterval(function () {
    if (!document.hidden) {
      fetchMarket();
    }
  }, REFRESH_INTERVAL);

})();
