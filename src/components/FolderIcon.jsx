// ============================================================
// FolderIcon — Coloured SVG folder with an emblem per folder.
// Colours/emblems are keyed by folder id; unknown ids get the
// default style. Paper sheets peek out when the folder has files.
// ============================================================

import { useId } from "react";
import { FOLDER_STYLES, DEFAULT_FOLDER_STYLE } from "../lib/folderStyles";

function Emblem({ type }) {
  const common = {
    fill: "none",
    stroke: "#fff",
    strokeWidth: 2.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  switch (type) {
    case "shirt":
      return (
        <path
          {...common}
          d="M26 34l6-4h4a4 4 0 0 0 8 0h4l6 4-3 6-3-1.5V52H32V38.5L29 40z"
        />
      );
    case "bug":
      return (
        <g {...common}>
          <rect x="33" y="34" width="14" height="18" rx="7" />
          <path d="M36 34a4 4 0 0 1 8 0M40 38v14M33 40h-5M47 40h5M33 46h-5M47 46h5M34 51l-4 3M46 51l4 3" />
        </g>
      );
    case "keys":
      return (
        <g {...common}>
          <rect x="27" y="33" width="26" height="19" rx="2" />
          <path d="M33.5 33v19M40 33v19M46.5 33v19" />
          <path d="M31 33v10h5V33M44 33v10h5V33" fill="#fff" stroke="none" />
        </g>
      );
    case "mail":
      return (
        <g {...common}>
          <rect x="27" y="34" width="26" height="18" rx="2.5" />
          <path d="M28 36l12 9 12-9" />
        </g>
      );
    case "film":
      return (
        <g {...common}>
          <rect x="27" y="38" width="26" height="15" rx="2" />
          <path d="M27 38l25-7 1.5 4.5M33 36.5l3 -4.5M41 34l3-4.5" />
          <path d="M37 42.5v6l5-3z" fill="#fff" />
        </g>
      );
    default:
      return null;
  }
}

export default function FolderIcon({ id, fileCount = 0, size = 72, className = "" }) {
  const s = FOLDER_STYLES[id] || DEFAULT_FOLDER_STYLE;
  const gid = `fg${useId().replace(/:/g, "")}`;
  const sheets = Math.min(fileCount, 3);
  return (
    <svg
      className={`folder-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 80 80"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={s.from} />
          <stop offset="1" stopColor={s.to} />
        </linearGradient>
        <linearGradient id={`${gid}-shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* back panel + tab */}
      <path
        d="M8 18a5 5 0 0 1 5-5h16l6 6h32a5 5 0 0 1 5 5v40a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z"
        fill={s.to}
      />
      <path
        d="M8 18a5 5 0 0 1 5-5h16l6 6h32a5 5 0 0 1 5 5v40a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z"
        fill="#000"
        opacity="0.28"
      />
      {/* paper sheets */}
      {Array.from({ length: sheets }).map((_, i) => (
        <rect
          key={i}
          x={16 + i * 4}
          y={19 - i * 2 + (sheets - 1) * 2}
          width={44 - i * 4}
          height="30"
          rx="2.5"
          fill="#fff"
          opacity={0.75 + i * 0.12}
          transform={`rotate(${(i - 1) * 3} 40 40)`}
        />
      ))}
      {/* front panel */}
      <path
        d="M6 30a5 5 0 0 1 5-5h58a5 5 0 0 1 5 5v34a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z"
        fill={`url(#${gid})`}
      />
      <path
        d="M6 30a5 5 0 0 1 5-5h58a5 5 0 0 1 5 5v34a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z"
        fill={`url(#${gid}-shine)`}
      />
      <path d="M11 25.5h58" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" />
      <Emblem type={s.emblem} />
    </svg>
  );
}
