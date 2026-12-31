import { useEffect, useState } from "react";
import axios, { describeTmdbFailure } from "../utils/axios";
import { mediaPath } from "../utils/media";

import Header from "../templates/Header";
import HorizontalCard from "../templates/HorizontalCard";
import DropDown from "../templates/DropDown";
import Loading from "./Loading";
import StatusMessage from "./StatusMessage";

function useTrending(category) {
  const [response, setResponse] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!category) return;

    const controller = new AbortController();
    axios
      .get(`/trending/${category}/day`, { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const titles = data.results.filter((item) => mediaPath(item) && item.media_type !== "person");
        const featured = titles.filter((item) => item.backdrop_path);
        setResponse({
          category,
          items: data.results,
          features: (featured.length ? featured : titles).slice(0, 6),
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResponse({
            category,
            failure: describeTmdbFailure(error, "Trending titles are temporarily unavailable."),
          });
        }
      });
    return () => controller.abort();
  }, [category, attempt]);

  return {
    response: response?.category === category ? response : null,
    retry: () => {
      setResponse(null);
      setAttempt((previous) => previous + 1);
    },
  };
}

export default function Home() {
  const [category, setCategory] = useState("all");
  const all = useTrending("all");
  const filtered = useTrending(category === "all" ? null : category);
  const { response, retry } = category === "all" ? all : filtered;

  useEffect(() => {
    document.title = "Cinevault | Home";
  }, []);

  return (
    <main className="wrap home">
      {all.response?.features?.length ? (
        <Header items={all.response.features} />
      ) : all.response ? (
        <div className="py-6">
          <h1 className="display mb-4 text-5xl">Spotlight</h1>
          <StatusMessage
            message={all.response.failure?.message || "No featured titles are available."}
            retry={all.response.failure?.canRetry ? all.retry : undefined}
          />
        </div>
      ) : (
        <Loading variant="hero" label="Loading featured title" />
      )}

      <div className="collection">
        <HorizontalCard
          data={response?.items}
          title="Trending now"
          browse
          emptyMessage={response?.items ? "No trending titles found." : ""}
        >
          <DropDown
            title="Trending category"
            options={["all", "tv", "movie"]}
            value={category}
            onChange={setCategory}
          />
        </HorizontalCard>
        {!response && <Loading variant="grid" label="Loading trending titles" />}
        {response?.failure && category !== "all" && (
          <StatusMessage
            message={response.failure.message}
            retry={response.failure.canRetry ? retry : undefined}
          />
        )}
      </div>
    </main>
  );
}
