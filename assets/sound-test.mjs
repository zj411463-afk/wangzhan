// Browser-local Sound Test (Web Audio API) — Pro Dark Neon Studio Edition
// Safety rules: low default volume (25%), user-initiated only, auto-stop on tab hidden, soft gain ramps.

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

let audioCtx = null;
let masterGain = null;
let activeNodes = [];
let activeTimers = [];
let currentMode = null;
let syncOffsetMs = 0;

const statusEl = document.getElementById("soundStatus");
const volumeInput = document.getElementById("masterVolume");
const volumeOut = document.getElementById("masterVolumeOut");
const autoCheckBtn = document.getElementById("autoCheckSound");
const stopAllBtn = document.getElementById("stopAllSound");

const leftBtn = document.getElementById("testLeft");
const rightBtn = document.getElementById("testRight");
const stereoBtn = document.getElementById("testStereo");
const balanceInput = document.getElementById("balanceSlider");
const balanceOut = document.getElementById("balanceOut");

const freqInput = document.getElementById("freqSlider");
const freqOut = document.getElementById("freqOut");
const toneBtn = document.getElementById("testTone");
const presetBtns = document.querySelectorAll("[data-freq]");
const oscCanvas = document.getElementById("oscCanvas");

const syncBtn = document.getElementById("testSync");
const syncCanvas = document.getElementById("syncCanvas");
const syncOffsetInput = document.getElementById("syncOffsetSlider");
const syncOffsetOut = document.getElementById("syncOffsetOut");
const heroCanvas = document.getElementById("heroWaveCanvas");

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = getSafeGain();
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function getSafeGain() {
  const pct = Number(volumeInput?.value ?? 25);
  return Math.max(0.01, Math.min(0.55, (pct / 100) * 0.55));
}

function setStatus(text, state = "") {
  if (!statusEl) return;
  statusEl.textContent = text;
  if (state) statusEl.dataset.state = state;
  else delete statusEl.dataset.state;
}

function clearActiveButtons() {
  [leftBtn, rightBtn, stereoBtn, toneBtn, syncBtn, autoCheckBtn].forEach((b) => {
    b?.classList.remove("active");
    b?.setAttribute("aria-pressed", "false");
  });
}

function stopAll(reason) {
  for (const id of activeTimers) { clearTimeout(id); clearInterval(id); }
  activeTimers = [];
  for (const node of activeNodes) {
    try { node.stop?.(); } catch {}
    try { node.disconnect?.(); } catch {}
  }
  activeNodes = [];
  currentMode = null;
  clearActiveButtons();
  if (reason) setStatus(reason, "");
}

function playPannedBurst(panValue, freq = 440, duration = 0.7) {
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  const panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  const comfortScale = freq > 4000 ? 0.45 : freq > 2000 ? 0.7 : 1;
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(comfortScale, now + 0.03);
  env.gain.setValueAtTime(comfortScale, now + Math.max(0.05, duration - 0.05));
  env.gain.linearRampToValueAtTime(0.0001, now + duration);

  osc.connect(env);
  if (panner) {
    panner.pan.setValueAtTime(panValue, now);
    env.connect(panner);
    panner.connect(masterGain);
    activeNodes.push(panner);
  } else {
    env.connect(masterGain);
  }
  osc.start(now);
  osc.stop(now + duration + 0.02);
  activeNodes.push(osc, env);
}

leftBtn?.addEventListener("click", () => {
  stopAll();
  currentMode = "left";
  leftBtn.classList.add("active");
  leftBtn.setAttribute("aria-pressed", "true");
  playPannedBurst(-1, 392, 0.9);
  setStatus(copy.playingLeft || "Playing test tone on the LEFT channel.", "ok");
  sendEvent("soundtest_started");
  activeTimers.push(setTimeout(() => { if (currentMode === "left") stopAll(copy.ready || "Stopped."); }, 950));
});

rightBtn?.addEventListener("click", () => {
  stopAll();
  currentMode = "right";
  rightBtn.classList.add("active");
  rightBtn.setAttribute("aria-pressed", "true");
  playPannedBurst(1, 523.25, 0.9);
  setStatus(copy.playingRight || "Playing test tone on the RIGHT channel.", "ok");
  sendEvent("soundtest_started");
  activeTimers.push(setTimeout(() => { if (currentMode === "right") stopAll(copy.ready || "Stopped."); }, 950));
});

stereoBtn?.addEventListener("click", () => {
  if (currentMode === "stereo") { stopAll(copy.stopped || "Audio stopped."); return; }
  stopAll();
  currentMode = "stereo";
  stereoBtn.classList.add("active");
  stereoBtn.setAttribute("aria-pressed", "true");
  sendEvent("soundtest_started");
  let step = 0;
  const runStep = () => {
    const pan = step % 2 === 0 ? -1 : 1;
    const freq = step % 2 === 0 ? 392 : 523.25;
    leftBtn?.classList.toggle("active", pan < 0);
    rightBtn?.classList.toggle("active", pan > 0);
    playPannedBurst(pan, freq, 0.55);
    setStatus(pan < 0 ? (copy.playingLeft || "Left channel") : (copy.playingRight || "Right channel"), "ok");
    step++;
  };
  runStep();
  activeTimers.push(setInterval(runStep, 850));
});

// 1-Click Quick Auto Check (Left -> Right -> Bass -> Mid -> Treble)
autoCheckBtn?.addEventListener("click", () => {
  if (currentMode === "auto") { stopAll(copy.stopped || "Audio stopped."); return; }
  stopAll();
  currentMode = "auto";
  autoCheckBtn.classList.add("active");
  autoCheckBtn.setAttribute("aria-pressed", "true");
  sendEvent("soundtest_started");

  const sequence = [
    { delay: 0,    pan: -1, freq: 392,  dur: 0.9, label: copy.playingLeft || "1/5: Left channel (392 Hz)", side: "left" },
    { delay: 1100, pan: 1,  freq: 523,  dur: 0.9, label: copy.playingRight || "2/5: Right channel (523 Hz)", side: "right" },
    { delay: 2200, pan: 0,  freq: 100,  dur: 1.0, label: `${copy.playingTone || "Tone"}: 100 Hz (Bass)`, side: "both" },
    { delay: 3400, pan: 0,  freq: 1000, dur: 1.0, label: `${copy.playingTone || "Tone"}: 1000 Hz (Vocal)`, side: "both" },
    { delay: 4600, pan: 0,  freq: 6000, dur: 0.9, label: `${copy.playingTone || "Tone"}: 6000 Hz (Treble)`, side: "both" }
  ];

  for (const s of sequence) {
    activeTimers.push(setTimeout(() => {
      if (currentMode !== "auto") return;
      leftBtn?.classList.toggle("active", s.side === "left" || s.side === "both");
      rightBtn?.classList.toggle("active", s.side === "right" || s.side === "both");
      if (s.side === "both") {
        if (freqInput) freqInput.value = String(s.freq);
        if (freqOut) freqOut.textContent = `${s.freq} Hz`;
      }
      playPannedBurst(s.pan, s.freq, s.dur);
      setStatus(s.label, "ok");
    }, s.delay));
  }
  activeTimers.push(setTimeout(() => {
    if (currentMode === "auto") {
      if (freqInput) freqInput.value = "440";
      if (freqOut) freqOut.textContent = "440 Hz";
      stopAll(copy.autoDone || "Quick check finished.");
    }
  }, 5700));
});

let toneOsc = null;
let tonePanner = null;

function startContinuousTone() {
  stopAll();
  ensureAudio();
  currentMode = "tone";
  toneBtn?.classList.add("active");
  toneBtn?.setAttribute("aria-pressed", "true");
  sendEvent("soundtest_started");

  const now = audioCtx.currentTime;
  const freq = Number(freqInput?.value || 440);
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  const panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);
  const comfortScale = freq > 4000 ? 0.45 : freq > 2000 ? 0.7 : 1;
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(comfortScale, now + 0.05);

  osc.connect(env);
  if (panner) {
    panner.pan.setValueAtTime(Number(balanceInput?.value || 0), now);
    env.connect(panner);
    panner.connect(masterGain);
    tonePanner = panner;
    activeNodes.push(panner);
  } else {
    env.connect(masterGain);
  }
  osc.start(now);
  toneOsc = osc;
  activeNodes.push(osc, env);
  setStatus(`${copy.playingTone || "Playing sine tone"}: ${freq} Hz`, "ok");
}

toneBtn?.addEventListener("click", () => {
  if (currentMode === "tone") { toneOsc = null; tonePanner = null; stopAll(copy.stopped || "Audio stopped."); }
  else startContinuousTone();
});

freqInput?.addEventListener("input", () => {
  const freq = Number(freqInput.value);
  if (freqOut) freqOut.textContent = `${freq} Hz`;
  if (currentMode === "tone" && toneOsc && audioCtx) {
    toneOsc.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.02);
    setStatus(`${copy.playingTone || "Playing sine tone"}: ${freq} Hz`, "ok");
  }
});

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = Number(btn.dataset.freq);
    if (freqInput) freqInput.value = String(f);
    if (freqOut) freqOut.textContent = `${f} Hz`;
    startContinuousTone();
  });
});

balanceInput?.addEventListener("input", () => {
  const val = Number(balanceInput.value);
  const label = val < -0.05 ? `L ${Math.round(Math.abs(val) * 100)}%` : val > 0.05 ? `R ${Math.round(val * 100)}%` : (copy.center || "Center");
  if (balanceOut) balanceOut.textContent = label;
  if (tonePanner && audioCtx) tonePanner.pan.setTargetAtTime(val, audioCtx.currentTime, 0.02);
});

volumeInput?.addEventListener("input", () => {
  if (volumeOut) volumeOut.textContent = `${volumeInput.value}%`;
  if (masterGain && audioCtx) masterGain.gain.setTargetAtTime(getSafeGain(), audioCtx.currentTime, 0.02);
});

syncOffsetInput?.addEventListener("input", () => {
  syncOffsetMs = Number(syncOffsetInput.value);
  if (syncOffsetOut) syncOffsetOut.textContent = `${syncOffsetMs > 0 ? "+" : ""}${syncOffsetMs} ms`;
});

let lastSyncPulseAt = 0;
syncBtn?.addEventListener("click", () => {
  if (currentMode === "sync") { stopAll(copy.stopped || "Audio stopped."); return; }
  stopAll();
  currentMode = "sync";
  syncBtn.classList.add("active");
  syncBtn.setAttribute("aria-pressed", "true");
  sendEvent("soundtest_started");
  setStatus(copy.playingSync || "Audio-visual pulse running. Align the visual flash with the click.", "ok");

  const pulse = () => {
    lastSyncPulseAt = performance.now();
    const audioDelay = Math.max(0, syncOffsetMs);
    activeTimers.push(setTimeout(() => {
      if (currentMode === "sync") playPannedBurst(0, 660, 0.065);
    }, audioDelay));
  };
  pulse();
  activeTimers.push(setInterval(pulse, 1000));
});

stopAllBtn?.addEventListener("click", () => {
  toneOsc = null;
  tonePanner = null;
  stopAll(copy.stopped || "Audio stopped.");
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && currentMode) {
    toneOsc = null;
    tonePanner = null;
    stopAll(copy.stoppedHidden || "Audio stopped automatically because the tab was hidden.");
  }
});

// Live Oscilloscope + Sync Sweep Canvas Animation
let animPhase = 0;
function renderVisualizers() {
  if (document.hidden) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) animPhase += 0.045;

  if (heroCanvas) {
    const w = heroCanvas.width = Math.max(300, heroCanvas.clientWidth * 2);
    const h = heroCanvas.height = Math.max(80, heroCanvas.clientHeight * 2);
    const ctx = heroCanvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const boost = currentMode ? 1.35 : 0.85;
    const layers = [
      { amp: h * 0.26 * boost, freq: 0.011, speed: 1, color: "rgba(139, 92, 246, 0.8)", lw: 3.5 },
      { amp: h * 0.19 * boost, freq: 0.016, speed: -1.3, color: "rgba(20, 184, 166, 0.7)", lw: 2.5 }
    ];
    for (const l of layers) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 5) {
        const y = h * 0.5 + Math.sin(x * l.freq + animPhase * l.speed) * l.amp * Math.sin((x / w) * Math.PI);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = l.color;
      ctx.lineWidth = l.lw;
      ctx.stroke();
    }
  }

  if (oscCanvas) {
    const w = oscCanvas.width = Math.max(260, oscCanvas.clientWidth * 2);
    const h = oscCanvas.height = Math.max(80, oscCanvas.clientHeight * 2);
    const ctx = oscCanvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const freq = Number(freqInput?.value || 440);
    const norm = (Math.log10(Math.max(40, freq)) - Math.log10(40)) / (Math.log10(14000) - Math.log10(40));
    const cycles = 2 + norm * 24;
    const ampScale = currentMode === "tone" || currentMode === "auto" ? 0.36 : 0.22;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const y = h * 0.5 + Math.sin((x / w) * Math.PI * 2 * cycles + animPhase * 2.2) * (h * ampScale);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#8b5cf6");
    grad.addColorStop(0.5, "#14b8a6");
    grad.addColorStop(1, "#c084fc");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  if (syncCanvas) {
    const w = syncCanvas.width = Math.max(260, syncCanvas.clientWidth * 2);
    const h = syncCanvas.height = Math.max(60, syncCanvas.clientHeight * 2);
    const ctx = syncCanvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const centerX = w * 0.5;
    ctx.strokeStyle = "rgba(166, 159, 209, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(centerX, 0); ctx.lineTo(centerX, h); ctx.stroke();

    const now = performance.now();
    const visualDelay = Math.max(0, -syncOffsetMs);
    const elapsed = currentMode === "sync" ? ((now - lastSyncPulseAt - visualDelay + 1000) % 1000) : 500;
    const flash = currentMode === "sync" && elapsed < 110;
    const progress = elapsed / 1000;
    const dotX = w * 0.1 + progress * (w * 0.8);

    if (flash) {
      ctx.fillStyle = "rgba(20, 184, 166, 0.28)";
      ctx.fillRect(0, 0, w, h);
    }
    ctx.beginPath();
    ctx.arc(currentMode === "sync" ? dotX : centerX, h * 0.5, flash ? 16 : 10, 0, Math.PI * 2);
    ctx.fillStyle = flash ? "#14b8a6" : "#8b5cf6";
    ctx.fill();
  }

  requestAnimationFrame(renderVisualizers);
}
requestAnimationFrame(renderVisualizers);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) requestAnimationFrame(renderVisualizers);
});

sendEvent("soundtest_page_open");
