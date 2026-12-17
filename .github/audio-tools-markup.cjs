const fs = require("node:fs");
const { navLabels, commonUi, soundtest, keyfinder, bpmfinder } = require("./audio-tools-pages.cjs");
const icons = { ...require("./splitter-icons.cjs"), ...require("./reverser-icons.cjs") };

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const icon = (name) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name].map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).map(([k, val]) => `${k}="${esc(val)}"`).join(" ")}></${tag}>`).join("")}</svg>`;

const origin = "https://www.tomp3.xyz";
const published = "2026-12-17";
const shareImage = fs.readFileSync("assets/audio-selection.png");
const shareW = shareImage.readUInt32BE(16);
const shareH = shareImage.readUInt32BE(20);

const TOOL_MAP = {
  soundtest: { data: soundtest, script: "/assets/sound-test.mjs", contextTarget: "keyfinder", related: ["keyfinder", "bpmfinder", "reverser", "splitter"] },
  keyfinder: { data: keyfinder, script: "/assets/song-key-finder.mjs", contextTarget: "bpmfinder", related: ["bpmfinder", "soundtest", "reverser", "splitter"] },
  bpmfinder: { data: bpmfinder, script: "/assets/song-bpm-finder.mjs", contextTarget: "keyfinder", related: ["keyfinder", "soundtest", "reverser", "splitter"] }
};

function renderHeroEqBars() {
  const heights = [40, 72, 95, 58, 86, 100, 68, 48, 88, 92, 62, 78, 96, 70, 52, 85, 74, 56];
  return `<div class="hero-eq-box" aria-hidden="true">
    <canvas id="heroWaveCanvas" class="hero-wave-canvas" width="480" height="120"></canvas>
    <div id="heroEqStrip" class="eq-strip">${heights.map((h, i) => `<span class="eq-bar" style="height:${h}%;animation-delay:${((i * 0.055) % 0.6).toFixed(2)}s"></span>`).join("")}</div>
  </div>`;
}

function renderWorkbench(key, data, ui, locale, sitePath, nav) {
  if (key === "soundtest") {
    const u = data.ui;
    return `<section class="workbench" id="soundWorkbench" aria-label="${esc(data.title)}">
  <div class="volume-bar">
    <div class="volume-control">
      <label for="masterVolume"><strong>${esc(u.volLabel)}</strong></label>
      <input id="masterVolume" type="range" min="5" max="100" step="1" value="25">
      <output id="masterVolumeOut" class="mono tabular" for="masterVolume">25%</output>
    </div>
    <div class="btn-row">
      <button id="autoCheckSound" class="btn primary" type="button" aria-pressed="false">${esc(ui.autoCheck)}</button>
      <button id="stopAllSound" class="btn danger" type="button">${esc(u.stopAll)}</button>
    </div>
  </div>
  <p id="soundStatus" class="status-bar" role="status" aria-live="polite">${esc(ui.ready)}</p>
  <div class="sound-grid">
    <div class="sound-panel">
      <h2>${esc(u.lrTitle)}</h2>
      <p>${esc(u.lrDesc)}</p>
      <div class="channel-stage">
        <button id="testLeft" class="channel-card left" type="button" aria-pressed="false">
          <span class="ripple-ring r1" aria-hidden="true"></span>
          <span class="ripple-ring r2" aria-hidden="true"></span>
          <div class="channel-letter mono">L</div>
          <div class="channel-name">${esc(u.leftBtn)}</div>
          <div class="channel-state mono">392 Hz</div>
        </button>
        <button id="testRight" class="channel-card right" type="button" aria-pressed="false">
          <span class="ripple-ring r1" aria-hidden="true"></span>
          <span class="ripple-ring r2" aria-hidden="true"></span>
          <div class="channel-letter mono">R</div>
          <div class="channel-name">${esc(u.rightBtn)}</div>
          <div class="channel-state mono">523 Hz</div>
        </button>
      </div>
      <div class="btn-row">
        <button id="testStereo" class="btn" type="button" aria-pressed="false">${esc(u.stereoBtn)}</button>
      </div>
      <div class="control-group">
        <label for="balanceSlider"><span>${esc(u.balLabel)}</span><output id="balanceOut" class="mono tabular">${esc(ui.center)}</output></label>
        <input id="balanceSlider" type="range" min="-1" max="1" step="0.05" value="0">
      </div>
    </div>
    <div class="sound-panel">
      <h2><span>${esc(u.freqTitle)}</span><output id="freqOut" class="mono tabular">440 Hz</output></h2>
      <p>${esc(u.freqDesc)}</p>
      <canvas id="oscCanvas" class="osc-canvas" width="520" height="160" aria-hidden="true"></canvas>
      <div class="control-group">
        <label for="freqSlider"><span>${esc(u.freqLabel)}</span></label>
        <input id="freqSlider" type="range" min="40" max="14000" step="10" value="440">
      </div>
      <div class="btn-row">
        <button id="testTone" class="btn primary" type="button" aria-pressed="false">${esc(u.playTone)}</button>
        <button class="btn mono" type="button" data-freq="60">60 Hz</button>
        <button class="btn mono" type="button" data-freq="250">250 Hz</button>
        <button class="btn mono" type="button" data-freq="1000">1 kHz</button>
        <button class="btn mono" type="button" data-freq="4000">4 kHz</button>
        <button class="btn mono" type="button" data-freq="8000">8 kHz</button>
      </div>
    </div>
    <div class="sound-panel">
      <h2><span>${esc(u.syncTitle)}</span><output id="syncOffsetOut" class="mono tabular">0 ms</output></h2>
      <p>${esc(u.syncDesc)}</p>
      <canvas id="syncCanvas" class="sync-canvas" width="520" height="110" aria-hidden="true"></canvas>
      <div class="control-group">
        <label for="syncOffsetSlider"><span>${esc(ui.syncOffsetLabel)}</span><span class="mono">-300ms .. +300ms</span></label>
        <input id="syncOffsetSlider" type="range" min="-300" max="300" step="10" value="0">
      </div>
      <div class="btn-row">
        <button id="testSync" class="btn teal" type="button" aria-pressed="false">${esc(u.syncBtn)}</button>
      </div>
    </div>
  </div>
  <div class="next-actions">
    <span>${esc(ui.nextStep)}</span>
    <a href="${sitePath(locale)}#workbenchMain">${esc(nav.cutter)}</a>
    <a href="${sitePath(locale, "keyfinder")}">${esc(nav.keyfinder)}</a>
    <a href="${sitePath(locale, "bpmfinder")}">${esc(nav.bpmfinder)}</a>
  </div>
</section>`;
  }

  if (key === "keyfinder") {
    const u = data.ui;
    return `<section class="workbench" id="keyWorkbench" aria-label="${esc(data.title)}">
  <p id="keyStatus" class="status-bar" role="status" aria-live="polite">${esc(ui.drop)}</p>
  <div id="keyDropzone" class="dropzone" tabindex="0">
    <img src="/favicon.svg" width="44" height="44" alt="">
    <h2 id="keyFileName">${esc(ui.choose)}</h2>
    <p>${esc(ui.drop)}</p>
    <button id="keyChoose" class="btn primary" type="button">${icon("FolderOpen")}${esc(ui.choose)}</button>
    <input id="keyFile" type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac" multiple hidden>
  </div>
  <div id="keyResults" hidden>
    <div class="studio-split">
      <div class="batch-panel">
        <div class="batch-head">
          <h3>${esc(ui.batchTitle)} (<span id="keyBatchCount" class="tabular">0</span>)</h3>
          <div class="btn-row">
            <button id="keyAddMore" class="btn" type="button" style="min-height:34px;padding:0 10px;font-size:12.5px">${esc(ui.addMore)}</button>
            <button id="keyExportCsv" class="btn teal" type="button" style="min-height:34px;padding:0 10px;font-size:12.5px">${esc(ui.exportCsv)}</button>
          </div>
        </div>
        <div id="keyBatchList" class="batch-list"></div>
      </div>
      <div>
        <div class="result-grid">
          <div class="metric-card highlight">
            <div class="metric-label">${esc(u.keyLabel)}</div>
            <div id="keyMainValue" class="metric-value">—</div>
            <div id="keyCamelotValue" class="metric-sub mono">—</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">${esc(u.relLabel)}</div>
            <div id="keyRelativeValue" class="metric-value" style="font-size:20px">—</div>
            <div class="metric-sub">${esc(u.altsLabel)} <span id="keyAlts">—</span></div>
          </div>
          <div class="metric-card">
            <div class="metric-label">${esc(u.confLabel)}</div>
            <div id="keyConfValue" class="metric-value tabular">—</div>
            <div id="keyConfSub" class="metric-sub">—</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">${esc(u.bpmLabel)}</div>
            <div id="keyBpmValue" class="metric-value tabular">—</div>
            <div class="metric-sub"><a href="${sitePath(locale, "bpmfinder")}">${esc(nav.bpmfinder)}</a></div>
          </div>
        </div>
        <div class="viz-grid">
          <div class="viz-box">
            <h3>${esc(ui.camelotWheelTitle)}</h3>
            <p class="viz-sub">${esc(ui.compatLabel)} <strong id="keyCamelotCompat" class="mono">—</strong></p>
            <div id="keyCamelotWheel"></div>
          </div>
          <div class="viz-box">
            <h3>${esc(u.chromaTitle)}</h3>
            <div id="keyChromaBars" class="chroma-bars" aria-hidden="true"></div>
            <div class="btn-row" style="margin-top:14px">
              <button id="keyCopyResult" class="btn" type="button" style="min-height:36px;font-size:13px">${esc(ui.copyResult)}</button>
            </div>
          </div>
        </div>
        <div style="margin-top:14px">
          <audio id="keyAudio" controls style="width:100%" aria-label="${esc(u.previewLabel)}"></audio>
        </div>
      </div>
    </div>
  </div>
  <div class="next-actions">
    <span>${esc(ui.nextStep)}</span>
    <a href="${sitePath(locale, "bpmfinder")}">${esc(nav.bpmfinder)}</a>
    <a href="${sitePath(locale)}#workbenchMain">${esc(nav.cutter)}</a>
    <a href="${sitePath(locale, "reverser")}">${esc(nav.reverser)}</a>
  </div>
</section>`;
  }

  // bpmfinder
  const u = data.ui;
  return `<section class="workbench" id="bpmWorkbench" aria-label="${esc(data.title)}">
  <p id="bpmStatus" class="status-bar" role="status" aria-live="polite">${esc(ui.drop)}</p>
  <div id="bpmDropzone" class="dropzone" tabindex="0">
    <img src="/favicon.svg" width="44" height="44" alt="">
    <h2 id="bpmFileName">${esc(ui.choose)}</h2>
    <p>${esc(ui.drop)}</p>
    <button id="bpmChoose" class="btn primary" type="button">${icon("FolderOpen")}${esc(ui.choose)}</button>
    <input id="bpmFile" type="file" accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac" multiple hidden>
  </div>
  <div id="bpmResults" hidden>
    <div class="studio-split">
      <div class="batch-panel">
        <div class="batch-head">
          <h3>${esc(ui.batchTitle)} (<span id="bpmBatchCount" class="tabular">0</span>)</h3>
          <div class="btn-row">
            <button id="bpmAddMore" class="btn" type="button" style="min-height:34px;padding:0 10px;font-size:12.5px">${esc(ui.addMore)}</button>
            <button id="bpmExportCsv" class="btn teal" type="button" style="min-height:34px;padding:0 10px;font-size:12.5px">${esc(ui.exportCsv)}</button>
          </div>
        </div>
        <div id="bpmBatchList" class="batch-list"></div>
      </div>
      <div>
        <div class="result-grid">
          <div class="metric-card highlight">
            <div class="metric-label">${esc(u.bpmLabel)}</div>
            <div id="bpmMainValue" class="metric-value tabular">—</div>
            <div id="bpmExactSub" class="metric-sub mono tabular">—</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">${esc(ui.msPerBeatLabel)}</div>
            <div id="bpmMsValue" class="metric-value mono tabular">—</div>
            <div id="bpmConfSub" class="metric-sub">—</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">${esc(u.halfLabel)} / ${esc(u.doubleLabel)}</div>
            <div class="metric-sub tabular" style="margin-top:8px">½× <strong id="bpmHalfValue">—</strong> · 2× <strong id="bpmDoubleValue">—</strong></div>
            <div class="metric-sub" style="margin-top:8px">${esc(u.keyLabel)}: <strong id="bpmKeyValue">—</strong></div>
          </div>
        </div>
        <div class="btn-row" style="margin-bottom:14px">
          <button id="bpmUseHalf" class="btn" type="button">${esc(u.halfBtn)}</button>
          <button id="bpmUseNormal" class="btn active" type="button">${esc(u.normalBtn)}</button>
          <button id="bpmUseDouble" class="btn" type="button">${esc(u.doubleBtn)}</button>
          <button id="bpmMetronome" class="btn teal" type="button" aria-pressed="false">${esc(ui.metroStart)}</button>
        </div>
        <audio id="bpmAudio" controls style="width:100%" aria-label="${esc(u.previewLabel)}"></audio>
      </div>
    </div>
  </div>
  <div class="tap-panel">
    <div>
      <h2 style="margin:0 0 6px;font-size:18px">${esc(u.tapTitle)}</h2>
      <div id="tapValue" class="metric-value tabular" style="margin:4px 0">—</div>
      <p id="tapMeta" style="margin:0 0 12px;color:var(--muted);font-size:14px">${esc(ui.tapHint)}</p>
      <button id="tapReset" class="btn" type="button">${esc(u.tapReset)}</button>
    </div>
    <button id="tapPad" class="tap-pad" type="button">${esc(u.tapBtn)}</button>
  </div>
  <div class="next-actions">
    <span>${esc(ui.nextStep)}</span>
    <a href="${sitePath(locale, "keyfinder")}">${esc(nav.keyfinder)}</a>
    <a href="${sitePath(locale)}#workbenchMain">${esc(nav.cutter)}</a>
    <a href="${sitePath(locale, "soundtest")}">${esc(nav.soundtest)}</a>
  </div>
</section>`;
}

module.exports = function renderAudioTool({ key, locale, locales, languageNames, sitePath, content }) {
  const cfg = TOOL_MAP[key];
  const data = cfg.data[locale];
  const ui = commonUi[locale];
  const nav = navLabels[locale];
  const lang = locale === "zh" ? "zh-CN" : locale;
  const url = origin + sitePath(locale, key);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": url, url, name: data.title, description: data.description, inLanguage: lang, mainEntity: { "@id": `${url}#app` }, dateModified: published },
      { "@type": "WebApplication", "@id": `${url}#app`, name: data.title, description: data.description, url, inLanguage: lang, operatingSystem: "Web browser", applicationCategory: "MultimediaApplication", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Sonic Cutter", item: origin + sitePath(locale) },
        { "@type": "ListItem", position: 2, name: nav[key], item: url }
      ] },
      { "@type": "FAQPage", inLanguage: lang, mainEntity: data.faqs.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }
    ]
  };

  const contextRoute = cfg.contextTarget;
  const contextTitle = content[locale].pages[contextRoute].title;

  return `<!doctype html>
<html lang="${lang}" data-page-language="${locale}" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(data.seoTitle)} | Sonic Cutter</title>
  <meta name="description" content="${esc(data.description)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#0b0a16">
  <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
  <link rel="canonical" href="${url}">
${locales.map((other) => `  <link rel="alternate" hreflang="${other === "zh" ? "zh-CN" : other}" href="${origin}${sitePath(other, key)}">`).join("\n")}
  <link rel="alternate" hreflang="x-default" href="${origin}${sitePath("en", key)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(data.title)}">
  <meta property="og:description" content="${esc(data.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${origin}/assets/audio-selection.png">
  <meta property="og:image:width" content="${shareW}">
  <meta property="og:image:height" content="${shareH}">
  <meta property="og:image:alt" content="${esc(data.title)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(data.title)}">
  <meta name="twitter:description" content="${esc(data.description)}">
  <meta name="twitter:image" content="${origin}/assets/audio-selection.png">
  <meta name="twitter:image:alt" content="${esc(data.title)}">
  <link rel="stylesheet" href="/assets/audio-tools.css?v=2">
  <script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
</head>
<body>
  <a class="skip" href="#content">${esc(content[locale].ui[7])}</a>
  <header class="tool-header">
    <a class="brand" href="${sitePath(locale)}"><img src="/favicon.svg" width="28" height="28" alt="">Sonic Cutter</a>
    <nav aria-label="${esc(content[locale].ui[9])}">
      <a href="${sitePath(locale)}#workbenchMain">${esc(nav.cutter)}</a>
      <a href="${sitePath(locale, "splitter")}">${esc(nav.splitter)}</a>
      <a href="${sitePath(locale, "reverser")}">${esc(nav.reverser)}</a>
      <a href="${sitePath(locale, "soundtest")}"${key === "soundtest" ? ' aria-current="page"' : ""}>${esc(nav.soundtest)}</a>
      <a href="${sitePath(locale, "keyfinder")}"${key === "keyfinder" ? ' aria-current="page"' : ""}>${esc(nav.keyfinder)}</a>
      <a href="${sitePath(locale, "bpmfinder")}"${key === "bpmfinder" ? ' aria-current="page"' : ""}>${esc(nav.bpmfinder)}</a>
    </nav>
    <div class="header-options">
      <label><span class="sr-only">${esc(ui.language)}</span><select id="toolLanguage">${locales.map((other) => `<option value="${sitePath(other, key)}"${locale === other ? " selected" : ""}>${languageNames[other]}</option>`).join("")}</select></label>
      <button id="toolTheme" type="button" title="${esc(ui.theme)}" aria-label="${esc(ui.theme)}" aria-pressed="false">${icon("Moon")}</button>
    </div>
  </header>
  <main id="content">
    <section class="tool-intro">
      <div>
        <span class="eyebrow-pill"><span class="glow-dot" aria-hidden="true"></span>${esc(ui.privacy)}</span>
        <h1>${esc(data.title)}</h1>
        <p class="lead">${esc(data.intro)}</p>
        <ul class="trust">
          <li>${esc(ui.noSignup)}</li>
          <li>${esc(data.badge3)}</li>
        </ul>
      </div>
      ${renderHeroEqBars()}
    </section>
    ${renderWorkbench(key, data, ui, locale, sitePath, nav)}
    <section class="steps" id="how">
      <h2>${esc(ui.how)}</h2>
      <ol>${data.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    </section>
    <div class="lower-content">
      ${data.sections.map(([heading, body], i) => `<section id="section-${i + 1}"><h2>${esc(heading)}</h2><p>${esc(body)}</p>${i === 0 ? `<p class="context-link"><a href="${sitePath(locale, contextRoute)}">${esc(contextTitle)}</a></p>` : ""}</section>`).join("\n      ")}
    </div>
    <section class="tool-faq">
      <h2>FAQ</h2>
      ${data.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n      ")}
    </section>
    <section class="related">
      <h2>${esc(ui.related)}</h2>
      <div class="related-links">
        <a href="${sitePath(locale)}#workbenchMain">${esc(nav.cutter)}</a>
        ${cfg.related.map((r) => `<a href="${sitePath(locale, r)}">${esc(content[locale].pages[r].title)}</a>`).join("\n        ")}
      </div>
    </section>
  </main>
  <footer>
    <a href="${sitePath(locale)}">Sonic Cutter</a>
    <nav aria-label="${esc(ui.language)}">${locales.map((other) => `<a href="${sitePath(other, key)}" lang="${other === "zh" ? "zh-CN" : other}" hreflang="${other === "zh" ? "zh-CN" : other}"${other === locale ? ' aria-current="page"' : ""}>${languageNames[other]}</a>`).join("\n      ")}</nav>
  </footer>
  <script id="toolCopy" type="application/json">${JSON.stringify(ui).replaceAll("<", "\\u003c")}</script>
  <script type="module" src="${cfg.script}?v=2"></script>
</body>
</html>
`;
};
