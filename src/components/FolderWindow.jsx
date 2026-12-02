import { useState } from "react";
import { useWindows } from "../state/windowManager";
import { openFile, getFileType, getYouTubeId, youTubeThumbUrl } from "../lib/media";
import { folderColor } from "../lib/folderStyles";
import { playClick } from "../lib/sounds";

// ============================================================
// FolderWindow — Editorial folder page: big title, a numbered
// index of write-ups/videos, and a gallery for images.
// ============================================================

const TYPE_LABEL = { text: "Write-up", video: "Video", image: "Image" };

const stripExt = (name = "") => name.replace(/\.[a-z0-9]+$/i, "");

function Thumb({ file }) {
  const [failed, setFailed] = useState(false);
  const src = file.thumbnail || file.src;
  return failed ? (
    <span className="folder-page__thumb-fallback">{stripExt(file.name)}</span>
  ) : (
    <img
      src={src}
      alt={file.alt || ""}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}

export default function FolderWindow({ folder }) {
  const { openWindow } = useWindows();
  const files = folder.files || [];
  const images = files.filter((f) => getFileType(f) === "image");
  const entries = files.filter((f) => getFileType(f) !== "image");

  const open = (file) => {
    playClick();
    openFile(openWindow, folder, file);
  };

  const count = files.length;
  const parts = [
    entries.length && `${entries.length} ${entries.length === 1 ? "entry" : "entries"}`,
    images.length && `${images.length} ${images.length === 1 ? "image" : "images"}`,
  ].filter(Boolean);

  return (
    <div className="folder-page" style={{ "--folder": folderColor(folder.id) }}>
      <header className="folder-page__head">
        <p className="folder-page__meta">
          <span className="folder-page__dot" />
          ~/Desktop/{folder.name}
        </p>
        <h2 className="folder-page__title">{folder.name}</h2>
        {folder.description && <p className="folder-page__desc">{folder.description}</p>}
        <p className="folder-page__count">{count ? parts.join(" · ") : "Empty"}</p>
      </header>

      {count === 0 && (
        <section className="folder-page__empty">
          <p>Nothing here yet.</p>
          <span>Coming soon.</span>
        </section>
      )}

      {entries.length > 0 && (
        <section className="folder-page__section">
          {images.length > 0 && <h3 className="folder-page__label">Entries</h3>}
          {entries.map((file, i) => {
            const type = getFileType(file);
            const ytId = type === "video" ? getYouTubeId(file.youtube || file.src) : null;
            return (
              <button key={file.id} className="folder-page__row" onClick={() => open(file)}>
                <span className="folder-page__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="folder-page__row-title">{file.title || stripExt(file.name)}</span>
                <span className="folder-page__type">
                  {ytId && <img src={youTubeThumbUrl(ytId)} alt="" loading="lazy" />}
                  {TYPE_LABEL[type]}
                </span>
                <span className="folder-page__arrow" aria-hidden="true">→</span>
              </button>
            );
          })}
        </section>
      )}

      {images.length > 0 && (
        <section className="folder-page__section">
          {entries.length > 0 && <h3 className="folder-page__label">Images</h3>}
          <div className="folder-page__gallery">
            {images.map((file, i) => (
              <button
                key={file.id}
                className="folder-page__tile"
                onClick={() => open(file)}
                title={file.title || file.name}
              >
                <Thumb file={file} />
                <span className="folder-page__tile-num">{String(i + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
