import { useState } from "react";
import { Link } from "react-router-dom";
import { asyncloadpeople, removepeople } from "../store/actions/peopleActions";
import DetailLayout from "../components/DetailLayout";
import MediaImage from "../components/MediaImage";
import useDetails from "../components/useDetails";
import DropDown from "./DropDown";
import HorizontalCard from "./HorizontalCard";
import { formatDate, imageUrl, mediaPath, mediaTitle } from "../utils/media";

const gender = { 1: "Female", 2: "Male", 3: "Non-binary" };

export default function Peopledetails() {
  const { info, failure, retry } = useDetails("people", asyncloadpeople, removepeople);
  const [category, setCategory] = useState("movie");

  if (!info) return <DetailLayout failure={failure} retry={retry} />;

  const { detail, externalid, combinedCredits, movieCredits, tvCredits } = info;
  const social = [
    ["Wikidata", "https://www.wikidata.org/wiki/", externalid.wikidata_id],
    ["Facebook", "https://www.facebook.com/", externalid.facebook_id],
    ["Instagram", "https://www.instagram.com/", externalid.instagram_id],
    ["X", "https://www.twitter.com/", externalid.twitter_id],
  ]
    .filter(([, , id]) => id)
    .map(([label, url, id]) => ({ label, href: url + id }));
  const facts = [
    ["Profession", detail.known_for_department],
    ["Gender", gender[detail.gender]],
    ["Birthday", formatDate(detail.birthday)],
    ["Deathday", formatDate(detail.deathday)],
    ["Place of Birth", detail.place_of_birth],
    ["Also Known As", detail.also_known_as?.join(", ")],
  ];
  const credits = (category === "movie" ? movieCredits.cast : tvCredits.cast) ?? [];

  return (
    <DetailLayout links={social}>
      <div className="detail-body person">
        <MediaImage
          src={imageUrl(detail.profile_path, "h632")}
          width="421"
          height="632"
          className="detail-poster"
        />
        <div className="identity">
          <p className="eyebrow">
            People{detail.known_for_department && `  /  ${detail.known_for_department}`}
          </p>
          <h1 className="display">{mediaTitle(detail)}</h1>
        </div>
        <div className="synopsis">
          <section>
            <h2 className="display">Biography</h2>
            <p className="prose whitespace-pre-line">{detail.biography || "No biography available."}</p>
          </section>
          <details>
            <summary>Personal information</summary>
            <dl className="grid grid-cols-2 gap-4 pb-4 text-sm">
              {facts.map(([label, value], index) => (
                <div key={label} className={index >= 4 ? "col-span-full" : undefined}>
                  <dt className="text-muted">{label}</dt>
                  <dd>{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
      <div className="collection">
        <HorizontalCard
          title="Known for"
          data={combinedCredits.cast}
          emptyMessage="No credits available."
        />
      </div>
      <section className="collection" aria-labelledby="credits-heading">
        <div className="section-bar">
          <h2 id="credits-heading" className="display">
            Filmography
          </h2>
          <DropDown
            title="Credit category"
            options={["movie", "tv"]}
            value={category}
            onChange={setCategory}
          />
        </div>
        {credits.length > 0 ? (
          <ul key={category} aria-labelledby="credits-heading" tabIndex={0} className="filmography">
            {credits.map((credit, index) => (
              <li key={credit.credit_id || `${credit.id}-${index}`}>
                <Link to={mediaPath(credit, category)}>
                  <span>{formatDate(credit.release_date || credit.first_air_date, true) || "—"}</span>
                  <strong>{mediaTitle(credit)}</strong>
                  {credit.character && <span>as {credit.character}</span>}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No credits available for this category.</p>
        )}
      </section>
    </DetailLayout>
  );
}
