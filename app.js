const API_URL = "https://cambo-live-market.vercel.app/api/market";
const REFRESH_MS = 5 * 60 * 1000;

let lang = "km";
let page = "dashboard";
let data = null;

// Exchange state
let amountVal = 100;
let fromCurr = "USD";
let toCurr = "KHR";

const $ = s => document.querySelector(s);

/* SVG COUNTRY FLAGS */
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
  DEFAULT: `<svg viewBox="0 0 36 24"><rect width="36" height="24" fill="#21262d"/><circle cx="18" cy="12" r="5" fill="none" stroke="#58a6ff" stroke-width="2"/></svg>`
};

const NAMES = {
  km: {
    KHR: "ប្រាក់រៀល (កម្ពុជា)",
    USD: "ដុល្លារ (អាមេរិក)",
    EUR: "អឺរ៉ូ (អឺរ៉ុប)",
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

const TXT = {
  km: {
    dashboard: "ទំព័រដើម",
    exchange: "ប្ដូរប្រាក់",
    gold: "មាស",
    oil: "ប្រេង",
    dashTitle: "ទីផ្សារថ្ងៃនេះ",
    dashSub: "អត្រាប្ដូរប្រាក់ មាស និងប្រេងឥន្ធនៈ",
    exTitle: "ប្ដូរប្រាក់ និងអត្រាប្ដូរប្រាក់",
    exSub: "វាយចំនួនលុយខាងក្រោមដើម្បីគណនាភ្លាមៗ",
    enterAmt: "វាយចំនួនលុយ",
    from: "ពីរូបិយប័ណ្ណ",
    to: "ទៅរូបិយប័ណ្ណ",
    swap: "ប្ដូរ⇄",
    result: "លទ្ធផល",
    tableKhr: "អត្រាប្ដូរប្រាក់ធៀបនឹងប្រាក់រៀល (KHR)",
    tableUsd: "អត្រាប្ដូរប្រាក់ធៀបនឹងដុល្លារ (USD)",
    currCol: "រូបិយប័ណ្ណ",
    rateCol: "អត្រា 1 ឯកតា",
    calcCol: "លទ្ធផលតាមចំនួនវាយ",
    goldTitle: "តម្លៃមាស",
    goldSub: "តម្លៃមាសអន្តរជាតិ និងខ្នាតមាសកម្ពុជា",
    oilTitle: "តម្លៃប្រេងឥន្ធនៈ",
    oilSub: "តម្លៃប្រេងឆៅពិភពលោក និងប្រេងក្នុងស្រុក",
    live: "បន្តផ្ទាល់",
    other: "យោង",
    updated: "អាប់ដេត",
    loading: "កំពុងទាញយកទិន្នន័យ...",
    noData: "មិនទាន់មានទិន្នន័យ"
  },
  en: {
    dashboard: "Dashboard",
    exchange: "Exchange",
    gold: "Gold",
    oil: "Oil",
    dashTitle: "Market Today",
    dashSub: "Exchange rates, gold and fuel prices",
    exTitle: "Currency Converter & Rates",
    exSub: "Type an amount below to convert instantly",
    enterAmt: "Amount",
    from: "From",
    to: "To",
    swap: "Swap⇄",
    result: "Result",
    tableKhr: "Rates in Khmer Riel (KHR)",
    tableUsd: "Rates vs US Dollar (USD)",
    currCol: "Currency",
    rateCol: "1 Unit Rate",
    calcCol: "Converted Amount",
    goldTitle: "Gold Prices",
    goldSub: "Spot gold and Cambodia gold weight units",
    oilTitle: "Oil & Fuel",
    oilSub: "Global crude and local fuel prices",
    live: "Live",
    other: "Ref",
    updated: "Updated",
    loading: "Loading data...",
    noData: "No data"
  }
};

const t = k => TXT[lang]?.[k] || k;
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const hasNum = v => v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v));
const flag = c => `<span class="flag">${FLAGS[String(c || "").toUpperCase()] || FLAGS.DEFAULT}</span>`;
const currName = c => NAMES[lang]?.[String(c || "").toUpperCase()] || c;

function fmt(v, d = 2) {
  if (!hasNum(v)) return "--";
  return Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

function fmtTime(v) {
  const dt = new Date(v);
  if (Number.isNaN(dt.getTime())) return "--";
  return dt.toLocaleString(lang === "km" ? "km-KH" : "en-US", { dateStyle: "medium", timeStyle: "short" });
}

function badge(st) {
  const isLive = st === "live";
  return `<span class="badge ${isLive ? "badge-live" : "badge-other"}">${isLive ? t("live") : t("other")}</span>`;
}

/* NAV & LANG */
function updateNavLabels() {
  const keys = ["dashboard", "exchange", "gold", "oil"];
  document.querySelectorAll(".tab-btn").forEach((btn, i) => {
    btn.textContent = t(keys[i]);
    btn.classList.toggle("active", btn.dataset.page === page);
  });
}

function goPage(p) {
  page = p;
  updateNavLabels();
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => goPage(btn.dataset.page));
});

$("#languageSelect")?.addEventListener("change", e => {
  lang = e.target.value;
  document.documentElement.lang = lang;
  updateNavLabels();
  if (data?.updatedAt) {
    $("#lastUpdated").textContent = `${t("updated")}: ${fmtTime(data.updatedAt)}`;
  }
  render();
});

/* FETCH DATA */
async function loadData() {
  try {
    const res = await fetch(`${API_URL}?_=${Date.now()}`, { cache: "no-store" });
    const json = await res.json();
    if (json && json.success) {
      data = json;
      $("#lastUpdated").textContent = `${t("updated")}: ${fmtTime(data.updatedAt)}`;
      render();
    }
  } catch (err) {
    console.error(err);
  }
}

$("#refreshBtn")?.addEventListener("click", loadData);
setInterval(() => { if (!document.hidden) loadData(); }, REFRESH_MS);

/* PAGES */
function statCard(labelHtml, val, unit, st, clickPage = "") {
  const dec = unit === "៛" ? 0 : 2;
  const shown = hasNum(val) ? (unit === "$" ? `$${fmt(val, dec)}` : `${fmt(val, dec)} ${unit}`) : "--";
  return `
    <div class="card ${clickPage ? "card-clickable" : ""}" ${clickPage ? `data-go="${clickPage}"` : ""}>
      <div class="card-label">${labelHtml}</div>
      <div class="card-big-num">${shown}</div>
      <div class="card-meta">${badge(st)}<span>${clickPage ? "ចុចមើលលម្អិត →" : ""}</span></div>
    </div>
  `;
}

function dashboardView() {
  const ex = data?.exchange || {};
  const gd = data?.gold || {};
  const ol = data?.oil || {};

  return `
    <div class="page-head">
      <h1>${t("dashTitle")}</h1>
      <p>${t("dashSub")}</p>
    </div>

    <div class="grid-2">
      ${statCard(`${flag("USD")} <span>USD / KHR</span>`, ex.usdKhr, "៛", ex.status, "exchange")}
      ${statCard(`<span>🥇 មាស (GOLD / OZ)</span>`, gd.spotUsd, "$", gd.status, "gold")}
      ${statCard(`<span>🛢️ ប្រេងឆៅ (BRENT)</span>`, ol.brentUsd, "$", ol.status, "oil")}
      ${statCard(`${flag("KHR")} <span>សាំងក្នុងស្រុក</span>`, ol.localGasolineKhr, "៛", ol.localStatus, "oil")}
    </div>
  `;
}

function getRatesMap() {
  const map = { ...(data?.exchange?.converterRates || {}) };
  if (!map.USD) map.USD = 1;
  if (!map.KHR && hasNum(data?.exchange?.usdKhr)) map.KHR = Number(data.exchange.usdKhr);
  return map;
}

function calcRate(amt, from, to, map) {
  const f = Number(map[from]);
  const tRate = Number(map[to]);
  if (!Number.isFinite(amt) || !Number.isFinite(f) || !Number.isFinite(tRate) || f <= 0) return null;
  return (amt * tRate) / f;
}

function exchangeView() {
  const ex = data?.exchange || {};
  const map = getRatesMap();
  const codes = Object.keys(map);
  if (!codes.includes(fromCurr) && codes.length) fromCurr = codes[0];
  if (!codes.includes(toCurr) && codes.length) toCurr = codes.includes("KHR") ? "KHR" : codes[0];

  const optFrom = codes.map(c => `<option value="${c}" ${c === fromCurr ? "selected" : ""}>${c} — ${currName(c)}</option>`).join("");
  const optTo = codes.map(c => `<option value="${c}" ${c === toCurr ? "selected" : ""}>${c} — ${currName(c)}</option>`).join("");

  const khrRows = [
    { currency: "USD", rateKhr: ex.usdKhr },
    ...(ex.rates || []).filter(r => r.currency !== "KHR" && r.currency !== "USD")
  ];

  const usdRows = ex.international || [];

  return `
    <div class="page-head">
      <h1>${t("exTitle")}</h1>
      <p>${t("exSub")}</p>
    </div>

    <div class="card" style="margin-bottom:24px">
      <div class="converter-row">
        <div class="field">
          <label for="amtInput">${t("enterAmt")}</label>
          <input id="amtInput" type="number" min="0" step="any" value="${amountVal}">
        </div>

        <div class="field">
          <label for="fromSel">${t("from")}</label>
          <select id="fromSel">${optFrom}</select>
        </div>

        <button type="button" id="swapBtn" class="swap-btn">${t("swap")}</button>

        <div class="field">
          <label for="toSel">${t("to")}</label>
          <select id="toSel">${optTo}</select>
        </div>
      </div>

      <div class="quick-row">
        ${[1, 10, 50, 100, 500, 1000, 10000].map(n => `<button type="button" class="quick-btn" data-q="${n}">${n.toLocaleString()}</button>`).join("")}
      </div>

      <div class="result-box">
        <div class="result-left" id="resLeft">
          ${flag(toCurr)}
          <div>
            <div class="result-sub" id="resUnit">--</div>
            <div class="result-amount" id="resOut">--</div>
          </div>
        </div>
        ${badge(ex.status)}
      </div>
    </div>

    <div class="box-title">${t("tableKhr")}</div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>${t("currCol")}</th>
            <th>${t("rateCol")}</th>
            <th>${t("calcCol")}</th>
          </tr>
        </thead>
        <tbody id="khrTbody">
          ${khrRows.length ? khrRows.map(r => `
            <tr data-khr="${r.rateKhr}">
              <td><div class="curr-flex">${flag(r.currency)} <strong>${esc(r.currency)}</strong> <span style="color:var(--muted)">${esc(currName(r.currency))}</span></div></td>
              <td class="num-bold">${hasNum(r.rateKhr) ? `${fmt(r.rateKhr, 0)} ៛` : "--"}</td>
              <td class="num-blue khr-calc">--</td>
            </tr>
          `).join("") : `<tr><td colspan="3">${t("noData")}</td></tr>`}
        </tbody>
      </table>
    </div>

    <div class="box-title">${t("tableUsd")}</div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>${t("currCol")}</th>
            <th>1 USD =</th>
            <th>${t("calcCol")}</th>
          </tr>
        </thead>
        <tbody id="usdTbody">
          ${usdRows.length ? usdRows.map(r => `
            <tr data-c="${esc(r.currency)}">
              <td><div class="curr-flex">${flag(r.currency)} <strong>${esc(r.currency)}</strong> <span style="color:var(--muted)">${esc(currName(r.currency))}</span></div></td>
              <td class="num-bold">${hasNum(r.rateUsd) ? fmt(r.rateUsd, 4) : "--"}</td>
              <td class="num-blue usd-calc">--</td>
            </tr>
          `).join("") : `<tr><td colspan="3">${t("noData")}</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function updateExchange() {
  const inp = $("#amtInput");
  const fSel = $("#fromSel");
  const tSel = $("#toSel");
  if (!inp || !fSel || !tSel) return;

  amountVal = Number(inp.value);
  fromCurr = fSel.value;
  toCurr = tSel.value;

  const map = getRatesMap();
  const out = calcRate(amountVal, fromCurr, toCurr, map);
  const unit = calcRate(1, fromCurr, toCurr, map);

  const fSpan = $("#resLeft .flag");
  if (fSpan) fSpan.outerHTML = flag(toCurr);

  if (out !== null && amountVal >= 0) {
    const dec = ["KHR", "VND", "KRW", "JPY"].includes(toCurr) ? 0 : 2;
    $("#resOut").textContent = `${fmt(out, dec)} ${toCurr}`;
    $("#resUnit").textContent = `1 ${fromCurr} = ${fmt(unit, 4)} ${toCurr}`;
  } else {
    $("#resOut").textContent = "--";
    $("#resUnit").textContent = t("noData");
  }

  const safeAmt = Number.isFinite(amountVal) && amountVal >= 0 ? amountVal : 0;

  document.querySelectorAll("#khrTbody tr[data-khr]").forEach(tr => {
    const rk = Number(tr.dataset.khr);
    const cell = tr.querySelector(".khr-calc");
    if (cell) cell.textContent = Number.isFinite(rk) ? `${fmt(safeAmt * rk, 0)} ៛` : "--";
  });

  document.querySelectorAll("#usdTbody tr[data-c]").forEach(tr => {
    const c = tr.dataset.c;
    const cell = tr.querySelector(".usd-calc");
    if (cell) {
      const v = calcRate(safeAmt, fromCurr, c, map);
      cell.textContent = v !== null ? `${fmt(v, 2)} ${c}` : "--";
    }
  });
}

function bindExchange() {
  $("#amtInput")?.addEventListener("input", updateExchange);
  $("#fromSel")?.addEventListener("change", updateExchange);
  $("#toSel")?.addEventListener("change", updateExchange);
  $("#swapBtn")?.addEventListener("click", () => {
    [fromCurr, toCurr] = [toCurr, fromCurr];
    $("#fromSel").value = fromCurr;
    $("#toSel").value = toCurr;
    updateExchange();
  });
  document.querySelectorAll(".quick-btn").forEach(b => {
    b.addEventListener("click", () => {
      $("#amtInput").value = b.dataset.q;
      updateExchange();
    });
  });
  updateExchange();
}

function goldView() {
  const gd = data?.gold || {};
  const local = Array.isArray(gd.local) ? gd.local : [];

  return `
    <div class="page-head">
      <h1>${t("goldTitle")}</h1>
      <p>${t("goldSub")}</p>
    </div>

    <div class="grid-2">
      ${statCard("<span>SPOT GOLD / OZ</span>", gd.spotUsd, "$", gd.status)}
      ${statCard(`${flag("KHR")} <span>មាសសុទ្ធ / ក្រាម</span>`, gd.gramKhr, "៛", gd.status)}
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ប្រភេទមាស</th>
            <th>1 ក្រាម (KHR)</th>
            <th>1 ហ៊ុន (KHR)</th>
            <th>1 ជី (KHR)</th>
            <th>1 ដំឡឹង (KHR)</th>
          </tr>
        </thead>
        <tbody>
          ${local.length ? local.map(x => `
            <tr>
              <td><strong>${esc(x.khmer || x.name)}</strong></td>
              <td class="num-bold">${fmt(x.khrPerGram, 0)} ៛</td>
              <td class="num-bold">${fmt(x.khrPerHun, 0)} ៛</td>
              <td class="num-blue">${fmt(x.khrPerChi, 0)} ៛</td>
              <td class="num-blue">${fmt(x.khrPerDamlung, 0)} ៛</td>
            </tr>
          `).join("") : `<tr><td colspan="5">${t("noData")}</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function oilView() {
  const ol = data?.oil || {};
  return `
    <div class="page-head">
      <h1>${t("oilTitle")}</h1>
      <p>${t("oilSub")}</p>
    </div>

    <div class="grid-2">
      ${statCard("<span>BRENT CRUDE</span>", ol.brentUsd, "$", ol.status)}
      ${statCard("<span>WTI CRUDE</span>", ol.wtiUsd, "$", ol.status)}
      ${statCard(`${flag("KHR")} <span>សាំងក្នុងស្រុក</span>`, ol.localGasolineKhr, "៛", ol.localStatus)}
      ${statCard(`${flag("KHR")} <span>ម៉ាស៊ូតក្នុងស្រុក</span>`, ol.localDieselKhr, "៛", ol.localStatus)}
    </div>
  `;
}

function render() {
  const viewMap = {
    dashboard: dashboardView,
    exchange: exchangeView,
    gold: goldView,
    oil: oilView
  };
  $("#pageContent").innerHTML = (viewMap[page] || dashboardView)();

  document.querySelectorAll("[data-go]").forEach(el => {
    el.addEventListener("click", () => goPage(el.dataset.go));
  });

  if (page === "exchange") bindExchange();
}

updateNavLabels();
render();
loadData();
