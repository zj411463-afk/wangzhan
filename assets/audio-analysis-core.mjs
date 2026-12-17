// Pure browser-local audio analysis core (zero external dependencies)
// Key detection: Goertzel 12-pitch-class chromagram + Krumhansl-Schmuckler profiles
// BPM detection: Onset energy flux envelope + autocorrelation peak picking

export const NOTE_NAMES = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

// Camelot wheel codes indexed by tonic 0..11 (C..B)
const CAMELOT_MAJOR = ["8B", "3B", "10B", "5B", "12B", "7B", "2B", "9B", "4B", "11B", "6B", "1B"];
const CAMELOT_MINOR = ["5A", "12A", "7A", "2A", "9A", "4A", "11A", "6A", "1A", "8A", "3A", "10A"];

// Krumhansl-Schmuckler key profiles
const MAJOR_PROFILE = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR_PROFILE = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function pearsonCorrelation(a, b) {
  const n = a.length;
  let sumA = 0, sumB = 0;
  for (let i = 0; i < n; i++) { sumA += a[i]; sumB += b[i]; }
  const meanA = sumA / n;
  const meanB = sumB / n;
  let num = 0, denA = 0, denB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const den = Math.sqrt(denA * denB);
  return den > 1e-12 ? num / den : 0;
}

function goertzelPower(frame, targetFreq, sampleRate) {
  const n = frame.length;
  const k = Math.round((n * targetFreq) / sampleRate);
  const omega = (2 * Math.PI * k) / n;
  const coeff = 2 * Math.cos(omega);
  let s0 = 0, s1 = 0, s2 = 0;
  for (let i = 0; i < n; i++) {
    s0 = frame[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  return Math.max(0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
}

/**
 * Mix down AudioBuffer channels into a mono Float32Array slice (up to maxSeconds from middle)
 */
export function extractMonoSlice(channels, sampleRate, maxSeconds = 60) {
  const totalSamples = channels[0].length;
  const maxSamples = Math.min(totalSamples, Math.floor(sampleRate * maxSeconds));
  const start = totalSamples > maxSamples ? Math.floor((totalSamples - maxSamples) / 2) : 0;
  const mono = new Float32Array(maxSamples);
  const count = channels.length;
  for (let i = 0; i < maxSamples; i++) {
    let sum = 0;
    for (let c = 0; c < count; c++) sum += channels[c][start + i];
    mono[i] = sum / count;
  }
  return mono;
}

/**
 * Detect musical key from mono PCM samples.
 */
export function detectKeyFromPCM(samples, sampleRate) {
  if (!samples || samples.length < 2048 || !sampleRate) {
    throw new Error("Audio is too short for key estimation.");
  }

  // Downsample to ~11025 Hz for fast accurate pitch-class analysis
  const factor = Math.max(1, Math.round(sampleRate / 11025));
  const dsRate = sampleRate / factor;
  const dsLen = Math.floor(samples.length / factor);
  const ds = new Float32Array(dsLen);
  for (let i = 0; i < dsLen; i++) ds[i] = samples[i * factor];

  // Check for near-silence
  let rmsSum = 0;
  for (let i = 0; i < dsLen; i++) rmsSum += ds[i] * ds[i];
  const rms = Math.sqrt(rmsSum / dsLen);
  if (rms < 1e-4) {
    throw new Error("Audio signal is silent or too quiet to estimate key.");
  }

  const frameSize = 2048;
  const hopSize = 1024;
  const maxFrames = 260;
  const totalFrames = Math.max(1, Math.floor((dsLen - frameSize) / hopSize));
  const stepFrames = Math.max(1, Math.floor(totalFrames / maxFrames));

  // Hann window
  const hann = new Float32Array(frameSize);
  for (let i = 0; i < frameSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (frameSize - 1)));
  }

  // Frequencies for octaves 2..5 (MIDI 36..83, ~65Hz..988Hz)
  const pitchFreqs = Array.from({ length: 12 }, (_, pc) => {
    const freqs = [];
    for (let oct = 2; oct <= 5; oct++) {
      const midi = (oct + 1) * 12 + pc; // C2 = 36
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      if (freq < dsRate * 0.45) freqs.push(freq);
    }
    return freqs;
  });

  const chroma = new Float64Array(12);
  const frame = new Float32Array(frameSize);

  for (let f = 0; f < totalFrames; f += stepFrames) {
    const offset = f * hopSize;
    if (offset + frameSize > dsLen) break;
    let frameEnergy = 0;
    for (let i = 0; i < frameSize; i++) {
      const v = ds[offset + i] * hann[i];
      frame[i] = v;
      frameEnergy += v * v;
    }
    if (frameEnergy < 1e-6) continue;
    for (let pc = 0; pc < 12; pc++) {
      let pcEnergy = 0;
      for (const freq of pitchFreqs[pc]) {
        pcEnergy += Math.sqrt(goertzelPower(frame, freq, dsRate));
      }
      chroma[pc] += pcEnergy;
    }
  }

  let maxChroma = 0;
  for (let pc = 0; pc < 12; pc++) if (chroma[pc] > maxChroma) maxChroma = chroma[pc];
  const normChroma = Array.from(chroma, (v) => (maxChroma > 0 ? Number((v / maxChroma).toFixed(3)) : 0));

  const candidates = [];
  for (let tonic = 0; tonic < 12; tonic++) {
    const rotated = Array.from({ length: 12 }, (_, i) => normChroma[(tonic + i) % 12]);
    candidates.push({
      tonic,
      note: NOTE_NAMES[tonic],
      mode: "Major",
      key: `${NOTE_NAMES[tonic]} Major`,
      camelot: CAMELOT_MAJOR[tonic],
      score: pearsonCorrelation(rotated, MAJOR_PROFILE)
    });
    candidates.push({
      tonic,
      note: NOTE_NAMES[tonic],
      mode: "Minor",
      key: `${NOTE_NAMES[tonic]} Minor`,
      camelot: CAMELOT_MINOR[tonic],
      score: pearsonCorrelation(rotated, MINOR_PROFILE)
    });
  }

  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  const second = candidates[1];
  const margin = Math.max(0, best.score - second.score);

  // Relative key (e.g., C Major <-> A Minor)
  const relativeTonic = best.mode === "Major" ? (best.tonic + 9) % 12 : (best.tonic + 3) % 12;
  const relativeMode = best.mode === "Major" ? "Minor" : "Major";
  const relativeKey = `${NOTE_NAMES[relativeTonic]} ${relativeMode}`;
  const relativeCamelot = relativeMode === "Major" ? CAMELOT_MAJOR[relativeTonic] : CAMELOT_MINOR[relativeTonic];

  let confidenceLevel = "low";
  if (best.score >= 0.72 && margin >= 0.06) confidenceLevel = "high";
  else if (best.score >= 0.5) confidenceLevel = "medium";

  const confidencePercent = Math.round(Math.max(15, Math.min(98, (best.score * 0.75 + Math.min(margin * 2.5, 0.25)) * 100)));

  return {
    key: best.key,
    note: best.note,
    mode: best.mode,
    camelot: best.camelot,
    relativeKey,
    relativeCamelot,
    confidenceLevel,
    confidencePercent,
    score: Number(best.score.toFixed(3)),
    alternatives: candidates.slice(1, 4).map((c) => ({
      key: c.key,
      camelot: c.camelot,
      score: Number(c.score.toFixed(3))
    })),
    chroma: normChroma
  };
}

/**
 * Detect tempo (BPM) from mono PCM samples via onset envelope + autocorrelation.
 */
export function detectBpmFromPCM(samples, sampleRate) {
  if (!samples || samples.length < sampleRate * 2 || !sampleRate) {
    throw new Error("Audio should be at least 2 seconds long for BPM estimation.");
  }

  const hopSize = Math.max(256, Math.round(sampleRate / 86.1328)); // ~11.6ms per envelope frame (~86.13 Hz)
  const frameSize = hopSize * 2;
  const numFrames = Math.floor((samples.length - frameSize) / hopSize);
  if (numFrames < 80) {
    throw new Error("Audio is too short to find a steady beat.");
  }

  // Compute short-time RMS energy
  const energies = new Float32Array(numFrames);
  let totalEnergy = 0;
  for (let f = 0; f < numFrames; f++) {
    const start = f * hopSize;
    let sum = 0;
    for (let i = 0; i < frameSize; i++) {
      const s = samples[start + i];
      sum += s * s;
    }
    energies[f] = Math.sqrt(sum / frameSize);
    totalEnergy += energies[f];
  }
  if (totalEnergy / numFrames < 1e-4) {
    throw new Error("Audio signal is silent or too quiet to estimate BPM.");
  }

  // Half-wave rectified onset strength (positive energy flux)
  const onset = new Float32Array(numFrames);
  let meanOnset = 0;
  for (let f = 1; f < numFrames; f++) {
    const diff = energies[f] - energies[f - 1];
    onset[f] = diff > 0 ? diff : 0;
    meanOnset += onset[f];
  }
  meanOnset /= numFrames;
  for (let f = 0; f < numFrames; f++) onset[f] = Math.max(0, onset[f] - meanOnset * 0.6);

  const envRate = sampleRate / hopSize;
  const minBpm = 58;
  const maxBpm = 198;
  const minLag = Math.max(1, Math.floor((60 * envRate) / maxBpm));
  const maxLag = Math.min(Math.floor(numFrames / 2), Math.ceil((60 * envRate) / minBpm));

  // Autocorrelation over candidate lags with gentle perceptual prior around 115 BPM
  const scores = new Float64Array(maxLag + 1);
  let maxScore = 0;
  let bestLag = minLag;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    const limit = numFrames - lag;
    for (let i = 0; i < limit; i++) corr += onset[i] * onset[i + lag];
    corr /= limit;

    // Reinforce harmonic consistency (2x lag)
    const doubleLag = lag * 2;
    if (doubleLag < numFrames / 2) {
      let hCorr = 0;
      const hLimit = numFrames - doubleLag;
      for (let i = 0; i < hLimit; i++) hCorr += onset[i] * onset[i + doubleLag];
      corr += 0.35 * (hCorr / hLimit);
    }

    const bpmAtLag = (60 * envRate) / lag;
    // Slight preference for typical musical tempo band (85..155 BPM)
    const logDist = Math.log2(bpmAtLag / 118);
    const prior = Math.exp(-0.5 * (logDist / 0.85) * (logDist / 0.85));
    const weighted = corr * (0.75 + 0.25 * prior);
    scores[lag] = weighted;
    if (weighted > maxScore) {
      maxScore = weighted;
      bestLag = lag;
    }
  }

  // Parabolic interpolation around bestLag for sub-frame BPM precision
  let refinedLag = bestLag;
  if (bestLag > minLag && bestLag < maxLag) {
    const y0 = scores[bestLag - 1];
    const y1 = scores[bestLag];
    const y2 = scores[bestLag + 1];
    const denom = y0 - 2 * y1 + y2;
    if (Math.abs(denom) > 1e-12) {
      const delta = 0.5 * (y0 - y2) / denom;
      if (Math.abs(delta) < 1) refinedLag = bestLag + delta;
    }
  }

  const rawBpm = (60 * envRate) / refinedLag;
  const bpm = Math.round(rawBpm * 10) / 10;
  const roundedBpm = Math.round(rawBpm);

  // Estimate confidence from peak-to-median autocorrelation ratio
  const validScores = [];
  for (let lag = minLag; lag <= maxLag; lag++) validScores.push(scores[lag]);
  validScores.sort((a, b) => a - b);
  const medianScore = validScores[Math.floor(validScores.length / 2)] || 1e-9;
  const ratio = maxScore / Math.max(medianScore, 1e-9);

  let confidenceLevel = "low";
  if (ratio >= 2.2) confidenceLevel = "high";
  else if (ratio >= 1.45) confidenceLevel = "medium";
  const confidencePercent = Math.round(Math.max(20, Math.min(97, (1 - 1 / Math.max(1.2, ratio)) * 115)));

  return {
    bpm,
    roundedBpm,
    halfTime: Math.round((rawBpm / 2) * 10) / 10,
    doubleTime: Math.round((rawBpm * 2) * 10) / 10,
    confidenceLevel,
    confidencePercent
  };
}

/**
 * Compute Tap Tempo from an array of timestamps in milliseconds.
 */
export function calculateTapTempo(timestamps, resetGapMs = 2500) {
  if (!timestamps || timestamps.length < 2) {
    return { bpm: null, roundedBpm: null, taps: timestamps ? timestamps.length : 0, halfTime: null, doubleTime: null };
  }
  const intervals = [];
  for (let i = 1; i < timestamps.length; i++) {
    const dt = timestamps[i] - timestamps[i - 1];
    if (dt > 120 && dt < resetGapMs) intervals.push(dt);
  }
  if (!intervals.length) {
    return { bpm: null, roundedBpm: null, taps: 1, halfTime: null, doubleTime: null };
  }
  // Use last 8 intervals for responsive rolling average
  const recent = intervals.slice(-8);
  const avgMs = recent.reduce((a, b) => a + b, 0) / recent.length;
  const rawBpm = 60000 / avgMs;
  return {
    bpm: Math.round(rawBpm * 10) / 10,
    roundedBpm: Math.round(rawBpm),
    taps: timestamps.length,
    halfTime: Math.round((rawBpm / 2) * 10) / 10,
    doubleTime: Math.round((rawBpm * 2) * 10) / 10
  };
}
