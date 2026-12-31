import { usePosterLink } from "../motion/poster";
import { memo } from "react";
import { Link } from "react-router-dom";
import MediaImage from "../components/MediaImage";
import Metadata from "../components/Metadata";
import { imageSet, imageUrl, mediaPath, mediaTitle } from "../utils/media";

export const Poster = memo(function Poster({ item, type, summary, showArt = true }) {
  const path = mediaPath(item, type);
  const onClick = usePosterLink(item, path);
  const portrait = item.profile_path;
  const art = portrait || item.poster_path || item.backdrop_path;
  const Heading = summary ? "h3" : "h2";

  return (
    <Link to={path} onClick={onClick} className="poster">
      <div className="art">
        {showArt && (
          <MediaImage
            src={imageUrl(art, portrait ? "h632" : "w342")}
            srcSet={
              portrait
                ? `${imageUrl(art, "w185")} 185w, ${imageUrl(art, "h632")} 421w`
                : imageSet(art, [185, 342, 500])
            }
            sizes="auto, (min-width: 1536px) 260px, (min-width: 1280px) 18vw, (min-width: 768px) 23vw, (min-width: 640px) 30vw, 45vw"
            width="342"
            height="513"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <Heading>{mediaTitle(item)}</Heading>
      <Metadata item={item} type={type} />
      {summary && item.overview && <p>{item.overview}</p>}
    </Link>
  );
});

export default function Card({ data, title }) {
  return (
    <ul className="poster-grid">
      {data.map((item) => (
        <li key={mediaPath(item, title)}>
          <Poster item={item} type={title} />
        </li>
      ))}
    </ul>
  );
}
