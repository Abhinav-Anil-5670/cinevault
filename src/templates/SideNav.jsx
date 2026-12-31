import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Dialog from "../components/Dialog";
import Icon from "../components/Icon";
import TopNav from "./TopNav";

const feeds = [
  ["Home", "/"],
  ["Trending", "/trending"],
  ["Popular", "/popular"],
  ["Movies", "/movie"],
  ["TV Shows", "/tvshows"],
  ["People", "/people"],
];

function Navigation({ close }) {
  const { pathname } = useLocation();
  const activePath = pathname.startsWith("/tv/") ? "/tvshows" : "/" + pathname.split("/")[1];
  return (
    <nav aria-label="Main navigation">
      {feeds.map(([label, path]) => (
        <Link
          key={path}
          to={path}
          onClick={close}
          aria-current={path === activePath ? "page" : undefined}
          className={path === activePath ? "active" : undefined}
        >
          {label}
          <Icon name="arrow" size={17} />
        </Link>
      ))}
    </nav>
  );
}

export default function SideNav() {
  const [panel, setPanel] = useState(null);
  const { key } = useLocation();
  const close = () => setPanel(null);
  useEffect(() => {
    setPanel(null);
  }, [key]);

  useEffect(() => {
    const desktop = matchMedia("(min-width: 58rem)");
    const resize = () => {
      if (desktop.matches && panel === "menu") close();
    };
    const shortcut = (event) => {
      if (
        event.key === "/" &&
        !panel &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        setPanel("search");
      }
    };
    desktop.addEventListener("change", resize);
    window.addEventListener("keydown", shortcut);
    return () => {
      desktop.removeEventListener("change", resize);
      window.removeEventListener("keydown", shortcut);
    };
  }, [panel]);

  return (
    <header className="masthead">
      <div className="wrap">
        <Link className="wordmark" to="/">
          <img src="/cinevault.svg" width="34" height="34" alt="" />
          Cinevault
        </Link>
        <Navigation />
        <button
          className="search-trigger"
          aria-label="Open search"
          aria-haspopup="dialog"
          aria-keyshortcuts="/"
          onClick={() => setPanel("search")}
        >
          <Icon name="search" size={18} />
          <span>Search</span>
          <kbd>/</kbd>
        </button>
        <button
          className="icon-button menu-trigger"
          aria-label="Open navigation"
          aria-haspopup="dialog"
          onClick={() => setPanel("menu")}
        >
          <Icon name="menu" />
        </button>
      </div>
      {panel === "menu" && (
        <Dialog label="Navigation" className="drawer" onDismiss={close}>
          <Navigation close={close} />
          <div className="drawer-mark" aria-hidden="true">
            <img src="/cinevault.svg" width="24" height="24" alt="" /> Cinevault
          </div>
        </Dialog>
      )}
      {panel === "search" && (
        <Dialog label="Search Cinevault" className="search-panel" onDismiss={close}>
          <TopNav close={close} />
        </Dialog>
      )}
    </header>
  );
}
