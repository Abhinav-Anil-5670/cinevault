import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { describeTmdbFailure } from "../utils/axios";
import { mediaTitle } from "../utils/media";

export default function useDetails(type, load, clear) {
  const { id } = useParams();
  const dispatch = useDispatch();
  const info = useSelector((state) => state[type].info);
  const [failure, setFailure] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const current = String(info?.detail.id) === id ? info : null;

  useEffect(() => {
    const controller = new AbortController();
    dispatch(load(id, controller.signal)).catch((error) => {
      if (!controller.signal.aborted) {
        setFailure({ id, ...describeTmdbFailure(error, "Couldn’t load these details.") });
      }
    });
    return () => {
      controller.abort();
      dispatch(clear());
    };
  }, [clear, dispatch, id, load, attempt]);

  useEffect(() => {
    document.title = current ? `Cinevault | ${mediaTitle(current.detail)}` : "Cinevault | Details";
  }, [current]);

  return {
    info: current,
    failure: failure?.id === id ? failure : null,
    retry: () => {
      setFailure(null);
      setAttempt((previous) => previous + 1);
    },
  };
}
