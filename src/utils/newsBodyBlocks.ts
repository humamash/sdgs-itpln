export type NewsBodyBlock =
  | { type: "image"; alt: string; src: string }
  | { type: "pdf"; label: string; src: string }
  | { type: "youtube"; embedUrl: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "quote"; text: string }
  | { type: "paragraph"; text: string };

function parseMarkdownTable(chunk: string): { headers: string[]; rows: string[][] } | null {
  const lines = chunk
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;
  if (!lines[0].startsWith("|") || !lines[1].startsWith("|")) return null;
  if (!/^\|(?:\s*:?-{2,}:?\s*\|)+$/.test(lines[1])) return null;

  const splitRow = (line: string) =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const headers = splitRow(lines[0]);
  const rows = lines.slice(2).map(splitRow);
  return { headers, rows };
}

export function parseNewsBodyBlocks(rawContent: string, fallbackAlt = ""): NewsBodyBlock[] {
  const chunks = (rawContent || "")
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  return chunks.map((chunk): NewsBodyBlock => {
    // 1. Inline image: ![Caption](/images/news/...)
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(chunk);
    if (imgMatch) {
      return {
        type: "image",
        alt: imgMatch[1].trim() || fallbackAlt,
        src: imgMatch[2].trim(),
      };
    }

    // 2. Local PDF attachment: [pdf:Title](/documents/news/...)
    const pdfMatch = /^\[pdf:([^\]]+)\]\(([^)]+)\)$/i.exec(chunk);
    if (pdfMatch && pdfMatch[2].trim().startsWith("/")) {
      return {
        type: "pdf",
        label: pdfMatch[1].trim(),
        src: pdfMatch[2].trim(),
      };
    }

    // 3. Safe YouTube embed: [youtube](https://www.youtube.com/embed/VIDEO_ID)
    const ytMatch = /^\[youtube\]\((https:\/\/www\.youtube\.com\/embed\/[A-Za-z0-9_-]+)\)$/i.exec(chunk);
    if (ytMatch) {
      return {
        type: "youtube",
        embedUrl: ytMatch[1],
      };
    }

    // 4. Section headings (## / ###)
    const h2Match = /^##\s+(.+)$/.exec(chunk);
    if (h2Match) {
      return { type: "heading", level: 2, text: h2Match[1].trim() };
    }
    const h3Match = /^###\s+(.+)$/.exec(chunk);
    if (h3Match) {
      return { type: "heading", level: 3, text: h3Match[1].trim() };
    }

    // 5. Markdown tables
    const table = parseMarkdownTable(chunk);
    if (table) {
      return { type: "table", headers: table.headers, rows: table.rows };
    }

    // 6. Multi-line bullet or numbered lists
    const lines = chunk
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length >= 2 && lines.every((l) => /^[-*]\s+/.test(l))) {
      return {
        type: "list",
        ordered: false,
        items: lines.map((l) => l.replace(/^[-*]\s+/, "").trim()),
      };
    }
    if (lines.length >= 2 && lines.every((l) => /^\d+\.\s+/.test(l))) {
      return {
        type: "list",
        ordered: true,
        items: lines.map((l) => l.replace(/^\d+\.\s+/, "").trim()),
      };
    }

    // 7. Blockquote (> ... or long direct quote)
    if (chunk.startsWith("> ")) {
      return { type: "quote", text: chunk.replace(/^>\s+/, "").trim() };
    }
    if ((chunk.startsWith('"') || chunk.startsWith("“")) && chunk.length > 40) {
      return { type: "quote", text: chunk };
    }

    return { type: "paragraph", text: chunk };
  });
}
