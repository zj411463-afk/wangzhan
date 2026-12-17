// Browser-local Sound Test (Web Audio API)
// Safety rules: low default volume (25%), user-initiated only, auto-stop on tab hidden, soft gain ramps.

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

let audioCtx = null;
let masterGain = null;
let activeNodes = [];
let activeTimers = [];
let currentMode = null;

const statusEl = document.getElementById("soundStatus");
const volumeInput = document.getElementById("masterVolume");
const volumeOut = document.getElementById("masterVolumeOut");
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

const syncBtn = document.getElementById("testSync");
const syncBox = document.getElementById("syncIndicator");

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
  // Cap maximum output gain at 0.55 to prevent harsh clipping
  return Math.max(0.01, Math.min(0.55, (pct / 100) * 0.55));
}

function setStatus(text, state = "") {
  if (!statusEl) return;
  statusEl.textContent = text;
  if (state) statusEl.dataset.state = state;
  else delete statusEl.dataset.state;
}

function clearActiveButtons() {
  [leftBtn, rightBtn, stereoBtn, toneBtn, syncBtn].forEach((b) => {
    b?.classList.remove("active");
    b?.setAttribute("aria-pressed", "false");
  });
  syncBox?.classList.remove("pulse");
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
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(1, now + 0.03);
  env.gain.setValueAtTime(1, now + duration - 0.05);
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
  playPannedBurst(-1, 392, 0.85);
  setStatus(copy.playingLeft || "Playing test tone on the LEFT channel.", "ok");
  sendEvent("soundtest_started");
  activeTimers.push(setTimeout(() => { if (currentMode === "left") stopAll(copy.ready || "Stopped."); }, 900));
});

rightBtn?.addEventListener("click", () => {
  stopAll();
  currentMode = "right";
  rightBtn.classList.add("active");
  rightBtn.setAttribute("aria-pressed", "true");
  playPannedBurst(1, 523.25, 0.85);
  setStatus(copy.playingRight || "Playing test tone on the RIGHT channel.", "ok");
  sendEvent("soundtest_started");
  activeTimers.push(setTimeout(() => { if (currentMode === "right") stopAll(copy.ready || "Stopped."); }, 900));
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
    playPannedBurst(pan, freq, 0.55);
    setStatus(pan < 0 ? (copy.playingLeft || "Left channel") : (copy.playingRight || "Right channel"), "ok");
    step++;
  };
  runStep();
  activeTimers.push(setInterval(runStep, 850));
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
  // Attenuate high frequencies slightly for ear comfort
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
  if (currentMode === "tone") {
    toneOsc = null;
    tonePanner = null;
    stopAll(copy.stopped || "Audio stopped.");
  } else {
    startContinuousTone();
  }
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

// Audio-Visual Sync Reference Check
syncBtn?.addEventListener("click", () => {
  if (currentMode === "sync") { stopAll(copy.stopped || "Audio stopped."); return; }
  stopAll();
  currentMode = "sync";
  syncBtn.classList.add("active");
  syncBtn.setAttribute("aria-pressed", "true");
  sendEvent("soundtest_started");
  setStatus(copy.playingSync || "Audio-visual pulse running. Watch the bar and listen for alignment.", "ok");

  const pulse = () => {
    playPannedBurst(0, 660, 0.07);
    syncBox?.classList.add("pulse");
    activeTimers.push(setTimeout(() => syncBox?.classList.remove("pulse"), 90));
  };
  pulse();
  activeTimers.push(setInterval(pulse, 1000));
});

stopAllBtn?.addEventListener("click", () => {
  toneOsc = null;
  tonePanner = null;
  stopAll(copy.stopped || "Audio stopped.");
});

// Auto-stop when tab is hidden for safety
document.addEventListener("visibilitychange", () => {
  if (document.hidden && currentMode) {
    toneOsc = null;
    tonePanner = null;
    stopAll(copy.stoppedHidden || "Audio stopped automatically because the tab was hidden.");
  }
});

sendEvent("soundtest_page_open");
