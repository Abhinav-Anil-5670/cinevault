# Cinevault · Cinematic release candidate

Ready for local design and engineering approval. The approved redesign at `dffb72f` remains the comparison point on `feat/cinematic-ui-overhaul`. All nine routes and the recovery page passed the Chrome layout matrix. The initial JavaScript bundle grew by 2.06 kB gzip. No production dependencies, API contracts or Redux slices changed.

Start with `/Volumes/Development/Cinevault-Refinement/review.html` in Chrome. Select **Poster to detail** in the frame viewer to see the interaction at rest, in flight and on arrival. For a complete pass, the desktop and mobile tours run about 47 and 44 seconds.

## Direction and visual changes

The approved screenshots and written mosaic direction informed two desktop and phone studies. No separate reference image accompanied the brief. The **strip** study broadened the lead image and tightened the side column. It left relatively little room for secondary titles. The selected **folio** study gave the supporting films their own indices and separated the lower caption from its cropped still. This retains the ink and teal surfaces, champagne rules, condensed Bebas Neue headings and Inter text. Phones use paired secondary stories beneath a full-width lead.

| Area | Change from the approved redesign |
| --- | --- |
| Opening | On an initial Home load, the masthead, registration line, masked stills, title, metadata and actions resolve in sequence. The CSS timeline runs for 1,000 ms on desktop and 622 ms below 50rem once the feature mounts. It has no input lock. Scrolling or interacting settles it. Direct detail loads and in-app returns skip the opening. |
| Spotlight | Manual arrows update the lead, two supporting stories, position indicator, title and link together. The old film stays usable while the next responsive still decodes, with a 2.5-second cap and a placeholder on failure. Superseded requests cannot replace the latest choice. |
| Movie and TV | A loaded poster from a grid or rail anchors the new route. The title sits higher, the backdrop develops behind it, and the tagline, facts and trailer control arrive in turn. Recommendations and similar-title fallback remain available. |
| People and cards | Portraits, long names and credits share the detail rhythm. Grid rows align metadata when a title wraps. Hover, focus and press emphasis preserve the footprint of the artwork. |
| Data | Full dates use validated UTC calendar values such as 29 February 2024. Compact metadata uses the year. Invalid dates are omitted or use the existing fallback. Scores outside 0–10, non-numeric averages and explicit zero-vote scores are suppressed. A zero with positive votes is valid. When vote count is absent, only a positive valid average is shown. |
| Scrolling | A section heading, rule and rail enter once near the viewport. Native scrolling and rail controls remain in charge. Sections are readable before observation. |
| Controls | Search animates the panel and results. A shorter viewport leaves the close control in view and scrolls results. The drawer stages links and includes a brand mark. The trailer dims its surroundings and keeps the player aspect ratio. Filters and semantic disclosures retain keyboard access. |

## Engineering decisions

CSS custom properties in `src/styles/motion.css` and the theme coordinate timings, distances and easing. Small screens shorten the beats and reduce simultaneous layers. Directional masks are short-lived. Most movement uses opacity and transforms. No timeline framework, scroll engine or additional runtime chunk was needed.

- `src/motion/lifecycle.js` owns the initial route, input interruption and document visibility. Abortable listeners and disconnected observers support effect cleanup and Strict Mode remounts. Visibility and preference changes settle finite motion. Hidden documents pause CSS animation. There is no perpetual spotlight timer or scroll measurement loop.
- `src/motion/poster.js` uses React Router PUSH state to carry a matching path, a minimal record, the loaded image URL and one source rectangle. The destination poster itself moves from the source rectangle using the Web Animations API. It displays the cached image while the matching detail image loads. Navigation starts immediately. Input, resize and unmount cancel the transfer. The timing parser accepts CSS seconds and milliseconds because minification rewrites the units.
- The flight lasts 600 ms on desktop and 390 ms below 50rem. History traversal, direct URLs, modified clicks, people, missing artwork, reduced motion and browsers without Element.animate use ordinary navigation. Unsupported IntersectionObserver leaves sections visible. CSS motion is opt-in under the system motion preference. The React application still requires JavaScript.
- Search tracks visualViewport height and offset only while the input dialog is mounted, with CSS viewport sizing as fallback. Native dialogs retain focus containment, Escape dismissal, scroll locking and focus return. Closing the trailer unmounts the YouTube frame.

## Validation

The approved checkpoint passed lint, production build and the existing browser suite before implementation. The release build used Node 24.22.2 and Vite 7.0.6 with the external npm cache. See [validation commands](../README.md#validation-and-production) and [all nine routes](../README.md#routes-and-controls). The repository has no npm test script. The two browser scripts use an external Playwright Core installation and an installed Chrome.

| Check | Result and scope |
| --- | --- |
| Production | ESLint, production compilation and the browser scripts passed. A frame review caught a production duration conversion error. The corrected build was checked for actual 600 and 390 ms animation durations and both poster clips were captured again. |
| Chrome 159 | Home, Trending, Popular, Movies, TV, People, three detail routes and an unknown URL at 320, 360, 390, 430, 768, 844, 1024, 1280, 1440 and 1920 px. Landscape used 844 × 390. All 100 fixture layouts passed, including long unbroken strings and missing artwork. |
| Functional | Filters, pagination, deduplication, infinite scroll, Load more, stale search responses, empty results, 503 and retry, external and related links, dialogs, Escape, focus restoration and reduced motion passed. No unexpected errors in the instrumented Chrome suites. |
| Motion | The new suite exercised desktop and touch emulation, first and repeat visits, rapid changes, slow and broken images, direct URLs, interrupted transfer, back and forward, retry, hidden-state events, repeated dialogs and removal of the animation API. The last check found no running animations. |
| Mobile | A 390 × 300 resize verified result scrolling and close access. Six live spotlight titles held a constant spread height at each tested width. Heights were 578 px at 320 and 390, 464 px at 1024 and 562 px at 1440. |
| Live integration | Real TMDB records and images were used for the screenshots and recordings. A separate muted YouTube playback test advanced to 2.9 seconds, verified the external link and found zero frames after closing. The gallery captures the player UI. |
| Accessibility | Twenty axe scans across nine routes at 1440 and 390 plus mobile drawer and search returned zero violations for the selected WCAG A/AA rules. Keyboard and reduced-motion tests supplement these scans. This is not a conformance certification. |
| Other engines | Installed Firefox 162.0.2 passed a five-page smoke check covering Home, Trending, movie, TV and person details. Safari WebDriver declined the session because remote automation was disabled. System settings were left unchanged. |

## Performance and storage

The comparison used local production previews with the same live lead title and artwork. Each cell below is the median of three fresh, unthrottled Chrome contexts at device scale 1. The first five seconds were observed with PerformanceObserver and Chrome network events. The load samples preceded the final interaction timing and mobile minimum-height corrections. The interaction measurements below used the corrected build.

| View | FCP before → after | LCP before → after | Initial image transfer | CLS | Long tasks |
| --- | --- | --- | --- | --- | --- |
| 1440 × 900 | 48 → 52 ms | 712 → 752 ms | 471 → 471 kB | 0 → 0 | 0 → 0 |
| 390 × 844 emulated | 36 → 52 ms | 652 → 420 ms | 104 → 104 kB | 0 → 0 | 0 → 0 |

Desktop median LCP rose 40 ms and mobile median LCP fell 232 ms. Network variability is material in three samples, so these differences cannot establish a field improvement. The median maximum observed event duration remained 32 ms at both sizes. The short 35-frame scroll sample stayed at 17 ms p95.

| Corrected build, one run per size | Desktop p95 frame interval | Mobile emulation p95 |
| --- | --- | --- |
| Three spotlight advances | 16.7 ms | 16.8 ms |
| Eight rapid advances | 16.7 ms | 16.8 ms |
| Scroll down 1120 px and back | 16.7 ms | 16.7 ms |
| Poster selection through detail arrival | 16.8 ms | 16.8 ms |

These requestAnimationFrame samples include settling time. No measured interval exceeded 34 ms and no long tasks were observed in the eight runs. This measures callback cadence on the development Mac. Device frame delivery, battery use and real network performance remain unverified.

| Initial resource | Baseline raw / gzip | Candidate raw / gzip |
| --- | --- | --- |
| JS | 313.30 / 104.71 kB | 318.92 / 106.77 kB |
| CSS | 26.33 / 7.20 kB | 36.40 / 9.06 kB |

JavaScript remains 43.23 kB below the preferred 150 kB gzip ceiling. The app retained responsive image selection. No dependency downloads were needed. Internal free space measured approximately 4.2 GiB before and 4.1 GiB afterward. The checkout measured approximately 312 → 313 MiB. The external volume had about 75 GiB free at both checks. The review directory occupies about 238 MiB including isolated browser profiles and builds. The curated selection is about 4.3 MiB. The npm cache was verified at `/Volumes/Development/Caches/npm`.

## Review files

All paths below are under **`/Volumes/Development/Cinevault-Refinement/`**. The prior evidence remains under `/Volumes/Development/Cinevault-Redesign/`. The gallery resolves assets from its own directory. Keep its sibling directories together.

| Path | Contents |
| --- | --- |
| `review.html` | Offline comparison viewer, tours, clips, frame strips and studies. Checked at 1440 and 320 with 82 decoded images including the logo and 18 playable video sources. |
| `before/`, `after/` | 23 paired JPEG views including the two spreads, details, discovery, search, drawer, keyboard-height approximation, trailers, narrow, landscape and reduced motion. The candidate adds `after/landscape-trailer.jpg`. Six earlier motion clips live in `before/`. |
| `studies/` | Strip and folio studies at desktop and mobile sizes. |
| `recordings/` | `desktop-final-tour.webm`, `mobile-final-tour.webm`, and desktop and mobile versions of `opening`, `spotlight`, `poster-transition`, `scroll` and `interactions` with the device suffix before `.webm`. Opening clips use a warm image cache. |
| `frames/` | Start, middle and end JPEGs numbered 0–2 for each of the ten interaction clips. |
| `portfolio/` | `desktop-home.jpg`, `mobile-home.jpg`, `desktop-movie.jpg`, `desktop-mosaic.jpg`, `interactions-desktop.webm`, `interactions-mobile.webm`, `cinevault.svg` and `FACT_SHEET.md`. The selected portrait was captured before the final few pixels of supporting-tile height adjustment. Use `after/mobile-home.jpg` for exact final spacing. |
| `qa/` | Raw checks including `baseline-tests.log`, `verified.log`, `motion-tests.log`, `axe.log`, `fx-results.log`, `playback.log`, `before-perf.log`, `after-perf.log`, `verified-motion-perf.log`, `final-stability.log` and `gallery.log`. The directory also contains temporary browser profiles and earlier iterations. Keep it private. |

The captures contain third-party artwork. Follow the [credits and licensing guidance](../README.md#credits) and the external fact sheet before publication. No live deployment has been verified.

## Local checkpoints

The starting branch was clean at `dffb72fea63c5ecc602f7d223f589a11a8c8ca0c`. Original `main` remains at `8f82aacc58be69f0f827bf6b8755105f47f8c444`. The implementation and validation history follows. The documentation commit is listed in the delivery summary.

- `60c046e` — feat(motion): centralize timing and stage section arrivals
- `0439af7` — feat(home): choreograph the opening and coordinate manual spotlight changes
- `3329f9d` — feat(navigation): carry posters into details and keep reduced motion immediate
- `bdce204` — feat(ui): refine metadata alignment, date handling and interaction choreography
- `a94f16a` — fix(responsive): fit search and navigation to the visible mobile viewport
- `10f0431` — fix(motion): preserve production timing and stabilize mobile preview height
- `32d4d3b` — test: cover cinematic transitions, production timing and interrupted navigation

## Approval and deployment plan

1. Review the gallery. Check Safari, iOS and Android hardware, real keyboard opening and rotation, safe areas, VoiceOver or TalkBack, browser backgrounding and sustained motion on a slower device. Visibility events and viewport reductions were simulated. YouTube availability can vary by title, browser and region.
2. After explicit approval, push the feature branch and review its complete diff against the original main branch. Re-run lint, build and both browser suites before an approved merge. Retain the approved revision for rollback.
3. For an approved deployment, configure the server-side `/api/tmdb` proxy and private key, build in proxy mode, and serve static output with SPA fallback for deep links. Keep API requests outside that fallback. Verify attribution, external media permissions and embedding on the intended host.
4. Smoke-test a staging build with direct URLs, failed requests, image loading, search and trailers, then verify field performance before promotion. No merge, push or deployment has been performed.
