import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { mediaTitle } from "../utils/media";
import { canMove } from "./lifecycle";

// Pass only the visible card's geometry and a small preview through the router.
// Modified clicks, new tabs, people and unloaded images keep normal Link behavior.
export function usePosterLink(item, path) {
  const navigate = useNavigate();
  return (event) => {
    if (
      event.button ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.defaultPrevented ||
      !canMove() ||
      !Element.prototype.animate ||
      !item.poster_path ||
      !/^\/(movie|tv)\/details\//.test(path)
    )
      return;
    const image = event.currentTarget.querySelector("img");
    if (!image?.naturalWidth) return;
    const { left, top, width } = image.getBoundingClientRect();
    if (!width || top > window.innerHeight || top + image.clientHeight < 0) return;
    const { id, poster_path, backdrop_path, release_date, first_air_date } = item;
    const preview = {
      id,
      poster_path,
      backdrop_path,
      release_date,
      first_air_date,
      title: mediaTitle(item),
    };
    event.preventDefault();
    navigate(path, { state: { transfer: { path, preview, src: image.currentSrc, left, top, width } } });
  };
}

export function useTransfer() {
  const { pathname, state } = useLocation();
  const action = useNavigationType();
  const transfer = state?.transfer;
  return action === "PUSH" && transfer?.path === pathname ? transfer : null;
}

export function usePosterFlight(transfer) {
  const poster = useRef(null);
  useLayoutEffect(() => {
    const node = poster.current;
    if (!node || !transfer || !canMove() || !node.animate) return;
    // App resets window scroll in its parent layout effect, after this measurement.
    const rect = node.getBoundingClientRect();
    const dx = transfer.left - rect.left;
    const dy = transfer.top - (rect.top + window.scrollY);
    const scale = transfer.width / rect.width;
    const style = getComputedStyle(node);
    const flight = node.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: "none" }],
      {
        duration: parseFloat(style.getPropertyValue("--flight")),
        easing: style.getPropertyValue("--ease-cinema").trim(),
      },
    );
    const cancel = () => flight.cancel();
    const listeners = new AbortController();
    for (const type of ["resize", "wheel", "touchstart", "keydown", "pointerdown"]) {
      window.addEventListener(type, cancel, { passive: true, signal: listeners.signal });
    }
    flight.finished.then(
      () => listeners.abort(),
      () => listeners.abort(),
    );
    return () => {
      listeners.abort();
      cancel();
    };
  }, [transfer]);
  return poster;
}
