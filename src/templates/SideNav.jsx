import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";

const feeds = [
  ["Trending", "/trending", "ri-fire-line"],
  ["Popular", "/popular", "ri-bard-line"],
  ["Movies", "/movie", "ri-movie-line"],
  ["TV Shows", "/tvshows", "ri-tv-2-line"],
  ["People", "/people", "ri-team-fill"],
];

function Navigation({ close }) {
  return (
    <>
      <Link to="/" onClick={close} className="inline-flex min-h-11 items-center gap-2 rounded text-xl font-bold text-white xl:text-2xl">
        <img src="/tv-fill.svg" width="24" height="24" alt="" />
        CineVault
      </Link>
      <nav aria-label="New feeds" className="mt-7 space-y-2 sm:mt-9">
        <p className="mb-3 text-lg font-semibold text-white">New Feeds</p>
        {feeds.map(([label, path, icon]) => (
          <NavLink
            key={path}
            to={path}
            onClick={close}
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-3 text-base text-zinc-300 transition-colors hover:bg-accent hover:text-white xl:px-4 xl:text-lg"
          >
            <i className={icon} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

export default function SideNav({ mobile = false }) {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!mobile) return;

    const breakpoint = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (breakpoint.matches) dialog.current?.close();
    };
    breakpoint.addEventListener("change", closeOnDesktop);
    return () => breakpoint.removeEventListener("change", closeOnDesktop);
  }, [mobile]);

  if (!mobile) {
    return (
      <aside className="sticky top-0 hidden h-dvh overflow-auto border-r border-white/15 px-5 py-7 lg:block xl:px-8">
        <Navigation />
      </aside>
    );
  }

  const close = () => dialog.current?.close();

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label="Open navigation"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        className="icon-button -ml-1 lg:hidden"
        onClick={() => {
          dialog.current.showModal();
          setIsOpen(true);
        }}
      >
        <i className="ri-menu-line text-2xl" aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        id="mobile-navigation"
        aria-label="CineVault navigation"
        onClose={() => {
          setIsOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="fixed left-0 top-0 m-0 h-dvh max-h-dvh w-[min(85vw,20rem)] max-w-none bg-vault p-0 text-white backdrop:bg-black/65"
      >
        <div className="relative min-h-full p-5 pt-16 sm:p-7 sm:pt-16">
          <button type="button" className="icon-button absolute right-3 top-3" onClick={close} aria-label="Close navigation">
            <i className="ri-close-line text-2xl" aria-hidden="true" />
          </button>
          <Navigation close={close} />
        </div>
      </dialog>
    </>
  );
}
