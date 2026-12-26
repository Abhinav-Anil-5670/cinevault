/* global __TMDB_PROXY_ENABLED__ */
import axios, { AxiosError } from "axios";

const missingAuthorization = "TMDB_AUTH_MISSING";
const token = __TMDB_PROXY_ENABLED__ ? undefined : import.meta.env.VITE_AUTHORIZATION?.trim().replace(/^Bearer(?:\s+|$)/i, "");

const instance = axios.create({
  baseURL: __TMDB_PROXY_ENABLED__ ? "/api/tmdb/" : "https://api.themoviedb.org/3/",
  headers: {
    accept: "application/json",
    Authorization: token ? `Bearer ${token}` : undefined,
  },
});

if (!__TMDB_PROXY_ENABLED__ && !token) {
  instance.interceptors.request.use(() => {
    throw new AxiosError("TMDB authorization is missing", missingAuthorization);
  });
}

export function describeTmdbFailure(error, fallback) {
  if (error?.code === missingAuthorization) {
    return { message: "TMDB access is missing. Set TMDB_API_KEY and restart CineVault.", canRetry: false };
  }
  if (error?.response?.status === 401) {
    return { message: "TMDB rejected the credential. Update your TMDB configuration and restart CineVault.", canRetry: false };
  }
  return { message: fallback, canRetry: true };
}

export default instance;
