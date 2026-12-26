import { asyncloadmovie, removemovie } from "../store/actions/movieActions";
import useDetails from "../components/useDetails";
import TitleDetails from "../components/TitleDetails";

export default function Moviedetails() {
  const detail = useDetails("movie", asyncloadmovie, removemovie);
  return <TitleDetails {...detail} type="movie" />;
}
