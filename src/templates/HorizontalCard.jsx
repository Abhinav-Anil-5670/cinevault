import { useSectionArrival } from "../motion/lifecycle";
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { Poster } from "./Card";
import { mediaPath } from "../utils/media";

export default function HorizontalCard({
  data,
  title,
  browse,
  mediaType,
  children,
  emptyMessage = "No titles available.",
}) {
  const section = useSectionArrival();
  const rail = useRef(null);
  const heading = useId();
  const [visibleThrough, setVisibleThrough] = useState(2);
  const [edges, setEdges] = useState({ start: true, end: true });
  const lastEdges = useRef(edges);
  const items = (data ?? []).filter((item) => mediaPath(item, mediaType));
  const count = items.length;

  function updateEdges(element) {
    const start = element.scrollLeft <= 1;
    const end = element.scrollLeft + element.clientWidth >= element.scrollWidth - 1;
    if (lastEdges.current.start !== start || lastEdges.current.end !== end) {
      lastEdges.current = { start, end };
      setEdges(lastEdges.current);
    }
  }

  useEffect(() => {
    const element = rail.current;
    if (!element) return;

    const observer = new ResizeObserver(() => updateEdges(element));
    observer.observe(element);
    // Keep the next few posters ready without fetching an entire filmography.
    const nearby = new IntersectionObserver(
      (entries) => {
        const indices = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => Number(entry.target.dataset.index));
        if (indices.length) setVisibleThrough((previous) => Math.max(previous, ...indices));
      },
      { root: element, rootMargin: "0px 30%" },
    );
    for (const child of element.children) nearby.observe(child);
    return () => {
      observer.disconnect();
      nearby.disconnect();
    };
  }, [count, data]);

  function move(direction) {
    rail.current.scrollBy({
      left: direction * rail.current.clientWidth * 0.85,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section ref={section} aria-labelledby={heading} className="min-w-0 reel">
      <div className="section-bar">
        <h2 id={heading} className="display">
          {browse && <Icon name="trend" size={26} />}
          {title}
        </h2>
        <div className="controls">
          {children}
          {browse && (
            <Link className="view-all" to="/trending">
              View all <Icon name="arrow" size={15} />
            </Link>
          )}
          {(browse || (count > 0 && (!edges.start || !edges.end))) && (
            <div className="flex gap-1">
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  className="icon-button"
                  aria-label={`${step < 0 ? "Previous" : "Next"} ${title.toLowerCase()}`}
                  disabled={!count || (step < 0 ? edges.start : edges.end)}
                  onClick={() => move(step)}
                >
                  <Icon name={step < 0 ? "left" : "right"} size={17} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {count > 0 ? (
        <ul ref={rail} onScroll={(event) => updateEdges(event.currentTarget)} className="media-rail">
          {items.map((item, index) => (
            <li data-index={index} key={item.credit_id || `${mediaPath(item, mediaType)}-${index}`}>
              <Poster item={item} type={mediaType} summary showArt={index <= visibleThrough} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{emptyMessage}</p>
      )}
    </section>
  );
}
