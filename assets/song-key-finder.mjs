import {
  NOTE_NAMES, extractMonoSlice, detectKeyFromPCM, detectBpmFromPCM,
  getCamelotCompatible, renderCamelotWheelSvg, buildAnalysisCsv
} from "./audio-analysis-core.mjs";

const copy = JSON.parse(document.getElementById("toolCopy")?.textContent || "{}");
const sentEvents = new Set();
function sendEvent(name) {
  if (sentEvents.has(name) || location.protocol === "file:") return;
  sentEvents.add(name);
  const body = JSON.stringify({ event: name });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/__events", new Blob([body], { type: "application/json" }));
    return;
  }
  fetch("/__events", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

// Theme & language controls (Default: Pro Dark Neon Studio; toggle switches light/dark)
const themeBtn = document.getElementById("toolTheme");
const langSelect = document.getElementById("toolLanguage");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeBtn) themeBtn.setAttribute("aria-pressed", String(theme === "light"));
  try { localStorage.setItem("sonic-theme", theme); } catch {}
}
try {
  const saved = localStorage.getItem("sonic-theme");
  if (saved === "light" || saved === "dark") applyTheme(saved);
} catch {}
themeBtn?.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
});
langSelect?.addEventListener("change", () => {
  if (langSelect.value) location.href = langSelect.value;
});

// Hero ambient wave canvas
const heroCanvas = document.getElementById("heroWaveCanvas");
const heroEqStrip = document.getElementById("heroEqStrip");
let wavePhase = 0;
let currentVisualBpm = 120;

function updateBeatSpeed(bpm) {
  currentVisualBpm = Math.max(50, Math.min(200, bpm || 120));
  const beatDur = `${(60 / currentVisualBpm).toFixed(3)}s`;
  if (heroEqStrip) heroEqStrip.style.setProperty("--beat-dur", beatDur);
  document.documentElement.style.setProperty("--beat-dur", beatDur);
}

function drawHeroWave() {
  if (!heroCanvas || document.hidden || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const w = heroCanvas.width = Math.max(300, heroCanvas.clientWidth * 2);
  const h = heroCanvas.height = Math.max(80, heroCanvas.clientHeight * 2);
  const ctx = heroCanvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  wavePhase += 0.026 * (currentVisualBpm / 120);
  const layers = [
    { amp: h * 0.28, freq: 0.011, speed: 1, color: "rgba(139, 92, 246, 0.75)", lw: 3.5 },
    { amp: h * 0.2, freq: 0.016, speed: -1.3, color: "rgba(20, 184, 166, 0.65)", lw: 2.5 }
  ];
  for (const l of layers) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 5) {
      const y = h * 0.5 + Math.sin(x * l.freq + wavePhase * l.speed) * l.amp * Math.sin((x / w) * Math.PI);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = l.color;
    ctx.lineWidth = l.lw;
    ctx.stroke();
  }
  requestAnimationFrame(drawHeroWave);
}
if (heroCanvas) requestAnimationFrame(drawHeroWave);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && heroCanvas) requestAnimationFrame(drawHeroWave);
});

const fileInput = document.getElementById("keyFile");
const dropzone = document.getElementById("keyDropzone");
const chooseBtn = document.getElementById("keyChoose");
const addMoreBtn = document.getElementById("keyAddMore");
const exportCsvBtn = document.getElementById("keyExportCsv");
const copyBtn = document.getElementById("keyCopyResult");
const statusEl = document.getElementById("keyStatus");
const resultsEl = document.getElementById("keyResults");
const batchListEl = document.getElementById("keyBatchList");
const batchCountEl = document.getElementById("keyBatchCount");

const mainKeyEl = document.getElementById("keyMainValue");
const camelotEl = document.getElementById("keyCamelotValue");
const confEl = document.getElementById("keyConfValue");
const confSubEl = document.getElementById("keyConfSub");
const relKeyEl = document.getElementById("keyRelativeValue");
const bpmEstEl = document.getElementById("keyBpmValue");
const altsEl = document.getElementById("keyAlts");
const camelotWheelEl = document.getElementById("keyCamelotWheel");
const camelotCompatEl = document.getElementById("keyCamelotCompat");
const chromaEl = document.getElementById("keyChromaBars");
const audioEl = document.getElementById("keyAudio");
const fileNameEl = document.getElementById("keyFileName");

let audioCtx = null;
const batchTracks = [];
let selectedIdx = -1;

function setStatus(text, state = "") {
  if (!statusEl) return;
  statusEl.textContent = text;
  if (state) statusEl.dataset.state = state;
  else delete statusEl.dataset.state;
}

function renderChroma(chroma, topNote) {
  if (!chromaEl) return;
  chromaEl.innerHTML = chroma.map((val, i) => {
    const pct = Math.max(6, Math.round(val * 100));
    const isTop = NOTE_NAMES[i] === topNote;
    return `<div class="chroma-col${isTop ? " top" : ""}" title="${NOTE_NAMES[i]}: ${pct}%"><div class="chroma-bar" style="height:${pct}%"></div><span class="chroma-note">${NOTE_NAMES[i]}</span></div>`;
  }).join("");
}

function renderBatchList() {
  if (!batchListEl) return;
  if (batchCountEl) batchCountEl.textContent = String(batchTracks.length);
  batchListEl.innerHTML = batchTracks.map((t, idx) => `
    <button type="button" class="batch-item${idx === selectedIdx ? " selected" : ""}" data-idx="${idx}">
      <div style="min-width:0">
        <div class="batch-name">${t.name.replace(/[&<>"]/g, "")}</div>
        <div class="batch-sub tabular">${t.key} · ${t.confidencePercent}%</div>
      </div>
      <div class="batch-badges">
        <span class="pill-key mono">${t.camelot}</span>
        <span class="pill-bpm mono tabular">${t.bpm ? `${Math.round(t.bpm)}` : "—"}</span>
      </div>
    </button>
  `).join("");
  batchListEl.querySelectorAll(".batch-item").forEach((btn) => {
    btn.addEventListener("click", () => selectTrack(Number(btn.dataset.idx)));
  });
}

function selectTrack(idx) {
  const item = batchTracks[idx];
  if (!item) return;
  selectedIdx = idx;
  renderBatchList();
  if (mainKeyEl) mainKeyEl.textContent = item.key;
  if (camelotEl) camelotEl.textContent = `${copy.camelotLabel || "Camelot"}: ${item.camelot}`;
  const levelLabel = copy[`conf_${item.confidenceLevel}`] || item.confidenceLevel;
  if (confEl) confEl.textContent = `${item.confidencePercent}%`;
  if (confSubEl) confSubEl.textContent = levelLabel;
  if (relKeyEl) relKeyEl.textContent = `${item.relativeKey} (${item.relativeCamelot})`;
  if (bpmEstEl) bpmEstEl.textContent = item.bpm ? `${Math.round(item.bpm)} BPM` : "—";
  if (altsEl) altsEl.textContent = item.alternatives.map((a) => `${a.key} (${a.camelot})`).join(" · ");
  if (camelotWheelEl) camelotWheelEl.innerHTML = renderCamelotWheelSvg(item.camelot, item.key);
  if (camelotCompatEl) camelotCompatEl.textContent = item.compatible.join(" / ");
  renderChroma(item.chroma, item.note);
  if (audioEl && item.url) audioEl.src = item.url;
  if (fileNameEl) fileNameEl.textContent = item.name;
  updateBeatSpeed(item.bpm || 120);
}

async function analyzeFiles(fileList) {
  const files = Array.from(fileList || []).slice(0, 12);
  if (!files.length) return;
  sendEvent("keyfinder_file_ready");
  let successCount = 0;

  for (const file of files) {
    if (file.size > 60 * 1024 * 1024) {
      setStatus(`${file.name}: ${copy.tooLarge || "File is over 60 MB."}`, "error");
      continue;
    }
    setStatus(`${copy.analyzing || "Analyzing locally..."} (${file.name})`, "");
    try {
      const arrayBuffer = await file.arrayBuffer();
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
      const channels = [];
      for (let c = 0; c < decoded.numberOfChannels; c++) channels.push(decoded.getChannelData(c));
      const mono = extractMonoSlice(channels, decoded.sampleRate, 60);

      const keyRes = detectKeyFromPCM(mono, decoded.sampleRate);
      let bpmRes = null;
      try { bpmRes = detectBpmFromPCM(mono, decoded.sampleRate); } catch {}

      batchTracks.unshift({
        name: file.name,
        url: URL.createObjectURL(file),
        ...keyRes,
        compatible: getCamelotCompatible(keyRes.camelot),
        bpm: bpmRes ? bpmRes.bpm : null,
        halfTime: bpmRes ? bpmRes.halfTime : null,
        doubleTime: bpmRes ? bpmRes.doubleTime : null
      });
      successCount++;
    } catch {
      setStatus(`${file.name}: ${copy.decodeError || "Could not decode this file."}`, "error");
    }
  }

  if (successCount > 0) {
    if (resultsEl) resultsEl.hidden = false;
    selectTrack(0);
    setStatus(copy.done || "Analyzed locally. Click any track in the queue or export CSV.", "ok");
    sendEvent("keyfinder_analyzed");
  }
}

exportCsvBtn?.addEventListener("click", () => {
  if (!batchTracks.length) return;
  const csv = buildAnalysisCsv(batchTracks);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sonic-cutter-key-bpm.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

copyBtn?.addEventListener("click", async () => {
  const item = batchTracks[selectedIdx];
  if (!item) return;
  const text = `${item.name} | Key: ${item.key} (Camelot ${item.camelot}) | Compatible: ${item.compatible.join(", ")} | BPM: ${item.bpm ? Math.round(item.bpm) : "N/A"}`;
  try {
    await navigator.clipboard.writeText(text);
    setStatus(copy.copied || "Result copied to clipboard.", "ok");
  } catch {}
});

chooseBtn?.addEventListener("click", () => fileInput?.click());
addMoreBtn?.addEventListener("click", () => fileInput?.click());
dropzone?.addEventListener("click", (e) => {
  if (e.target === chooseBtn || chooseBtn?.contains(e.target)) return;
  fileInput?.click();
});
fileInput?.addEventListener("change", () => {
  if (fileInput.files?.length) analyzeFiles(fileInput.files);
});
dropzone?.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone?.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  if (e.dataTransfer?.files?.length) analyzeFiles(e.dataTransfer.files);
});

sendEvent("keyfinder_page_open");
