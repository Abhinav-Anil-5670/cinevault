<p align="center">
  <img src="public/cinevault.svg" width="64" height="64" alt="Cinevault’s champagne V mark">
</p>

<h1 align="center">Cinevault</h1>

<p align="center">Browse movies, TV shows and the people behind them. Start with the daily spotlight or search The Movie Database directly.</p>

<p align="center">
  <a href="https://cinevault-nu.vercel.app/"><strong>Open Cinevault</strong></a> ·
  <a href="#screenshots">Screenshots</a> ·
  <a href="#run-locally">Run locally</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-173337?logo=react&amp;logoColor=e4bf80" alt="React 19">
  <img src="https://img.shields.io/badge/Redux_Toolkit-2-173337?logo=redux&amp;logoColor=e4bf80" alt="Redux Toolkit 2">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-173337?logo=tailwindcss&amp;logoColor=e4bf80" alt="Tailwind CSS 4">
</p>

<p align="center">
  <a href="docs/screenshots/desktop-home.webp"><img src="docs/screenshots/desktop-home.webp" width="100%" alt="Cinevault home with an Avengers: Doomsday lead still, two supporting features and a trending poster rail"></a>
</p>

## What you can do

- **Discover titles.** Featured titles advance automatically, with pause and arrow controls. Browse trending and popular titles, filter by category, or explore movies that are now playing and series that are currently airing.
- **Search across movies, TV and people.** Press <kbd>/</kbd> to open search, use the arrow keys to move through results and press Enter to open one.
- **Explore the details.** Read overviews and biographies, check ratings and credits, follow related titles, and open YouTube trailers when available.

## Screenshots

Select any image to open it at full size.

### Desktop

<p align="center">
  <a href="docs/screenshots/desktop-movie-detail.webp"><img src="docs/screenshots/desktop-movie-detail.webp" width="31%" alt="Desktop Dune: Part Two page with a large poster, overview and trailer button"></a>
  <a href="docs/screenshots/desktop-trending.webp"><img src="docs/screenshots/desktop-trending.webp" width="31%" alt="Desktop Trending page with a poster grid and media and time filters"></a>
  <a href="docs/screenshots/desktop-search.webp"><img src="docs/screenshots/desktop-search.webp" width="31%" alt="Desktop search dialog showing results for Dune over a dimmed home page"></a>
</p>

### Mobile

<p align="center">
  <a href="docs/screenshots/mobile-home.webp"><img src="docs/screenshots/mobile-home.webp" width="160" alt="Mobile home with the lead film above two supporting stories"></a>
  <a href="docs/screenshots/mobile-movie-detail.webp"><img src="docs/screenshots/mobile-movie-detail.webp" width="160" alt="Mobile Dune: Part Two details with artwork, metadata and overview"></a>
</p>

<p align="center">
  <a href="docs/screenshots/mobile-trending.webp"><img src="docs/screenshots/mobile-trending.webp" width="160" alt="Mobile Trending page with a two-column poster grid and filters"></a>
  <a href="docs/screenshots/mobile-navigation.webp"><img src="docs/screenshots/mobile-navigation.webp" width="160" alt="Mobile navigation drawer with links to Home, Trending, Popular, Movies, TV Shows and People"></a>
</p>

## Built with

React and React Router handle the interface and routes. Redux Toolkit stores movie, TV and person details. Vite builds the app, Tailwind CSS and component styles handle layout, and Axios retrieves TMDB data. CSS, the Web Animations API and IntersectionObserver coordinate the opening, section entrances and poster-to-detail transitions. The interface respects the system’s reduced-motion preference. [Design and engineering notes](docs/RELEASE_CANDIDATE.md)

## Run locally

Use Node.js 22.12+ or Node.js 24 LTS.

```sh
git clone https://github.com/Abhinav-Anil-5670/cinevault.git
cd cinevault
npm ci
```

Create an ignored `.env.local` file in the project root. Replace the placeholder with your TMDB API key, then restart Vite whenever the file changes. [Get a TMDB API key](https://developer.themoviedb.org/docs/faq#how-do-i-apply-for-an-api-key)

```dotenv
TMDB_API_KEY=your_tmdb_api_key
```

```sh
npm run dev -- --host 127.0.0.1
```

Open the local URL printed by Vite (usually `http://127.0.0.1:5173`). Run `npm run lint` and `npm run build` to check the project. Vite dev and preview proxy TMDB requests server-side. A static deployment built in proxy mode needs its own `/api/tmdb` handler and SPA fallback for detail links.

## Data and credits

<a href="https://www.themoviedb.org/"><img src="public/tmdb.svg" width="94" alt="TMDB"></a>

This product uses the TMDB API but is not endorsed or certified by TMDB.

Browsing requires a network connection. Artwork shown in the captures comes from TMDB, and trailers are provided through YouTube. Embedded playback depends on availability. Use the dialog’s external link when an embed cannot play. [TMDB attribution and usage](https://developer.themoviedb.org/docs/faq)
