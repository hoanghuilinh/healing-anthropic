import type { CertCode, Question, QuestionMeta } from "@/lib/types.ts";
import { lessonForSkill } from "../lessons/index.ts";
// CCAO-F: bộ Udemy (630 câu, id ccao-f-0001…0630, docs/CCAO-F-UDEMY-PLAN.md), mỗi lô 25 câu, xem ccao-f/udemy/index.ts
import { CCAO_F_UDEMY } from "./ccao-f/udemy/index.ts";
// 4 chứng chỉ còn lại: chỉ có Bộ đề chính (nguồn NxSkillUp), id <mã>-0001… giữ số gốc; xem <mã>/team/index.ts
import { CCDV_F_TEAM } from "./ccdv-f/team/index.ts";
import { CCDV_P_TEAM } from "./ccdv-p/team/index.ts";
import { CCAR_F_TEAM } from "./ccar-f/team/index.ts";
import { CCAR_P_TEAM } from "./ccar-p/team/index.ts";

/** Thứ tự hiển thị: theo số gốc. */
function order(a: Question, b: Question): number {
  return (a.original?.n ?? 0) - (b.original?.n ?? 0);
}

/** Câu để trống lessonRef (4 chứng chỉ mới) thì lấy bài học của kỹ năng của câu. */
const withLesson = (q: Question): Question => (q.lessonRef ? q : { ...q, lessonRef: lessonForSkill(q.domain, q.skill)?.slug ?? "" });

export const QUESTIONS: Record<CertCode, Question[]> = {
  "CCAO-F": [...CCAO_F_UDEMY].sort(order),
  "CCDV-F": CCDV_F_TEAM.map(withLesson).sort(order),
  "CCDV-P": CCDV_P_TEAM.map(withLesson).sort(order),
  "CCAR-F": CCAR_F_TEAM.map(withLesson).sort(order),
  "CCAR-P": CCAR_P_TEAM.map(withLesson).sort(order),
};

/** Mọi câu của mọi chứng chỉ theo id (id duy nhất toàn bộ dữ liệu). Dùng cho tệp tĩnh /data/q/<id>. */
export const QUESTION_BY_ID: Map<string, Question> = new Map(
  Object.values(QUESTIONS)
    .flat()
    .map((q) => [q.id, q]),
);

const PREVIEW_CHARS = 100;

function preview(text: string): string {
  if (text.length <= PREVIEW_CHARS) return text;
  const cut = text.slice(0, PREVIEW_CHARS);
  return cut.slice(0, cut.lastIndexOf(" ") > 60 ? cut.lastIndexOf(" ") : PREVIEW_CHARS).trimEnd() + "…";
}

export function toMeta(q: Question): QuestionMeta {
  const m: QuestionMeta = {
    id: q.id,
    source: q.source,
    domain: q.domain,
    type: q.type,
    answer: q.answer,
    lessonRef: q.lessonRef,
    trapTags: q.trapTags,
    preview: preview(q.stem.en),
  };
  if (q.set) m.set = q.set;
  if (q.skill) m.skill = q.skill;
  if (q.steps) m.ordering = true;
  return m;
}

/**
 * Danh mục nhẹ của từng chứng chỉ, truyền cho các trang Luyện tập, Thi thử, Ôn câu sai, Thống kê
 * thay vì toàn bộ câu hỏi (trước đây mỗi trang nặng khoảng 5,7 MB).
 */
export const QUESTION_META = Object.fromEntries(
  Object.entries(QUESTIONS).map(([code, qs]) => [code, qs.map(toMeta)]),
) as Record<CertCode, QuestionMeta[]>;
