import { useState } from "react";
import Catalog from "../components/Catalog";
import DropDown from "./DropDown";

export default function Movie() {
  const [category, setCategory] = useState("now_playing");

  return (
    <Catalog title="Movies" endpoint={`/movie/${category}`} mediaType="movie">
      <DropDown
        title="Category"
        options={["now_playing", "popular", "top_rated", "upcoming"]}
        value={category}
        onChange={setCategory}
      />
    </Catalog>
  );
}
