"use client";

import type { CertCode } from "@/lib/types.ts";
import {
  EXAM_SETS,
  QUESTION_SETS,
  filterBySet,
  isValidSetFilter,
  setFilterDescription,
  setFilterName,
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
 * Bộ đề đang chọn của một chứng chỉ, lưu trên máy và dùng chung cho Luyện tập, Ôn câu sai và Thống kê.
 * Mỗi chứng chỉ nhớ lựa chọn riêng; CCAO-F giữ khoá "questionSet" có từ trước.
 */
export function useQuestionSet(cert: CertCode) {
  const [value, set] = useStoredState<QuestionSetFilter>(cert === "CCAO-F" ? "questionSet" : `questionSet:${cert}`, "all");
  // Giá trị lạ (bộ đề đã bỏ, dữ liệu hỏng) thì coi như tất cả bộ đề.
  return [isValidSetFilter(value, cert) ? value : "all", set] as const;
}

/**
 * Ô chọn bộ đề kèm số câu; bộ chưa có câu nào hiện `emptyLabel` và không chọn được.
 * Mục đầu là "Tất cả bộ đề" (cả ngân hàng); dưới là các bộ đề cùng cấp (đề gốc trên Udemy, ví dụ Maarek 1–6, Kane 1–3).
 * Không liệt kê "Bộ đề chính" ("core"): bộ này là cả ngân hàng nên trùng "Tất cả bộ đề" (Linh bỏ ngày 2026-12-22).
 * Thêm bộ mới: thêm vào EXAM_SETS để hiện cùng cấp với các đề gốc.
 * `questions` là tập để đếm: ngân hàng câu (Luyện tập, Thi thử, Thống kê) hoặc các câu trong hàng ôn (Ôn câu sai).
 */
export function SetPicker({
  cert,
  questions,
  value,
  onChange,
  emptyLabel = "sắp có",
  className,
}: {
  /** Chứng chỉ đang xem: chỉ hiện bộ đề con của chứng chỉ này. Bỏ trống thì hiện mọi bộ đề con. */
  cert?: CertCode;
  questions: SetFields[];
  value: QuestionSetFilter;
  onChange: (next: QuestionSetFilter) => void;
  emptyLabel?: string;
  className?: string;
}) {
  const examSets = EXAM_SETS.filter((s) => (!cert || s.cert === cert) && QUESTION_SETS.some((p) => p.id === s.parent));
  return (
    <Select value={value} onValueChange={(v) => onChange(v as QuestionSetFilter)}>
      <SelectTrigger className={cn("w-full min-w-0", className)} aria-label="Chọn bộ đề">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">Tất cả bộ đề ({questions.length} câu)</SelectItem>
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
