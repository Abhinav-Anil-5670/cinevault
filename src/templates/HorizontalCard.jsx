import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MediaImage from "../components/MediaImage";
import { imageUrl, mediaPath, mediaTitle } from "../utils/media";

export default function HorizontalCard({ data = [], title, mediaType, children, emptyMessage = "No titles available." }) {
  const rail = useRef(null);
  const heading = useId();
  const [edges, setEdges] = useState({ start: true, end: true });
  const items = data.filter((item) => mediaPath(item, mediaType));
  const count = items.length;

  function updateEdges(element) {
    const start = element.scrollLeft <= 1;
    const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
    setEdges((previous) => previous.start === start && previous.end === end ? previous : { start, end });
  }

  useEffect(() => {
    const element = rail.current;
    if (!element) return;

    const observer = new ResizeObserver(() => updateEdges(element));
    observer.observe(element);
    return () => observer.disconnect();
  }, [count]);

  function move(direction) {
    rail.current.scrollBy({
      left: direction * rail.current.clientWidth * 0.85,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section aria-labelledby={heading} className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 sm:mb-4">
        <h2 id={heading} className="text-xl font-semibold text-zinc-200 sm:text-2xl">{title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          {children}
          {count > 0 && (!edges.start || !edges.end) && (
            <div className="flex items-center gap-1">
              <button type="button" className="icon-button border border-white/10" aria-label={`Previous ${title.toLowerCase()}`} disabled={edges.start} onClick={() => move(-1)}>
                <i className="ri-arrow-left-s-line text-xl" aria-hidden="true" />
              </button>
              <button type="button" className="icon-button border border-white/10" aria-label={`Next ${title.toLowerCase()}`} disabled={edges.end} onClick={() => move(1)}>
                <i className="ri-arrow-right-s-line text-xl" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {count > 0 ? (
        <ul
          ref={rail}
          onScroll={(event) => updateEdges(event.currentTarget)}
          className="media-rail flex snap-x snap-proximity gap-3 overflow-x-auto p-1 pb-4 sm:gap-4"
        >
          {items.map((item, index) => {
            const path = mediaPath(item, mediaType);
            return (
              <li key={item.credit_id || `${path}-${index}`} className="w-[min(68vw,13rem)] shrink-0 snap-start sm:w-52 xl:w-[min(18vw,16rem)]">
                <Link to={path} className="group block rounded-lg">
                  <MediaImage
                    src={imageUrl(item.backdrop_path || item.poster_path || item.profile_path, "w500")}
                    width="500"
                    height="281"
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full rounded-lg bg-zinc-800 object-cover transition-[filter] group-hover:brightness-110"
                  />
                  <h3 className="mt-2 line-clamp-2 text-base font-bold text-white wrap-anywhere sm:text-lg">
                    {mediaTitle(item)}
                  </h3>
                  {item.overview && <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-zinc-300">{item.overview}</p>}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-zinc-300">{emptyMessage}</p>
      )}
    </section>
  );
}
