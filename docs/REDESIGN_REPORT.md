# Cinevault redesign report

This report records the first redesign. See the [cinematic release candidate](RELEASE_CANDIDATE.md) for the subsequent motion pass, current measurements and release checks.

## Checkpoint and audit

The clean starting point was `main` at `8f82aacc58be69f0f827bf6b8755105f47f8c444` in `Abhinav-Anil-5670/cinevault`. Local work is on `feat/cinematic-ui-overhaul`. Both original lint and production build passed. There was no test script. The original preview proxy returned real TMDB data. The existing JavaScript stack is React 19.1.1, React Router 7.7.1, Redux Toolkit 2.8.2, Axios 1.11.0, Vite 7.0.6 and Tailwind 4.1.11.

The [route inventory](../README.md#routes-and-controls) covers nine destinations and a catch-all. The audit found five paginated collections with category and period filters, global multi-search on browsing views, a random daily feature, horizontally scrolling cards, Redux detail thunks and external YouTube links. Top rated was a feed option. There was no independent sorting UI, cast section or internal player. The title thunks also request India watch-provider data without presenting it. That behavior remains unchanged.

The original sidebar occupied a fifth of the desktop home and disappeared on other routes. The lead was difficult to revisit after a refresh. Details placed long language lists ahead of trailers. On narrow screens the biography followed all profile fields. The redesign gives navigation a stable home, makes the spotlight controllable and puts secondary details behind native disclosures.

## Composition studies

Each study used the live feed at 1440 × 900 and 390 × 844. Only the written description of the editorial reference was attached. The design borrows its dark teal lighting, deliberate variation in image proportions, condensed type and architectural lines.

| Study | Visual direction | Trade-offs |
| --- | --- | --- |
| A · Immersion | Large still, oversized lead, slow image reveal | Strong first impression and a simple responsive structure. One image determines most of the contrast and pushes discovery down the phone. |
| B · Exhibition | Portrait insert, split stills, narrow gutters | Most distinctive grid and richest motion potential. Harder to read across variable title lengths, with extra image requests and more mobile layout rules. |
| C · Discovery | Compact lead, direct navigation and poster row | Clearest mobile controls and easiest to maintain with changing data. The short lead leaves less space for atmosphere. |

The final spread combines A's large lead and C's compact controls. Two linked stills from B give the page a second reading path. One predictable grid preserves DOM order, moves the stills beneath the lead on phones, and lets long titles grow. The gold V mark, narrow ivory headings and fine rules repeat across the catalog and profiles. The same neutral surface frames colorful artwork and missing images.

## Interaction and implementation

- The first six backdrop-bearing daily titles supply the spotlight, with a fallback to titles without backdrops. Previous and next cycle manually. Filtering the rail leaves the spotlight intact. The original category requests, abort signals and retry behavior remain in place.
- The shared masthead exposes all routes plus search. A native dialog handles the compact menu, keyboard search and video viewer. Escape, clear, Enter, arrow navigation, focus return and scroll locking were exercised. Search keeps its 250 ms delay and cancellation, with a retry action added.
- Poster tiles preserve navigation and rail summaries. Scores show on a ten-point scale in the catalog and as percentages on title pages. Results include available totals. The original pagination guard, deduplication and manual button remain. Movie and TV details retain all external links, recommendations and similar-title fallback. People retain social profiles, biographical facts, known-for titles and movie/TV acting credits.
- The YouTube privacy-enhanced iframe mounts after a user action and has no autoplay parameter. A normal watch link remains available inside the dialog. Missing videos show an unavailable message.
- CSS handles a 620 ms image reveal, a short line and title entrance, two offset previews, poster emphasis and six-item grid entrances. A keyed feature change restarts just the relevant elements. A fresh detail entrance works even on direct URLs and network delays. No shared-element dependency or navigation delay was added. Reduced motion removes animations and smooth scrolling. Resize and intersection observers disconnect on cleanup.
- No app packages changed. Two licensed local fonts total 62,184 bytes. Inline icons replace the remote icon stylesheet. Responsive image URLs use TMDB sizes. Native lazy loading and a rail observer bound the initial poster window. No movie stills or trailers are bundled.

## Local measurements

Vite production output, decimal kB. Both builds have one initial JavaScript chunk.

| Asset | Before | After | Before gzip | After gzip |
| --- | ---: | ---: | ---: | ---: |
| JavaScript | 315.07 | 313.30 | 104.42 | 104.71 |
| CSS | 33.12 | 26.33 | 6.67 | 7.20 |
| HTML | 0.57 | 0.82 | 0.35 | 0.41 |

Median of three fresh Chrome 159 contexts per size and build, unthrottled local production preview. The five-second sampling window starts at DOMContentLoaded. The mobile viewport emulates a phone at device scale 1. FCP and LCP measure first contentful and largest contentful paint. Image traffic is encoded network data from Chrome DevTools Protocol, excluding fonts. Shift is the sum of layout shifts without recent input during the sample.

| Home metric | Desktop before | Desktop after | Mobile before | Mobile after |
| --- | ---: | ---: | ---: | ---: |
| FCP, ms | 164 | 48 | 84 | 44 |
| LCP, ms | 1,204 | 960 | 1,012 | 584 |
| Image transfer, kB | 306 | 471 | 185 | 104 |
| Shift | 0.00052 | 0 | 0 | 0 |
| Long tasks | 0 | 0 | 0 | 0 |
| Maximum observed event duration per run, ms | 32 | 32 | 32 | 32 |
| 95th percentile frame interval during scroll, ms | 17 | 17 | 17 | 17 |

The event sample opens and dismisses the native category selector. The scroll sample spans 35 animation frames. Neither is a field INP or sustained frame-rate measurement. Desktop image traffic increased by 165 kB with the two extra stills and portrait rail. Mobile image traffic fell by 81 kB. Reserving control and skeleton space removed a small shift seen during development. Baseline art was randomized. The live feed, network and machine load varied between runs. Final desktop LCP ranged from 924 to 1,932 ms, so the medians should not be treated as guaranteed speedups.

## Verification and boundaries

- Both `npm run lint` and `npm run build` passed. `tests/browser.mjs` ran against the production preview with intercepted requests. It checked all ten route patterns at 320, 360, 390, 430, 768, 844 landscape, 1024, 1280, 1440 and 1920 px. The layout assertions check page overflow, clipped content in constrained boxes and intersecting controls outside scrollable lists.
- Fixtures covered very long strings, invalid art, unavailable trailers, empty results, stale search responses, an injected 503 and retry, pagination, duplicate rows, keyboard interactions, focus restoration, reduced motion, history, direct entry and related-title navigation. Live screenshots and touch emulation supplemented the fixtures.
- Axe found no violations under the selected WCAG A/AA rules on home, trending and all three detail types at 1440 and 390 px, plus the mobile menu and populated search. Manual review led to tighter small-screen controls, stronger scrims, and a more compact video heading. Automated checks cannot establish full WCAG conformance.
- No physical devices, Safari, Firefox or screen readers were tested. YouTube player loading and the external watch target were checked. Full playback, region availability, external profiles and production hosting were not verified. Deployment requires the existing proxy and SPA fallback. The legacy client token mode should be retired if it is used for a private credential. Keep all credentials out of version control.

## Evidence

The external evidence root is `/Volumes/Development/Cinevault-Redesign/`. Open `review.html` for comparisons, studies and recordings. The `before/` and `after/` folders contain desktop and mobile captures. The `studies/` folder holds A, B and C at both sizes. The six `comparison-*.jpg` sheets pair home, trending and movie views. Error captures use a deliberately delayed 503. Offline art and empty search are separate checks.

The external `qa/` folder contains the isolated tools, both preview builds, recording scripts and logs. Use `baseline-perf.log` and `checked-perf.log` for the table, `verified.log` for the regression run and `final-axe.log` for accessibility results. Chrome was already installed. The QA tools use the external npm cache and are separate from the app.

The primary walkthroughs are `after/desktop-tour.webm` (44.56 s), `after/mobile-tour.webm` (44.28 s) and `after/motion.webm` (23.92 s). The earlier direct-route passes in `after/desktop.webm` and `after/mobile.webm` predate the final trailer heading and loading/error refinements. `before/desktop.webm` and `before/mobile.webm` capture the original preview.

## Storage and release

| Location | Before | After |
| --- | ---: | ---: |
| Internal volume free | 5.1 GiB | 4.2 GiB |
| Development volume free | 75 GiB | 75 GiB |
| Repository including existing dependencies | 312 MiB | 312 MiB |
| External evidence including tools and temporary files | New directory | 152 MiB |

Free space reflects volume-wide activity. These readings do not isolate project writes. All generated studies, captures, recordings and QA tools are outside Git. The branch is ready for visual review. Merge, push and deployment require separate approval.
