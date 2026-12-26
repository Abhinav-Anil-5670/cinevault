import { asyncloadtv, removetv } from "../store/actions/tvActions";
import useDetails from "../components/useDetails";
import TitleDetails from "../components/TitleDetails";

export default function Tvdetails() {
  const detail = useDetails("tv", asyncloadtv, removetv);
  return <TitleDetails {...detail} type="tv" />;
}
