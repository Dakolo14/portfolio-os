// ============================================================
// FileWindow — Displays a file's write-up content
// ============================================================
// Renders basic markdown-like formatting: headings, bold,
// links, lists, tables, and preserves line breaks.

import { getYouTubeId, youTubeEmbedUrl, isMediaSrcVideo } from "../lib/media";

const escapeAttr = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

// Only web, mail and on-site links. Anything else (javascript:, data:…) becomes "#".
const safeUrl = (url) => {
  const u = String(url).trim();
  return /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(u) ? u : "#";
};

function renderMedia(caption, src) {
  const cap = caption ? `<figcaption>${escapeAttr(caption)}</figcaption>` : "";
  const ytId = getYouTubeId(src);
  if (ytId) {
    return `<figure class="file-window__media file-window__media--video"><div class="file-window__embed"><iframe src="${youTubeEmbedUrl(ytId)}" title="${escapeAttr(caption || "Video")}" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe></div>${cap}</figure>`;
  }
  if (isMediaSrcVideo(src)) {
    return `<figure class="file-window__media"><video src="${escapeAttr(safeUrl(src))}" controls playsinline preload="metadata"></video>${cap}</figure>`;
  }
  return `<figure class="file-window__media"><img src="${escapeAttr(safeUrl(src))}" alt="${escapeAttr(caption)}" loading="lazy" />${cap}</figure>`;
}

function renderBody(body) {
  if (!body) return null;

  // Process the body line by line for basic formatting
  const lines = body.split("\n");
  const elements = [];
  let inTable = false;
  let tableRows = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      elements.push("</ul>");
      inList = false;
    }
  };

  const processInline = (text) => {
    // Escape HTML first so write-up text can never inject markup
    text = escapeAttr(text);
    // Bold: **text**
    text = text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    // Italic: *text*
    text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    // Links: [text](url)
    text = text.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      (_m, label, url) =>
        `<a href="${safeUrl(url.replace(/&amp;/g, "&"))
          .replace(/&/g, "&amp;")
          .replace(/"/g, "&quot;")}" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
    // Inline code: `code`
    text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
    return text;
  };

  const flushTable = () => {
    if (tableRows.length > 0) {
      const headerRow = tableRows[0];
      // Skip separator row (index 1)
      const bodyRows = tableRows.slice(2);
      const headers = headerRow
        .split("|")
        .filter((c) => c.trim())
        .map((c) => c.trim());
      elements.push(
        `<table class="file-window__table"><thead><tr>${headers.map((h) => `<th>${processInline(h)}</th>`).join("")}</tr></thead><tbody>${bodyRows
          .map((row) => {
            const cells = row
              .split("|")
              .filter((c) => c.trim())
              .map((c) => c.trim());
            return `<tr>${cells.map((c) => `<td>${processInline(c)}</td>`).join("")}</tr>`;
          })
          .join("")}</tbody></table>`
      );
      tableRows = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Table detection
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      if (!inTable) inTable = true;
      tableRows.push(trimmed);
      continue;
    } else if (inTable) {
      inTable = false;
      flushTable();
    }

    if (trimmed === "") {
      closeList();
      continue;
    }

    const media = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (media) {
      closeList();
      elements.push(renderMedia(media[1], media[2]));
      continue;
    }

    // Headings
    if (trimmed.startsWith("## ")) {
      elements.push(`<h3>${processInline(trimmed.slice(3))}</h3>`);
      continue;
    }
    if (trimmed.startsWith("# ")) {
      elements.push(`<h2>${processInline(trimmed.slice(2))}</h2>`);
      continue;
    }

    if (trimmed.startsWith("- ")) {
      if (!inList) {
        elements.push("<ul>");
        inList = true;
      }
      elements.push(`<li>${processInline(trimmed.slice(2))}</li>`);
      continue;
    }
    closeList();

    // Regular paragraph
    elements.push(`<p>${processInline(trimmed)}</p>`);
  }

  if (inTable) flushTable();
  closeList();

  return elements.join("");
}

export default function FileWindow({ file }) {
  if (!file) {
    return (
      <div className="file-window">
        <p className="file-window__error">File not found.</p>
      </div>
    );
  }

  return (
    <div className="file-window">
      <div className="file-window__header">
        <h2 className="file-window__title">{file.title || file.name}</h2>
        {file.date && (
          <span className="file-window__date">{file.date}</span>
        )}
      </div>
      <div
        className="file-window__body"
        dangerouslySetInnerHTML={{ __html: renderBody(file.body) }}
      />
      {file.images && file.images.length > 0 && (
        <div className="file-window__images">
          {file.images.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`${file.title} image ${idx + 1}`}
              className="file-window__image"
            />
          ))}
        </div>
      )}
      {file.links && file.links.length > 0 && (
        <div className="file-window__links">
          <h4>Links</h4>
          <ul>
            {file.links.map((link, idx) => (
              <li key={idx}>
                <a href={safeUrl(link.url)} target="_blank" rel="noopener noreferrer">
                  {link.label || link.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
