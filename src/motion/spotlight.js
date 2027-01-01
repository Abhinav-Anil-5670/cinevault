import { useEffect, useLayoutEffect, useRef, useState } from "react";

export const SPOTLIGHT_INTERVAL_MS = 6000;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

export function useSpotlightPlayback({ carousel, enabled, pending, request, interval, advance }) {
  const frames = useRef(null);
  const elapsed = useRef(0);
  const [choice, setChoice] = useState(null);
  const [reduced, setReduced] = useState(reducedMotion.matches);
  const [hidden, setHidden] = useState(document.hidden);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const playing = choice ?? !reduced;
  const running = enabled && playing && !pending && !hidden && visible && !hovered && !focused;

  useEffect(() => {
    if (!enabled) return;
    const onVisibility = () => setHidden(document.hidden);
    const onPreference = () => {
      setReduced(reducedMotion.matches);
      // Keep an explicit pause. A new reduced-motion preference ends any opt-in.
      if (reducedMotion.matches) setChoice(previous => previous === false ? false : null);
    };
    onVisibility();
    onPreference();
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onPreference);
    const observer = typeof IntersectionObserver === "undefined" ? null :
      new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio > 0));
    observer?.observe(carousel.current);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onPreference);
    };
  }, [carousel, enabled]);

  useLayoutEffect(() => {
    elapsed.current = 0;
    frames.current?.style.setProperty("--progress", "0");
  }, [request, interval]);

  useLayoutEffect(() => {
    if (!running) return;
    const indicator = frames.current;
    let previous = performance.now();
    let frame;
    const tick = now => {
      if (document.hidden) return;
      elapsed.current += Math.max(0, now - previous);
      previous = now;
      const progress = Math.min(elapsed.current / interval, 1);
      indicator.style.setProperty("--progress", String(progress));
      if (progress === 1) advance(1, true);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [advance, interval, request, running]);

  return {
    frames,
    playing,
    running,
    toggle: () => setChoice(!playing),
    interactions: {
      onPointerEnter: event => {
        if (event.pointerType === "mouse") setHovered(true);
      },
      onPointerLeave: () => setHovered(false),
      onFocus: event => {
        setFocused(event.target.matches(":focus-visible:not(.spotlight-playback)"));
      },
      onBlur: event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      },
    },
  };
}
