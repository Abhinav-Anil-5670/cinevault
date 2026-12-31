import DetailLayout from "./DetailLayout";
import DetailPoster from "./DetailPoster";
import Loading from "./Loading";
import { useTransfer } from "../motion/poster";
import Trailer from "./Trailer";
import HorizontalCard from "../templates/HorizontalCard";
import { formatDate, hasRating, mediaTitle } from "../utils/media";

export default function TitleDetails({ info, failure, retry, type }) {
  const transfer = useTransfer();
  if (!info && (failure || !transfer)) return <DetailLayout failure={failure} retry={retry} />;

  const detail = info?.detail ?? transfer.preview;
  const { externalid = {}, recommendations, similar, videos, translations } = info ?? {};
  const date = detail.release_date || detail.first_air_date;
  const release = formatDate(date);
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
        <DetailPoster key={type + detail.id} path={detail.poster_path} transfer={transfer} />
        <div className="identity">
          <p className="eyebrow">
            {type === "movie" ? "Movie" : "TV Show"}
            {release && `  /  ${formatDate(date, true)}`}
          </p>
          <h1 className="display">{mediaTitle(detail)}</h1>
          {detail.tagline && <p className="tagline">{detail.tagline}</p>}
        </div>
        {!info ? (
          <Loading label="Loading details" />
        ) : (
          <div className="synopsis">
            <div className="facts">
              {hasRating(detail) && (
                <strong>{Math.round(detail.vote_average * 10)}% user score</strong>
              )}
              {release && <time dateTime={date}>{release}</time>}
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
        )}
      </div>
      {info && (
        <div className="collection">
          <HorizontalCard
            title="Recommendations"
            data={recommendations.length ? recommendations : similar}
            mediaType={type}
            emptyMessage="No recommendations available."
          />
        </div>
      )}
    </DetailLayout>
  );
}
