# Cinevault

Browse films, television and people using live data from [The Movie Database](https://www.themoviedb.org). The opening spread pairs a large still with two smaller features. Use the arrows to change the lead, follow a still into its details, or press `/` to search from any route.

## Local setup

Use Node.js 22.12+ or a current Node 24 release. The redesign was checked with Node 24.22.2. Install from the lockfile on a fresh checkout.

```sh
npm ci
```

Put a [TMDB API key](https://www.themoviedb.org/settings/api) in the ignored project-root file `.env.local` under the name `TMDB_API_KEY`. Restart Vite after changes.

```sh
npm run dev -- --host 127.0.0.1
```

On the development Mac, set `export npm_config_cache=/Volumes/Development/Caches/npm` before running npm. An existing installation with matching dependencies can skip the install.

## Routes and controls

| Path | Features |
| --- | --- |
| `/` | Daily spotlight, manual previous and next controls, independent all / movies / TV trending rail |
| `/trending` | All, movies or TV by day or week |
| `/popular` | Popular movies or series |
| `/movie` | Now playing, popular, top rated and upcoming |
| `/tvshows` | Airing today, on the air, popular and top rated |
| `/people` | Popular people |
| `/movie/details/:id`, `/tv/details/:id` | Overview, rating, release information, genres, translations, available external links and videos, recommendations with similar-title fallback |
| `/people/details/:id` | Portrait, biography, personal information, social links, known-for titles and filterable acting credits |
| Other paths | Recovery link to Home |

Collections support infinite scroll and a Load more button. Search covers all three media types. Use Tab or the arrow keys to browse results, Enter to open one, and Escape to dismiss the panel. The menu, search and video dialogs use native focus containment. The YouTube embed loads only after opening a video. If embedding fails, follow the external link.

## Design and organization

- React 19, React Router 7, Redux Toolkit 2, Vite 7 and Tailwind 4. The three Redux slices and detail thunks live under `src/store`. Axios configuration and image helpers live in `src/utils`.
- `App.jsx` owns the shared shell. The feed templates configure `Catalog`, and the two title routes share `TitleDetails`. `Header` renders the spotlight. Poster grids and horizontal collections share `Poster`. Dialog behavior is centralized in `src/components/Dialog.jsx`.
- Tailwind theme values in `src/index.css` define the ink, teal, champagne, contrast, focus and surface colors. Component styles in `src/styles` cover navigation, the mosaic, collections and details. Inter and Bebas Neue are served locally as Latin WOFF2 subsets with their SIL Open Font Licenses in `public/fonts`. System fonts cover other scripts.
- Below 58rem, direct search and a navigation drawer replace the wide menu. Below 50rem, the secondary stills sit in a row under the feature. Detail pages pair a compact portrait with a heading below 44rem. Collection grids range from two to six columns.
- `motion.css` coordinates short CSS entrances, directional feedback and limited skeleton pulses. Only the first six grid entries animate. Reduced motion disables transitions, keyframes and smooth rail scrolling. No animation runtime is required.

## Validation and production

```sh
npm run lint
npm run build
npm run preview -- --host 127.0.0.1
```

The browser suite uses an existing Chrome and a separate Playwright Core installation. With a proxy-mode preview on port 4173, run the following in another terminal. On the development Mac, the external QA installation already exists. Elsewhere, set QA to a local tools directory and install `playwright-core` there with `npm install --prefix "$QA" playwright-core` if needed.

```sh
QA=/Volumes/Development/Cinevault-Redesign/qa
TMPDIR="$QA" NODE_PATH="$QA/node_modules" node tests/browser.mjs
```

Set `CINEVAULT_URL` to override the preview origin. The suite intercepts proxy requests and external media. A nonempty placeholder value for `TMDB_API_KEY` at build and preview time is sufficient for those checks. Live browsing needs a real key. See [the redesign report](docs/REDESIGN_REPORT.md) for measurements and limitations.

Vite dev and preview handle `/api/tmdb` server-side. For static hosting, provide the corresponding server-side route, build with proxy mode enabled, and configure SPA history fallback. Never put a private key in client code. The legacy `VITE_AUTHORIZATION` fallback is still supported and exposes its value to the browser. Prefer the server-side route. Do not treat the preview server as production hosting.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.

The application uses [TMDB image configuration](https://developer.themoviedb.org/docs/image-basics) and an [approved attribution logo](https://www.themoviedb.org/about/logos-attribution). Images and videos belong to their respective rights holders. This is an educational project. Review [TMDB attribution and licensing](https://developer.themoviedb.org/docs/faq) before commercial use or publishing promotional materials.
