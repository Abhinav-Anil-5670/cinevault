import axios from "../../utils/axios";
import { loadmovie } from "../reducers/movieSlice";

export { removemovie } from "../reducers/movieSlice";

export const asyncloadmovie = (id, signal) => async (dispatch) => {
  const [detail, externalid, recommendations, similar, videos, watchprovider, translations] = await Promise.all([
    axios.get(`/movie/${id}`, { signal }),
    axios.get(`/movie/${id}/external_ids`, { signal }),
    axios.get(`/movie/${id}/recommendations`, { signal }),
    axios.get(`/movie/${id}/similar`, { signal }),
    axios.get(`/movie/${id}/videos`, { signal }),
    axios.get(`/movie/${id}/watch/providers`, { signal }),
    axios.get(`/movie/${id}/translations`, { signal }),
  ]);

  if (signal?.aborted) return;

  dispatch(loadmovie({
    detail: detail.data,
    externalid: externalid.data,
    recommendations: recommendations.data.results,
    similar: similar.data.results,
    videos: videos.data,
    watchprovider: watchprovider.data.results.IN,
    translations: translations.data.translations.map((entry) => entry.english_name),
  }));
};
