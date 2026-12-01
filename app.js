(function () {
  "use strict";

  const API = "https://cambo-live-market.vercel.app/api/market";
  const AUTO_MS = 5 * 60 * 1000;

  let lang = "km";
  let page = "dashboard";
  let market = null;

  let amt = 100;
  let fromC = "USD";
  let toC = "KHR";

  const $ = s => document.querySelector(s);

  const FLAGS = {
    KHR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#032EA1"/><rect y="6" width="36" height="12" fill="#E00025"/><rect x="13" y="13" width="10" height="3" fill="#FFF"/><rect x="15" y="10" width="6" height="3" fill="#FFF"/></svg>`,
    USD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#B22234"/><rect y="4" width="36" height="3" fill="#FFF"/><rect y="11" width="36" height="3" fill="#FFF"/><rect y="18" width="36" height="3" fill="#FFF"/><rect width="15" height="13" fill="#3C3B6E"/></svg>`,
    EUR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#003399"/><circle cx="18" cy="12" r="6" fill="none" stroke="#FFCC00" stroke-width="2"/></svg>`,
    THB: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#A51931"/><rect y="4" width="36" height="16" fill="#F4F5F8"/><rect y="8" width="36" height="8" fill="#2D2A4A"/></svg>`,
    VND: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DA251D"/><circle cx="18" cy="12" r="5" fill="#FFFF00"/></svg>`,
    CNY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DE2910"/><circle cx="9" cy="9" r="3.5" fill="#FFDE00"/></svg>`,
    JPY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFFFFF"/><circle cx="18" cy="12" r="5.5" fill="#BC002D"/></svg>`,
    KRW: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFFFFF"/><circle cx="18" cy="12" r="5.5" fill="#CD2E3A"/></svg>`,
    SGD: `<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#EF3340"/><rect y="12" width="36" height="12" fill="#FFFFFF"/></svg>`,
    MYR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#CC0001"/><rect width="18" height="13" fill="#010066"/><circle cx="8" cy="6.5" r="3.5" fill="#FFCC00"/></svg>`,
    GBP: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><rect x="15" width="6" height="24" fill="#FFF"/><rect y="9" width="36" height="6" fill="#FFF"/><rect x="16.5" width="3" height="24" fill="#C8102E"/><rect y="10.5" width="36" height="3" fill="#C8102E"/></svg>`,
    AUD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#00008B"/><rect width="16" height="11" fill="#012169"/><circle cx="26" cy="12" r="3" fill="#FFF"/></svg>`,
    DEFAULT: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#1e293b"/><circle cx="18" cy="12" r="5" fill="none" stroke="#60a5fa" stroke-width="2"/></svg>`
  };

  const NAMES = {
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

  const T = {
    km: {
      dashboard: "ទំព័រដើម",
      exchange: "ប្ដូរប្រាក់",
      gold: "មាស",
      oil: "ប្រេង",
      dashH1: "ទីផ្សារថ្ងៃនេះ",
      dashSub: "ប្ដូរប្រាក់ និងមើលតម្លៃសំខាន់ៗ",
      exH1: "ប្ដូរប្រាក់",
      exSub: "វាយចំនួនលុយដើម្បីគណនាភ្លាមៗ",
      goldH1: "តម្លៃមាស",
      goldSub: "តម្លៃមាសអន្តរជាតិ និងខ្នាតមាសកម្ពុជា",
      oilH1: "តម្លៃប្រេង",
      oilSub: "តម្លៃប្រេងអន្តរជាតិ និងប្រេងក្នុងស្រុក",
      amt: "ចំនួនលុយ",
      from: "ពី",
      to: "ទៅ",
      swap: "⇄",
      khrTbl: "តារាងអត្រាប្ដូរប្រាក់ធៀបនឹងប្រាក់រៀល (KHR)",
      usdTbl: "តារាងអត្រាប្ដូរប្រាក់អន្តរជាតិ (USD)",
      curr: "រូបិយប័ណ្ណ",
      rate: "អត្រា 1 ឯកតា",
      calc: "លទ្ធផលគណនា",
      live: "បន្តផ្ទាល់",
      ref: "យោង",
      upd: "អាប់ដេត",
      noData: "មិនមានទិន្នន័យ"
    },
    en: {
      dashboard: "Home",
      exchange: "Exchange",
      gold: "Gold",
      oil: "Oil",
      dashH1: "Market Today",
      dashSub: "Quick converter and key prices",
      exH1: "Currency Exchange",
      exSub: "Type an amount to convert instantly",
      goldH1: "Gold Prices",
      goldSub: "Global spot gold & Cambodia units",
      oilH1: "Oil & Fuel",
      oilSub: "Global oil & local fuel prices",
      amt: "Amount",
      from: "From",
      to: "To",
      swap: "⇄",
      khrTbl: "Rates in Khmer Riel (KHR)",
      usdTbl: "International Rates (USD)",
      curr: "Currency",
      rate: "1 Unit Rate",
      calc: "Converted",
      live: "Live",
      ref: "Ref",
      upd: "Updated",
      noData: "No data"
    }
  };

  function tr(k) {
    return (T[lang] && T[lang][k]) || k;
  }

  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function hasN(v) {
    return v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
  }

  function flag(c) {
    const key = String(c || "").toUpperCase();
    return `<span class="flag">${FLAGS[key] || FLAGS.DEFAULT}</span>`;
  }

  function cName(c) {
    const key = String(c || "").toUpperCase();
    return (NAMES[lang] && NAMES[lang][key]) || key;
  }

  function fmt(v, d) {
    const dec = typeof d === "number" ? d : 2;
    if (!hasN(v)) return "--";
    return Number(v).toLocaleString("en-US", {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    });
  }

  function fmtDate(v) {
    const dt = new Date(v);
    if (Number.isNaN(dt.getTime())) return "--";
    return dt.toLocaleString(lang === "km" ? "km-KH" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  function pill(st) {
    const ok = st === "live";
    return `<span class="pill ${ok ? "pill-ok" : "pill-warn"}">${ok ? tr("live") : tr("ref")}</span>`;
  }

  function syncNav() {
    const keys = ["dashboard", "exchange", "gold", "oil"];
    document.querySelectorAll(".nav-btn").forEach((b, i) => {
      b.textContent = tr(keys[i]);
      b.classList.toggle("active", b.dataset.page === page);
    });
  }

  function openPage(p) {
    page = p;
    syncNav();
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll(".nav-btn").forEach(b => {
    b.addEventListener("click", () => openPage(b.dataset.page));
  });

  const langSel = $("#langSelect");
  if (langSel) {
    langSel.addEventListener("change", e => {
      lang = e.target.value;
      document.documentElement.lang = lang;
      syncNav();
      if (market && market.updatedAt && $("#updatedText")) {
        $("#updatedText").textContent = `${tr("upd")}: ${fmtDate(market.updatedAt)}`;
      }
      render();
    });
  }

  async function fetchMarket() {
    try {
      const r = await fetch(`${API}?_=${Date.now()}`, { cache: "no-store" });
      const j = await r.json();
      if (j && j.success) {
        market = j;
        if ($("#updatedText")) {
          $("#updatedText").textContent = `${tr("upd")}: ${fmtDate(market.updatedAt)}`;
        }
        render();
      } else if ($("#updatedText")) {
        $("#updatedText").textContent = tr("noData");
      }
    } catch (e) {
      if ($("#updatedText")) {
        $("#updatedText").textContent = "មិនអាចទាញទិន្នន័យ (Network)";
      }
    }
  }

  const refBtn = $("#refreshBtn");
  if (refBtn) {
    refBtn.addEventListener("click", fetchMarket);
  }

  setInterval(() => {
    if (!document.hidden) fetchMarket();
  }, AUTO_MS);

  function getRates() {
    const base = (market && market.exchange && market.exchange.converterRates) || {};
    const m = Object.assign({}, base);
    if (!m.USD) m.USD = 1;
    if (!m.KHR && market && market.exchange && hasN(market.exchange.usdKhr)) {
      m.KHR = Number(market.exchange.usdKhr);
    }
    return m;
  }

  function conv(a, f, tCurr, m) {
    const rf = Number(m[f]);
    const rt = Number(m[tCurr]);
    if (!Number.isFinite(a) || !Number.isFinite(rf) || !Number.isFinite(rt) || rf <= 0) {
      return null;
    }
    return (a * rt) / rf;
  }

  function converterBoxHtml() {
    const m = getRates();
    const codes = Object.keys(m);
    if (codes.indexOf(fromC) === -1 && codes.length) fromC = codes[0];
    if (codes.indexOf(toC) === -1 && codes.length) {
      toC = codes.indexOf("KHR") !== -1 ? "KHR" : codes[0];
    }

    const opt1 = codes
      .map(c => `<option value="${esc(c)}" ${c === fromC ? "selected" : ""}>${esc(c)} - ${esc(cName(c))}</option>`)
      .join("");
    const opt2 = codes
      .map(c => `<option value="${esc(c)}" ${c === toC ? "selected" : ""}>${esc(c)} - ${esc(cName(c))}</option>`)
      .join("");

    const quickNums = [1, 10, 50, 100, 500, 1000, 10000]
      .map(n => `<button type="button" class="q-btn" data-n="${n}">${n.toLocaleString()}</button>`)
      .join("");

    const st = market && market.exchange ? market.exchange.status : "";

    return `
      <div class="panel">
        <div class="conv-grid">
          <div class="field">
            <label for="cAmt">${esc(tr("amt"))}</label>
            <input id="cAmt" type="number" min="0" step="any" value="${esc(amt)}">
          </div>
          <div class="field">
            <label for="cFrom">${esc(tr("from"))}</label>
            <select id="cFrom">${opt1}</select>
          </div>
          <button type="button" id="cSwap" class="swap">${esc(tr("swap"))}</button>
          <div class="field">
            <label for="cTo">${esc(tr("to"))}</label>
            <select id="cTo">${opt2}</select>
          </div>
        </div>

        <div class="quick-list">${quickNums}</div>

        <div class="conv-out" id="cOutBox">
          ${flag(toC)}
          <div>
            <div class="conv-rate" id="cRate">--</div>
            <div class="conv-big" id="cRes">--</div>
          </div>
          <div style="margin-left:auto">${pill(st)}</div>
        </div>
      </div>
    `;
  }

  function updateConverter() {
    const inp = $("#cAmt");
    const fEl = $("#cFrom");
    const tEl = $("#cTo");
    if (!inp || !fEl || !tEl) return;

    amt = Number(inp.value);
    fromC = fEl.value;
    toC = tEl.value;

    const m = getRates();
    const res = conv(amt, fromC, toC, m);
    const uRate = conv(1, fromC, toC, m);

    const fl = $("#cOutBox .flag");
    if (fl) fl.outerHTML = flag(toC);

    const cResEl = $("#cRes");
    const cRateEl = $("#cRate");

    if (res !== null && amt >= 0 && cResEl && cRateEl) {
      const dec = ["KHR", "VND", "KRW", "JPY"].indexOf(toC) !== -1 ? 0 : 2;
      cResEl.textContent = `${fmt(res, dec)} ${toC}`;
      cRateEl.textContent = `1 ${fromC} = ${fmt(uRate, 4)} ${toC}`;
    } else if (cResEl && cRateEl) {
      cResEl.textContent = "--";
      cRateEl.textContent = tr("noData");
    }

    const safe = Number.isFinite(amt) && amt >= 0 ? amt : 0;

    document.querySelectorAll("#khrRows tr[data-khr]").forEach(trEl => {
      const rk = Number(trEl.dataset.khr);
      const cell = trEl.querySelector(".khr-val");
      if (cell) cell.textContent = Number.isFinite(rk) ? `${fmt(safe * rk, 0)} ៛` : "--";
    });

    document.querySelectorAll("#usdRows tr[data-c]").forEach(trEl => {
      const c = trEl.dataset.c;
      const cell = trEl.querySelector(".usd-val");
      if (cell) {
        const v = conv(safe, fromC, c, m);
        cell.textContent = v !== null ? `${fmt(v, 2)} ${c}` : "--";
      }
    });
  }

  function bindConverter() {
    const inp = $("#cAmt");
    const fEl = $("#cFrom");
    const tEl = $("#cTo");
    const sw = $("#cSwap");

    if (inp) inp.addEventListener("input", updateConverter);
    if (fEl) fEl.addEventListener("change", updateConverter);
    if (tEl) tEl.addEventListener("change", updateConverter);

    if (sw) {
      sw.addEventListener("click", () => {
        const tmp = fromC;
        fromC = toC;
        toC = tmp;
        if (fEl) fEl.value = fromC;
        if (tEl) tEl.value = toC;
        updateConverter();
      });
    }

    document.querySelectorAll(".q-btn").forEach(b => {
      b.addEventListener("click", () => {
        if (inp) {
          inp.value = b.dataset.n;
          updateConverter();
        }
      });
    });

    updateConverter();
  }

  function statHtml(labelHtml, val, unit, st, src) {
    const dec = unit === "៛" ? 0 : 2;
    const txt = hasN(val) ? (unit === "$" ? `$${fmt(val, dec)}` : `${fmt(val, dec)} ${unit}`) : "--";
    return `
      <div class="stat">
        <div class="stat-top">
          <div class="stat-label">${labelHtml}</div>
          ${pill(st)}
        </div>
        <div class="stat-val">${txt}</div>
        <div class="stat-sub">${esc(src || "--")}</div>
      </div>
    `;
  }

  function dashboardHtml() {
    const ex = (market && market.exchange) || {};
    const gd = (market && market.gold) || {};
    const ol = (market && market.oil) || {};

    return `
      <div class="title-bar">
        <h1>${esc(tr("dashH1"))}</h1>
        <p>${esc(tr("dashSub"))}</p>
      </div>

      ${converterBoxHtml()}

      <div class="grid-2">
        ${statHtml(`${flag("USD")} <span>USD / KHR</span>`, ex.usdKhr, "៛", ex.status, ex.source)}
        ${statHtml(`<span>GOLD / OZ</span>`, gd.spotUsd, "$", gd.status, gd.source)}
        ${statHtml(`<span>BRENT CRUDE</span>`, ol.brentUsd, "$", ol.status, ol.sources && ol.sources.international)}
        ${statHtml(`${flag("KHR")} <span>សាំងក្នុងស្រុក</span>`, ol.localGasolineKhr, "៛", ol.localStatus, ol.fuelSource || (ol.sources && ol.sources.local))}
      </div>
    `;
  }

  function exchangeHtml() {
    const ex = (market && market.exchange) || {};
    const khrList = [{ currency: "USD", rateKhr: ex.usdKhr, source: ex.source }].concat(
      (ex.rates || []).filter(r => r.currency !== "KHR" && r.currency !== "USD")
    );
    const usdList = ex.international || [];

    return `
      <div class="title-bar">
        <h1>${esc(tr("exH1"))}</h1>
        <p>${esc(tr("exSub"))}</p>
      </div>

      ${converterBoxHtml()}

      <div class="sec-title">${esc(tr("khrTbl"))}</div>
      <div class="table-box">
        <table>
          <thead>
            <tr>
              <th>${esc(tr("curr"))}</th>
              <th>${esc(tr("rate"))}</th>
              <th>${esc(tr("calc"))}</th>
            </tr>
          </thead>
          <tbody id="khrRows">
            ${khrList.length ? khrList.map(r => `
              <tr data-khr="${esc(r.rateKhr)}">
                <td><div class="row-curr">${flag(r.currency)} <strong>${esc(r.currency)}</strong> <span style="color:var(--sub)">${esc(cName(r.currency))}</span></div></td>
                <td class="bold-num">${hasN(r.rateKhr) ? `${fmt(r.rateKhr, 0)} ៛` : "--"}</td>
                <td class="blue-num khr-val">--</td>
              </tr>
            `).join("") : `<tr><td colspan="3">${esc(tr("noData"))}</td></tr>`}
          </tbody>
        </table>
      </div>

      <div class="sec-title">${esc(tr("usdTbl"))}</div>
      <div class="table-box">
        <table>
          <thead>
            <tr>
              <th>${esc(tr("curr"))}</th>
              <th>1 USD =</th>
              <th>${esc(tr("calc"))}</th>
            </tr>
          </thead>
          <tbody id="usdRows">
            ${usdList.length ? usdList.map(r => `
              <tr data-c="${esc(r.currency)}">
                <td><div class="row-curr">${flag(r.currency)} <strong>${esc(r.currency)}</strong> <span style="color:var(--sub)">${esc(cName(r.currency))}</span></div></td>
                <td class="bold-num">${hasN(r.rateUsd) ? fmt(r.rateUsd, 4) : "--"}</td>
                <td class="blue-num usd-val">--</td>
              </tr>
            `).join("") : `<tr><td colspan="3">${esc(tr("noData"))}</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  function goldHtml() {
    const gd = (market && market.gold) || {};
    const local = Array.isArray(gd.local) ? gd.local : [];

    return `
      <div class="title-bar">
        <h1>${esc(tr("goldH1"))}</h1>
        <p>${esc(tr("goldSub"))}</p>
      </div>

      <div class="grid-2">
        ${statHtml(`<span>SPOT GOLD / OZ</span>`, gd.spotUsd, "$", gd.status, gd.source)}
        ${statHtml(`${flag("KHR")} <span>មាសសុទ្ធ / ក្រាម</span>`, gd.gramKhr, "៛", gd.status, gd.source)}
      </div>

      <div class="table-box">
        <table>
          <thead>
            <tr>
              <th>ប្រភេទមាស</th>
              <th>1 ក្រាម</th>
              <th>1 ហ៊ុន</th>
              <th>1 ជី</th>
              <th>1 ដំឡឹង</th>
            </tr>
          </thead>
          <tbody>
            ${local.length ? local.map(x => `
              <tr>
                <td><strong>${esc(x.khmer || x.name)}</strong></td>
                <td class="bold-num">${fmt(x.khrPerGram, 0)} ៛</td>
                <td class="bold-num">${fmt(x.khrPerHun, 0)} ៛</td>
                <td class="blue-num">${fmt(x.khrPerChi, 0)} ៛</td>
                <td class="blue-num">${fmt(x.khrPerDamlung, 0)} ៛</td>
              </tr>
            `).join("") : `<tr><td colspan="5">${esc(tr("noData"))}</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  function oilHtml() {
    const ol = (market && market.oil) || {};
    return `
      <div class="title-bar">
        <h1>${esc(tr("oilH1"))}</h1>
        <p>${esc(tr("oilSub"))}</p>
      </div>

      <div class="grid-2">
        ${statHtml(`<span>BRENT CRUDE</span>`, ol.brentUsd, "$", ol.status, ol.sources && ol.sources.international)}
        ${statHtml(`<span>WTI CRUDE</span>`, ol.wtiUsd, "$", ol.status, ol.sources && ol.sources.international)}
        ${statHtml(`${flag("KHR")} <span>សាំងក្នុងស្រុក</span>`, ol.localGasolineKhr, "៛", ol.localStatus, ol.fuelSource || (ol.sources && ol.sources.local))}
        ${statHtml(`${flag("KHR")} <span>ម៉ាស៊ូតក្នុងស្រុក</span>`, ol.localDieselKhr, "៛", ol.localStatus, ol.fuelSource || (ol.sources && ol.sources.local))}
      </div>
    `;
  }

  function render() {
    const appEl = $("#app");
    if (!appEl) return;

    const views = {
      dashboard: dashboardHtml,
      exchange: exchangeHtml,
      gold: goldHtml,
      oil: oilHtml
    };
    const fn = views[page] || dashboardHtml;
    appEl.innerHTML = fn();
    bindConverter();
  }

  try {
    syncNav();
    render();
    fetchMarket();
  } catch (err) {
    if ($("#app")) {
      $("#app").innerHTML = `<div class="panel">Error: ${esc(err && err.message ? err.message : err)}</div>`;
    }
  }
})();
