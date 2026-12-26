# CineVault

CineVault is a web application that provides detailed information about movies, TV shows, and celebrities.  
It uses the [TMDb API](https://www.themoviedb.org/documentation/api) to fetch real-time data such as trending titles, popular picks, and individual details.

---

## Features

- **Movies & TV Shows**
  - Browse a complete list of movies and TV shows.
  - Trending section with a **drop-down menu** to filter between movies and shows.
  - Popular section highlighting widely liked titles.
  - Dedicated detail pages for each movie and TV show.
  - Open available trailers on YouTube from movie and TV details.
  - External links available for **IMDb**, **Wikidata**, and the movie/TV show’s **official website**. 

- **Celebrities**
  - Browse a list of celebrities.
  - Individual detail pages with specific information when clicked.
  - External links available for **Instagram**, **Facebook**, and **Twitter**.

- **Search**
  - Global search bar to find movies, TV shows, or celebrities.
  - Clicking a result navigates directly to its details page.

- **UI Features**
  - Dynamic header image that updates with the currently popular movie/show.

---

## Tech Stack

- **Frontend:** Vite + React + Redux
- **API:** TMDb API
- **Styling:** TailwindCSS

The interface adapts from two-column mobile grids to wider desktop layouts, with a mobile navigation drawer and scrollable title carousels.

---

## Installation & Setup

1. Clone the repository and enter the project directory.
   ```bash
   git clone https://github.com/Abhinav-Anil-5670/cinevault
   cd cinevault
   ```
2. Install dependencies.
   ```bash
   npm install
   ```
3. Copy the **API Key** from your [TMDB API settings](https://www.themoviedb.org/settings/api) into an ignored `.env.local` file in the project root.
   ```dotenv
   TMDB_API_KEY=your_tmdb_api_key
   ```
4. Start the dev server. Restart it after changing `.env.local`.
   ```bash
   npm run dev
   ```

The API key stays on the Vite server during development and preview. A static production deployment needs a server-side route at `/api/tmdb` to forward requests to TMDB. The app also supports the existing `VITE_AUTHORIZATION` read access token configuration. Vite exposes that variable to the browser. [Vite environment variable documentation](https://vite.dev/guide/env-and-mode.html#env-variables)

## Future Improvements
- Improved trailer playback experience.

## License
This project is for educational purposes only.
All data is provided by [TMDb](https://www.themoviedb.org/).

