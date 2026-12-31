import { useLayoutEffect, useRef } from "react";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
export const canMove = () => !reduced.matches && !document.hidden;

// Production CSS may serialize a duration in seconds. Web Animations expects ms.
export function durationMs(style, token) {
  const value = style.getPropertyValue(token).trim();
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

export function useMotionLifecycle(path) {
  const initial = useRef(path === "/");
  useLayoutEffect(() => {
    const root = document.documentElement;
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const settle = () => {
      if (!canMove()) {
        root.removeAttribute("data-opening");
        document.getAnimations?.().forEach((animation) => {
          if (animation.playState === "running" && animation.effect?.getTiming().iterations !== Infinity) {
            animation.finish();
          }
        });
      }
      root.toggleAttribute("data-hidden", document.hidden);
    };
    settle();
    document.addEventListener("visibilitychange", settle, options);
    reduced.addEventListener("change", settle, options);
    return () => {
      listeners.abort();
      root.removeAttribute("data-hidden");
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const listeners = new AbortController();
    const finish = () => {
      listeners.abort();
      root.removeAttribute("data-opening");
    };
    if (initial.current && path === "/" && canMove()) {
      root.setAttribute("data-opening", "");
      for (const type of ["pointerdown", "keydown", "wheel", "touchstart", "scroll"]) {
        window.addEventListener(type, finish, { passive: true, signal: listeners.signal });
      }
      document.addEventListener("animationend", event => {
        if (event.animationName === "opening-settle") finish();
      }, { signal: listeners.signal });
    }
    if (path !== "/") initial.current = false;
    return finish;
  }, [path]);
}

// The observer adds motion once. Before observation the section remains readable.
export function useSectionArrival() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || !canMove() || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (canMove()) node.setAttribute("data-arrived", "");
    }, { rootMargin: "0px 0px -4% 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return ref;
}
