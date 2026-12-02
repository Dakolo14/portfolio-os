// Folder colours and emblems, keyed by folder id.
// To give a new folder its own look, add an entry here.

export const FOLDER_STYLES = {
  worldwideADHD: { from: "#ff7a2f", to: "#ff3d00", emblem: "shirt" },
  "bug-bounty": { from: "#b4f22e", to: "#16a34a", emblem: "bug" },
  piano: { from: "#c084fc", to: "#7c3aed", emblem: "keys" },
  contact: { from: "#38bdf8", to: "#2563eb", emblem: "mail" },
  films: { from: "#fb7185", to: "#e11d48", emblem: "film" },
};
export const DEFAULT_FOLDER_STYLE = { from: "#facc15", to: "#ea580c", emblem: null };

export function folderColor(id) {
  return (FOLDER_STYLES[id] || DEFAULT_FOLDER_STYLE).to;
}
