import axios from "../../utils/axios";
import { loadpeople } from "../reducers/peopleSlice";

export { removepeople } from "../reducers/peopleSlice";

export const asyncloadpeople = (id, signal) => async (dispatch) => {
  const [detail, externalid, combinedCredits, tvCredits, movieCredits] = await Promise.all([
    axios.get(`/person/${id}`, { signal }),
    axios.get(`/person/${id}/external_ids`, { signal }),
    axios.get(`/person/${id}/combined_credits`, { signal }),
    axios.get(`/person/${id}/tv_credits`, { signal }),
    axios.get(`/person/${id}/movie_credits`, { signal }),
  ]);

  if (signal?.aborted) return;

  dispatch(loadpeople({
    detail: detail.data,
    externalid: externalid.data,
    combinedCredits: combinedCredits.data,
    tvCredits: tvCredits.data,
    movieCredits: movieCredits.data,
  }));
};
