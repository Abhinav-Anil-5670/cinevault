import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { imageSet, imageUrl, mediaLabel, mediaPath, mediaTitle } from "../utils/media";
import { canMove } from "../motion/lifecycle";
import Icon from "../components/Icon";
import MediaImage from "../components/MediaImage";
import Metadata from "../components/Metadata";

const number = (index) => String(index + 1).padStart(2, "0");

function still(item, lead = false) {
  const path = item.backdrop_path || item.poster_path;
  return {
    sizes: lead ? "(min-width: 800px) 65vw, 100vw" : "(min-width: 800px) 28vw, 48vw",
    srcSet: imageSet(path, lead ? [780, 1280] : [300, 780]),
    src: imageUrl(path, "w780"),
  };
}

function useSpotlight(items, feature) {
  const [request, setRequest] = useState({ at: 0, step: 1 });
  const [slide, setSlide] = useState({ index: 0 });
  const { at, step } = request;
  const current = slide.index;

  useEffect(() => {
    if (current === at) return;
    let stale = false;
    let exit;
    let timeout;
    const image = new Image();
    const source = still(items[at], true);

    async function prepare() {
      // Keep the current title, destination and art together until the next still is ready.
      if (source.src) {
        image.sizes = source.sizes;
        image.srcset = source.srcSet;
        image.src = source.src;
        try {
          await Promise.race([
            image.decode(),
            new Promise(resolve => { timeout = window.setTimeout(resolve, 2500); }),
          ]);
        } catch {
          // An unavailable still uses MediaImage's fallback. The title remains navigable.
        }
      }
      if (stale) return;
      const node = feature.current;
      const previous = node.querySelector("img.lead")?.currentSrc;
      if (canMove() && node.animate) {
        const copy = node.querySelector(".feature-copy");
        exit = copy.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-7px)" }], {
          duration: parseFloat(getComputedStyle(node).getPropertyValue("--beat")),
          fill: "forwards",
        });
        await exit.finished.catch(() => {});
      }
      if (!stale) setSlide({ index: at, previous: canMove() ? previous : null, step });
    }
    prepare();
    return () => {
      stale = true;
      window.clearTimeout(timeout);
      exit?.cancel();
      image.removeAttribute("srcset");
      image.removeAttribute("src");
    };
  }, [at, current, feature, items, step]);

  const change = (direction) => {
    const next = (at + direction + items.length) % items.length;
    setRequest({ at: next, step: direction });
    if (!canMove()) setSlide({ index: next });
  };
  return { ...slide, change, pending: current !== at };
}

export default function Header({ items }) {
  const feature = useRef(null);
  const { index, change, previous, pending, step } = useSpotlight(items, feature);
  const item = items[index];
  const title = mediaTitle(item);
  const count = items.length;
  const previews = [1, 2].slice(0, count - 1).map((offset) => (index + offset) % count);

  return (
    <section aria-label="Featured titles" className={`mosaic tiles-${previews.length}`} data-step={step}>
      <article ref={feature} className="feature">
        <div className="exposure" key={mediaPath(item)}>
          {previous && <img className="still outgoing" src={previous} alt="" />}
          <MediaImage className="still lead" {...still(item, true)} fetchPriority="high" />
        </div>
        <div className="eyebrow spotlight">
          <span /> In the spotlight
          <div className="frames" aria-hidden="true">
            {items.map((entry, i) => <i key={mediaPath(entry)} className={i === index ? "selected" : ""} />)}
          </div>
        </div>
        <div className="feature-body" aria-live="polite" aria-atomic="true" aria-busy={pending}>
          <div key={mediaPath(item)} className="feature-copy">
            <Metadata item={item} />
            <h1 className={`display ${title.length > 32 ? "long" : ""}`}>{title}</h1>
            {item.overview && <p>{item.overview}</p>}
          </div>
        </div>
        <div className="feature-actions">
          <Link to={mediaPath(item)} className="primary-button">
            View details <Icon name="arrow" size={17} />
          </Link>
          {count > 1 && (
            <div className="pager">
              <span className="counter">
                {number(index)} <span>/</span> {number(count - 1)}
              </span>
              <button className="icon-button" aria-label="Previous feature" onClick={() => change(-1)}>
                <Icon name="left" />
              </button>
              <button className="icon-button" aria-label="Next feature" onClick={() => change(1)}>
                <Icon name="right" />
              </button>
            </div>
          )}
        </div>
      </article>
      {previews.map((i, slot) => (
        <Link key={slot + mediaPath(items[i])} to={mediaPath(items[i])} className="preview">
          <MediaImage className="still" {...still(items[i])} />
          <b className="frame-index" aria-hidden="true">{number(i)}</b>
          <div className="preview-label">
            <div>
              <span>{mediaLabel(items[i])}</span>
              <h2 className="display">{mediaTitle(items[i])}</h2>
            </div>
            <Icon name="arrow" />
          </div>
        </Link>
      ))}
    </section>
  );
}
