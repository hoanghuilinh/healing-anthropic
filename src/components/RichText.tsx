import { Fragment, type ReactNode } from "react";
import { termMatcher } from "@/data/glossary.ts";
import type { CertCode } from "@/lib/types.ts";
import { TermPopover } from "./TermPopover.tsx";

export interface Mark {
  phrase: string;
  /** Số thứ tự cặp từ khoá, để nối cụm trong đề với cụm trong đáp án. */
  n: number;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Hiển thị chuỗi tiếng Anh: gạch chân các cụm từ khoá tín hiệu (marks) và gắn
 * nghĩa tiếng Việt (Popover) cho thuật ngữ trong bảng thuật ngữ (lần xuất hiện đầu tiên
 * của mỗi thuật ngữ trong đoạn). Link sang trang Thuật ngữ nằm ở phần kết quả của câu
 * (Popover có thể nằm trong ô đáp án nên không chứa link). Bỏ trống `cert` thì không gắn popup.
 */
export function RichText({ text, marks = [], cert }: { text: string; marks?: Mark[]; cert?: CertCode }) {
  const terms = cert ? termMatcher(cert) : null;
  const markLookup = new Map(marks.map((m) => [m.phrase.toLowerCase(), m.n]));
  const markSrc = [...markLookup.keys()].sort((a, b) => b.length - a.length).map(escape);
  const parts = [...(markSrc.length ? [`(?<![\\w-])(?:${markSrc.join("|")})(?![\\w-])`] : []), ...(terms ? [terms.source] : [])];
  if (!parts.length) return <>{text}</>;
  // Từ khoá xếp trước để thắng thuật ngữ trùng vị trí.
  const re = new RegExp(parts.join("|"), "gi");

  const out: ReactNode[] = [];
  const seen = new Set<string>();
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    const word = m[0];
    const n = markLookup.get(word.toLowerCase());
    if (n !== undefined) {
      if (i > last) out.push(text.slice(last, i));
      out.push(
        <mark
          key={i}
          data-n={n}
          className="rounded-sm bg-primary/10 px-0.5 text-inherit underline decoration-primary decoration-2 underline-offset-4"
        >
          {word}
          <sup className="ml-0.5 text-xs font-semibold">{n}</sup>
        </mark>,
      );
      last = i + word.length;
      continue;
    }
    const t = terms?.match(word);
    if (!t || seen.has(t.id)) continue;
    seen.add(t.id);
    if (i > last) out.push(text.slice(last, i));
    out.push(<TermPopover key={i} word={word} term={t} />);
    last = i + word.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}
