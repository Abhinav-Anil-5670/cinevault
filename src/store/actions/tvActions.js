import axios from "../../utils/axios";
import { loadtv } from "../reducers/tvSlice";

export { removetv } from "../reducers/tvSlice";

export const asyncloadtv = (id, signal) => async (dispatch) => {
  const [detail, externalid, recommendations, similar, videos, watchprovider, translations] = await Promise.all([
    axios.get(`/tv/${id}`, { signal }),
    axios.get(`/tv/${id}/external_ids`, { signal }),
    axios.get(`/tv/${id}/recommendations`, { signal }),
    axios.get(`/tv/${id}/similar`, { signal }),
    axios.get(`/tv/${id}/videos`, { signal }),
    axios.get(`/tv/${id}/watch/providers`, { signal }),
    axios.get(`/tv/${id}/translations`, { signal }),
  ]);

  if (signal?.aborted) return;

  dispatch(loadtv({
    detail: detail.data,
    externalid: externalid.data,
    recommendations: recommendations.data.results,
    similar: similar.data.results,
    videos: videos.data,
    watchprovider: watchprovider.data.results.IN,
    translations: translations.data.translations.map((entry) => entry.english_name),
  }));
};
