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
  KHR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#032EA1"/><rect y="6" width="36" height="12" fill="#E00025"/><path d="M13 15h10v1.5H13zm1-2h8v2h-8zm1.5-2.5h5V13h-5zm2-2h1v2h-1z" fill="#FFF"/></svg>`,
  USD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#B22234"/><path d="M0 4h36M0 8h36M0 12h36M0 16h36M0 20h36" stroke="#FFF" stroke-width="2"/><rect width="15" height="13" fill="#3C3B6E"/></svg>`,
  EUR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#003399"/><circle cx="18" cy="12" r="6" fill="none" stroke="#FFCC00" stroke-width="2" stroke-dasharray="1.5 2.4"/></svg>`,
  THB: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#A51931"/><rect y="4" width="36" height="16" fill="#F4F5F8"/><rect y="8" width="36" height="8" fill="#2D2A4A"/></svg>`,
  VND: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DA251D"/><polygon points="18,6 20,11.5 25.5,11.5 21,14.8 22.8,20 18,16.8 13.2,20 15,14.8 10.5,11.5 16,11.5" fill="#FFFF00"/></svg>`,
  CNY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#DE2910"/><polygon points="8,5 9.3,8.8 13.3,8.8 10,11 11.3,14.8 8,12.5 4.7,14.8 6,11 2.7,8.8 6.7,8.8" fill="#FFDE00"/></svg>`,
  JPY: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFF"/><circle cx="18" cy="12" r="5.5" fill="#BC002D"/></svg>`,
  KRW: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#FFF"/><circle cx="18" cy="12" r="5.5" fill="#CD2E3A"/><path d="M12.5 12a5.5 5.5 0 0 0 11 0a2.75 2.75 0 0 1-5.5 0a2.75 2.75 0 0 0-5.5 0z" fill="#0047A0"/></svg>`,
  SGD: `<svg viewBox="0 0 36 24"><rect width="36" height="12" fill="#EF3340"/><rect y="12" width="36" height="12" fill="#FFF"/><circle cx="10" cy="6" r="3.5" fill="#FFF"/><circle cx="11.4" cy="6" r="3.2" fill="#EF3340"/></svg>`,
  MYR: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#CC0001"/><path d="M0 4h36M0 8h36M0 12h36M0 16h36M0 20h36" stroke="#FFF" stroke-width="2"/><rect width="18" height="13" fill="#010066"/><circle cx="8" cy="6.5" r="3.5" fill="#FFCC00"/></svg>`,
  GBP: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#012169"/><path d="M0 0L36 24M36 0L0 24" stroke="#FFF" stroke-width="4"/><path d="M0 0L36 24M36 0L0 24" stroke="#C8102E" stroke-width="2"/><path d="M18 0v24M0 12h36" stroke="#FFF" stroke-width="6"/><path d="M18 0v24M0 12h36" stroke="#C8102E" stroke-width="3.5"/></svg>`,
  AUD: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#00008B"/><rect width="16" height="11" fill="#012169"/><path d="M8 0v11M0 5.5h16" stroke="#FFF" stroke-width="2.5"/><path d="M8 0v11M0 5.5h16" stroke="#C8102E" stroke-width="1.5"/></svg>`,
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

const tr = k => T[lang]?.[k] || k;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hasN = v => v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
const flag = c => `<span class="flag">${FLAGS[String(c || "").toUpperCase()] || FLAGS.DEFAULT}</span>`;
const cName = c => NAMES[lang]?.[String(c || "").toUpperCase()] || c;

function fmt(v, d = 2) {
  if (!hasN(v)) return "--";
  return Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

function fmtDate(v) {
  const dt = new Date(v);
  if (Number.isNaN(dt.getTime())) return "--";
  return dt.toLocaleString(lang === "km" ? "km-KH" : "en-US", { dateStyle: "medium", timeStyle: "short" });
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

document.querySelectorAll(".nav-btn").forEach(b => b.addEventListener("click", () => openPage(b.dataset.page)));

$("#langSelect")?.addEventListener("change", e => {
  lang = e.target.value;
  document.documentElement.lang = lang;
  syncNav();
  if (market?.updatedAt) $("#updatedText").textContent = `${tr("upd")}: ${fmtDate(market.updatedAt)}`;
  render();
});

async function fetchMarket() {
  try {
    const r = await fetch(`${API}?_=${Date.now()}`, { cache: "no-store" });
    const j = await r.json();
    if (j && j.success) {
      market = j;
      $("#updatedText").textContent = `${tr("upd")}: ${fmtDate(market.updatedAt)}`;
      render();
    }
  } catch (e) {
    console.error(e);
  }
}

$("#refreshBtn")?.addEventListener("click", fetchMarket);
setInterval(() => { if (!document.hidden) fetchMarket(); }, AUTO_MS);

function getRates() {
  const m = { ...(market?.exchange?.converterRates || {}) };
  if (!m.USD) m.USD = 1;
  if (!m.KHR && hasN(market?.exchange?.usdKhr)) m.KHR = Number(market.exchange.usdKhr);
  return m;
}

function conv(a, f, tCurr, m) {
  const rf = Number(m[f]);
  const rt = Number(m[tCurr]);
  if (!Number.isFinite(a) || !Number.isFinite(rf) || !Number.isFinite(rt) || rf <= 0) return null;
  return (a * rt) / rf;
}

function converterBoxHtml() {
  const m = getRates();
  const codes = Object.keys(m);
  if (!codes.includes(fromC) && codes.length) fromC = codes[0];
  if (!codes.includes(toC) && codes.length) toC = codes.includes("KHR") ? "KHR" : codes[0];

  const opt1 = codes.map(c => `<option value="${c}" ${c === fromC ? "selected" : ""}>${c} - ${cName(c)}</option>`).join("");
  const opt2 = codes.map(c => `<option value="${c}" ${c === toC ? "selected" : ""}>${c} - ${cName(c)}</option>`).join("");

  return `
    <div class="panel">
      <div class="conv-grid">
        <div class="field">
          <label for="cAmt">${tr("amt")}</label>
          <input id="cAmt" type="number" min="0" step="any" value="${amt}">
        </div>
        <div class="field">
          <label for="cFrom">${tr("from")}</label>
          <select id="cFrom">${opt1}</select>
        </div>
        <button type="button" id="cSwap" class="swap">${tr("swap")}</button>
        <div class="field">
          <label for="cTo">${tr("to")}</label>
          <select id="cTo">${opt2}</select>
        </div>
      </div>

      <div class="quick-list">
        ${[1, 10, 50, 100, 500, 1000, 10000].map(n => `<button type="button" class="q-btn" data-n="${n}">${n.toLocaleString()}</button>`).join("")}
      </div>

      <div class="conv-out" id="cOutBox">
        ${flag(toC)}
        <div>
          <div class="conv-rate" id="cRate">--</div>
          <div class="conv-big" id="cRes">--</div>
        </div>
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

  if (res !== null && amt >= 0) {
    const dec = ["KHR", "VND", "KRW", "JPY"].includes(toC) ? 0 : 2;
    $("#cRes").textContent = `${fmt(res, dec)} ${toC}`;
    $("#cRate").textContent = `1 ${fromC} = ${fmt(uRate, 4)} ${toC}`;
  } else {
    $("#cRes").textContent = "--";
    $("#cRate").textContent = tr("noData");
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
  $("#cAmt")?.addEventListener("input", updateConverter);
  $("#cFrom")?.addEventListener("change", updateConverter);
  $("#cTo")?.addEventListener("change", updateConverter);
  $("#cSwap")?.addEventListener("click", () => {
    [fromC, toC] = [toC, fromC];
    $("#cFrom").value = fromC;
    $("#cTo").value = toC;
    updateConverter();
  });
  document.querySelectorAll(".q-btn").forEach(b => {
    b.addEventListener("click", () => {
      $("#cAmt").value = b.dataset.n;
      updateConverter();
    });
  });
  updateConverter();
}

function statHtml(labelHtml, val, unit, st, src = "") {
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
  const ex = market?.exchange || {};
  const gd = market?.gold || {};
  const ol = market?.oil || {};

  return `
    <div class="title-bar">
      <h1>${tr("dashH1")}</h1>
      <p>${tr("dashSub")}</p>
    </div>

    ${converterBoxHtml()}

    <div class="grid-2">
      ${statHtml(`${flag("USD")} <span>USD / KHR</span>`, ex.usdKhr, "៛", ex.status, ex.source)}
      ${statHtml(`<span>GOLD / OZ</span>`, gd.spotUsd, "$", gd.status, gd.source)}
      ${statHtml(`<span>BRENT CRUDE</span>`, ol.brentUsd, "$", ol.status, ol.sources?.international)}
      ${statHtml(`${flag("KHR")} <span>សាំងក្នុងស្រុក</span>`, ol.localGasolineKhr, "៛", ol.localStatus, ol.fuelSource || ol.sources?.local)}
    </div>
  `;
}

function exchangeHtml() {
  const ex = market?.exchange || {};
  const khrList = [
    { currency: "USD", rateKhr: ex.usdKhr, source: ex.source },
    ...(ex.rates || []).filter(r => r.currency !== "KHR" && r.currency !== "USD")
  ];
  const usdList = ex.international || [];

  return `
    <div class="title-bar">
      <h1>${tr("exH1")}</h1>
      <p>${tr("exSub")}</p>
    </div>

    ${converterBoxHtml()}

    <div class="sec-title">${tr("khrTbl")}</div>
    <div class="table-box">
      <table>
        <thead>
          <tr>
            <th>${tr("curr")}</th>
            <th>${tr("rate")}</th>
            <th>${tr("calc")}</th>
          </tr>
        </thead>
        <tbody id="khrRows">
          ${khrList.length ? khrList.map(r => `
            <tr data-khr="${r.rateKhr}">
              <td><div class="row-curr">${flag(r.currency)} <strong>${esc(r.currency)}</strong> <span style="color:var(--sub)">${esc(cName(r.currency))}</span></div></td>
              <td class="bold-num">${hasN(r.rateKhr) ? `${fmt(r.rateKhr, 0)} ៛` : "--"}</td>
              <td class="blue-num khr-val">--</td>
            </tr>
          `).join("") : `<tr><td colspan="3">${tr("noData")}</td></tr>`}
        </tbody>
      </table>
    </div>

    <div class="sec-title">${tr("usdTbl")}</div>
    <div class="table-box">
      <table>
        <thead>
          <tr>
            <th>${tr("curr")}</th>
            <th>1 USD =</th>
            <th>${tr("calc")}</th>
          </tr>
        </thead>
        <tbody id="usdRows">
          ${usdList.length ? usdList.map(r => `
            <tr data-c="${esc(r.currency)}">
              <td><div class="row-curr">${flag(r.currency)} <strong>${esc(r.currency)}</strong> <span style="color:var(--sub)">${esc(cName(r.currency))}</span></div></td>
              <td class="bold-num">${hasN(r.rateUsd) ? fmt(r.rateUsd, 4) : "--"}</td>
              <td class="blue-num usd-val">--</td>
            </tr>
          `).join("") : `<tr><td colspan="3">${tr("noData")}</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function goldHtml() {
  const gd = market?.gold || {};
  const local = Array.isArray(gd.local) ? gd.local : [];

  return `
    <div class="title-bar">
      <h1>${tr("goldH1")}</h1>
      <p>${tr("goldSub")}</p>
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
          `).join("") : `<tr><td colspan="5">${tr("noData")}</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function oilHtml() {
  const ol = market?.oil || {};
  return `
    <div class="title-bar">
      <h1>${tr("oilH1")}</h1>
      <p>${tr("oilSub")}</p>
    </div>

    <div class="grid-2">
      ${statHtml(`<span>BRENT CRUDE</span>`, ol.brentUsd, "$", ol.status, ol.sources?.international)}
      ${statHtml(`<span>WTI CRUDE</span>`, ol.wtiUsd, "$", ol.status, ol.sources?.international)}
      ${statHtml(`${flag("KHR")} <span>សាំងក្នុងស្រុក</span>`, ol.localGasolineKhr, "៛", ol.localStatus, ol.fuelSource || ol.sources?.local)}
      ${statHtml(`${flag("KHR")} <span>ម៉ាស៊ូតក្នុងស្រុក</span>`, ol.localDieselKhr, "៛", ol.localStatus, ol.fuelSource || ol.sources?.local)}
    </div>
  `;
}

function render() {
  const views = {
    dashboard: dashboardHtml,
    exchange: exchangeHtml,
    gold: goldHtml,
    oil: oilHtml
  };
  $("#app").innerHTML = (views[page] || dashboardHtml)();
  bindConverter();
}

syncNav();
render();
fetchMarket();
