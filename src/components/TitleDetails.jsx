import DetailLayout from "./DetailLayout";
import MediaImage from "./MediaImage";
import HorizontalCard from "../templates/HorizontalCard";
import { imageUrl, mediaTitle } from "../utils/media";

export default function TitleDetails({ info, failure, retry, type }) {
  if (!info) return <DetailLayout failure={failure} retry={retry} />;

  const { detail, externalid, recommendations, similar, videos, translations } = info;
  const date = detail.release_date || detail.first_air_date;
  const genres = detail.genres?.map(({ name }) => name).join(", ");
  const youtube = videos?.results?.filter((video) => video.site === "YouTube" && video.key) ?? [];
  const trailer = youtube.find((video) => video.type === "Trailer") || youtube[0];
  const links = [
    { label: "Official website", icon: "ri-external-link-line", href: detail.homepage },
    { label: "Wikidata", icon: "ri-earth-line", href: externalid.wikidata_id && `https://www.wikidata.org/wiki/${externalid.wikidata_id}` },
    { label: "IMDb", href: externalid.imdb_id && `https://www.imdb.com/title/${externalid.imdb_id}` },
  ];

  return (
    <DetailLayout backdrop={detail.backdrop_path} links={links}>
      <div className="grid items-start gap-5 sm:grid-cols-[minmax(9rem,26%)_minmax(0,1fr)] sm:gap-7 lg:gap-12">
        <MediaImage
          src={imageUrl(detail.poster_path)}
          srcSet={detail.poster_path ? `${imageUrl(detail.poster_path, "w342")} 342w, ${imageUrl(detail.poster_path)} 500w` : undefined}
          sizes="(min-width: 1440px) 20rem, (min-width: 640px) 24vw, 11rem"
          width="500"
          height="750"
          className="mx-auto aspect-[2/3] w-40 max-w-80 rounded-lg bg-zinc-800 object-cover shadow-xl shadow-black/40 sm:w-full"
        />
        <div className="min-w-0 wrap-anywhere">
          <h1 className="text-3xl leading-tight font-black text-white sm:text-4xl lg:text-5xl">
            {mediaTitle(detail)}
            {date && <small className="ml-2 inline-block text-base font-semibold text-zinc-300 sm:text-lg">({date.split("-")[0]})</small>}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-100 sm:text-base lg:gap-x-6">
            {typeof detail.vote_average === "number" && (
              <span className="inline-flex items-center gap-2 font-semibold">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-700 text-sm font-bold text-white">
                  {Math.round(detail.vote_average * 10)}%
                </span>
                User Score
              </span>
            )}
            {date && <time dateTime={date}>{date}</time>}
            {genres && <span>{genres}</span>}
            {detail.runtime > 0 && <span>{detail.runtime} min</span>}
          </div>

          {detail.tagline && <p className="mt-5 text-lg font-semibold text-zinc-300 italic sm:mt-7">{detail.tagline}</p>}

          <section className="mt-5 max-w-4xl">
            <h2 className="text-xl font-semibold text-white">Overview</h2>
            <p className="mt-1 leading-relaxed text-zinc-200">{detail.overview || "No overview available."}</p>
          </section>

          {translations.length > 0 && (
            <section className="mt-5 max-w-4xl">
              <h2 className="text-xl font-semibold text-white">{type === "movie" ? "Movie Translations" : "Translations"}</h2>
              <p className="mt-1 leading-relaxed text-zinc-200">{translations.join(", ")}</p>
            </section>
          )}

          {trailer && (
            <a
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(trailer.key)}`}
              target="_blank"
              rel="noreferrer"
              className="primary-button mt-6 w-full sm:w-auto sm:px-6"
            >
              <i className="ri-play-line text-xl" aria-hidden="true" /> Play Trailer
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>

      <div className="mt-8 border-t border-white/15 pt-5 sm:mt-10 sm:pt-7">
        <HorizontalCard
          title="Recommendations"
          data={recommendations.length ? recommendations : similar}
          mediaType={type}
          emptyMessage="No recommendations available."
        />
      </div>
    </DetailLayout>
  );
}
