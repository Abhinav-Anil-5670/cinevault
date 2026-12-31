import { useMotionLifecycle } from "./motion/lifecycle";
import SideNav from "./templates/SideNav";
import { useLayoutEffect } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Home from "./components/Home";
import Trending from "./templates/Trending";
import Popular from "./templates/Popular";
import Movie from "./templates/Movie";
import TvShows from "./templates/TvShows";
import People from "./templates/People";
import Moviedetails from "./templates/Moviedetails";
import Peopledetails from "./templates/Peopledetails";
import Tvdetails from "./templates/Tvdetails";

function MissingPage() {
  return (
    <main className="wrap grid min-h-[65dvh] place-items-center py-10 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="display mt-3 text-6xl">Page not found</h1>
        <Link to="/" className="primary-button mt-5">
          Back to Home
        </Link>
      </div>
    </main>
  );
}

export default function App() {
  const { pathname } = useLocation();
  useMotionLifecycle(pathname);

  useLayoutEffect(() => {
    if (document.activeElement !== document.body) {
      document.getElementById("content").focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a href="#content" className="skip">
        Skip to content
      </a>
      <SideNav />
      <div id="content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/popular" element={<Popular />} />
          <Route path="/movie" element={<Movie />} />
          <Route path="/movie/details/:id" element={<Moviedetails />} />
          <Route path="/tvshows" element={<TvShows />} />
          <Route path="/tv/details/:id" element={<Tvdetails />} />
          <Route path="/people" element={<People />} />
          <Route path="/people/details/:id" element={<Peopledetails />} />
          <Route path="*" element={<MissingPage />} />
        </Routes>
      </div>
      <footer className="wrap credits" aria-label="Credits">
        <a href="https://www.themoviedb.org">
          <img src="/tmdb.svg" width="94" height="13" alt="TMDB" />
        </a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </footer>
    </>
  );
}
