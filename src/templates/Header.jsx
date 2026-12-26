import { Link } from "react-router-dom";
import { imageUrl, mediaPath, mediaTitle } from "../utils/media";

export default function Header({ data }) {
  const image = data.backdrop_path || data.poster_path;
  const path = mediaPath(data);
  const date = data.release_date || data.first_air_date;
  const type = { tv: "TV", movie: "Movie", person: "Person" }[data.media_type];

  return (
    <section aria-label="Featured title" className="hero-height relative isolate flex items-end bg-zinc-900">
      {image && (
        <img
          src={imageUrl(image, "w780")}
          srcSet={`${imageUrl(image, "w780")} 780w, ${imageUrl(image, "w1280")} 1280w, ${imageUrl(image, "original")} 1920w`}
          sizes="(min-width: 1024px) 80vw, 100vw"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_25%]"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/65 to-black/15" />
      <div className="page-gutter w-full py-6 sm:py-9 lg:py-12">
        <h1 className="max-w-4xl text-3xl leading-tight font-black text-white wrap-anywhere sm:text-4xl lg:text-5xl">
          {mediaTitle(data)}
        </h1>
        {data.overview && (
          <p className="mt-3 line-clamp-3 max-w-2xl text-sm leading-relaxed text-zinc-100 sm:text-base">
            {data.overview}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-200">
          {date && <span><i className="ri-calendar-line mr-1 text-yellow-400" aria-hidden="true" /> {date}</span>}
          {type && <span><i className="ri-dvd-line mr-1 text-yellow-400" aria-hidden="true" /> {type}</span>}
        </div>
        {path && (
          <Link to={path} className="primary-button mt-4">
            View details <i className="ri-arrow-right-line" aria-hidden="true" />
          </Link>
        )}
      </div>
    </section>
  );
}
