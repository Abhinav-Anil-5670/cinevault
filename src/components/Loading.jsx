export default function Loading({ variant = "inline", label = "Loading" }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {variant === "grid" ? (
        <div aria-hidden="true" className="poster-grid">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-3 motion-safe:animate-pulse">
              <div className="aspect-[2/3] rounded-lg bg-zinc-800" />
              <div className="h-4 w-3/4 rounded bg-zinc-800" />
            </div>
          ))}
        </div>
      ) : variant === "hero" ? (
        <div aria-hidden="true" className="hero-height bg-zinc-800 motion-safe:animate-pulse" />
      ) : variant === "detail" ? (
        <div aria-hidden="true" className="grid gap-6 sm:grid-cols-[minmax(9rem,25%)_minmax(0,1fr)]">
          <div className="mx-auto aspect-[2/3] w-40 rounded-lg bg-zinc-800 motion-safe:animate-pulse sm:w-full" />
          <div className="space-y-5 motion-safe:animate-pulse">
            <div className="h-9 w-3/4 rounded bg-zinc-800" />
            <div className="h-5 w-2/3 rounded bg-zinc-800" />
            <div className="h-24 w-full rounded bg-zinc-800" />
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="flex justify-center py-6">
          <span className="h-7 w-7 rounded-full border-2 border-zinc-600 border-t-[#a89bf6] motion-safe:animate-spin" />
        </div>
      )}
    </div>
  );
}
