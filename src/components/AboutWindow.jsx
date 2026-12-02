import { about, desktop, owner } from "../data/fileSystem";
import { useWindows } from "../state/windowManager";
import FolderIcon from "./FolderIcon";
import { playClick } from "../lib/sounds";

// ============================================================
// AboutWindow — Hanging headline, then an index of work and folders
// ============================================================

// Tiles that get a highlight colour instead of the dark default.
const TILE_VARIANT = { 1: "hot", 5: "light" };

export default function AboutWindow() {
  const { openWindow } = useWindows();
  const words = about.headline;
  const step = words.length > 1 ? 74 / (words.length - 1) : 0;

  const openFolder = (folder) => {
    playClick();
    openWindow({
      id: `folder-${folder.id}`,
      kind: "folder",
      folderId: folder.id,
      title: folder.name,
      w: 640,
      h: 520,
    });
  };

  const contact = desktop.find((f) => f.id === "contact");

  return (
    <div className="about">
      <section className="about__hero" aria-label={words.join(" ")}>
        {words.map((word, i) => (
          <div
            key={i}
            className={`about__hang about__hang--row${i % 2}`}
            style={{ left: `${12 + i * step}%` }}
            aria-hidden="true"
          >
            <div
              className="about__swing"
              style={{ animationDelay: `${120 + i * 110}ms` }}
            >
              <span className="about__string" />
              <span
                className={`about__tile ${TILE_VARIANT[i] ? `about__tile--${TILE_VARIANT[i]}` : ""}`}
              >
                {word}
              </span>
            </div>
          </div>
        ))}
        <p className="about__intro">{about.intro}</p>
      </section>

      <section className="about__who">
        <h2 className="about__name">{owner.name}</h2>
        <p className="about__roles">{about.roles.join(" / ")}</p>
      </section>

      <section className="about__index">
        <h3 className="about__label">What I do</h3>
        {about.skills.map((group, i) => {
          const folder = desktop.find((f) => f.id === group.folderId);
          return (
            <button
              key={group.title}
              className="about__row"
              onClick={() => folder && openFolder(folder)}
            >
              <span className="about__row-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="about__row-title">{group.title}</span>
              <span className="about__row-desc">{group.items.join(", ")}</span>
              <span className="about__row-arrow" aria-hidden="true">→</span>
            </button>
          );
        })}
      </section>

      <section className="about__index">
        <h3 className="about__label">Folders</h3>
        {desktop.map((folder) => (
          <button
            key={folder.id}
            className="about__row about__row--folder"
            onClick={() => openFolder(folder)}
          >
            <FolderIcon id={folder.id} fileCount={folder.files.length} size={28} />
            <span className="about__row-title">{folder.name}</span>
            <span className="about__row-desc">
              {folder.files.length === 0
                ? "Coming soon"
                : `${folder.files.length} file${folder.files.length === 1 ? "" : "s"}`}
            </span>
            <span className="about__row-arrow" aria-hidden="true">→</span>
          </button>
        ))}
      </section>

      {contact && (
        <section className="about__footer">
          <p>Got something in mind?</p>
          <button className="about__cta" onClick={() => openFolder(contact)}>
            Get in touch
          </button>
        </section>
      )}
    </div>
  );
}
