import { hasRating, mediaLabel } from "../utils/media";
import Icon from "./Icon";

export default function Metadata({ item, type }) {
  return (
    <div className="metadata">
      <span>{mediaLabel(item, type)}</span>
      {hasRating(item) && (
        <span className="score" aria-label={`User score ${Math.round(item.vote_average * 10)} percent`}>
          <Icon name="star" size={13} />
          {item.vote_average.toFixed(1)}
        </span>
      )}
    </div>
  );
}
