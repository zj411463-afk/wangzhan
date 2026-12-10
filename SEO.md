# Search and AI visibility

Every editor URL, including the Chinese homepage, keeps its named language stable.
Browser/IP detection recommends a language in the Auto option without silently
changing or redirecting the page. Choosing Auto explicitly opens the recommended
language URL. Manual language choices also open the matching URL, except when an
audio file is already loaded (or the page is opened from file://): in that case
only the interface changes so that editing is not lost. Saved preferences inform
the recommendation, never override the language of a direct URL visit.
Separately indexable versions of the same working editor are available at
`/en/`, `/ja/`, `/ko/`, `/fr/`, `/de/`, and `/es/`. A localized URL defaults
to its named language, even if the visitor is elsewhere; manual switching remains
available. All seven versions link to one another and have canonical URLs and
reciprocal `hreflang` annotations.

Localized static HTML is generated from `index.html` so that its visible
content is available before JavaScript runs. After changing the shared editor or
translations, regenerate it using Playwright and an installed Chromium browser:

```sh
node .github/scripts/render-locales.cjs
node --test .github/scripts/check-funnel.mjs .github/scripts/check-release.mjs
```

Set `NODE_PATH` to the directory containing Playwright and `CHROME_PATH` to a
Chromium executable when those are not available through the normal environment.
The release check compares the shared scripts so an outdated localized editor does
not silently ship. Only the allowlisted public files are deployed.

## Content and internal links

Six supporting/tool pages are available in every supported language: ringtone and podcast
use cases, MP3 cutting and speech-excerpt tutorials, the MP3 splitter and the MP3
editing guide. The source of their translated
titles, descriptions, readable text and editor link labels is `.github/content-pages.cjs`.
The editor links to the use cases and tutorials; use cases link to the matching
tutorial; tutorials link back to the working cutter and relevant use case. All links
are real HTML anchors available without JavaScript. Content language links preserve
the current article instead of returning readers to a different page.

After editing content, generate in this order:

```sh
node .github/scripts/render-content.cjs
node .github/scripts/render-locales.cjs
node --test .github/scripts/check-funnel.mjs .github/scripts/check-release.mjs
```

The first command updates the content HTML, editor resource copy and 49-URL sitemap.
The second regenerates all seven editor snapshots, including the Chinese root,
and aligns visible copy, metadata and structured data. The release check validates
unique titles and descriptions, canonical URLs, one H1 per page, image alternatives,
local links and fragments, contextual links and structured data. Content pages have
WebPage and BreadcrumbList markup; tutorials also have Article and HowTo markup
matching visible text. This does not guarantee search result enhancements.
The unpublished video converter and the error page remain noindex and outside the
sitemap. `robots.txt` allows crawling and points to the canonical sitemap.

`assets/audio-selection.png` is a screenshot of the working English editor with a
synthetic local audio sample, not a user's recording. Guide layouts reuse the site's
teal accent and use the Mintlify documentation reference for reading widths and navigation.
The MP3 guide includes phone file selection, time-input adjustments and download
troubleshooting in all seven languages. Contextual links appear inside the body,
not just in a related-links footer. Share cards use the actual editor screenshot;
images reserve dimensions and article screenshots are lazy-loaded.
External references lead to Apple, Google Pixel and MDN documentation. These are
outbound references. The public GitHub README links back to the tool and selected
guides, providing a relevant repository-to-site link without promising ranking benefits.
Earn additional inbound links through useful demos,
relevant tool directories and original tutorials; do not promise ranking gains or
buy bulk links. No third-party post or directory submission is published by this build.

Submit `https://www.tomp3.xyz/sitemap.xml` in Google Search Console and Bing
Webmaster Tools after verifying site ownership. Review indexing, queries,
clicks, and countries there. In Bing, review AI Performance if available.
Use those reports to choose future guides rather than inventing search demand.
The site's event counters are action counts, not unique people or user-level
conversion data. Do not add credentials or verification tokens to this file.

## Verification and search measurement

Run `node .github/scripts/check-language-seo.cjs` with Playwright/Chromium to check
stable locale URLs against conflicting browser/IP/saved preferences, explicit Auto,
manual URL navigation, mobile overflow and visible/schema language consistency.
Run `check-editor-ui.cjs` and `check-funnel-ui.cjs` to verify actual selection,
preview, byte-preserving export and unchanged anonymous event payloads. These
tests use local fixtures, not production events. The deployed-content check now
covers all 49 indexable pages as well as sitemap, robots, shared icons and splitter assets.

Search Console indexing is an external state, not a build result. Record each
URL's inspected status, Google's selected canonical and the inspection date only
after reading Search Console or an authorized API/export. Do not label an HTTP
200 page as indexed. Submit the existing sitemap rather than inventing additional
URLs solely for keyword coverage. Review 28-day query/page/country/device exports
weekly; prioritize high-impression low-CTR pages for title improvements, and pages
with relevant queries but insufficient answers for content updates. Record changes
and compare periods, distinguishing partial days and the console's reporting timezone.
Do not infer target markets from raw Cloudflare country/request counts.

Further backlinks require editorial work and publication on relevant external
sites; adding outbound references or passing tests does not create inbound links.
The existing public README provides genuine tool and guide links. No directory
listing, purchased link, Search Console submission or indexing request is claimed
by these scripts.

## MP3 splitter and editing intent (2026-11-05)

Primary English query: `mp3 splitter`, served by `/en/mp3-splitter/`, with a working
duration/timestamp splitter, actual output preview, individual downloads and ZIP.
Secondary query: `how to edit mp3`, served by `/en/guides/how-to-edit-mp3/`, explaining
trim versus split, four real steps and the boundary between frame copying and
sample-changing editing. Seven localized versions have self canonicals and reciprocal
language links. Existing cutter and cut-MP3 URLs keep their narrower single-excerpt
intent; no old URLs are removed or redirected simply to target the new keywords.
Home resource links, article body links, guides and the splitter cross-link through
the shared content directory. These are not duplicate title-swapped landing pages.

Search volume, KD and low-DR competitor figures were provided by the user; they
were not independently verified. The referenced external report path was unavailable
on this machine. Do not present those figures as measured traffic or a ranking promise.

The splitter reuses the existing cutter's MPEG header arithmetic, with stricter
Layer III validation, VBR support and separate local-Worker scanning. Output omits
stale original Xing/VBRI/ID3 metadata. It prefers nearby independent frames when
available but clearly discloses bit-reservoir dependencies and non-gapless boundaries.
CBR/VBR fixture tests check copied bytes, ZIP, playback and FFmpeg decoding; they
do not prove artifact-free boundaries for all MP3 encoders. JSZip 3.10.1 is vendored
with its license, loaded only for ZIP, using STORE rather than recompression.

## Audio reverser (2026-11-11)

Seven independent localized `/audio-reverser/` pages target audio reversal, not
conversion or cutting. They have static translated content and controls, self
canonicals, reciprocal hreflang, WebApplication/BreadcrumbList schema, existing
favicon links and a real tool screenshot. The shared generator now emits 56
sitemap URLs. Homepage navigation/resources and related splitter/editing pages
link to the reverser; it links back to the cutter, splitter and MP3 guide.

Regenerate via `render-content.cjs` then `render-locales.cjs` after homepage
navigation changes. `check-reverser-ui.cjs` refreshes the actual screenshot;
`check-release.mjs` and `check-content-live.mjs` cover the new routes/assets.
No indexing, keyword difficulty or search-traffic claims follow from passing tests.
The English page targets `audio reverser` with natural `reverse audio` and
`play audio backwards` wording. Each locale has a descriptive search title and
three visible translated questions about selection, phones and WAV output, mirrored
in FAQ schema. This is not a promise of FAQ rich results, AI citations or rankings.
Primary references: Google Search Central title-link and localized-versions docs.

## Expansion plan: verified scope and gates (2026-12-10)

Phase 0 technical work: all seven editor homepages use `/en/` for x-default,
while the Chinese homepage remains at `/` with its own canonical. This is a
language fallback, not a transfer of ranking weight or a forced redirect. Locale
generation and release checks must preserve it. Do not create a new `/zh/` route.
The seven reversal pages now include original-voice and sample-transition use
cases plus a format table. MP3/PCM WAV are recommended inputs, other formats
depend on browser decoding, protected formats are not decrypted, and the only
output remains 16-bit PCM WAV. No new conversion or analysis feature is implied.

Pending Phase 0 items, not completed by adding metadata:
- `/privacy/`, `/terms/`, `/about/` and a real contact channel need confirmed
  public operator/contact information before publishing final policy text.
- Describe local audio processing separately from network access: language
  recommendation can call ipapi.co, anonymous events go to `/__events`, and
  language/theme preferences use localStorage. Do not claim zero network traffic,
  zero infrastructure logs or zero collection of all information.
- No ads are currently enabled in this implementation. Future ad cookies are
  a future policy/consent change, not current processing or advance consent.
- GSC security/manual-action, index coverage, query/page performance and actual
  backlinks require authorized evidence. Browser access failed during audit;
  no clean GSC status or penalty diagnosis has been verified.
- The claimed 2023 Wayback history and keyword SQLite measurements were supplied
  in a separate plan, not independently verified here. Domain age/history alone
  does not establish infringement or a penalty. No automatic migration rule.

Expansion backlog (not live links or advertised features):
1. Sound test: validate the current US result intent; build low-volume, user-started
   left/right checks first. Stop on tab hiding; avoid sudden loud/high-frequency
   output. Do not market a 165Hz tone as water-damage repair. A browser AV test
   cannot certify end-to-end device latency or replace a hearing assessment.
2. Key/BPM analysis: compare the actual ranking URLs before choosing one or two
   pages. Verify engine license, download size and mobile memory; show estimates,
   ambiguity/confidence and half/double BPM correction, not a guaranteed 1-3s result.
3. Conversion/extraction: choose and benchmark encoders/demuxers before reopening
   the disabled tools. Do not universally load FFmpeg WASM on cutter/analysis pages
   or promise 300MB mobile support without tests. MP3 transcoding is lossy.
4. Mixing/looping/pitch/visualization: follow real usage and validated engine
   capability. Never publish empty route placeholders or links to absent tools.

Search volume/KD/CPC/TP in the supplied roadmap remain unverified estimates.
Overlapping parent topics and TP values must not be summed as unique obtainable
traffic. Indexing, ranking, ad approval and legal compliance are not build outputs.
FAQ schema is not a promise of rich results or AI citations. GSC manual actions
require investigation and remediation; an empty report does not rule out other
quality issues, and a low-indexing count alone is not a reason to change domains.
