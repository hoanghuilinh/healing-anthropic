import { readJSON, writeJSON } from "./kv.ts";

/** Vị trí câu đang xem ở Luyện tập, theo từng bộ lọc. Lưu mã câu (không lưu số thứ tự) để thêm câu mới không làm lệch. */
export type PracticePositions = Record<string, { id: string; at: number }>;

export const POS_KEY = "practice:pos";

/** Khoá của một bộ lọc: chứng chỉ, bộ đề, rồi bài học hoặc domain (không lọc thì "all"). */
export function positionKey(cert: string, set: string, filter: { domain?: string; lesson?: string; skill?: string }): string {
  const f = filter.lesson
    ? `lesson:${filter.lesson}`
    : filter.skill
      ? `skill:${filter.skill}`
      : filter.domain
        ? `domain:${filter.domain}`
        : "all";
  return [cert, set, f].join("|");
}

export function savePosition(key: string, id: string): void {
  const all = readJSON<PracticePositions>(POS_KEY, {});
  if (all[key]?.id === id) return;
  writeJSON(POS_KEY, { ...all, [key]: { id, at: Date.now() } });
}

export interface LastResult {
  correct: boolean;
  picked: string[];
  at: number;
}

/** Lần trả lời gần nhất của mỗi câu (mọi chế độ: Luyện tập, Thi thử, Ôn câu sai). */
export function lastResults(attempts: { qid: string; correct: boolean; picked?: string[]; at: number }[]): Map<string, LastResult> {
  const out = new Map<string, LastResult>();
  for (const a of attempts) {
    const prev = out.get(a.qid);
    if (!prev || a.at >= prev.at) out.set(a.qid, { correct: a.correct, picked: a.picked ?? [], at: a.at });
  }
  return out;
}

export type QuestionStatus = "todo" | "correct" | "wrong";

export function statusOf(last: Map<string, LastResult>, id: string): QuestionStatus {
  const r = last.get(id);
  return !r ? "todo" : r.correct ? "correct" : "wrong";
}
