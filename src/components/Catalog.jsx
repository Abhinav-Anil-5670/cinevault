import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios, { describeTmdbFailure } from "../utils/axios";
import { mediaPath } from "../utils/media";
import BackButton from "./BackButton";
import Loading from "./Loading";
import StatusMessage from "./StatusMessage";
import Card from "../templates/Card";

function CatalogResults({ endpoint, mediaType }) {
  const [results, setResults] = useState({ items: [], page: 0, hasMore: true });
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState(null);
  const loading = !failure && page > results.page;

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get(endpoint, { params: { page }, signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;

        setResults((previous) => {
          const seen = new Set(previous.items.map((item) => mediaPath(item, mediaType)));
          const additions = data.results.filter((item) => {
            const path = mediaPath(item, mediaType);
            if (!path || seen.has(path)) return false;
            seen.add(path);
            return true;
          });

          return {
            items: [...previous.items, ...additions],
            page,
            total: data.total_results,
            hasMore: data.results.length > 0 && page < Math.min(data.total_pages ?? 500, 500),
          };
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setFailure(describeTmdbFailure(error, "Couldn’t load results."));
      });
    return () => controller.abort();
  }, [endpoint, mediaType, page, attempt]);

  const next = () => {
    if (results.hasMore && !loading && !failure) setPage(results.page + 1);
  };

  const retry = () => {
    setFailure(null);
    setAttempt((previous) => previous + 1);
  };

  if (!results.items.length && loading) return <Loading variant="grid" label="Loading results" />;

  return (
    <>
      {results.total > 0 && (
        <p className="results-count" role="status">
          {results.items.length} of {results.total.toLocaleString()} results
        </p>
      )}
      {results.items.length > 0 && (
        <InfiniteScroll
          dataLength={results.items.length}
          loader={null}
          next={next}
          hasMore={results.hasMore && !failure}
          style={{ overflow: "visible" }}
        >
          <Card data={results.items} title={mediaType} />
        </InfiniteScroll>
      )}

      {failure ? (
        <div className="mt-4">
          <StatusMessage message={failure.message} retry={failure.canRetry ? retry : undefined} />
        </div>
      ) : loading ? (
        <Loading label="Loading more results" />
      ) : (
        <>
          {!results.items.length && <StatusMessage message="No results found." />}
          {results.hasMore && (
            <div className="mt-6 flex justify-center">
              <button type="button" className="primary-button" onClick={next}>
                Load more
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default function Catalog({ title, endpoint, mediaType, children }) {
  useEffect(() => {
    document.title = `Cinevault | ${title}`;
  }, [title]);

  return (
    <main className="wrap catalog">
      <div className="section-bar">
        <div className="flex items-center gap-4">
          <BackButton />
          <h1 className="display">{title}</h1>
        </div>
        {children && <div className="controls">{children}</div>}
      </div>
      <CatalogResults key={endpoint} endpoint={endpoint} mediaType={mediaType} />
    </main>
  );
}
