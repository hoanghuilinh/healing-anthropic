"use client";

import type { CertCode } from "@/lib/types.ts";
import {
  EXAM_SETS,
  QUESTION_SETS,
  filterBySet,
  isValidSetFilter,
  setFilterDescription,
  setFilterName,
  setOf,
  type QuestionSetFilter,
  type SetFields,
} from "@/data/questionSets.ts";
import { useStoredState } from "@/lib/storage.ts";
import { cn } from "@/lib/utils.ts";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select.tsx";

/**
 * Bộ đề đang chọn, lưu trên máy và dùng chung cho Luyện tập, Thi thử, Ôn câu sai và Thống kê.
 * Có `cert` thì bộ đề con của chứng chỉ khác (ví dụ Maarek 1 của CCAO-F khi đang ở CCDV-F) coi như tất cả bộ đề.
 */
export function useQuestionSet(cert?: CertCode) {
  const [value, set] = useStoredState<QuestionSetFilter>("questionSet", "all");
  // Giá trị lạ (bộ đề đã bỏ, dữ liệu hỏng) thì coi như tất cả bộ đề.
  return [isValidSetFilter(value, cert) ? value : "all", set] as const;
}

/**
 * Ô chọn bộ đề kèm số câu; bộ chưa có câu nào hiện `emptyLabel` và không chọn được.
 * Dưới các bộ đề là nhóm bộ đề con theo đề gốc (CCAO-F: Maarek 1–6, Kane 1–3 trên Udemy).
 * `questions` là tập để đếm: ngân hàng câu (Luyện tập, Thi thử, Thống kê) hoặc các câu trong hàng ôn (Ôn câu sai).
 */
export function SetPicker({
  cert,
  questions,
  value,
  onChange,
  emptyLabel = "sắp có",
  showTarget = true,
  className,
}: {
  /** Chứng chỉ đang xem: chỉ hiện bộ đề con của chứng chỉ này. Bỏ trống thì hiện mọi bộ đề con. */
  cert?: CertCode;
  questions: SetFields[];
  value: QuestionSetFilter;
  onChange: (next: QuestionSetFilter) => void;
  emptyLabel?: string;
  showTarget?: boolean;
  className?: string;
}) {
  const count = (id: string) => questions.filter((q) => setOf(q) === id).length;
  const examSets = EXAM_SETS.filter((s) => (!cert || s.cert === cert) && QUESTION_SETS.some((p) => p.id === s.parent));
  return (
    <Select value={value} onValueChange={(v) => onChange(v as QuestionSetFilter)}>
      <SelectTrigger className={cn("w-full min-w-0", className)} aria-label="Chọn bộ đề">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">Tất cả bộ đề ({questions.length} câu)</SelectItem>
          {QUESTION_SETS.map((s) => {
            const n = count(s.id);
            const label = n === 0 ? emptyLabel : showTarget && s.target && n < s.target ? `${n}/${s.target} câu` : `${n} câu`;
            return (
              <SelectItem key={s.id} value={s.id} disabled={n === 0}>
                {s.name} ({label})
              </SelectItem>
            );
          })}
        </SelectGroup>
        {examSets.length > 0 && (
          <>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Theo đề gốc</SelectLabel>
              {examSets.map((s) => {
                const n = filterBySet(questions, s.id).length;
                return (
                  <SelectItem key={s.id} value={s.id} disabled={n === 0}>
                    {s.name} ({s.ids.length === 0 ? "chưa có trong bộ" : n === 0 ? emptyLabel : `${n} câu`})
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </>
        )}
      </SelectContent>
    </Select>
  );
}

/** Tên ngắn của bộ đề (hoặc bộ đề con) để hiện kèm lịch sử thi. */
export function setName(value: QuestionSetFilter | undefined): string {
  return setFilterName(value);
}

/** Dòng mô tả bộ đề đang chọn. */
export function SetNote({ value }: { value: QuestionSetFilter }) {
  const description = setFilterDescription(value);
  if (!description) return null;
  return <p className="m-0 text-xs text-muted-foreground">{description}</p>;
}
