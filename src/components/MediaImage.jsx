import Icon from "./Icon";
import { useState } from "react";

export default function MediaImage({ src, className, ...attributes }) {
  const [failed, setFailed] = useState(null);

  if (!src || src === failed) {
    return (
      <div aria-hidden="true" className={`media-placeholder grid place-items-center ${className}`}>
        <Icon name="film" size={30} />
      </div>
    );
  }

  return <img {...attributes} src={src} alt="" className={className} onError={() => setFailed(src)} />;
}
