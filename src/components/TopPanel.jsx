import { useState, useEffect, useRef } from "react";
import { useWindows } from "../state/windowManager";
import { useTheme } from "../state/themeManager";
import { desktop } from "../data/fileSystem";
import FolderIcon from "./FolderIcon";
import { playClick } from "../lib/sounds";

// ============================================================
// TopPanel — GNOME-style top bar
// Left: wordmark, Home / About / Portfolio (folder dropdown)
// Right: Social links + Sound toggle + Clock
// ============================================================

export default function TopPanel() {
  const [time, setTime] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const { windows, openWindow, minimizeWindow, focusedId } = useWindows();
  const { soundEnabled, toggleSound } = useTheme();

  // Close the Portfolio menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedDate = time.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const visible = windows.filter((w) => !w.minimized);
  const focused = visible.find((w) => w.id === focusedId);
  const active =
    menuOpen || focused?.kind === "folder"
      ? "portfolio"
      : focused?.id === "about"
        ? "about"
        : visible.length === 0
          ? "home"
          : null;

  const goHome = () => {
    playClick();
    setMenuOpen(false);
    visible.forEach((w) => minimizeWindow(w.id));
  };

  const openAbout = () => {
    playClick();
    setMenuOpen(false);
    openWindow({ id: "about", kind: "about", title: "About", w: 780, h: 620 });
  };

  const openFolder = (folder) => {
    playClick();
    setMenuOpen(false);
    openWindow({
      id: `folder-${folder.id}`,
      kind: "folder",
      folderId: folder.id,
      title: folder.name,
      w: 640,
      h: 520,
    });
  };

  return (
    <div className="top-panel">
      {/* Left side — wordmark + nav */}
      <div className="top-panel__left">
        <button className="top-panel__brand" onClick={goHome} aria-label="Kolade, go to desktop">
          <img src="/favicon-32x32.png" alt="" width="16" height="16" />
          kolade<span>.</span>
        </button>
        <nav className="top-panel__nav">
          <button
            className={`top-panel__nav-item ${active === "home" ? "is-active" : ""}`}
            onClick={goHome}
          >
            Home
          </button>
          <button
            className={`top-panel__nav-item ${active === "about" ? "is-active" : ""}`}
            onClick={openAbout}
          >
            About
          </button>
          <div className="top-panel__menu-wrap" ref={menuRef}>
            <button
              className={`top-panel__nav-item ${active === "portfolio" ? "is-active" : ""}`}
              onClick={() => {
                playClick();
                setMenuOpen((o) => !o);
              }}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              Portfolio
              <svg className="top-panel__chevron" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            {menuOpen && (
              <div className="top-panel__menu" role="menu">
                {desktop.map((folder, i) => (
                  <button
                    key={folder.id}
                    role="menuitem"
                    className="top-panel__menu-item"
                    style={{ animationDelay: `${i * 30}ms` }}
                    onClick={() => openFolder(folder)}
                  >
                    <FolderIcon id={folder.id} fileCount={folder.files.length} size={30} />
                    <span className="top-panel__menu-name">{folder.name}</span>
                    <span className="top-panel__menu-count">
                      {folder.files.length || "Soon"}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Center — date and time */}
      <div className="top-panel__center">
        <span>{formattedDate}</span>
        <span>{formattedTime}</span>
      </div>

      {/* Right side — socials + sound toggle */}
      <div className="top-panel__right">
        {/* GitHub */}
        <a
          href="https://github.com/kolade"
          target="_blank"
          rel="noopener noreferrer"
          className="top-panel__social"
          title="GitHub"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
          </svg>
        </a>

        {/* LinkedIn */}
        <a
          href="https://linkedin.com/in/kolade"
          target="_blank"
          rel="noopener noreferrer"
          className="top-panel__social"
          title="LinkedIn"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
        </a>

        {/* Twitter/X */}
        <a
          href="https://twitter.com/kolade"
          target="_blank"
          rel="noopener noreferrer"
          className="top-panel__social"
          title="Twitter / X"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
        </a>

        {/* Instagram */}
        <a
          href="https://instagram.com/worldwideadhd"
          target="_blank"
          rel="noopener noreferrer"
          className="top-panel__social"
          title="Instagram"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
          </svg>
        </a>

        <div className="top-panel__divider" />

        {/* Sound toggle */}
        <button
          className="top-panel__sound-toggle"
          onClick={toggleSound}
          title={soundEnabled ? "Mute sounds" : "Unmute sounds"}
        >
          {soundEnabled ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
