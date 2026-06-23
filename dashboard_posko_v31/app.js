import { loadDashboardData } from "./services/dataService.js";

let RAW = await loadDashboardData();

/**
 * RAW format:
 * {
 *   updated_at: "ISO",
 *   events: [{ id, name, kawasan: [ ... ] }]
 * }
 */

const elMenu = document.getElementById("navMenu");
const elKawasan = document.getElementById("navKawasan");
const eventSelect = document.getElementById("eventSelect");
const siteSelect = document.getElementById("siteSelect");
const content = document.getElementById("content");
const pageHeading = document.getElementById("pageHeading");
const pageSubheading = document.getElementById("pageSubheading");
const lastUpdated = document.getElementById("lastUpdated");
const dateFrom = document.getElementById("dateFrom");
const dateTo = document.getElementById("dateTo");

lastUpdated.textContent = "Last updated: " + (RAW.updated_at || "-");

// sidebar collapse
const sidebar = document.getElementById("sidebar");
document.getElementById("btnSidebar").addEventListener("click", () => {
  sidebar.classList.toggle("is-collapsed");
});

// fullscreen
const btnFullscreen = document.getElementById("btnFullscreen");

btnFullscreen.addEventListener("click", async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen();
  } else {
    await document.exitFullscreen();
  }
  updateFullscreenText();
});

document.addEventListener("fullscreenchange", updateFullscreenText);

function updateFullscreenText() {
  btnFullscreen.innerHTML = document.fullscreenElement
    ? '<i class="fa-solid fa-compress"></i> Tutup Fullscreen'
    : '<i class="fa-solid fa-up-right-and-down-left-from-center"></i> Fullscreen';
}

const btnRefresh = document.getElementById("btnRefresh");

btnRefresh.addEventListener("click", () => {
  btnRefresh.disabled = true;

  showToast("🔄 Memuat ulang data...", "info");

  setTimeout(() => {
    window.location.reload(true);
  }, 3000);
});

// Play/Stop slide
let slideTimer = null;
let slideIndex = 0;

document.getElementById("btnPlay").addEventListener("click", startSlide);
document.getElementById("btnStop").addEventListener("click", stopSlide);

function startSlide() {
  if (slideTimer) return;

  const list = getEvent().kawasan || [];
  if (!list.length) return;

  showToast("▶ Memulai slideshow", "success");

  slideTimer = setInterval(() => {
    slideIndex = (slideIndex + 1) % list.length;
    renderDetail(list[slideIndex]);
  }, 15000);
}

function stopSlide() {
  if (!slideTimer) return;

  clearInterval(slideTimer);
  slideTimer = null;

  showToast("⏹ Slideshow berhenti", "warn");
}

// Chart.js instances to destroy on rerender
let charts = [];

function destroyCharts() {
  charts.forEach((c) => {
    try {
      c.destroy();
    } catch (e) {}
  });
  charts = [];
}

function numberFmt(n) {
  if (n === null || n === undefined) return "-";
  return new Intl.NumberFormat("id-ID").format(n);
}

function getEvent() {
  const id = eventSelect.value || RAW.events[0]?.id;
  return RAW.events.find((e) => e.id === id) || RAW.events[0];
}

function buildNav() {
  // Menu
  elMenu.innerHTML = "";
  elMenu.appendChild(
    navItem({
      key: "__ALL__",
      icon: "fa-house",
      title: "Ringkasan Nasional",
      sub: "",
      badge: getEvent().name_short || "Nataru",
    }),
  );

  // Kawasan
  elKawasan.innerHTML = "";
  getEvent().kawasan.forEach((k) => {
    elKawasan.appendChild(
      navItem({
        key: k.kode,
        icon: "fa-location-dot",
        title: k.nama,
        sub: "",
        badge: k.kode,
      }),
    );
  });

  // click handling
  [...document.querySelectorAll(".nav-item")].forEach((item) => {
    item.addEventListener("click", () => {
      const key = item.getAttribute("data-key");
      setView(key);
    });
  });
}

function navItem({ key, icon, title, sub, badge }) {
  const div = document.createElement("div");
  div.className = "nav-item";
  div.setAttribute("data-key", key);
  div.innerHTML = `
    <div class="nav-left">
      <div class="nav-icon"><i class="fa-solid ${icon}"></i></div>
      <div class="nav-text">
        <div class="nav-title">${escapeHtml(title)}</div>
        ${sub ? `<div class="nav-sub">${escapeHtml(sub)}</div>` : ``}
      </div>
    </div>
    ${badge ? `<div class="badge">${escapeHtml(badge)}</div>` : ``}
  `;
  return div;
}

function setActiveNav(key) {
  [...document.querySelectorAll(".nav-item")].forEach((x) => {
    if (x.getAttribute("data-key") === key) x.classList.add("active");
    else x.classList.remove("active");
  });
}

function fillSelectors() {
  // event select
  eventSelect.innerHTML = "";
  RAW.events.forEach((e) => {
    const opt = document.createElement("option");
    opt.value = e.id;
    opt.textContent = e.name;
    eventSelect.appendChild(opt);
  });

  // site select: Ringkasan + kawasan
  siteSelect.innerHTML = "";
  const oAll = document.createElement("option");
  oAll.value = "__ALL__";
  oAll.textContent = "Ringkasan Nasional";
  siteSelect.appendChild(oAll);

  getEvent().kawasan.forEach((k) => {
    const opt = document.createElement("option");
    opt.value = k.kode;
    opt.textContent = `${k.nama} (${k.kode})`;
    siteSelect.appendChild(opt);
  });
}

eventSelect.addEventListener("change", () => {
  stopSlide();
  fillSelectors();
  buildNav();
  setView("__ALL__");
});

siteSelect.addEventListener("change", () => {
  stopSlide();
  setView(siteSelect.value);
});

function setView(key) {
  if (key === "__ALL__") {
    siteSelect.value = "__ALL__";
    renderOverview();
    setActiveNav("__ALL__");
    return;
  }
  const k = getEvent().kawasan.find((x) => x.kode === key);
  if (!k) {
    renderOverview();
    setActiveNav("__ALL__");
    return;
  }
  siteSelect.value = k.kode;
  renderDetail(k);
  setActiveNav(k.kode);
}

// --- Rendering: Overview (v3) ---
function renderOverview() {
  destroyCharts();

  const ev = getEvent();

  pageHeading.textContent = "Ringkasan Nasional";
  pageSubheading.textContent = `${ev.name} • semua kawasan`;

  // aggregate
  const totalPenumpang = ev.kawasan.reduce(
    (a, k) => a + (k.total_penumpang || 0),
    0,
  );
  const totalSarana = ev.kawasan.reduce((a, k) => a + (k.total_sarana || 0), 0);

  // densest
  const densest = [...ev.kawasan].sort(
    (a, b) => (b.total_penumpang || 0) - (a.total_penumpang || 0),
  )[0];
  const densestText = densest ? densest.nama : "-";

  // top perpindahan sampling (max)
  let topMove = { value: 0, desc: "-" };
  ev.kawasan.forEach((k) => {
    const t = k.perpindahan?.top_sampling;
    if (t && (t.value || 0) > topMove.value) {
      topMove = { value: t.value || 0, desc: t.desc || "-" };
    }
  });

  // ranking data
  const ranking = [...ev.kawasan]
    .map((k) => ({ nama: k.nama, value: k.total_penumpang || 0 }))
    .sort((a, b) => b.value - a.value);

  // komposisi moda nasional
  const modaKeys = ev.moda?.list || [];
  const modaTotals = {};
  modaKeys.forEach((m) => (modaTotals[m] = 0));
  ev.kawasan.forEach((k) => {
    const comp = k.komposisi_penumpang || {};
    modaKeys.forEach((m) => {
      modaTotals[m] += comp[m] || 0;
    });
  });
  const donutLabels = modaKeys;
  const donutValues = modaKeys.map((m) => modaTotals[m] || 0);

  // Table rows
  const rows = ev.kawasan
    .map((k, i) => {
      const topModa = pickTopKey(k.komposisi_penumpang || {});
      return `
      <tr data-kode="${escapeAttr(k.kode)}">
        <td>${i + 1}</td>
        <td><b>${escapeHtml(k.nama)}</b> <span class="badge" style="margin-left:8px">${escapeHtml(k.kode)}</span></td>
        <td>${numberFmt(k.total_penumpang || 0)}</td>
        <td>${numberFmt(k.total_sarana || 0)}</td>
        <td>${escapeHtml(topModa || "-")}</td>
        <td><button class="action-btn" data-open="${escapeAttr(k.kode)}">Buka</button></td>
      </tr>
    `;
    })
    .join("");

  content.innerHTML = `
    <div class="grid-kpi">
      ${kpiCard("Total Penumpang (Nasional)", numberFmt(totalPenumpang), "Datang + Pergi (semua kawasan)", "fa-users")}
      ${kpiCard("Total Sarana (Nasional)", numberFmt(totalSarana), "Datang + Pergi (semua kawasan)", "fa-suitcase")}
      ${kpiCard("Kawasan Terpadat", escapeHtml(densestText), densest ? `Penumpang: ${numberFmt(densest.total_penumpang || 0)} • Sarana: ${numberFmt(densest.total_sarana || 0)}` : "-", "fa-border-all")}
      ${kpiCard("Top Perpindahan (Sampling)", numberFmt(topMove.value || 0), escapeHtml(topMove.desc || "-"), "fa-arrow-right-arrow-left")}
    </div>

    <div class="grid-main">
      <div class="card">
        <div class="card-title">Ranking Penumpang per Kawasan</div>
        <div class="card-subtitle">
          <span></span>
          <span style="color:var(--muted);font-size:12px">Klik bar / tabel untuk buka detail</span>
        </div>
        <div class="card-body">
          <div class="chart-wrap tall"><canvas id="rankChart"></canvas></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Komposisi Penumpang per Moda (Nasional)</div>
        <div class="card-subtitle">
          <span></span>
          <span style="color:var(--muted);font-size:12px">Akumulasi semua kawasan</span>
        </div>
        <div class="card-body">
          <div class="chart-wrap"><canvas id="donutChart"></canvas></div>
        </div>
      </div>
    </div>

    <div class="grid-wide">
      <div class="card">
        <div class="card-title">Ringkasan Semua Kawasan</div>
        <div class="card-subtitle">
          <span></span>
          <span style="color:var(--muted);font-size:12px">Klik baris untuk pindah ke detail</span>
        </div>
        <div class="card-body table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:60px">No</th>
                <th>Kawasan</th>
                <th>Penumpang</th>
                <th>Sarana</th>
                <th>Top Moda</th>
                <th style="width:120px">Aksi</th>
              </tr>
            </thead>
            <tbody id="summaryRows">${rows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // charts
  const rankCtx = document.getElementById("rankChart");
  const rankChart = new Chart(rankCtx, {
    type: "bar",
    data: {
      labels: ranking.map((r) => r.nama),
      datasets: [{ label: "Penumpang", data: ranking.map((r) => r.value) }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: true } },
      scales: { y: { beginAtZero: true } },
      onClick: (evt, elements) => {
        if (!elements?.length) return;
        const idx = elements[0].index;
        const clickedName = ranking[idx].nama;
        const match = ev.kawasan.find((k) => k.nama === clickedName);
        if (match) setView(match.kode);
      },
    },
  });
  charts.push(rankChart);

  const donutCtx = document.getElementById("donutChart");
  const donutChart = new Chart(donutCtx, {
    type: "doughnut",
    data: {
      labels: donutLabels,
      datasets: [{ data: donutValues }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "55%",
      plugins: { legend: { position: "bottom" } },
    },
  });
  charts.push(donutChart);

  // table click handlers
  const tbody = document.getElementById("summaryRows");
  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open]");
    if (btn) {
      setView(btn.getAttribute("data-open"));
      return;
    }
    const tr = e.target.closest("tr[data-kode]");
    if (tr) setView(tr.getAttribute("data-kode"));
  });
}

// --- Rendering: Detail (v3) ---
function renderDetail(k) {
  destroyCharts();

  const ev = getEvent();

  pageHeading.textContent = k.nama;
  pageSubheading.textContent = `${ev.name} • kode ${k.kode}`;

  // KPIs (sparkline show trend)
  content.innerHTML = `
    <div class="grid-kpi">
      ${kpiCard("Total Penumpang", numberFmt(k.total_penumpang || 0), "Datang + Pergi (kawasan)", "fa-users", "spark1")}
      ${kpiCard("Total Sarana", numberFmt(k.total_sarana || 0), "Datang + Pergi (kawasan)", "fa-suitcase", "spark2")}
      ${kpiCard("Jumlah Simpul (OD)", numberFmt((k.perpindahan?.nodes || []).length || 0), "Node pada OD", "fa-location-dot", "spark3")}
      ${kpiCard("Top Perpindahan (Sampling)", numberFmt(k.perpindahan?.top_sampling?.value || 0), escapeHtml(k.perpindahan?.top_sampling?.desc || "-"), "fa-arrow-right-arrow-left", "spark4")}
    </div>

    <div class="grid-main">
      <div class="card">
        <div class="card-title">Penumpang per Moda</div>
        <div class="card-subtitle">
          <span></span>
          <span>H-7 s/d H+11 (Datang + Pergi)</span>
        </div>
        <div class="card-body">
          <div class="chart-wrap tall"><canvas id="pModa"></canvas></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Sarana per Moda</div>
        <div class="card-subtitle">
          <span></span>
          <span>H-7 s/d H+11 (Datang + Pergi)</span>
        </div>
        <div class="card-body">
          <div class="chart-wrap tall"><canvas id="sModa"></canvas></div>
        </div>
      </div>
    </div>

    <div class="grid-wide">
      <div class="card">
        <div class="card-title">Perpindahan Antar Simpul</div>
        <div class="card-subtitle">
          <div class="heat-controls">
            <span class="pill">Heatmap</span>
          </div>
          <div class="heat-controls">
            <button id="btnSortHeat" class="small-btn">Urutkan by Total</button>
            <button id="btnResetHeat" class="small-btn">Reset</button>
          </div>
        </div>
        <div class="heatbar">
          <span>● Rendah</span>
          <span>● Sedang</span>
          <span>● Tinggi</span>
        </div>
        <div class="card-body table-wrap" id="heatWrap"></div>
        <div class="empty" style="padding-top:0">Catatan: data contoh memakai struktur JSON agar mudah diganti menjadi API Laravel.</div>
      </div>
    </div>
  `;

  // Sparklines (reuse total trend if exists)
  const trend = k.trend_total || [];
  spark("spark1", trend);
  spark("spark2", k.trend_sarana || trend);
  spark("spark3", k.trend_nodes || trend);
  spark("spark4", k.trend_move || trend);

  // Charts stacked bars
  const labels = k.periode || [];
  const modaList = ev.moda?.list || [];

  const pDatasets = modaList
    .filter((m) => (k.penumpang_moda?.[m] || []).some((v) => v > 0))
    .map((m) => ({ label: m, data: k.penumpang_moda?.[m] || [], stack: "p" }));

  const sDatasets = modaList
    .filter((m) => (k.sarana_moda?.[m] || []).some((v) => v > 0))
    .map((m) => ({ label: m, data: k.sarana_moda?.[m] || [], stack: "s" }));

  const pChart = new Chart(document.getElementById("pModa"), {
    type: "bar",
    data: { labels, datasets: pDatasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
    },
  });
  charts.push(pChart);

  const sChart = new Chart(document.getElementById("sModa"), {
    type: "bar",
    data: { labels, datasets: sDatasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
    },
  });
  charts.push(sChart);

  // Heatmap
  const heatWrap = document.getElementById("heatWrap");
  const nodes = k.perpindahan?.nodes || [];
  const matrix = k.perpindahan?.matrix || [];

  if (!nodes.length || !matrix.length) {
    heatWrap.innerHTML = `<div class="empty">Belum ada data perpindahan.</div>`;
    return;
  }

  const originalOrder = [...nodes].map((n, i) => ({ n, i }));
  let currentOrder = originalOrder;

  function renderHeat(order) {
    // compute max
    let maxVal = 0;
    for (const row of matrix)
      for (const v of row) maxVal = Math.max(maxVal, v || 0);

    const idxs = order.map((o) => o.i);
    const orderedNodes = order.map((o) => o.n);

    const header = `
      <tr>
        <th class="sticky-left">Simpul Asal \\ Tujuan</th>
        ${orderedNodes.map((n) => `<th>${escapeHtml(n)}</th>`).join("")}
        <th>Total</th>
      </tr>
    `;

    const rows = orderedNodes
      .map((rowName, rPos) => {
        const rIdx = idxs[rPos];
        let rowTotal = 0;
        const tds = orderedNodes
          .map((_, cPos) => {
            const cIdx = idxs[cPos];
            const v = matrix[rIdx]?.[cIdx] || 0;
            rowTotal += v;
            const cls = heatClass(v, maxVal);
            return `<td class="${cls}">${v ? numberFmt(v) : ""}</td>`;
          })
          .join("");
        return `
        <tr>
          <td class="left">${escapeHtml(rowName)}</td>
          ${tds}
          <td><b>${numberFmt(rowTotal)}</b></td>
        </tr>
      `;
      })
      .join("");

    // footer total
    const colTotals = idxs.map((cIdx) => {
      let t = 0;
      idxs.forEach((rIdx) => {
        t += matrix[rIdx]?.[cIdx] || 0;
      });
      return t;
    });
    const grand = colTotals.reduce((a, b) => a + b, 0);

    const foot = `
      <tr>
        <td class="left"><b>Total</b></td>
        ${colTotals.map((v) => `<td><b>${v ? numberFmt(v) : ""}</b></td>`).join("")}
        <td><b>${numberFmt(grand)}</b></td>
      </tr>
    `;

    heatWrap.innerHTML = `
      <table class="heat-table">
        <thead>${header}</thead>
        <tbody>${rows}${foot}</tbody>
      </table>
    `;
  }

  renderHeat(currentOrder);

  document.getElementById("btnSortHeat").onclick = () => {
    // sort by row total desc
    const withTotals = currentOrder
      .map((o) => {
        const i = o.i;
        const total = (matrix[i] || []).reduce((a, b) => a + (b || 0), 0);
        return { ...o, total };
      })
      .sort((a, b) => b.total - a.total);
    currentOrder = withTotals;
    renderHeat(currentOrder);
  };

  document.getElementById("btnResetHeat").onclick = () => {
    currentOrder = originalOrder;
    renderHeat(currentOrder);
  };
}

function heatClass(v, maxVal) {
  if (!maxVal) return "";
  const p = v / maxVal;
  // mimic v3: low -> light, high -> darker blue
  if (p >= 0.66) return "h3";
  if (p >= 0.33) return "h2";
  if (p > 0) return "h1";
  return "";
}

// add heatmap cell color styles (injected once)
(function injectHeatStyles() {
  const id = "heatStyles";
  if (document.getElementById(id)) return;
  const style = document.createElement("style");
  style.id = id;
  style.textContent = `
    .heat-table td.h1{ background: rgba(39,69,180,.12); }
    .heat-table td.h2{ background: rgba(39,69,180,.22); }
    .heat-table td.h3{ background: rgba(39,69,180,.38); color:#0b1220; font-weight:800; }
  `;
  document.head.appendChild(style);
})();

function spark(containerId, values) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `<div class="spark"><canvas></canvas></div>`;
  const c = el.querySelector("canvas");
  const lab = values.map((_, i) => i + 1);
  const chart = new Chart(c, {
    type: "line",
    data: {
      labels: lab,
      datasets: [{ data: values, tension: 0.35, fill: true, pointRadius: 0 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      scales: { x: { display: false }, y: { display: false } },
    },
  });
  charts.push(chart);
}

function kpiCard(title, valueHtml, sub, icon, sparkId) {
  const sparkSlot = sparkId
    ? `<div id="${escapeAttr(sparkId)}"></div>`
    : `<div class="spark"></div>`;
  return `
    <div class="card pad">
      <div class="kpi-head">
        <div>
          <div class="kpi-title">${escapeHtml(title)}</div>
          <div class="kpi-value">${valueHtml}</div>
          <div class="kpi-sub">${escapeHtml(sub)}</div>
        </div>
        <div class="kpi-icon"><i class="fa-solid ${icon}"></i></div>
      </div>
      ${sparkSlot}
    </div>
  `;
}

function pickTopKey(obj) {
  let bestK = null;
  let bestV = -Infinity;
  for (const [k, v] of Object.entries(obj || {})) {
    if ((v || 0) > bestV) {
      bestV = v || 0;
      bestK = k;
    }
  }
  return bestK;
}

function escapeHtml(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        m
      ],
  );
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/`/g, "&#96;");
}

function showToast(msg, type = "info") {
  let toast = document.getElementById("toastBig");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toastBig";
    document.body.appendChild(toast);

    const style = document.createElement("style");
    style.textContent = `
      #toastBig{
        position:fixed;
        top:50%;
        left:50%;
        transform:translate(-50%,-50%) scale(.9);
        padding:28px 48px;
        font-size:22px;
        font-weight:700;
        border-radius:16px;
        color:#fff;
        opacity:0;
        z-index:99999;
        box-shadow:0 20px 60px rgba(0,0,0,.35);
        transition:.25s ease;
        text-align:center;
        min-width:360px;
        letter-spacing:.3px;
      }

      #toastBig.show{
        opacity:1;
        transform:translate(-50%,-50%) scale(1);
      }

      #toastBig.info{ background:#2745b4; }
      #toastBig.success{ background:#16a34a; }
      #toastBig.warn{ background:#d97706; }
      #toastBig.error{ background:#dc2626; }
    `;
    document.head.appendChild(style);
  }

  toast.className = "";
  toast.classList.add(type);

  toast.innerHTML = msg;

  setTimeout(() => toast.classList.add("show"), 10);

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);
}

function setDefaultDateRange() {
  const today = new Date();
  const past = new Date();
  past.setDate(today.getDate() - 6);

  const iso = (d) => d.toISOString().split("T")[0];

  dateFrom.value = iso(past);
  dateTo.value = iso(today);
}

setDefaultDateRange();

dateFrom.addEventListener("change", handleDateChange);
dateTo.addEventListener("change", handleDateChange);

function handleDateChange(){
  if(dateTo.value < dateFrom.value){
    dateTo.value = dateFrom.value;
  }

  showToast("📅 Filter tanggal diterapkan", "info");

  // 🔥 nanti kita pakai ini untuk filter RAW
  console.log("Filter tanggal:", dateFrom.value, dateTo.value);

  // TODO:
  // 1. Filter RAW berdasarkan periode
  // 2. Re-render chart
  // 3. Atau panggil ulang API Laravel
}

// init
fillSelectors();
buildNav();
setView("__ALL__");
