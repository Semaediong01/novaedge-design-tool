// lib/markdown.tsx — a small, safe renderer for page and blog text (no HTML is ever passed through).
// Supports: # ## ### headings, paragraphs, - lists, 1. lists, > quotes, --- lines, ![alt](url) images, **bold**, *italic*, [text](url).
import type { ReactNode } from "react";

const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/(?!\/))/i;
const safe = (u: string) => (SAFE_URL.test(u.trim()) ? u.trim() : "#");

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[2]) out.push(<strong key={key}>{m[2]}</strong>);
    else if (m[3]) out.push(<em key={key}>{m[3]}</em>);
    else if (m[4]) {
      const url = safe(m[5]);
      const external = /^https?:/i.test(url);
      out.push(<a key={key} href={url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{m[4]}</a>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let n = 0;
  const key = () => `b${n++}`;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) {
      const level = m[1].length;
      const content = inline(m[2], key());
      blocks.push(level === 1 ? <h2 key={key()}>{content}</h2> : level === 2 ? <h3 key={key()}>{content}</h3> : <h4 key={key()}>{content}</h4>);
      i++;
    } else if (/^---+\s*$/.test(line)) {
      blocks.push(<hr key={key()} />);
      i++;
    } else if ((m = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) {
      // eslint-disable-next-line @next/next/no-img-element
      blocks.push(<img key={key()} src={safe(m[2])} alt={m[1]} className="md-img" loading="lazy" />);
      i++;
    } else if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ""));
      blocks.push(<ul key={key()}>{items.map((t, j) => <li key={j}>{inline(t, `l${j}`)}</li>)}</ul>);
    } else if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+\.\s+/, ""));
      blocks.push(<ol key={key()}>{items.map((t, j) => <li key={j}>{inline(t, `o${j}`)}</li>)}</ol>);
    } else if (/^>\s?/.test(line)) {
      const parts: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) parts.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(<blockquote key={key()}>{inline(parts.join(" "), key())}</blockquote>);
    } else {
      const parts: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|---+\s*$|>\s?|\s*[-*]\s+|\s*\d+\.\s+|!\[)/.test(lines[i])) parts.push(lines[i++]);
      if (parts.length === 0) { parts.push(lines[i++]); }
      blocks.push(<p key={key()}>{inline(parts.join(" "), key())}</p>);
    }
  }
  return <div className="md">{blocks}</div>;
}
