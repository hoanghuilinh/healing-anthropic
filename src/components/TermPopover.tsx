"use client";

import { usePathname } from "next/navigation";
import { EXTENDED_LABEL, type GlossaryTerm } from "@/data/glossary.ts";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover.tsx";
import { Confusables } from "./TermInfo.tsx";

/**
 * Thuật ngữ trong đoạn tiếng Anh: bấm (hoặc Enter) để xem nghĩa tiếng Việt và "Đừng nhầm với".
 * Nút nằm trong ô đáp án vẫn không chọn đáp án (nút là phần tử tương tác riêng trong label; nội dung popup chặn sự kiện bấm).
 */
export function TermPopover({ word, term }: { word: string; term: GlossaryTerm }) {
  const slug = usePathname().split("/")[2] || "ccao-f";
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          onClick={(e) => e.stopPropagation()}
          className="cursor-help rounded-sm underline decoration-muted-foreground decoration-dotted underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          {word}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" className="flex w-80 flex-col gap-2 text-sm" onClick={(e) => e.stopPropagation()}>
        <span className="font-medium" lang="en">
          {term.term}
        </span>
        <p className="m-0">{term.vi}</p>
        {term.extended && <p className="m-0 text-xs text-muted-foreground">{EXTENDED_LABEL}: kiến thức mở rộng, đề thi không tập trung vào đây.</p>}
        <Confusables id={term.id} slug={slug} />
      </PopoverContent>
    </Popover>
  );
}
