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
