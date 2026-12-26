import { Link } from "react-router-dom";
import MediaImage from "../components/MediaImage";
import { imageUrl, mediaPath, mediaTitle } from "../utils/media";

export default function Card({ data, title }) {
  return (
    <ul className="poster-grid">
      {data.map((item) => {
        const path = mediaPath(item, title);
        if (!path) return null;

        return (
          <li key={path} className="min-w-0">
            <Link to={path} className="group block rounded-lg">
              <div className="relative overflow-hidden rounded-lg bg-zinc-800 shadow-lg shadow-black/25">
                <MediaImage
                  src={imageUrl(item.poster_path || item.profile_path || item.backdrop_path, "w342")}
                  width="342"
                  height="513"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[2/3] w-full object-cover transition-[filter] group-hover:brightness-110"
                />
                {item.vote_average > 0 && (
                  <span
                    aria-label={`User score ${Math.round(item.vote_average * 10)} percent`}
                    className="absolute bottom-2 right-2 rounded-full bg-amber-700 px-2 py-1 text-xs font-bold text-white sm:text-sm"
                  >
                    {Math.round(item.vote_average * 10)}%
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-sm font-semibold text-zinc-300 wrap-anywhere group-hover:text-white sm:mt-3 sm:text-base lg:text-lg">
                {mediaTitle(item)}
              </h2>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
