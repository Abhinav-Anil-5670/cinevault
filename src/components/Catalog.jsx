import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios, { describeTmdbFailure } from "../utils/axios";
import { mediaPath } from "../utils/media";
import BackButton from "./BackButton";
import Loading from "./Loading";
import StatusMessage from "./StatusMessage";
import Card from "../templates/Card";
import TopNav from "../templates/TopNav";

function CatalogResults({ endpoint, mediaType }) {
  const [results, setResults] = useState({ items: [], page: 0, hasMore: true });
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState(null);
  const loading = !failure && page > results.page;

  useEffect(() => {
    const controller = new AbortController();
    axios.get(endpoint, { params: { page }, signal: controller.signal }).then(({ data }) => {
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
          hasMore: data.results.length > 0 && page < Math.min(data.total_pages ?? 500, 500),
        };
      });
    }).catch((error) => {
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
              <button type="button" className="primary-button" onClick={next}>Load more</button>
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
    <main className="page-gutter mx-auto min-h-dvh w-full py-3 pb-10 sm:py-5 sm:pb-12">
      <div className="mb-5 grid min-w-0 gap-3 md:mb-7 md:grid-cols-[auto_minmax(0,1fr)] md:items-center lg:gap-8">
        <div className="flex min-w-0 items-center gap-2">
          <BackButton />
          <h1 className="text-2xl font-semibold text-zinc-200 wrap-anywhere">{title}</h1>
        </div>
        <div className="grid min-w-0 gap-3 sm:flex sm:items-center sm:justify-end">
          <div className="min-w-0 sm:w-full sm:max-w-2xl">
            <TopNav />
          </div>
          {children && <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-nowrap">{children}</div>}
        </div>
      </div>
      <CatalogResults key={endpoint} endpoint={endpoint} mediaType={mediaType} />
    </main>
  );
}
