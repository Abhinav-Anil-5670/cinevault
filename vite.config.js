import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function tmdbProxy(apiKey) {
  function mount(server) {
    server.middlewares.use("/api/tmdb", async (request, response) => {
      if (request.method !== "GET") {
        response.writeHead(405, { Allow: "GET" }).end();
        return;
      }

      const prefix = "https://api.themoviedb.org/3/";
      const target = new URL(prefix + request.url.replace(/^\/+/, ""));
      if (!target.href.startsWith(prefix)) {
        response.writeHead(400).end();
        return;
      }
      target.searchParams.set("api_key", apiKey);

      try {
        const upstream = await fetch(target, {
          headers: { Accept: "application/json" },
          redirect: "error",
          signal: AbortSignal.timeout(15000),
        });
        const body = await upstream.text();
        response.writeHead(upstream.status, {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        }).end(body);
      } catch {
        response.writeHead(502, { "Content-Type": "application/json" })
          .end(JSON.stringify({ status_message: "TMDB is unavailable." }));
      }
    });
  }

  return { name: "cinevault-tmdb-proxy", configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig(({ mode }) => {
  const directory = fileURLToPath(new URL(".", import.meta.url));
  const apiKey = loadEnv(mode, directory, "TMDB_").TMDB_API_KEY?.trim();

  return {
    plugins: [react(), tailwindcss(), ...(apiKey ? [tmdbProxy(apiKey)] : [])],
    define: { __TMDB_PROXY_ENABLED__: JSON.stringify(Boolean(apiKey)) },
  };
});
