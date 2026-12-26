import { useEffect, useState } from "react";
import axios, { describeTmdbFailure } from "../utils/axios";
import SideNav from "../templates/SideNav";
import TopNav from "../templates/TopNav";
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
    axios.get(`/trending/${category}/day`, { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      const featured = data.results.filter((item) => item.backdrop_path || item.poster_path);
      setResponse({
        category,
        items: data.results,
        wallpaper: featured[Math.floor(Math.random() * featured.length)] || data.results[0],
      });
    }).catch((error) => {
      if (!controller.signal.aborted) {
        setResponse({ category, failure: describeTmdbFailure(error, "Trending titles are temporarily unavailable.") });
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
    <div className="mx-auto grid min-h-dvh w-full items-start lg:grid-cols-[minmax(11rem,20%)_minmax(0,1fr)]">
      <SideNav />
      <main className="min-w-0">
        <div className="page-gutter flex min-h-16 items-center gap-2 py-2.5 sm:gap-4 lg:min-h-20">
          <SideNav mobile />
          <div className="w-full min-w-0 lg:max-w-2xl">
            <TopNav />
          </div>
        </div>

        {all.response?.wallpaper ? (
          <Header data={all.response.wallpaper} />
        ) : all.response ? (
          <div className="page-gutter py-6">
            <h1 className="mb-4 text-3xl font-black text-white">CineVault</h1>
            <StatusMessage
              message={all.response.failure?.message || "No featured titles are available."}
              retry={all.response.failure?.canRetry ? all.retry : undefined}
            />
          </div>
        ) : (
          <Loading variant="hero" label="Loading featured title" />
        )}

        <div className="page-gutter py-6 sm:py-8 lg:py-10">
          <HorizontalCard data={response?.items} title="Trending" emptyMessage={response?.items ? "No trending titles found." : ""}>
            <DropDown title="Trending category" options={["all", "tv", "movie"]} value={category} onChange={setCategory} />
          </HorizontalCard>
          {!response && <Loading label="Loading trending titles" />}
          {response?.failure && category !== "all" && (
            <StatusMessage message={response.failure.message} retry={response.failure.canRetry ? retry : undefined} />
          )}
        </div>
      </main>
    </div>
  );
}
