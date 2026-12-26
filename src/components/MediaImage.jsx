import { useState } from "react";

export default function MediaImage({ src, className, ...attributes }) {
  const [failed, setFailed] = useState(null);

  if (!src || src === failed) {
    return (
      <div aria-hidden="true" className={`media-placeholder grid place-items-center ${className}`}>
        <i className="ri-image-line text-2xl text-zinc-500" />
      </div>
    );
  }

  return <img {...attributes} src={src} alt="" className={className} onError={() => setFailed(src)} />;
}
