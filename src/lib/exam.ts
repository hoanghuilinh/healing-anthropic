import type { Cert, CertCode, Domain, OptionKey, Question, QuestionSetFilter, TrapTag } from "./types.ts";

/** Trường cần để chấm điểm (đủ với cả Question lẫn QuestionMeta). */
export type Scorable = Pick<Question, "id" | "domain" | "answer" | "trapTags">;

/** Định dạng đề thật của một chứng chỉ: số câu, thời gian, số câu thử nghiệm không tính điểm. */
export interface ExamFormat {
  count: number;
  minutes: number;
  unscored: number;
}

/**
 * Định dạng đề thật theo exam guide của từng chứng chỉ (tóm tắt ở docs/exam-guide-<mã>.md, src/data/examInfo.ts).
 * - CCAO-F v1.1 (từ 7/12/2026), CCDV-F v1.1, CCDV-P v1.0, CCAR-P v1.1: 70 câu trong 120 phút, 60 câu tính điểm
 *   và 10 câu thử nghiệm không tính điểm, thí sinh không biết câu nào không tính.
 * - CCAR-F v1.2: 60 câu trong 120 phút, exam guide không nhắc câu không tính điểm; đề thật gom câu theo
 *   4 trên 6 tình huống (app chưa mô phỏng, chia theo tỷ lệ domain).
 * Đề đầy đủ mô phỏng đúng định dạng này. Đổi định dạng đề thì sửa ở đây và ghi nguồn vào docs/HANDOFF.md.
 */
export const EXAM_FORMATS: Record<CertCode, ExamFormat> = {
  "CCAO-F": { count: 70, minutes: 120, unscored: 10 },
  "CCDV-F": { count: 70, minutes: 120, unscored: 10 },
  "CCDV-P": { count: 70, minutes: 120, unscored: 10 },
  "CCAR-F": { count: 60, minutes: 120, unscored: 0 },
  "CCAR-P": { count: 70, minutes: 120, unscored: 10 },
};

export type ExamPresetId = "short" | "full" | "weak";
export interface ExamPreset extends ExamFormat {
  id: ExamPresetId;
  label: string;
}

export const PRESET_LABELS: Record<ExamPresetId, string> = { short: "Đề ngắn", full: "Đề đầy đủ", weak: "Đề điểm yếu" };
/** Số câu của Đề ngắn và Đề điểm yếu. */
const SHORT_COUNT = 20;

/**
 * Ba đề của Thi thử cho một chứng chỉ. Đề đầy đủ theo EXAM_FORMATS. Đề ngắn và Đề điểm yếu 20 câu, không có
 * câu thử nghiệm, giữ cùng nhịp với đề thật, làm tròn lên bội 5 phút (CCAO-F 1,7 phút mỗi câu: 35 phút;
 * CCAR-F 2 phút mỗi câu: 40 phút). Đề điểm yếu dồn câu vào domain đang yếu và câu từng sai (không phải định dạng đề thật).
 */
export function examPresets(code: CertCode): ExamPreset[] {
  const full = EXAM_FORMATS[code];
  const shortMinutes = Math.ceil((SHORT_COUNT * full.minutes) / full.count / 5) * 5;
  return [
    { id: "short", label: PRESET_LABELS.short, count: SHORT_COUNT, minutes: shortMinutes, unscored: 0 },
    { id: "full", label: PRESET_LABELS.full, ...full },
    { id: "weak", label: PRESET_LABELS.weak, count: SHORT_COUNT, minutes: shortMinutes, unscored: 0 },
  ];
}
/** Số câu đã làm tối thiểu để chọn Đề điểm yếu. */
export const WEAK_MIN_ANSWERED = 20;
export const DEFAULT_PRESET: ExamPresetId = "full";
/**
 * Mốc đạt tham khảo. Đề thật chấm theo thang 100–1000, đạt từ 720 điểm (điểm quy đổi,
 * không phải đúng 72% số câu), nên app chỉ dùng 70% làm mốc ước lượng.
 */
export const PASS_PERCENT = 70;

/** Thang điểm và mốc đạt của đề thật (exam guide). */
export const SCALE_MIN = 100;
export const SCALE_MAX = 1000;
export const SCALE_PASS = 720;

/**
 * Điểm quy đổi ƯỚC TÍNH từ phần trăm câu đúng: nội suy tuyến tính hai đoạn sao cho 0% thành 100,
 * PASS_PERCENT thành 720 và 100% thành 1000. Đề thật không công bố cách quy đổi; chỉ để tham khảo.
 */
export function estimateScaled(percent: number): number {
  const p = Math.max(0, Math.min(100, percent));
  const v =
    p <= PASS_PERCENT
      ? SCALE_MIN + (p / PASS_PERCENT) * (SCALE_PASS - SCALE_MIN)
      : SCALE_PASS + ((p - PASS_PERCENT) / (100 - PASS_PERCENT)) * (SCALE_MAX - SCALE_PASS);
  return Math.round(v);
}

/** Mốc nhắc giờ (phút còn lại): chỉ nhắc mốc nhỏ hơn nửa thời gian bài. */
export function reminderMinutes(totalMinutes: number): number[] {
  return [30, 10].filter((m) => m < totalMinutes / 2);
}

export interface ExamSession {
  cert: string;
  preset: ExamPresetId;
  /** Bộ đề dùng để chọn câu ("all" hoặc mã bộ đề). Bản ghi cũ không có trường này = tất cả. */
  set?: QuestionSetFilter;
  ids: string[];
  /**
   * Thứ tự hiển thị đáp án của từng câu (xáo khi bắt đầu, để không nhớ vị trí).
   * Bài làm cũ không có trường này = thứ tự gốc. Đáp án lưu theo mã gốc.
   */
  order?: Record<string, OptionKey[]>;
  answers: Record<string, OptionKey[]>;
  /** Câu thử nghiệm không tính điểm (chọn ngẫu nhiên, chỉ lộ ra sau khi nộp). Bài cũ không có = tính hết. */
  unscored?: string[];
  /** Như thi thật: chỉ tiếng Anh, không popup thuật ngữ, không có câu sắp xếp thứ tự. */
  strict?: boolean;
  /** Thời gian xem từng câu (ms), cộng dồn mỗi lần rời câu. */
  time?: Record<string, number>;
  /** Đáp án đầy đủ đầu tiên của từng câu, để biết câu nào đổi đáp án. */
  first?: Record<string, OptionKey[]>;
  flags: string[];
  startedAt: number;
  endsAt: number;
  submittedAt?: number;
}

export interface ExamRecord {
  cert: string;
  preset: ExamPresetId;
  /** Bộ đề của lần thi. Bản ghi cũ không có trường này = tất cả. */
  set?: QuestionSetFilter;
  at: number;
  correct: number;
  total: number;
  seconds: number;
}

/** Xáo theo seed (cùng seed thì cùng thứ tự), dùng khi cần thứ tự ổn định qua các lần render. */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  // mulberry32
  let t = seed >>> 0;
  const rand = () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Chọn câu theo tỷ lệ domain rồi xáo thứ tự để các domain xen kẽ nhau.
 * Tỷ lệ: trọng số đích của domain (Domain.weight, giống đề thật) nếu có, nếu không thì
 * theo số câu mỗi domain trong pool. Chia bằng phần dư lớn nhất; domain không đủ câu thì
 * lấy hết và chia phần thiếu cho các domain còn lại theo cùng tỷ lệ.
 */
export function pickQuestions<T extends Pick<Question, "domain">>(
  pool: T[],
  count: number,
  domains: Pick<Domain, "id" | "weight">[] = [],
  /** Thứ hạng ưu tiên trong một domain (nhỏ lấy trước, cùng hạng thì ngẫu nhiên). */
  rank?: (q: T) => number,
): T[] {
  const n = Math.min(count, pool.length);
  const byDomain = new Map<string, T[]>();
  for (const q of pool) byDomain.set(q.domain, [...(byDomain.get(q.domain) ?? []), q]);
  const weightOf = new Map(domains.map((d) => [d.id, d.weight]));
  const useWeights = [...byDomain.keys()].every((id) => (weightOf.get(id) ?? 0) > 0);

  const groups = [...byDomain].map(([domain, qs]) => ({
    domain,
    qs,
    weight: useWeights ? weightOf.get(domain)! : qs.length,
    take: 0,
  }));
  let left = n;
  let open = groups;
  // Mỗi vòng chia phần còn lại cho các domain còn chỗ; vòng sau chỉ xử lý phần bị giới hạn bởi số câu.
  while (left > 0 && open.length > 0) {
    const total = open.reduce((s, g) => s + g.weight, 0);
    const shares = open.map((g) => {
      const exact = (g.weight / total) * left;
      const take = Math.min(Math.floor(exact), g.qs.length - g.take);
      return { g, take, rest: exact - Math.floor(exact) };
    });
    let given = shares.reduce((s, x) => s + x.take, 0);
    for (const x of shares) x.g.take += x.take;
    for (const x of [...shares].sort((a, b) => b.rest - a.rest)) {
      if (given >= left) break;
      if (x.g.take < x.g.qs.length) {
        x.g.take++;
        given++;
      }
    }
    if (given === 0) break;
    left -= given;
    open = open.filter((g) => g.take < g.qs.length);
  }
  const order = (qs: T[]) => {
    const s = shuffle(qs);
    return rank ? s.map((q) => ({ q, r: rank(q) })).sort((a, b) => a.r - b.r).map((x) => x.q) : s;
  };
  return shuffle(groups.flatMap((g) => order(g.qs).slice(0, g.take)));
}

/**
 * Trọng số domain cho Đề điểm yếu: domain càng sai nhiều càng nhiều câu (100 trừ % đúng, tối thiểu 10);
 * domain chưa làm câu nào tính như đúng 50%. Trong mỗi domain: câu lần gần nhất sai, rồi câu chưa làm, rồi câu khác.
 */
export function weakPlan(
  domains: Pick<Domain, "id">[],
  pool: Pick<Question, "id" | "domain">[],
  last: Map<string, boolean>,
): { weights: { id: string; weight: number }[]; rank: (q: Pick<Question, "id">) => number } {
  const weights = domains.map((d) => {
    const done = pool.filter((q) => q.domain === d.id && last.has(q.id));
    const pct = done.length ? (done.filter((q) => last.get(q.id)).length / done.length) * 100 : 50;
    return { id: d.id, weight: Math.max(10, 100 - pct) };
  });
  const rank = (q: Pick<Question, "id">) => (last.get(q.id) === false ? 0 : last.has(q.id) ? 2 : 1);
  return { weights, rank };
}

export function isCorrect(q: Pick<Question, "answer">, picked: OptionKey[] = []): boolean {
  return picked.length === q.answer.length && q.answer.every((k) => picked.includes(k));
}

export interface ExamResult {
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  seconds: number;
  byDomain: { id: string; name: string; correct: number; total: number }[];
  traps: { tag: TrapTag; count: number }[];
}

export function scoreExam(session: ExamSession, questions: Scorable[], cert: Cert): ExamResult {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const skip = new Set(session.unscored ?? []);
  const qs = session.ids
    .filter((id) => !skip.has(id))
    .map((id) => byId.get(id))
    .filter((q): q is Scorable => !!q);
  const domain = new Map<string, { correct: number; total: number }>();
  const traps = new Map<TrapTag, number>();
  let correct = 0;
  for (const q of qs) {
    const ok = isCorrect(q, session.answers[q.id]);
    if (ok) correct++;
    else for (const t of q.trapTags) traps.set(t, (traps.get(t) ?? 0) + 1);
    const d = domain.get(q.domain) ?? { correct: 0, total: 0 };
    d.total++;
    if (ok) d.correct++;
    domain.set(q.domain, d);
  }
  const percent = qs.length ? Math.round((correct / qs.length) * 100) : 0;
  const end = session.submittedAt ?? Date.now();
  return {
    correct,
    total: qs.length,
    percent,
    passed: percent >= PASS_PERCENT,
    seconds: Math.max(0, Math.round((Math.min(end, session.endsAt) - session.startedAt) / 1000)),
    byDomain: cert.domains
      .filter((d) => domain.has(d.id))
      .map((d) => ({ id: d.id, name: d.name.vi, ...domain.get(d.id)! })),
    traps: [...traps].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count),
  };
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/** Kết quả thi của một đề gốc (bộ đề con, ví dụ Maarek 1): chỉ tính lần Đề đầy đủ chọn đúng đề đó. */
export interface ExamSetScore {
  id: string;
  name: string;
  /** Số lần đã thi. */
  attempts: number;
  /** Điểm cao nhất (%), null nếu chưa thi. */
  best: number | null;
  /** Lần thi gần nhất. */
  last: ExamRecord | null;
  /** Có lần đạt mốc PASS_PERCENT. */
  passed: boolean;
}

export const examPercent = (e: Pick<ExamRecord, "correct" | "total">) => (e.total ? Math.round((e.correct / e.total) * 100) : 0);

/** Bảng các đề gốc của chứng chỉ theo thứ tự khai báo, kèm điểm từ lịch sử thi. */
export function examSetScores(code: CertCode, sets: { id: string; name: string; cert: CertCode }[], history: ExamRecord[]): ExamSetScore[] {
  return sets
    .filter((s) => s.cert === code)
    .map((s) => {
      const rs = history.filter((r) => r.cert === code && r.preset === "full" && r.set === s.id).sort((a, b) => a.at - b.at);
      const best = rs.length ? Math.max(...rs.map(examPercent)) : null;
      return { id: s.id, name: s.name, attempts: rs.length, best, last: rs.at(-1) ?? null, passed: best !== null && best >= PASS_PERCENT };
    });
}
