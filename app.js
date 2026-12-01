(function () {
  var API = "https://cambo-live-market.vercel.app/api/market";
  var lang = "km";
  var page = "dashboard";
  var market = null;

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

  var NAMES = {
    km: {
      KHR: "រៀល (កម្ពុជា)", USD: "ដុល្លារ (អាមេរិក)", EUR: "អឺរ៉ូ", THB: "បាត (ថៃ)",
      VND: "ដុង (វៀតណាម)", CNY: "យន់ (ចិន)", JPY: "យ៉េន (ជប៉ុន)", KRW: "វ៉ុន (កូរ៉េ)",
      SGD: "ដុល្លារ (សិង្ហបុរី)", MYR: "រីងហ្គីត (ម៉ាឡេស៊ី)", GBP: "ផោន (អង់គ្លេស)", AUD: "ដុល្លារ (អូស្ត្រាលី)"
    },
    en: {
      KHR: "Cambodian Riel", USD: "US Dollar", EUR: "Euro", THB: "Thai Baht",
      VND: "Vietnamese Dong", CNY: "Chinese Yuan", JPY: "Japanese Yen", KRW: "Korean Won",
      SGD: "Singapore Dollar", MYR: "Malaysian Ringgit", GBP: "British Pound", AUD: "Australian Dollar"
    }
  };

  var T = {
    km: {
      nav: ["ទំព័រដើម", "ប្ដូរប្រាក់", "មាស", "ប្រេង"],
      dashH1: "ទីផ្សារថ្ងៃនេះ", dashSub: "ប្ដូរប្រាក់ និងមើលតម្លៃសំខាន់ៗ",
      exH1: "ប្ដូរប្រាក់", exSub: "វាយចំនួនលុយដើម្បីគណនាភ្លាមៗ",
      goldH1: "តម្លៃមាស", goldSub: "តម្លៃមាសអន្តរជាតិ និងខ្នាតមាសកម្ពុជា",
      oilH1: "តម្លៃប្រេង", oilSub: "តម្លៃប្រេងអន្តរជាតិ និងប្រេងក្នុងស្រុក",
      amt: "ចំនួនលុយ", from: "ពី", to: "ទៅ",
      live: "បន្តផ្ទាល់", ref: "យោង", upd: "អាប់ដេត", noData: "មិនមានទិន្នន័យ"
    },
    en: {
      nav: ["Home", "Exchange", "Gold", "Oil"],
      dashH1: "Market Today", dashSub: "Quick converter and key prices",
      exH1: "Currency Exchange", exSub: "Type an amount to convert instantly",
      goldH1: "Gold Prices", goldSub: "Global spot gold & Cambodia units",
      oilH1: "Oil & Fuel", oilSub: "Global oil & local fuel prices",
      amt: "Amount", from: "From", to: "To",
      live: "Live", ref: "Ref", upd: "Updated", noData: "No data"
    }
  };

  function tr(k) { return (T[lang] && T[lang][k]) || k; }
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function hasN(v) { return v !== null && v !== undefined && v !== "" && isFinite(Number(v)); }
  function flagSvg(c) {
    var k = String(c || "").toUpperCase();
    return FLAGS[k] || FLAGS.DEFAULT;
  }
  function cName(c) {
    var k = String(c || "").toUpperCase();
    return (NAMES[lang] && NAMES[lang][k]) || k;
  }
  function fmt(v, d) {
    var dec = typeof d === "number" ? d : 2;
    if (!hasN(v)) return "--";
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function fmtDate(v) {
    var dt = new Date(v);
    if (isNaN(dt.getTime())) return "--";
    return dt.toLocaleString(lang === "km" ? "km-KH" : "en-US", { dateStyle: "medium", timeStyle: "short" });
  }
  function setPill(el, st) {
    if (!el) return;
    var ok = st === "live";
    el.className = "pill " + (ok ? "pill-ok" : "pill-warn");
    el.textContent = ok ? tr("live") : tr("ref");
  }

  function initFlags() {
    document.querySelectorAll(".flag[data-f]").forEach(function (el) {
      el.innerHTML = flagSvg(el.getAttribute("data-f"));
    });
    var cFlag = document.getElementById("cFlag");
    var cTo = document.getElementById("cTo");
    if (cFlag && cTo) cFlag.innerHTML = flagSvg(cTo.value);
  }

  function getRates() {
    var base = (market && market.exchange && market.exchange.converterRates) || {};
    var m = {};
    for (var k in base) { m[k] = base[k]; }
    if (!m.USD) m.USD = 1;
    if (!m.KHR && market && market.exchange && hasN(market.exchange.usdKhr)) {
      m.KHR = Number(market.exchange.usdKhr);
    }
    return m;
  }

  function populateSelects() {
    var cFrom = document.getElementById("cFrom");
    var cTo = document.getElementById("cTo");
    if (!cFrom || !cTo) return;

    var curFrom = cFrom.value || "USD";
    var curTo = cTo.value || "KHR";
    var m = getRates();
    var codes = Object.keys(m);
    if (!codes.length) codes = ["USD", "KHR"];

    function buildOpts(selVal) {
      var html = "";
      for (var i = 0; i < codes.length; i++) {
        var c = codes[i];
        html += '<option value="' + esc(c) + '"' + (c === selVal ? " selected" : "") + '>' + esc(c) + " - " + esc(cName(c)) + "</option>";
      }
      return html;
    }

    cFrom.innerHTML = buildOpts(curFrom);
    cTo.innerHTML = buildOpts(curTo);
  }

  function conv(a, f, tCurr, m) {
    var rf = Number(m[f]);
    var rt = Number(m[tCurr]);
    if (!isFinite(a) || !isFinite(rf) || !isFinite(rt) || rf <= 0) return null;
    return (a * rt) / rf;
  }

  function calcAll() {
    var cAmt = document.getElementById("cAmt");
    var cFrom = document.getElementById("cFrom");
    var cTo = document.getElementById("cTo");
    var cFlag = document.getElementById("cFlag");
    var cRate = document.getElementById("cRate");
    var cRes = document.getElementById("cRes");
    if (!cAmt || !cFrom || !cTo) return;

    var amt = Number(cAmt.value);
    var f = cFrom.value;
    var tCurr = cTo.value;
    if (cFlag) cFlag.innerHTML = flagSvg(tCurr);

    var m = getRates();
    var res = conv(amt, f, tCurr, m);
    var uRate = conv(1, f, tCurr, m);

    if (res !== null && amt >= 0) {
      var dec = (tCurr === "KHR" || tCurr === "VND" || tCurr === "KRW" || tCurr === "JPY") ? 0 : 2;
      if (cRes) cRes.textContent = fmt(res, dec) + " " + tCurr;
      if (cRate) cRate.textContent = "1 " + f + " = " + fmt(uRate, 4) + " " + tCurr;
    } else {
      if (cRes) cRes.textContent = "--";
      if (cRate) cRate.textContent = tr("noData");
    }

    var safe = (isFinite(amt) && amt >= 0) ? amt : 0;

    document.querySelectorAll("#khrRows tr[data-khr]").forEach(function (trEl) {
      var rk = Number(trEl.getAttribute("data-khr"));
      var cell = trEl.querySelector(".khr-val");
      if (cell) cell.textContent = isFinite(rk) ? fmt(safe * rk, 0) + " ៛" : "--";
    });

    document.querySelectorAll("#usdRows tr[data-c]").forEach(function (trEl) {
      var c = trEl.getAttribute("data-c");
      var cell = trEl.querySelector(".usd-val");
      if (cell) {
        var v = conv(safe, f, c, m);
        cell.textContent = v !== null ? fmt(v, 2) + " " + c : "--";
      }
    });
  }

  function renderExtra() {
    var extra = document.getElementById("extraSection");
    if (!extra) return;

    var ex = (market && market.exchange) || {};
    var gd = (market && market.gold) || {};
    var ol = (market && market.oil) || {};

    if (page === "exchange") {
      var khrList = [{ currency: "USD", rateKhr: ex.usdKhr }].concat(
        (ex.rates || []).filter(function (r) { return r.currency !== "KHR" && r.currency !== "USD"; })
      );
      var usdList = ex.international || [];

      var khrHtml = "";
      for (var i = 0; i < khrList.length; i++) {
        var r = khrList[i];
        khrHtml += '<tr data-khr="' + esc(r.rateKhr) + '">' +
          '<td><div class="row-curr"><span class="flag">' + flagSvg(r.currency) + "</span><strong>" + esc(r.currency) + '</strong><span style="color:var(--sub)">' + esc(cName(r.currency)) + "</span></div></td>" +
          '<td class="bold-num">' + (hasN(r.rateKhr) ? fmt(r.rateKhr, 0) + " ៛" : "--") + "</td>" +
          '<td class="blue-num khr-val">--</td></tr>';
      }

      var usdHtml = "";
      for (var j = 0; j < usdList.length; j++) {
        var u = usdList[j];
        usdHtml += '<tr data-c="' + esc(u.currency) + '">' +
          '<td><div class="row-curr"><span class="flag">' + flagSvg(u.currency) + "</span><strong>" + esc(u.currency) + '</strong><span style="color:var(--sub)">' + esc(cName(u.currency)) + "</span></div></td>" +
          '<td class="bold-num">' + (hasN(u.rateUsd) ? fmt(u.rateUsd, 4) : "--") + "</td>" +
          '<td class="blue-num usd-val">--</td></tr>';
      }

      extra.innerHTML =
        '<div class="sec-title">តារាងអត្រាប្ដូរប្រាក់ធៀបនឹងប្រាក់រៀល (KHR)</div>' +
        '<div class="table-box"><table><thead><tr><th>រូបិយប័ណ្ណ</th><th>អត្រា 1 ឯកតា</th><th>លទ្ធផលគណនា</th></tr></thead><tbody id="khrRows">' + khrHtml + "</tbody></table></div>" +
        '<div class="sec-title">តារាងអត្រាប្ដូរប្រាក់អន្តរជាតិ (USD)</div>' +
        '<div class="table-box"><table><thead><tr><th>រូបិយប័ណ្ណ</th><th>1 USD =</th><th>លទ្ធផលគណនា</th></tr></thead><tbody id="usdRows">' + usdHtml + "</tbody></table></div>";
    } else if (page === "gold") {
      var local = Array.isArray(gd.local) ? gd.local : [];
      var gHtml = "";
      for (var g = 0; g < local.length; g++) {
        var x = local[g];
        gHtml += "<tr><td><strong>" + esc(x.khmer || x.name) + "</strong></td>" +
          '<td class="bold-num">' + fmt(x.khrPerGram, 0) + " ៛</td>" +
          '<td class="bold-num">' + fmt(x.khrPerHun, 0) + " ៛</td>" +
          '<td class="blue-num">' + fmt(x.khrPerChi, 0) + " ៛</td>" +
          '<td class="blue-num">' + fmt(x.khrPerDamlung, 0) + " ៛</td></tr>";
      }
      extra.innerHTML =
        '<div class="sec-title">ខ្នាតមាសកម្ពុជា</div>' +
        '<div class="table-box"><table><thead><tr><th>ប្រភេទមាស</th><th>1 ក្រាម</th><th>1 ហ៊ុន</th><th>1 ជី</th><th>1 ដំឡឹង</th></tr></thead><tbody>' +
        (gHtml || '<tr><td colspan="5">' + tr("noData") + "</td></tr>") + "</tbody></table></div>";
    } else if (page === "oil") {
      extra.innerHTML =
        '<div class="grid-2">' +
        '<div class="stat"><div class="stat-top"><div class="stat-label"><span>WTI CRUDE</span></div></div><div class="stat-val">' + (hasN(ol.wtiUsd) ? "$" + fmt(ol.wtiUsd, 2) : "--") + "</div></div>" +
        '<div class="stat"><div class="stat-top"><div class="stat-label"><span class="flag">' + flagSvg("KHR") + '</span><span>ម៉ាស៊ូតក្នុងស្រុក</span></div></div><div class="stat-val">' + (hasN(ol.localDieselKhr) ? fmt(ol.localDieselKhr, 0) + " ៛" : "--") + "</div></div></div>";
    } else {
      extra.innerHTML = "";
    }

    calcAll();
  }

  function updateCards() {
    var ex = (market && market.exchange) || {};
    var gd = (market && market.gold) || {};
    var ol = (market && market.oil) || {};

    var vUsdKhr = document.getElementById("vUsdKhr");
    var vGold = document.getElementById("vGold");
    var vBrent = document.getElementById("vBrent");
    var vFuel = document.getElementById("vFuel");

    if (vUsdKhr) vUsdKhr.textContent = hasN(ex.usdKhr) ? fmt(ex.usdKhr, 0) + " ៛" : "--";
    if (vGold) vGold.textContent = hasN(gd.spotUsd) ? "$" + fmt(gd.spotUsd, 2) : "--";
    if (vBrent) vBrent.textContent = hasN(ol.brentUsd) ? "$" + fmt(ol.brentUsd, 2) : "--";
    if (vFuel) vFuel.textContent = hasN(ol.localGasolineKhr) ? fmt(ol.localGasolineKhr, 0) + " ៛" : "--";

    var srcEx = document.getElementById("srcEx");
    var srcGd = document.getElementById("srcGd");
    var srcOil = document.getElementById("srcOil");
    var srcFuel = document.getElementById("srcFuel");

    if (srcEx) srcEx.textContent = ex.source || "--";
    if (srcGd) srcGd.textContent = gd.source || "--";
    if (srcOil) srcOil.textContent = (ol.sources && ol.sources.international) || "--";
    if (srcFuel) srcFuel.textContent = ol.fuelSource || (ol.sources && ol.sources.local) || "--";

    setPill(document.getElementById("stEx"), ex.status);
    setPill(document.getElementById("stGd"), gd.status);
    setPill(document.getElementById("stOil"), ol.status);
    setPill(document.getElementById("stFuel"), ol.localStatus);
  }

  function applyTexts() {
    var navLabels = tr("nav");
    document.querySelectorAll(".nav-btn").forEach(function (b, idx) {
      if (navLabels[idx]) b.textContent = navLabels[idx];
      b.classList.toggle("active", b.getAttribute("data-page") === page);
    });

    var h1Title = document.getElementById("h1Title");
    var h1Sub = document.getElementById("h1Sub");
    var mapH1 = { dashboard: "dashH1", exchange: "exH1", gold: "goldH1", oil: "oilH1" };
    var mapSub = { dashboard: "dashSub", exchange: "exSub", gold: "goldSub", oil: "oilSub" };
    if (h1Title) h1Title.textContent = tr(mapH1[page] || "dashH1");
    if (h1Sub) h1Sub.textContent = tr(mapSub[page] || "dashSub");

    var lblAmt = document.getElementById("lblAmt");
    var lblFrom = document.getElementById("lblFrom");
    var lblTo = document.getElementById("lblTo");
    if (lblAmt) lblAmt.textContent = tr("amt");
    if (lblFrom) lblFrom.textContent = tr("from");
    if (lblTo) lblTo.textContent = tr("to");

    var updEl = document.getElementById("updatedText");
    if (updEl && market && market.updatedAt) {
      updEl.textContent = tr("upd") + ": " + fmtDate(market.updatedAt);
    }
  }

  function fetchMarket() {
    var updEl = document.getElementById("updatedText");
    fetch(API + "?_=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.success) {
          market = j;
          populateSelects();
          updateCards();
          renderExtra();
          applyTexts();
        } else if (updEl) {
          updEl.textContent = tr("noData");
        }
      })
      .catch(function () {
        if (updEl) updEl.textContent = "មិនអាចទាញទិន្នន័យបាន";
      });
  }

  document.querySelectorAll(".nav-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      page = b.getAttribute("data-page");
      applyTexts();
      renderExtra();
    });
  });

  var langSelect = document.getElementById("langSelect");
  if (langSelect) {
    langSelect.addEventListener("change", function () {
      lang = langSelect.value;
      document.documentElement.lang = lang;
      populateSelects();
      applyTexts();
      renderExtra();
    });
  }

  var cAmt = document.getElementById("cAmt");
  var cFrom = document.getElementById("cFrom");
  var cTo = document.getElementById("cTo");
  var cSwap = document.getElementById("cSwap");
  var refreshBtn = document.getElementById("refreshBtn");

  if (cAmt) cAmt.addEventListener("input", calcAll);
  if (cFrom) cFrom.addEventListener("change", calcAll);
  if (cTo) cTo.addEventListener("change", calcAll);

  if (cSwap) {
    cSwap.addEventListener("click", function () {
      if (!cFrom || !cTo) return;
      var tmp = cFrom.value;
      cFrom.value = cTo.value;
      cTo.value = tmp;
      calcAll();
    });
  }

  document.querySelectorAll(".q-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      if (cAmt) {
        cAmt.value = b.getAttribute("data-n");
        calcAll();
      }
    });
  });

  if (refreshBtn) {
    refreshBtn.addEventListener("click", fetchMarket);
  }

  initFlags();
  applyTexts();
  calcAll();
  fetchMarket();
  setInterval(function () {
    if (!document.hidden) fetchMarket();
  }, 300000);
})();
