export default function Loading({ variant = "inline", label = "Loading" }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {variant === "grid" ? (
        <div aria-hidden="true" className="poster-grid">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-3">
              <div className="skeleton aspect-[2/3]" />
              <div className="skeleton h-4 w-3/4" />
            </div>
          ))}
        </div>
      ) : variant === "hero" ? (
        <div aria-hidden="true" className="mosaic">
          <div className="feature skeleton" />
          <div className="preview skeleton" />
          <div className="preview skeleton" />
        </div>
      ) : variant === "detail" ? (
        <div aria-hidden="true" className="detail-body">
          <div className="detail-poster skeleton" />
          <div className="space-y-5">
            <div className="skeleton h-16 w-3/4" />
            <div className="skeleton h-5 w-2/3" />
            <div className="skeleton h-24" />
          </div>
        </div>
      ) : (
        <div className="skeleton my-6 h-2" />
      )}
    </div>
  );
}
