import {
  extractMonoSlice, detectBpmFromPCM, detectKeyFromPCM,
  calculateTapTempo, getCamelotCompatible, buildAnalysisCsv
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

// Theme & language controls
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

// Dynamic hero wave & EQ speed synced to active BPM
const heroCanvas = document.getElementById("heroWaveCanvas");
const heroEqStrip = document.getElementById("heroEqStrip");
let wavePhase = 0;
let currentVisualBpm = 120;

function updateBeatSpeed(bpm) {
  currentVisualBpm = Math.max(45, Math.min(220, bpm || 120));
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
    { amp: h * 0.28, freq: 0.011, speed: 1, color: "rgba(20, 184, 166, 0.75)", lw: 3.5 },
    { amp: h * 0.2, freq: 0.016, speed: -1.35, color: "rgba(139, 92, 246, 0.65)", lw: 2.5 }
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

const fileInput = document.getElementById("bpmFile");
const dropzone = document.getElementById("bpmDropzone");
const chooseBtn = document.getElementById("bpmChoose");
const addMoreBtn = document.getElementById("bpmAddMore");
const exportCsvBtn = document.getElementById("bpmExportCsv");
const statusEl = document.getElementById("bpmStatus");
const resultsEl = document.getElementById("bpmResults");
const batchListEl = document.getElementById("bpmBatchList");
const batchCountEl = document.getElementById("bpmBatchCount");

const mainBpmEl = document.getElementById("bpmMainValue");
const exactBpmEl = document.getElementById("bpmExactSub");
const msPerBeatEl = document.getElementById("bpmMsValue");
const halfBpmEl = document.getElementById("bpmHalfValue");
const doubleBpmEl = document.getElementById("bpmDoubleValue");
const keyEstEl = document.getElementById("bpmKeyValue");
const confSubEl = document.getElementById("bpmConfSub");
const fileNameEl = document.getElementById("bpmFileName");
const audioEl = document.getElementById("bpmAudio");

const halfBtn = document.getElementById("bpmUseHalf");
const normalBtn = document.getElementById("bpmUseNormal");
const doubleBtn = document.getElementById("bpmUseDouble");
const metroBtn = document.getElementById("bpmMetronome");

const tapBtn = document.getElementById("tapPad");
const tapResetBtn = document.getElementById("tapReset");
const tapValueEl = document.getElementById("tapValue");
const tapMetaEl = document.getElementById("tapMeta");

let audioCtx = null;
const batchTracks = [];
let selectedIdx = -1;
let baseBpm = null;
let activeBpm = null;
let metroTimer = null;
let tapTimes = [];

function setStatus(text, state = "") {
  if (!statusEl) return;
  statusEl.textContent = text;
  if (state) statusEl.dataset.state = state;
  else delete statusEl.dataset.state;
}

function stopMetronome() {
  if (metroTimer) { clearInterval(metroTimer); metroTimer = null; }
  if (metroBtn) {
    metroBtn.classList.remove("active");
    metroBtn.setAttribute("aria-pressed", "false");
    metroBtn.textContent = copy.metroStart || "Play beat click";
  }
}

function playClick(freq = 880) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.16, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.045);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.05);
}

function updateActiveBpm(value, mode) {
  activeBpm = value;
  if (mainBpmEl) mainBpmEl.textContent = `${Math.round(value)} BPM`;
  if (exactBpmEl) exactBpmEl.textContent = `${value.toFixed(1)} BPM`;
  if (msPerBeatEl) msPerBeatEl.textContent = `${Math.round(60000 / value)} ms`;
  updateBeatSpeed(value);
  [halfBtn, normalBtn, doubleBtn].forEach((b) => b?.classList.remove("active"));
  if (mode === "half") halfBtn?.classList.add("active");
  else if (mode === "double") doubleBtn?.classList.add("active");
  else normalBtn?.classList.add("active");
  if (metroTimer) { stopMetronome(); startMetronome(); }
}

function startMetronome() {
  const bpmToUse = activeBpm || calculateTapTempo(tapTimes).bpm;
  if (!bpmToUse || bpmToUse < 30 || bpmToUse > 300) return;
  stopMetronome();
  playClick();
  metroTimer = setInterval(() => playClick(), Math.round(60000 / bpmToUse));
  if (metroBtn) {
    metroBtn.classList.add("active");
    metroBtn.setAttribute("aria-pressed", "true");
    metroBtn.textContent = copy.metroStop || "Stop beat click";
  }
}

metroBtn?.addEventListener("click", () => { if (metroTimer) stopMetronome(); else startMetronome(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) stopMetronome(); });

halfBtn?.addEventListener("click", () => { if (baseBpm) updateActiveBpm(baseBpm / 2, "half"); });
normalBtn?.addEventListener("click", () => { if (baseBpm) updateActiveBpm(baseBpm, "normal"); });
doubleBtn?.addEventListener("click", () => { if (baseBpm) updateActiveBpm(baseBpm * 2, "double"); });

function renderBatchList() {
  if (!batchListEl) return;
  if (batchCountEl) batchCountEl.textContent = String(batchTracks.length);
  batchListEl.innerHTML = batchTracks.map((t, idx) => `
    <button type="button" class="batch-item${idx === selectedIdx ? " selected" : ""}" data-idx="${idx}">
      <div style="min-width:0">
        <div class="batch-name">${t.name.replace(/[&<>"]/g, "")}</div>
        <div class="batch-sub tabular">${t.confidencePercent}% · ½× ${t.halfTime} / 2× ${t.doubleTime}</div>
      </div>
      <div class="batch-badges">
        <span class="pill-bpm mono tabular">${Math.round(t.bpm)} BPM</span>
        <span class="pill-key mono">${t.camelot || "—"}</span>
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
  baseBpm = item.bpm;
  renderBatchList();
  updateActiveBpm(item.bpm, "normal");
  if (halfBpmEl) halfBpmEl.textContent = `${item.halfTime} BPM`;
  if (doubleBpmEl) doubleBpmEl.textContent = `${item.doubleTime} BPM`;
  const levelLabel = copy[`conf_${item.confidenceLevel}`] || item.confidenceLevel;
  if (confSubEl) confSubEl.textContent = `${item.confidencePercent}% · ${levelLabel}`;
  if (keyEstEl) keyEstEl.textContent = item.key ? `${item.key} (${item.camelot})` : "—";
  if (audioEl && item.url) audioEl.src = item.url;
  if (fileNameEl) fileNameEl.textContent = item.name;
}

async function analyzeFiles(fileList) {
  const files = Array.from(fileList || []).slice(0, 12);
  if (!files.length) return;
  stopMetronome();
  sendEvent("bpmfinder_file_ready");
  let successCount = 0;

  for (const file of files) {
    if (file.size > 60 * 1024 * 1024) {
      setStatus(`${file.name}: ${copy.tooLarge || "File is over 60 MB."}`, "error");
      continue;
    }
    setStatus(`${copy.analyzing || "Estimating tempo locally..."} (${file.name})`, "");
    try {
      const arrayBuffer = await file.arrayBuffer();
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
      const channels = [];
      for (let c = 0; c < decoded.numberOfChannels; c++) channels.push(decoded.getChannelData(c));
      const mono = extractMonoSlice(channels, decoded.sampleRate, 60);

      const bpmRes = detectBpmFromPCM(mono, decoded.sampleRate);
      let keyRes = null;
      try { keyRes = detectKeyFromPCM(mono, decoded.sampleRate); } catch {}

      batchTracks.unshift({
        name: file.name,
        url: URL.createObjectURL(file),
        ...bpmRes,
        key: keyRes ? keyRes.key : "",
        camelot: keyRes ? keyRes.camelot : "",
        relativeKey: keyRes ? keyRes.relativeKey : "",
        compatible: keyRes ? getCamelotCompatible(keyRes.camelot) : []
      });
      successCount++;
    } catch {
      setStatus(`${file.name}: ${copy.decodeError || "Could not decode this file."}`, "error");
    }
  }

  if (successCount > 0) {
    if (resultsEl) resultsEl.hidden = false;
    selectTrack(0);
    setStatus(copy.done || "Tempo estimated locally. Use ½×/2× or beat click to verify.", "ok");
    sendEvent("bpmfinder_analyzed");
  }
}

exportCsvBtn?.addEventListener("click", () => {
  if (!batchTracks.length) return;
  const csv = buildAnalysisCsv(batchTracks);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "sonic-cutter-bpm-batch.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

// Tap Tempo
function registerTap() {
  const now = performance.now();
  if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2500) tapTimes = [];
  tapTimes.push(now);
  tapBtn?.classList.add("flash");
  setTimeout(() => tapBtn?.classList.remove("flash"), 80);
  const res = calculateTapTempo(tapTimes);
  if (res.bpm) {
    if (tapValueEl) tapValueEl.textContent = `${res.roundedBpm} BPM`;
    if (tapMetaEl) tapMetaEl.textContent = `${res.bpm} BPM · ½× ${res.halfTime} · 2× ${res.doubleTime} (${res.taps} ${copy.tapsLabel || "taps"})`;
    updateBeatSpeed(res.bpm);
    sendEvent("bpmfinder_tap_used");
  } else {
    if (tapValueEl) tapValueEl.textContent = "…";
    if (tapMetaEl) tapMetaEl.textContent = copy.tapKeepGoing || "Keep tapping steadily on the beat...";
  }
}

tapBtn?.addEventListener("click", registerTap);
tapResetBtn?.addEventListener("click", () => {
  tapTimes = [];
  if (tapValueEl) tapValueEl.textContent = "—";
  if (tapMetaEl) tapMetaEl.textContent = copy.tapHint || "Click the button or press Spacebar in rhythm.";
});
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    registerTap();
  }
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

sendEvent("bpmfinder_page_open");
