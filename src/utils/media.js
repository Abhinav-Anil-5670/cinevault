const detailTypes = { movie: "movie", tv: "tv", person: "people", people: "people" };

export function mediaPath(item, fallbackType) {
  const type = detailTypes[item.media_type || fallbackType];
  return type && item.id != null ? `/${type}/details/${item.id}` : null;
}

export function mediaTitle(item) {
  return item.title || item.name || item.original_title || item.original_name || "Untitled";
}

export function imageUrl(path, size = "w500") {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : undefined;
}

export function mediaLabel(item, type) {
  const kind = { tv: "TV Show", movie: "Movie", person: "Person", people: "Person" }[
    item.media_type || type
  ];
  const year = formatDate(item.release_date || item.first_air_date, true);
  return [item.known_for_department || kind, year].filter(Boolean).join("  ·  ");
}

export function imageSet(path, sizes) {
  return path ? sizes.map((size) => `${imageUrl(path, "w" + size)} ${size}w`).join(", ") : undefined;
}

const calendar = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

export function formatDate(value, yearOnly = false) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return null;
  const date = new Date(value);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== value) return null;
  return yearOnly ? value.slice(0, 4) : calendar.format(date);
}

export function hasRating({ vote_average: average, vote_count: count }) {
  return Number.isFinite(average) && average >= 0 && average <= 10 &&
    (count === undefined ? average > 0 : Number.isInteger(count) && count > 0);
}
