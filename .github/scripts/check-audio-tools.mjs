import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import worker from "../../_worker.js";
import {
  detectKeyFromPCM, detectBpmFromPCM, calculateTapTempo,
  getCamelotCompatible, renderCamelotWheelSvg, buildAnalysisCsv
} from "../../assets/audio-analysis-core.mjs";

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
  const cMajor = synthesizeChord([261.63, 329.63, 392.0, 523.25]);
  const resC = detectKeyFromPCM(cMajor, 22050);
  assert.equal(resC.key, "C Major");
  assert.equal(resC.camelot, "8B");
  assert.equal(resC.relativeKey, "A Minor");
  assert.equal(resC.chroma.length, 12);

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
  assert.equal(calculateTapTempo([1000]).bpm, null);
});

test("Camelot wheel compatibility, SVG rendering, and batch CSV export work correctly", () => {
  assert.deepEqual(getCamelotCompatible("8A"), ["8A", "7A", "9A", "8B"]);
  assert.deepEqual(getCamelotCompatible("1B"), ["1B", "12B", "2B", "1A"]);
  assert.deepEqual(getCamelotCompatible("12A"), ["12A", "11A", "1A", "12B"]);

  const svg = renderCamelotWheelSvg("8A", "A Minor");
  assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"));
  assert.ok(svg.includes("8A") && svg.includes("12B") && svg.includes("A Minor"));

  const csv = buildAnalysisCsv([
    { name: 'track, "demo".mp3', key: "A Minor", camelot: "8A", compatible: ["8A", "7A"], relativeKey: "C Major", bpm: 124, halfTime: 62, doubleTime: 248, confidencePercent: 92 }
  ]);
  const lines = csv.split("\n");
  assert.equal(lines.length, 2);
  assert.ok(lines[1].startsWith('"track, ""demo"".mp3",A Minor,8A'));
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

test("all 21 dark-neon studio pages have unique IDs, upgraded controls, and safety guards", () => {
  const prefixes = ["", "en/", "ja/", "ko/", "fr/", "de/", "es/"];
  for (const p of prefixes) {
    const keyHtml = readFileSync(`${p}song-key-finder/index.html`, "utf8");
    const bpmHtml = readFileSync(`${p}song-bpm-finder/index.html`, "utf8");
    const sndHtml = readFileSync(`${p}sound-test/index.html`, "utf8");

    for (const [label, html] of [["key", keyHtml], ["bpm", bpmHtml], ["sound", sndHtml]]) {
      assert.ok(html.includes('data-theme="dark"'), `${p}${label} must default to dark neon studio theme`);
      assert.ok(html.includes('id="heroWaveCanvas"') && html.includes('id="heroEqStrip"'), `${p}${label} missing dynamic hero visualizer`);
      const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length, `Duplicate DOM ID in ${p}${label}`);
    }

    assert.match(keyHtml, /id="keyFile"[^>]*multiple/);
    assert.ok(keyHtml.includes('id="keyExportCsv"') && keyHtml.includes('id="keyCamelotWheel"') && keyHtml.includes('id="keyCopyResult"'));
    assert.match(bpmHtml, /id="bpmFile"[^>]*multiple/);
    assert.ok(bpmHtml.includes('id="bpmExportCsv"') && bpmHtml.includes('id="bpmMsValue"') && bpmHtml.includes('id="tapPad"'));
    assert.match(sndHtml, /id="masterVolume"[^>]*value="25"/);
    assert.ok(sndHtml.includes('id="autoCheckSound"') && sndHtml.includes('id="oscCanvas"') && sndHtml.includes('id="syncCanvas"') && sndHtml.includes('id="syncOffsetSlider"'));
  }
  assert.match(readFileSync("assets/sound-test.mjs", "utf8"), /visibilitychange/);
});
