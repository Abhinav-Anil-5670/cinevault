import { useState } from "react";
import Dialog from "./Dialog";
import Icon from "./Icon";

export default function Trailer({ videos, title }) {
  const [open, setOpen] = useState(false);
  const youtube = videos?.results?.filter((video) => video.site === "YouTube" && video.key) ?? [];
  const trailer = youtube.find((video) => video.type === "Trailer") || youtube[0];
  if (!trailer) return <p className="text-sm text-muted">No trailer available.</p>;

  const key = encodeURIComponent(trailer.key);
  const label = trailer.type === "Trailer" ? "trailer" : "video";
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="primary-button trailer-trigger"
        onClick={() => setOpen(true)}
      >
        <Icon name="play" size={15} /> Watch {label}
      </button>
      {open && (
        <Dialog label={`${title} · ${label}`} onDismiss={() => setOpen(false)} className="cinema">
          <iframe
            title={trailer.name || title}
            src={`https://www.youtube-nocookie.com/embed/${key}`}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
          <a
            href={`https://www.youtube.com/watch?v=${key}`}
            target="_blank"
            rel="noreferrer"
            className="view-all justify-center py-4"
          >
            Open on YouTube <Icon name="arrow" size={15} />
          </a>
        </Dialog>
      )}
    </>
  );
}
