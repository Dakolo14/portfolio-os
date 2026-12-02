import { useState, useEffect } from "react";
import { WindowProvider, useWindows } from "./state/windowManager";
import { ThemeProvider } from "./state/themeManager";
import TopPanel from "./components/TopPanel";
import Dock from "./components/Dock";
import Desktop from "./components/Desktop";
import Window from "./components/Window";
import BootScreen from "./components/BootScreen";
import { desktop } from "./data/fileSystem";

// ============================================================
// App — Main application shell
// ============================================================

const BASE_TITLE = "Kolade | Security Researcher, Pianist & Creative Director";

// Tab title follows the focused window, e.g. "worldwideADHD · Kolade"
function windowTitle(win) {
  if (!win) return null;
  if (win.kind === "about") return "About";
  if (win.kind === "terminal") return "Terminal";
  const folder = desktop.find((f) => f.id === win.folderId);
  if (win.kind === "folder") return folder?.name;
  const file = folder?.files.find((f) => f.id === win.fileId);
  return file?.title || win.title;
}

function OsShell() {
  const { windows, focusedId } = useWindows();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const focused = windows.find((w) => w.id === focusedId && !w.minimized);
  const title = windowTitle(focused);
  useEffect(() => {
    document.title = title ? `${title} · Kolade` : BASE_TITLE;
  }, [title]);

  return (
    <div className="os-shell">
      <h1 className="sr-only">Kolade: security researcher, pianist and creative director</h1>
      <TopPanel />
      <Desktop />
      <div className="window-layer">
        {windows.map((win) => (
          <Window key={win.id} win={win} isMobile={isMobile} />
        ))}
      </div>
      <Dock />
    </div>
  );
}

export default function App() {
  const [booted, setBooted] = useState(false);

  return (
    <ThemeProvider>
      {!booted ? (
        <BootScreen onComplete={() => setBooted(true)} />
      ) : (
        <WindowProvider>
          <OsShell />
        </WindowProvider>
      )}
    </ThemeProvider>
  );
}
