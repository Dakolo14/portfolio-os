import { desktop } from "../data/fileSystem";
import { useWindows } from "../state/windowManager";
import FolderIcon from "./FolderIcon";
import { playClick } from "../lib/sounds";

// ============================================================
// Dock — Folder launchers + Terminal. Home / About / Portfolio
// live in the top bar, so they're not repeated here.
// Names show as a tooltip on hover.
// ============================================================

export default function Dock() {
  const { windows, openWindow, restoreWindow, minimizeWindow, focusWindow, focusedId } =
    useWindows();

  const toggle = (payload) => {
    playClick();
    const existing = windows.find((w) => w.id === payload.id);
    if (!existing) return openWindow(payload);
    if (existing.minimized) return restoreWindow(existing.id);
    if (existing.id !== focusedId) return focusWindow(existing.id);
    minimizeWindow(existing.id);
  };

  const stateOf = (id) => {
    const w = windows.find((x) => x.id === id);
    return !w ? "closed" : w.minimized ? "minimized" : "open";
  };

  const items = [
    ...desktop.map((folder) => ({
      payload: {
        id: `folder-${folder.id}`,
        kind: "folder",
        folderId: folder.id,
        title: folder.name,
        w: 640,
        h: 520,
      },
      label: folder.name,
      icon: <FolderIcon id={folder.id} fileCount={folder.files.length} className="dock__icon" />,
    })),
    "divider",
    {
      payload: { id: "terminal", kind: "terminal", title: "Terminal", w: 600, h: 400 },
      label: "Terminal",
      icon: (
        <span className="dock__icon dock__terminal" aria-hidden="true">
          &gt;_
        </span>
      ),
    },
  ];

  return (
    <nav className="dock" aria-label="Dock">
      <div className="dock__container">
        {items.map((item, i) => {
          if (item === "divider") return <span key={`d${i}`} className="dock__divider" />;
          const state = stateOf(item.payload.id);
          return (
            <button
              key={item.payload.id}
              className="dock__item"
              onClick={() => toggle(item.payload)}
              aria-label={item.label}
            >
              {item.icon}
              <span className="dock__tooltip">{item.label}</span>
              {state !== "closed" && (
                <span
                  className={`dock__indicator ${state === "minimized" ? "dock__indicator--minimized" : ""}`}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
