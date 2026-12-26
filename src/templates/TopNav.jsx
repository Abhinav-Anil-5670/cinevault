import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MediaImage from "../components/MediaImage";
import axios, { describeTmdbFailure } from "../utils/axios";
import { imageUrl, mediaPath, mediaTitle } from "../utils/media";

export default function TopNav() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(false);
  const [response, setResponse] = useState(null);
  const input = useRef(null);
  const searchId = useId();
  const term = query.trim();
  const showResults = active && Boolean(term);
  const result = response?.term === term ? response : null;

  useEffect(() => {
    if (!term) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const { data } = await axios.get("/search/multi", {
          params: { query: term },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setResponse({ term, items: data.results.filter((item) => mediaPath(item)) });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResponse({ term, failure: describeTmdbFailure(error, "Search is unavailable. Try again in a moment.") });
        }
      }
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [term]);

  const reset = () => {
    setQuery("");
    setResponse(null);
  };

  return (
    <div
      role="search"
      className="relative min-w-0 flex-1"
      onFocus={() => setActive(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          input.current.focus();
          setActive(false);
        }
      }}
    >
      <div className="flex min-h-12 items-center gap-2 rounded-lg border border-white/12 bg-white/5 px-3 focus-within:border-[#a89bf6]">
        <i className="ri-search-line shrink-0 text-lg text-zinc-400" aria-hidden="true" />
        <input
          ref={input}
          type="search"
          aria-label="Search movies, TV shows, and people"
          aria-controls={showResults ? searchId : undefined}
          placeholder="Search anything"
          value={query}
          onClick={() => setActive(true)}
          onChange={(event) => {
            if (event.target.value.trim() !== term) setResponse(null);
            setQuery(event.target.value);
            setActive(true);
          }}
          className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-zinc-400 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            className="icon-button -mr-2"
            onClick={() => {
              reset();
              input.current.focus();
            }}
          >
            <i className="ri-close-line text-xl" aria-hidden="true" />
          </button>
        )}
      </div>

      {showResults && (
        <div
          id={searchId}
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-[min(22rem,48dvh)] overflow-y-auto overscroll-contain rounded-lg border border-white/15 bg-[#292832] p-1 shadow-xl"
        >
          {result?.items?.length > 0 ? (
            <ul>
              {result.items.map((item) => (
                <li key={mediaPath(item)}>
                  <Link
                    to={mediaPath(item)}
                    onClick={() => {
                      reset();
                      setActive(false);
                    }}
                    className="flex min-h-14 items-center gap-3 rounded-md p-2 text-sm font-medium text-zinc-100 hover:bg-white/10 focus-visible:outline-offset-[-2px] sm:text-base"
                  >
                    <MediaImage
                      src={imageUrl(item.poster_path || item.profile_path || item.backdrop_path, "w92")}
                      width="36"
                      height="54"
                      className="aspect-[2/3] w-9 shrink-0 rounded bg-zinc-800 object-cover"
                    />
                    <span className="min-w-0 wrap-anywhere">{mediaTitle(item)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-3 py-4 text-sm text-zinc-300">
              {result ? result.failure?.message || "No matching results." : "Searching…"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
