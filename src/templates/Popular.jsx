import { useState } from "react";
import Catalog from "../components/Catalog";
import DropDown from "./DropDown";

export default function Popular() {
  const [category, setCategory] = useState("movie");

  return (
    <Catalog title="Popular" endpoint={`/${category}/popular`} mediaType={category}>
      <DropDown title="Category" options={["movie", "tv"]} value={category} onChange={setCategory} />
    </Catalog>
  );
}
