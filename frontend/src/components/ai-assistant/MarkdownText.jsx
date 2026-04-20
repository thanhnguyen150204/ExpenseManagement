function parseMarkdown(text) {
  if (!text) return [];
  const parts = [];
  let lastIndex = 0;
  const regex = /(\*{3}[^*]+\*{3}|\*{2}[^*]+\*{2}|\*[^*]+\*|#{1,3}\s*[^\n#*]+|\d+[\.\)]\s+[^\n]+|^- [^\n]+|\n{2,}|\n)/g;
  let match;

  while ((match = regex.exec(text)) !== null) {
    const m = match[0];

    if (match.index > lastIndex) {
      const textBefore = text.slice(lastIndex, match.index);
      const cleaned = textBefore
        .replace(/\*\*/g, "")
        .replace(/\*/g, "")
        .replace(/•/g, "")
        .replace(/\n/g, " ")
        .replace(/\s{2,}/g, " ")
        .trim();
      if (cleaned) parts.push({ type: "text", value: cleaned });
    }

    if (m.match(/^\n{2,}$/)) {
      parts.push({ type: "paragraph" });
    } else if (m === "\n") {
      parts.push({ type: "br" });
    } else if (m.startsWith("***") && m.endsWith("***")) {
      parts.push({ type: "bold-italic", value: m.slice(3, -3) });
    } else if (m.startsWith("**") && m.endsWith("**")) {
      parts.push({ type: "bold", value: m.slice(2, -2) });
    } else if (m.startsWith("*") && m.endsWith("*")) {
      parts.push({ type: "italic", value: m.slice(1, -1) });
    } else if (m.match(/^#{1,3}/)) {
      const value = m.replace(/^#+\s*/, "").replace(/\s*$/, "").trim();
      if (value) parts.push({ type: "header", value, level: m.match(/^#+/)[0].length });
    } else if (m.match(/^\d+[\.\)]\s+/)) {
      const value = m.replace(/^\d+[\.\)]\s+/, "");
      const num = m.match(/^\d+/)?.[0];
      parts.push({ type: "numbered-item", value, num: num ? parseInt(num) : null });
    } else if (m.match(/^- /)) {
      parts.push({ type: "list-item", value: m.slice(2) });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    const remaining = text.slice(lastIndex)
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/\n/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (remaining) parts.push({ type: "text", value: remaining });
  }

  return parts;
}

export function MarkdownText({ text }) {
  const parts = parseMarkdown(text);
  if (parts.length === 0) return <>{text}</>;

  return (
    <>
      {parts.map((p, i) => {
        if (p.type === "paragraph") return <div key={i} className="h-2" />;
        if (p.type === "br") return <br key={i} />;
        if (p.type === "bold-italic") return <strong key={i} className="font-semibold"><em>{p.value}</em></strong>;
        if (p.type === "bold") return <strong key={i} className="font-semibold">{p.value}</strong>;
        if (p.type === "italic") return <em key={i}>{p.value}</em>;
        if (p.type === "list-item") return (
          <div key={i} className="flex items-start gap-2 pl-2">
            <span className="text-[#4F6EF7] mt-0.5 shrink-0">•</span>
            <span>{p.value}</span>
          </div>
        );
        if (p.type === "numbered-item") return (
          <div key={i} className="flex items-start gap-2 pl-2">
            <span className="text-[#4F6EF7] font-semibold shrink-0">{p.num}.</span>
            <span>{p.value}</span>
          </div>
        );
        if (p.type === "header") {
          const sizes = { 1: "text-base font-bold", 2: "text-sm font-semibold", 3: "text-xs font-semibold" };
          return <p key={i} className={`${sizes[p.level] || "text-sm"} text-gray-800 mt-3 mb-1`}>{p.value}</p>;
        }
        return <span key={i}>{p.value}</span>;
      })}
    </>
  );
}
