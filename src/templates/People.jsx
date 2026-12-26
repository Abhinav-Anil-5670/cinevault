import Catalog from "../components/Catalog";

export default function People() {
  return <Catalog title="People" endpoint="/person/popular" mediaType="people" />;
}
