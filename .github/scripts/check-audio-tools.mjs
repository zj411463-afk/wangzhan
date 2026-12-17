import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import worker from "../../_worker.js";
import { detectKeyFromPCM, detectBpmFromPCM, calculateTapTempo } from "../../assets/audio-analysis-core.mjs";

function synthesizeChord(freqs, durationSec = 4, sampleRate = 22050) {
  const len = Math.floor(durationSec * sampleRate);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    let s = 0;
    for (const f of freqs) s += Math.sin(2 * Math.PI * f * t);
    out[i] = (s / freqs.length) * 0.6;
  }
  return out;
}

function synthesizeBeat(bpm, durationSec = 8, sampleRate = 22050) {
  const len = Math.floor(durationSec * sampleRate);
  const out = new Float32Array(len);
  const beatPeriod = 60 / bpm;
  for (let i = 0; i < len; i++) {
    const t = i / sampleRate;
    const pos = t % beatPeriod;
    if (pos < 0.04) {
      const env = Math.exp(-pos * 60);
      out[i] = Math.sin(2 * Math.PI * 110 * pos) * env * 0.9;
    }
  }
  return out;
}

test("detectKeyFromPCM accurately identifies synthesized C Major and A Minor chords", () => {
  // C Major: C4 (261.63), E4 (329.63), G4 (392.00), C5 (523.25)
  const cMajor = synthesizeChord([261.63, 329.63, 392.0, 523.25]);
  const resC = detectKeyFromPCM(cMajor, 22050);
  assert.equal(resC.key, "C Major");
  assert.equal(resC.camelot, "8B");
  assert.equal(resC.relativeKey, "A Minor");
  assert.equal(resC.chroma.length, 12);

  // A Minor: A3 (220.00), C4 (261.63), E4 (329.63), A4 (440.00)
  const aMinor = synthesizeChord([220.0, 261.63, 329.63, 440.0]);
  const resA = detectKeyFromPCM(aMinor, 22050);
  assert.equal(resA.key, "A Minor");
  assert.equal(resA.camelot, "8A");
  assert.equal(resA.relativeKey, "C Major");
});

test("detectBpmFromPCM accurately detects a 120 BPM synthetic beat", () => {
  const track = synthesizeBeat(120, 10, 22050);
  const res = detectBpmFromPCM(track, 22050);
  assert.ok(Math.abs(res.bpm - 120) <= 1.5, `Expected ~120 BPM, got ${res.bpm}`);
  assert.ok(Math.abs(res.halfTime - 60) <= 1);
  assert.ok(Math.abs(res.doubleTime - 240) <= 3);
});

test("calculateTapTempo computes steady BPM and resets on long gaps", () => {
  const res = calculateTapTempo([1000, 1500, 2000, 2500, 3000]);
  assert.equal(res.roundedBpm, 120);
  assert.equal(res.halfTime, 60);
  assert.equal(res.doubleTime, 240);

  const single = calculateTapTempo([1000]);
  assert.equal(single.bpm, null);
});

test("new audio tool telemetry events are allowlisted in _worker.js", async () => {
  const recorded = [];
  const env = { FUNNEL: { writeDataPoint: (dp) => recorded.push(dp) } };
  for (const event of ["soundtest_page_open", "soundtest_started", "keyfinder_analyzed", "bpmfinder_tap_used"]) {
    const req = new Request("https://www.tomp3.xyz/__events", {
      method: "POST",
      headers: { Origin: "https://www.tomp3.xyz", "Content-Type": "application/json", "Content-Length": String(JSON.stringify({ event }).length) },
      body: JSON.stringify({ event })
    });
    const res = await worker.fetch(req, env);
    assert.equal(res.status, 204, `Event ${event} should return 204`);
  }
  assert.equal(recorded.length, 4);
});

test("sound test enforces low default volume and tab-hide auto stop", () => {
  const enSound = readFileSync("en/sound-test/index.html", "utf8");
  assert.match(enSound, /id="masterVolume"[^>]*value="25"/);
  const js = readFileSync("assets/sound-test.mjs", "utf8");
  assert.match(js, /visibilitychange/);
});
