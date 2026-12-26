import { Link } from "react-router-dom";
import BackButton from "./BackButton";
import Loading from "./Loading";
import StatusMessage from "./StatusMessage";
import { imageUrl } from "../utils/media";

export default function DetailLayout({ backdrop, links = [], failure, retry, children }) {
  return (
    <main className="page-gutter relative isolate min-h-dvh w-full pb-10 sm:pb-14">
      {backdrop && (
        <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[clamp(28rem,65vw,55rem)]">
          <img
            src={imageUrl(backdrop, "w780")}
            srcSet={`${imageUrl(backdrop, "w780")} 780w, ${imageUrl(backdrop, "w1280")} 1280w, ${imageUrl(backdrop, "original")} 1920w`}
            sizes="100vw"
            alt=""
            className="h-full w-full object-cover object-[center_20%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-vault/65 via-vault/85 to-vault" />
        </div>
      )}
      <div className="mx-auto max-w-[100rem]">
        <nav aria-label="Page actions" className="flex min-h-16 flex-wrap items-center gap-1.5 py-2 sm:min-h-20 sm:gap-4">
          <BackButton />
          {links.filter((link) => link.href).map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer" aria-label={link.label} className="icon-button px-2">
              {link.icon ? <i className={`${link.icon} text-xl`} aria-hidden="true" /> : link.label}
            </a>
          ))}
          <Link to="/" className="icon-button px-3 font-medium">Home</Link>
        </nav>

        {children || (failure ? (
          <StatusMessage message={failure.message} retry={failure.canRetry ? retry : undefined} />
        ) : (
          <Loading variant="detail" label="Loading details" />
        ))}
      </div>
    </main>
  );
}
