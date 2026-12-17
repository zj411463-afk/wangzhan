import { extractMonoSlice, detectBpmFromPCM, detectKeyFromPCM, calculateTapTempo } from "./audio-analysis-core.mjs";

const copy = JSON.parse(document.getElementById("toolCopy")?.textContent || "{}");
const sentEvents = new Set();
function sendEvent(name) {
  if (sentEvents.has(name) || location.protocol === "file:") return;
  sentEvents.add(name);
  fetch("/__events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: name }),
    keepalive: true
  }).catch(() => {});
}

// Theme & language controls
const themeBtn = document.getElementById("toolTheme");
const langSelect = document.getElementById("toolLanguage");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeBtn) themeBtn.setAttribute("aria-pressed", String(theme === "dark"));
  try { localStorage.setItem("sonic-theme", theme); } catch {}
}
try {
  const saved = localStorage.getItem("sonic-theme");
  if (saved === "dark" || saved === "light") applyTheme(saved);
} catch {}
themeBtn?.addEventListener("click", () => {
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
langSelect?.addEventListener("change", () => {
  if (langSelect.value) location.href = langSelect.value;
});

const fileInput = document.getElementById("bpmFile");
const dropzone = document.getElementById("bpmDropzone");
const chooseBtn = document.getElementById("bpmChoose");
const statusEl = document.getElementById("bpmStatus");
const resultsEl = document.getElementById("bpmResults");
const mainBpmEl = document.getElementById("bpmMainValue");
const exactBpmEl = document.getElementById("bpmExactSub");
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

// Tap tempo elements
const tapBtn = document.getElementById("tapPad");
const tapResetBtn = document.getElementById("tapReset");
const tapValueEl = document.getElementById("tapValue");
const tapMetaEl = document.getElementById("tapMeta");

let objectUrl = null;
let audioCtx = null;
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
  if (metroTimer) {
    clearInterval(metroTimer);
    metroTimer = null;
  }
  if (metroBtn) {
    metroBtn.classList.remove("active");
    metroBtn.setAttribute("aria-pressed", "false");
    metroBtn.textContent = copy.metroStart || "Play beat click";
  }
}

function playClick() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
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
  [halfBtn, normalBtn, doubleBtn].forEach((b) => b?.classList.remove("active"));
  if (mode === "half") halfBtn?.classList.add("active");
  else if (mode === "double") doubleBtn?.classList.add("active");
  else normalBtn?.classList.add("active");
  if (metroTimer) {
    stopMetronome();
    startMetronome();
  }
}

function startMetronome() {
  const bpmToUse = activeBpm || calculateTapTempo(tapTimes).bpm;
  if (!bpmToUse || bpmToUse < 30 || bpmToUse > 300) return;
  stopMetronome();
  playClick();
  metroTimer = setInterval(playClick, Math.round(60000 / bpmToUse));
  if (metroBtn) {
    metroBtn.classList.add("active");
    metroBtn.setAttribute("aria-pressed", "true");
    metroBtn.textContent = copy.metroStop || "Stop beat click";
  }
}

metroBtn?.addEventListener("click", () => {
  if (metroTimer) stopMetronome();
  else startMetronome();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMetronome();
});

halfBtn?.addEventListener("click", () => { if (baseBpm) updateActiveBpm(baseBpm / 2, "half"); });
normalBtn?.addEventListener("click", () => { if (baseBpm) updateActiveBpm(baseBpm, "normal"); });
doubleBtn?.addEventListener("click", () => { if (baseBpm) updateActiveBpm(baseBpm * 2, "double"); });

async function analyzeFile(file) {
  if (!file) return;
  if (file.size > 60 * 1024 * 1024) {
    setStatus(copy.tooLarge || "File is over 60 MB. Please choose a smaller audio file.", "error");
    return;
  }
  stopMetronome();
  sendEvent("bpmfinder_file_ready");
  setStatus(copy.analyzing || "Decoding and estimating tempo locally...", "");
  if (fileNameEl) fileNameEl.textContent = file.name;

  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  if (audioEl) audioEl.src = objectUrl;

  try {
    const arrayBuffer = await file.arrayBuffer();
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
    const channels = [];
    for (let c = 0; c < decoded.numberOfChannels; c++) channels.push(decoded.getChannelData(c));
    const mono = extractMonoSlice(channels, decoded.sampleRate, 60);

    const bpmRes = detectBpmFromPCM(mono, decoded.sampleRate);
    baseBpm = bpmRes.bpm;
    updateActiveBpm(bpmRes.bpm, "normal");
    if (halfBpmEl) halfBpmEl.textContent = `${bpmRes.halfTime} BPM`;
    if (doubleBpmEl) doubleBpmEl.textContent = `${bpmRes.doubleTime} BPM`;
    const levelLabel = copy[`conf_${bpmRes.confidenceLevel}`] || bpmRes.confidenceLevel;
    if (confSubEl) confSubEl.textContent = `${bpmRes.confidencePercent}% · ${levelLabel}`;

    let keyText = "—";
    try {
      const keyRes = detectKeyFromPCM(mono, decoded.sampleRate);
      keyText = `${keyRes.key} (${keyRes.camelot})`;
    } catch {}
    if (keyEstEl) keyEstEl.textContent = keyText;
    if (resultsEl) resultsEl.hidden = false;
    setStatus(copy.done || "Tempo estimated locally. Use Half/Double time if needed.", "ok");
    sendEvent("bpmfinder_analyzed");
  } catch {
    setStatus(copy.decodeError || "Could not decode this file. Try a standard unencrypted MP3 or WAV.", "error");
  }
}

// Tap Tempo interaction
function registerTap() {
  const now = performance.now();
  if (tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2500) {
    tapTimes = [];
  }
  tapTimes.push(now);
  tapBtn?.classList.add("flash");
  setTimeout(() => tapBtn?.classList.remove("flash"), 80);
  const res = calculateTapTempo(tapTimes);
  if (res.bpm) {
    if (tapValueEl) tapValueEl.textContent = `${res.roundedBpm} BPM`;
    if (tapMetaEl) tapMetaEl.textContent = `${res.bpm} BPM · ½× ${res.halfTime} · 2× ${res.doubleTime} (${res.taps} ${copy.tapsLabel || "taps"})`;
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
dropzone?.addEventListener("click", (e) => {
  if (e.target === chooseBtn || chooseBtn?.contains(e.target)) return;
  fileInput?.click();
});
fileInput?.addEventListener("change", () => {
  if (fileInput.files?.[0]) analyzeFile(fileInput.files[0]);
});
dropzone?.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("dragover");
});
dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone?.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  const file = e.dataTransfer?.files?.[0];
  if (file) analyzeFile(file);
});

sendEvent("bpmfinder_page_open");
