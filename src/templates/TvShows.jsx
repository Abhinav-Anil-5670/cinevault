import { useState } from "react";
import Catalog from "../components/Catalog";
import DropDown from "./DropDown";

export default function TvShows() {
  const [category, setCategory] = useState("airing_today");

  return (
    <Catalog title="TV Shows" endpoint={`/tv/${category}`} mediaType="tv">
      <DropDown
        title="Category"
        options={["airing_today", "on_the_air", "popular", "top_rated"]}
        value={category}
        onChange={setCategory}
      />
    </Catalog>
  );
}
