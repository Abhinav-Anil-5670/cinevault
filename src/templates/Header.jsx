import { useState } from "react";
import { Link } from "react-router-dom";
import { imageSet, imageUrl, mediaLabel, mediaPath, mediaTitle } from "../utils/media";
import Icon from "../components/Icon";
import MediaImage from "../components/MediaImage";
import Metadata from "../components/Metadata";

const number = (index) => String(index + 1).padStart(2, "0");

function Still({ item, lead }) {
  const path = item.backdrop_path || item.poster_path;
  return (
    <MediaImage
      className="still"
      src={imageUrl(path, "w780")}
      srcSet={imageSet(path, lead ? [780, 1280] : [300, 780])}
      sizes={lead ? "(min-width: 800px) 65vw, 100vw" : "(min-width: 800px) 28vw, 48vw"}
      fetchPriority={lead ? "high" : "auto"}
    />
  );
}

export default function Header({ items }) {
  const [index, setIndex] = useState(0);
  const item = items[index];
  const title = mediaTitle(item);
  const count = items.length;
  const previews = [1, 2].slice(0, count - 1).map((step) => (index + step) % count);
  const change = (step) => setIndex((current) => (current + step + count) % count);

  return (
    <section aria-label="Featured titles" className={`mosaic tiles-${previews.length}`}>
      <article className="feature">
        <Still key={item.id} item={item} lead />
        <div className="eyebrow spotlight">
          <span /> In the spotlight
        </div>
        <div className="feature-body" aria-live="polite" aria-atomic="true">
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
      {previews.map((i) => (
        <Link key={mediaPath(items[i])} to={mediaPath(items[i])} className="preview">
          <Still item={items[i]} />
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
