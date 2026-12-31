import DetailLayout from "./DetailLayout";
import MediaImage from "./MediaImage";
import Trailer from "./Trailer";
import HorizontalCard from "../templates/HorizontalCard";
import { imageSet, imageUrl, mediaTitle } from "../utils/media";

export default function TitleDetails({ info, failure, retry, type }) {
  if (!info) return <DetailLayout failure={failure} retry={retry} />;

  const { detail, externalid, recommendations, similar, videos, translations } = info;
  const date = detail.release_date || detail.first_air_date;
  const genres = detail.genres?.map(({ name }) => name).join("  /  ");
  const links = [
    { label: "Official website", href: detail.homepage },
    {
      label: "Wikidata",
      href: externalid.wikidata_id && `https://www.wikidata.org/wiki/${externalid.wikidata_id}`,
    },
    { label: "IMDb", href: externalid.imdb_id && `https://www.imdb.com/title/${externalid.imdb_id}` },
  ];

  return (
    <DetailLayout backdrop={detail.backdrop_path} links={links}>
      <div className="detail-body">
        <MediaImage
          src={imageUrl(detail.poster_path)}
          srcSet={imageSet(detail.poster_path, [185, 342, 500, 780])}
          sizes="(min-width: 1440px) 23rem, (min-width: 700px) 25vw, 28vw"
          width="500"
          height="750"
          className="detail-poster"
        />
        <div className="identity">
          <p className="eyebrow">
            {type === "movie" ? "Movie" : "TV Show"}
            {date && `  /  ${date.slice(0, 4)}`}
          </p>
          <h1 className="display">{mediaTitle(detail)}</h1>
          {detail.tagline && <p className="tagline">{detail.tagline}</p>}
        </div>
        <div className="synopsis">
          <div className="facts">
            {typeof detail.vote_average === "number" && (
              <strong>{Math.round(detail.vote_average * 10)}% user score</strong>
            )}
            {date && <time dateTime={date}>{date}</time>}
            {detail.runtime > 0 && <span>{detail.runtime} min</span>}
            {detail.number_of_seasons > 0 && (
              <span>
                {detail.number_of_seasons} {detail.number_of_seasons === 1 ? "season" : "seasons"}
              </span>
            )}
            {genres && <span>{genres}</span>}
          </div>
          <Trailer videos={videos} title={mediaTitle(detail)} />
          <section>
            <h2 className="display">Overview</h2>
            <p className="prose">{detail.overview || "No overview available."}</p>
          </section>
          {translations.length > 0 && (
            <details>
              <summary>Translations ({translations.length})</summary>
              <p className="prose">{translations.join(", ")}</p>
            </details>
          )}
        </div>
      </div>
      <div className="collection">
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
