import { useState } from "react";
import Catalog from "../components/Catalog";
import DropDown from "./DropDown";

export default function Trending() {
  const [category, setCategory] = useState("all");
  const [duration, setDuration] = useState("day");

  return (
    <Catalog title="Trending" endpoint={`/trending/${category}/${duration}`} mediaType={category}>
      <DropDown title="Category" options={["all", "movie", "tv"]} value={category} onChange={setCategory} />
      <DropDown title="Duration" options={["day", "week"]} value={duration} onChange={setDuration} />
    </Catalog>
  );
}
