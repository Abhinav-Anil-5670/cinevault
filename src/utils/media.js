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
  const year = (item.release_date || item.first_air_date)?.slice(0, 4);
  return [item.known_for_department || kind, year].filter(Boolean).join("  ·  ");
}

export function imageSet(path, sizes) {
  return path ? sizes.map((size) => `${imageUrl(path, "w" + size)} ${size}w`).join(", ") : undefined;
}
