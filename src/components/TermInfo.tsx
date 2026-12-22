"use client";

import Link from "next/link";
import { GLOSSARY, confusablesOf, type GlossaryTerm } from "@/data/glossary.ts";

const TERM_NAME = new Map(GLOSSARY.map((t) => [t.id, t.term]));

/**
 * Các dòng "Đừng nhầm với <thuật ngữ>: <điểm khác>". Có `onGoTo` thì tên thuật ngữ là nút (cuộn trong trang),
 * không thì là link tới thẻ ở trang Thuật ngữ.
 */
export function Confusables({ id, slug, onGoTo }: { id: string; slug: string; onGoTo?: (id: string) => void }) {
  const items = confusablesOf(id);
  if (!items.length) return null;
  const link = "rounded-sm font-medium text-foreground underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/30";
  return (
    <div className="flex flex-col gap-1 text-sm">
      {items.map((c) => (
        <p key={c.id} className="m-0 text-muted-foreground">
          <span className="font-medium text-foreground">Đừng nhầm với </span>
          {onGoTo ? (
            <button type="button" onClick={() => onGoTo(c.id)} className={link} lang="en">
              {TERM_NAME.get(c.id)}
            </button>
          ) : (
            <Link href={`/glossary/${slug}#${c.id}`} className={link} lang="en">
              {TERM_NAME.get(c.id)}
            </Link>
          )}
          <span className="text-foreground">: </span>
          {c.vi}
        </p>
      ))}
    </div>
  );
}

/** Thuật ngữ liên quan cuối bài học: tên (link tới trang Thuật ngữ), định nghĩa, "Đừng nhầm với". */
export function LessonTerms({ terms, slug }: { terms: GlossaryTerm[]; slug: string }) {
  return (
    <ul className="m-0 flex list-none flex-col divide-y rounded-2xl border p-0">
      {terms.map((t) => (
        <li key={t.id} className="flex flex-col gap-2 px-4 py-3">
          <Link
            href={`/glossary/${slug}#${t.id}`}
            className="self-start font-semibold text-foreground underline-offset-4 hover:underline"
            lang="en"
          >
            {t.term}
          </Link>
          <p className="m-0 text-sm">{t.vi}</p>
          <Confusables id={t.id} slug={slug} />
        </li>
      ))}
    </ul>
  );
}
