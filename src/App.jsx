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
    <main className="page-gutter grid min-h-dvh place-items-center py-10 text-center">
      <div>
        <h1 className="text-3xl font-bold">Page not found</h1>
        <Link to="/" className="primary-button mt-5">Back to Home</Link>
      </div>
    </main>
  );
}

export default function App() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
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
  );
}
