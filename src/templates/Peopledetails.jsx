import { useState } from "react";
import { Link } from "react-router-dom";
import { asyncloadpeople, removepeople } from "../store/actions/peopleActions";
import DetailLayout from "../components/DetailLayout";
import MediaImage from "../components/MediaImage";
import useDetails from "../components/useDetails";
import DropDown from "./DropDown";
import HorizontalCard from "./HorizontalCard";
import { imageUrl, mediaPath, mediaTitle } from "../utils/media";

const gender = { 1: "Female", 2: "Male", 3: "Non-binary" };

export default function Peopledetails() {
  const { info, failure, retry } = useDetails("people", asyncloadpeople, removepeople);
  const [category, setCategory] = useState("movie");

  if (!info) return <DetailLayout failure={failure} retry={retry} />;

  const { detail, externalid, combinedCredits, movieCredits, tvCredits } = info;
  const social = [
    ["Wikidata", "ri-earth-line", "https://www.wikidata.org/wiki/", externalid.wikidata_id],
    ["Facebook", "ri-facebook-fill", "https://www.facebook.com/", externalid.facebook_id],
    ["Instagram", "ri-instagram-fill", "https://www.instagram.com/", externalid.instagram_id],
    ["X", "ri-twitter-x-line", "https://www.twitter.com/", externalid.twitter_id],
  ].filter(([, , , id]) => id);
  const facts = [
    ["Profession", detail.known_for_department],
    ["Gender", gender[detail.gender]],
    ["Birthday", detail.birthday],
    ["Deathday", detail.deathday],
    ["Place of Birth", detail.place_of_birth],
    ["Also Known As", detail.also_known_as?.join(", ")],
  ];
  const credits = (category === "movie" ? movieCredits.cast : tvCredits.cast) ?? [];

  return (
    <DetailLayout>
      <div className="mx-auto grid max-w-7xl items-start gap-x-8 gap-y-5 md:grid-cols-[minmax(11rem,25%)_minmax(0,1fr)] lg:gap-x-12">
        <h1 className="text-3xl leading-tight font-black text-white wrap-anywhere sm:text-4xl md:col-start-2 md:row-start-1 lg:text-5xl">
          {detail.name}
        </h1>

        <aside className="min-w-0 md:col-start-1 md:row-span-2 md:row-start-1">
          <MediaImage
            src={imageUrl(detail.profile_path, "w342")}
            width="342"
            height="513"
            className="aspect-[2/3] w-36 rounded-lg bg-zinc-800 object-cover shadow-xl shadow-black/30 sm:w-44 md:w-full"
          />
          {social.length > 0 && (
            <nav aria-label="External profiles" className="mt-3 flex flex-wrap gap-1 border-b border-white/15 pb-3">
              {social.map(([label, icon, url, id]) => (
                <a key={label} href={url + id} target="_blank" rel="noreferrer" aria-label={label} className="icon-button">
                  <i className={`${icon} text-xl`} aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
          <section className="mt-5">
            <h2 className="text-xl font-semibold text-zinc-200">Personal Info</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm wrap-anywhere md:grid-cols-1 md:text-base">
              {facts.map(([label, value], index) => (
                <div key={label} className={index >= 4 ? "col-span-full" : undefined}>
                  <dt className="font-semibold text-zinc-200">{label}</dt>
                  <dd className="mt-0.5 text-zinc-300">{value || "—"}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>

        <div className="min-w-0 space-y-7 md:col-start-2 md:row-start-2">
          <section>
            <h2 className="text-xl font-semibold text-zinc-200">Overview</h2>
            <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-zinc-300 wrap-anywhere">
              {detail.biography || "No biography available."}
            </p>
          </section>

          <HorizontalCard title="Known For" data={combinedCredits.cast} emptyMessage="No credits available." />

          <section aria-labelledby="credits-heading">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id="credits-heading" className="text-xl font-semibold text-zinc-200 sm:text-2xl">Movies and TV Shows</h2>
              <DropDown title="Credit category" options={["movie", "tv"]} value={category} onChange={setCategory} />
            </div>
            {credits.length > 0 ? (
              <ul
                aria-labelledby="credits-heading"
                tabIndex={0}
                className="media-rail max-h-[min(30rem,55dvh)] divide-y divide-white/10 overflow-y-auto rounded-lg border border-white/15 bg-zinc-900/50 p-1"
              >
                {credits.map((credit, index) => (
                  <li key={credit.credit_id || `${credit.id}-${index}`}>
                    <Link to={mediaPath(credit, category)} className="block min-h-11 rounded px-3 py-3 text-sm text-zinc-100 wrap-anywhere hover:bg-white/10 focus-visible:outline-offset-[-2px] sm:px-4 sm:text-base">
                      <span className="font-semibold">{mediaTitle(credit)}</span>
                      {credit.character && <span className="mt-0.5 block text-zinc-300">as {credit.character}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-zinc-300">No credits available for this category.</p>
            )}
          </section>
        </div>
      </div>
    </DetailLayout>
  );
}
