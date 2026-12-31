import BackButton from "./BackButton";
import Icon from "./Icon";
import Loading from "./Loading";
import MediaImage from "./MediaImage";
import StatusMessage from "./StatusMessage";
import { imageSet, imageUrl } from "../utils/media";

export default function DetailLayout({ backdrop, links = [], failure, retry, children }) {
  return (
    <main className="detail wrap">
      {backdrop && (
        <div className="backdrop">
          <MediaImage
            src={imageUrl(backdrop, "w1280")}
            fetchPriority="high"
            srcSet={imageSet(backdrop, [780, 1280])}
            sizes="100vw"
            className="size-full object-cover object-[center_25%]"
          />
        </div>
      )}
      <nav aria-label="Page actions" className="detail-nav">
        <BackButton />
        {links
          .filter((link) => /^https?:\/\//i.test(link.href))
          .map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
              {link.label}
              <Icon name="arrow" size={14} />
            </a>
          ))}
      </nav>
      {children ||
        (failure ? (
          <StatusMessage message={failure.message} retry={failure.canRetry ? retry : undefined} />
        ) : (
          <Loading variant="detail" label="Loading details" />
        ))}
    </main>
  );
}
