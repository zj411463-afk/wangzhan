import { NOTE_NAMES, extractMonoSlice, detectKeyFromPCM, detectBpmFromPCM } from "./audio-analysis-core.mjs";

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

const fileInput = document.getElementById("keyFile");
const dropzone = document.getElementById("keyDropzone");
const chooseBtn = document.getElementById("keyChoose");
const statusEl = document.getElementById("keyStatus");
const resultsEl = document.getElementById("keyResults");
const mainKeyEl = document.getElementById("keyMainValue");
const camelotEl = document.getElementById("keyCamelotValue");
const confEl = document.getElementById("keyConfValue");
const confSubEl = document.getElementById("keyConfSub");
const relKeyEl = document.getElementById("keyRelativeValue");
const bpmEstEl = document.getElementById("keyBpmValue");
const altsEl = document.getElementById("keyAlts");
const chromaEl = document.getElementById("keyChromaBars");
const audioEl = document.getElementById("keyAudio");
const fileNameEl = document.getElementById("keyFileName");

let objectUrl = null;
let audioCtx = null;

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

async function analyzeFile(file) {
  if (!file) return;
  if (file.size > 60 * 1024 * 1024) {
    setStatus(copy.tooLarge || "File is over 60 MB. Please choose a smaller audio file.", "error");
    return;
  }
  sendEvent("keyfinder_file_ready");
  setStatus(copy.analyzing || "Decoding and analyzing locally in your browser...", "");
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

    const keyRes = detectKeyFromPCM(mono, decoded.sampleRate);
    let bpmText = "—";
    try {
      const bpmRes = detectBpmFromPCM(mono, decoded.sampleRate);
      bpmText = `${bpmRes.roundedBpm} BPM`;
    } catch {}

    if (mainKeyEl) mainKeyEl.textContent = keyRes.key;
    if (camelotEl) camelotEl.textContent = `${copy.camelotLabel || "Camelot"}: ${keyRes.camelot}`;
    const levelLabel = copy[`conf_${keyRes.confidenceLevel}`] || keyRes.confidenceLevel;
    if (confEl) confEl.textContent = `${keyRes.confidencePercent}%`;
    if (confSubEl) confSubEl.textContent = levelLabel;
    if (relKeyEl) relKeyEl.textContent = `${keyRes.relativeKey} (${keyRes.relativeCamelot})`;
    if (bpmEstEl) bpmEstEl.textContent = bpmText;
    if (altsEl) {
      altsEl.textContent = keyRes.alternatives.map((a) => `${a.key} (${a.camelot})`).join(" · ");
    }
    renderChroma(keyRes.chroma, keyRes.note);
    if (resultsEl) resultsEl.hidden = false;
    setStatus(copy.done || "Estimated locally. Review the relative key and confidence below.", "ok");
    sendEvent("keyfinder_analyzed");
  } catch (err) {
    setStatus(copy.decodeError || "Could not decode this file. Try a standard unencrypted MP3 or WAV.", "error");
  }
}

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

sendEvent("keyfinder_page_open");
