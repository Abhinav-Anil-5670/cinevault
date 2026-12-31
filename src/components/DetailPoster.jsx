import { useState } from "react";
import { usePosterFlight } from "../motion/poster";
import { imageSet, imageUrl } from "../utils/media";
import MediaImage from "./MediaImage";

export default function DetailPoster({ path, transfer }) {
  const [painted, setPainted] = useState(false);
  const ref = usePosterFlight(transfer);
  const preview = transfer && transfer.preview.poster_path === path && !painted;
  return (
    <div className="detail-poster" ref={ref} data-flight={transfer ? "" : undefined}
      style={preview ? { backgroundImage: `url("${transfer.src}")` } : undefined}>
      <MediaImage
        src={imageUrl(path)}
        onLoad={preview ? () => setPainted(true) : undefined}
        srcSet={imageSet(path, [185, 342, 500, 780])}
        sizes="(min-width: 1440px) 23rem, (min-width: 700px) 25vw, 28vw"
        width="500"
        height="750"
        className="size-full object-cover"
      />
    </div>
  );
}
