import type { CertCode, ExamSetId, Question, QuestionSetFilter, QuestionSetId } from "@/lib/types.ts";
import examSetsJson from "./examSets.json";

export type { QuestionSetFilter };

/**
 * Các bộ đề. Thêm bộ mới: khai báo một mục ở đây, thêm id vào QuestionSetId
 * (src/lib/types.ts) và gắn `set: "<id>"` cho từng câu của bộ đó. Câu không có `set` thuộc "core".
 * Từ 2026-12-21 CCAO-F chỉ còn bộ Udemy (bỏ "Claude biên soạn", "Bộ đề sưu tầm"), nên mỗi chứng chỉ chỉ có Bộ đề chính.
 */
export interface QuestionSet {
  id: QuestionSetId;
  name: string;
  /** Mô tả ngắn hiện dưới bộ lọc. */
  description: string;
  /** Số câu dự kiến khi bộ đề hoàn thành (bỏ trống nếu đã đủ). */
  target?: number;
}

export const QUESTION_SETS: QuestionSet[] = [
  {
    id: "core",
    name: "Bộ đề chính",
    description: "Mọi câu của chứng chỉ, giữ số gốc, có dịch và giải thích từng đáp án.",
  },
];

/**
 * Bộ đề con của Bộ đề chính theo đề gốc. CCAO-F: 9 đề Udemy (Maarek 1–6, Kane 1–3, mỗi đề 70 câu),
 * danh sách câu (số gốc, theo thứ tự trong đề) ở examSets.json, tạo lại bằng `npm run udemy:exam-sets-ccao-f`.
 */
export interface ExamSet {
  id: ExamSetId;
  /** Chứng chỉ của bộ đề con (hiện mọi bộ đề con trong examSets.json là của CCAO-F). */
  cert: CertCode;
  /** Bộ đề chứa các câu của bộ đề con. */
  parent: QuestionSetId;
  /** Tên ngắn, ví dụ "Maarek 1". */
  name: string;
  /** Mã đề. */
  code: string;
  /** Số câu của đề gốc. */
  total: number;
  /** Id câu (ccao-f-NNNN) theo thứ tự trong đề gốc. */
  ids: string[];
  description: string;
}

const AUTHORS: Record<string, string> = {
  maarek: "Stephane Maarek và Abhishek Singh",
  kane: "Frank Kane",
};

type ExamSetJson = Record<ExamSetId, { code: string; name: string; total: number; questions: number[] }>;

export const EXAM_SETS: ExamSet[] = Object.entries(examSetsJson as ExamSetJson).map(([id, e]) => {
  const [author, num] = id.split("-");
  return {
    id: id as ExamSetId,
    cert: "CCAO-F" as const,
    parent: "core" as const,
    name: e.name,
    code: e.code,
    total: e.total,
    ids: e.questions.map((n) => `ccao-f-${String(n).padStart(4, "0")}`),
    description: `Practice Exam ${num} của ${AUTHORS[author]} trên Udemy: ${e.questions.length} câu, theo thứ tự đề gốc.`,
  };
});

const EXAM_SET_IDS = new Map(EXAM_SETS.map((s) => [s.id, s]));

export function examSetOf(id: string): ExamSet | undefined {
  return EXAM_SET_IDS.get(id as ExamSetId);
}

/**
 * Giá trị bộ lọc còn dùng được (bộ đề hoặc bộ đề con đang có). Có `cert` thì bộ đề con của chứng chỉ khác
 * không hợp lệ (lựa chọn bộ đề dùng chung giữa các chứng chỉ).
 */
export function isValidSetFilter(value: unknown, cert?: CertCode): value is QuestionSetFilter {
  if (value === "all" || QUESTION_SETS.some((s) => s.id === value)) return true;
  const exam = EXAM_SET_IDS.get(value as ExamSetId);
  return !!exam && (!cert || exam.cert === cert);
}

/** Trường cần để xếp câu vào bộ đề (đủ với cả Question lẫn QuestionMeta). */
export type SetFields = Pick<Question, "id" | "source" | "set">;

export function setOf(q: Pick<Question, "source" | "set">): QuestionSetId {
  return q.set ?? "core";
}

/** Lọc câu theo bộ đề; bộ đề con trả câu theo thứ tự đề gốc. */
export function filterBySet<T extends SetFields>(questions: T[], filter: QuestionSetFilter): T[] {
  if (filter === "all") return questions;
  const exam = examSetOf(filter);
  if (exam) {
    const byId = new Map(questions.map((q) => [q.id, q]));
    return exam.ids.flatMap((id) => byId.get(id) ?? []);
  }
  return questions.filter((q) => setOf(q) === filter);
}

/** Tên bộ đề hoặc bộ đề con để hiện kèm lịch sử thi, dòng tóm tắt. */
export function setFilterName(value: QuestionSetFilter | undefined): string {
  const exam = value ? examSetOf(value) : undefined;
  if (exam) return exam.name;
  return QUESTION_SETS.find((x) => x.id === value)?.name ?? "Tất cả bộ đề";
}

/** Mô tả bộ đề hoặc bộ đề con đang chọn. */
export function setFilterDescription(value: QuestionSetFilter): string | undefined {
  return examSetOf(value)?.description ?? QUESTION_SETS.find((x) => x.id === value)?.description;
}
