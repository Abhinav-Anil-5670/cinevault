import Icon from "../components/Icon";
import StatusMessage from "../components/StatusMessage";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MediaImage from "../components/MediaImage";
import axios, { describeTmdbFailure } from "../utils/axios";
import { imageUrl, mediaLabel, mediaPath, mediaTitle } from "../utils/media";

export default function TopNav({ close }) {
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState(null);
  const input = useRef(null);
  const term = query.trim();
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
          setResponse({
            term,
            failure: describeTmdbFailure(error, "Search is unavailable. Try again in a moment."),
          });
        }
      }
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [term, attempt]);

  function move(event) {
    if (event.nativeEvent.isComposing) return;
    const links = [...event.currentTarget.querySelectorAll("a")];
    if (!links.length) return;
    const index = links.indexOf(event.target);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = index + (event.key === "ArrowDown" ? 1 : -1);
      (links[next] ?? input.current).focus();
    } else if (event.key === "Enter" && event.target === input.current) {
      links[0].click();
    }
  }

  return (
    <div role="search" onKeyDown={move}>
      <div className="search-input">
        <Icon name="search" />
        <input
          ref={input}
          type="search"
          enterKeyHint="search"
          aria-label="Search movies, TV shows, and people"
          placeholder="Movies, TV shows, people…"
          value={query}
          onChange={(event) => {
            if (event.target.value.trim() !== term) setResponse(null);
            setQuery(event.target.value);
          }}
        />
        {query && (
          <button
            aria-label="Clear search"
            className="icon-button"
            onClick={() => {
              setQuery("");
              setResponse(null);
              input.current.focus();
            }}
          >
            <Icon name="close" size={16} />
          </button>
        )}
      </div>
      <p className="sr-only" role="status">
        {result?.items?.length > 0 && `${result.items.length} matches. Use arrow keys to browse.`}
      </p>
      {term &&
        (result?.items?.length ? (
          <ul className="search-results" key={term}>
            {result.items.map((item) => (
              <li key={mediaPath(item)}>
                <Link to={mediaPath(item)} onClick={close}>
                  <MediaImage
                    src={imageUrl(
                      item.poster_path || item.profile_path || item.backdrop_path,
                      item.profile_path ? "w45" : "w92",
                    )}
                    width="40"
                    height="60"
                    loading="lazy"
                    className="h-15 w-10 shrink-0 object-cover"
                  />
                  <span className="grow wrap-anywhere">
                    {mediaTitle(item)}
                    <small>{mediaLabel(item)}</small>
                  </span>
                  <Icon name="arrow" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <StatusMessage
            message={result ? result.failure?.message || "No matching results." : "Searching…"}
            retry={
              result?.failure?.canRetry
                ? () => {
                    setResponse(null);
                    setAttempt(attempt + 1);
                  }
                : undefined
            }
          />
        ))}
    </div>
  );
}
