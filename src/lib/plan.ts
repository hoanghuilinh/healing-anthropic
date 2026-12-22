import type { ExamRecord } from "./exam.ts";
import { EXAM_FORMATS, PASS_PERCENT, examPercent, examSetScores } from "./exam.ts";
import type { Cert } from "./types.ts";

/**
 * Số câu tính điểm của Đề đầy đủ hiện tại của chứng chỉ (CCAO-F: 70 câu, 60 tính điểm; CCAR-F: 60 câu, cả 60 tính điểm).
 * Bản ghi đề đầy đủ cũ của CCAO-F (40 câu) không tính.
 */
const fullScored = (code: Cert["code"]) => EXAM_FORMATS[code].count - EXAM_FORMATS[code].unscored;

/**
 * Lộ trình ôn: 4 giai đoạn, tự đánh dấu hoàn thành từ dữ liệu đã có (bài đã đọc, câu đã làm, điểm thi thử).
 * Hàm thuần, không đụng localStorage, để dễ kiểm tra. Quy ước hiển thị: docs/ui-rules.md mục 6 "Lộ trình".
 */

export type PlanMinutes = 15 | 30 | 60;
export type PlanLevel = "new" | "regular";

export interface PlanSettings {
  /** Ngày thi "YYYY-MM-DD"; null là chưa có ngày, tự học theo nhịp. */
  examDate: string | null;
  minutes: PlanMinutes;
  level: PlanLevel;
  createdAt: number;
}

/** Lưu ở khoá `plan:<MÃ>`: thiết lập, hoặc đánh dấu đã bỏ qua. */
export type PlanState = PlanSettings | { skipped: true; at: number };

export const planKey = (code: string) => `plan:${code}`;
export const isPlan = (p: PlanState | null): p is PlanSettings => !!p && !("skipped" in p);

/** Số câu mỗi ngày theo số phút (khoảng 1,5 phút một câu kể cả đọc giải thích). */
export const DAILY_QUESTIONS: Record<PlanMinutes, number> = { 15: 10, 30: 20, 60: 40 };
/** Số câu gần nhất của một domain dùng để xét chặng Nền tảng. */
export const DOMAIN_RECENT = 20;
/** Tỷ lệ ngân hàng câu cần làm ở giai đoạn Luyện sâu (2026-12-21: làm hết, vì CCAO-F chỉ còn 630 câu bộ Udemy; trước đây 40%). */
export const DEEP_COVERAGE = 1;
/** Số đề đầy đủ liên tiếp đạt mốc ở giai đoạn Thi thử (chứng chỉ chưa có đề gốc). */
export const EXAMS_IN_A_ROW = 2;
/** Số ngày nước rút trước ngày thi. */
export const SPRINT_DAYS = 7;
const MIN_PER_QUESTION = 1.5;
const MIN_PER_LESSON = 5;
const MIN_PER_EXAM = 60;

export interface PlanTask {
  key: string;
  label: string;
  detail: string;
  href: string;
  done: boolean;
  /** Việc không bắt buộc để xong chặng. */
  optional?: boolean;
}

export interface PlanStep {
  id: string;
  phase: 1 | 2 | 3 | 4;
  title: string;
  /** Một dòng tiến độ của chặng. */
  caption: string;
  done: boolean;
  tasks: PlanTask[];
  /** Ngày dự kiến xong (ms, đầu ngày), khi có ngày thi. */
  due?: number;
}

export interface PlanPhase {
  id: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  steps: PlanStep[];
}

export interface PlanInput {
  cert: Cert;
  slug: string;
  questions: { id: string; domain: string }[];
  lessons: { slug: string; domain: string; title: string }[];
  readLessons: Set<string>;
  /** Lần trả lời gần nhất của mỗi câu. */
  last: Map<string, { correct: boolean; at: number }>;
  exams: ExamRecord[];
  /**
   * Đề gốc của chứng chỉ (bộ đề con, ví dụ Maarek 1–6, Kane 1–3). Có thì giai đoạn Thi thử là
   * thi lần lượt từng đề, mỗi đề đạt mốc; không có thì là EXAMS_IN_A_ROW đề đầy đủ liên tiếp đạt mốc.
   */
  examSets?: { id: string; name: string; cert: Cert["code"] }[];
  /** Chứng chỉ đã có thẻ thuật ngữ. */
  hasCards?: boolean;
  settings: PlanSettings;
  now: number;
}

const DAY = 86_400_000;
/** Đầu ngày (giờ máy) của một thời điểm. */
export function startOfDay(t: number): number {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}
export function parseDate(s: string): number {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
}
const daysBetween = (a: number, b: number) => Math.round((startOfDay(b) - startOfDay(a)) / DAY);

export function buildPlan(input: PlanInput) {
  const { cert, slug, questions, lessons, readLessons, last, exams, examSets = [], hasCards = true, settings, now } = input;
  const optionalReading = settings.level === "regular";

  // Giai đoạn 1: mỗi domain một chặng.
  const domainSteps: PlanStep[] = cert.domains.map((d) => {
    const ls = lessons.filter((l) => l.domain === d.id);
    const read = ls.filter((l) => readLessons.has(l.slug)).length;
    const firstUnread = ls.find((l) => !readLessons.has(l.slug));
    const recent = questions
      .filter((q) => q.domain === d.id && last.has(q.id))
      .map((q) => last.get(q.id)!)
      .sort((a, b) => b.at - a.at)
      .slice(0, DOMAIN_RECENT);
    const correct = recent.filter((r) => r.correct).length;
    const percent = recent.length ? Math.round((correct / recent.length) * 100) : null;
    const practiced = recent.length >= DOMAIN_RECENT && percent! >= PASS_PERCENT;
    const readDone = read >= ls.length;
    const tasks: PlanTask[] = [];
    if (ls.length) {
      tasks.push({
        key: "read",
        label: optionalReading ? `Đọc lướt ${ls.length} bài học` : `Đọc ${ls.length} bài học`,
        detail: `Đã đọc ${read}/${ls.length} bài${firstUnread ? `, tiếp theo: ${firstUnread.title}` : ""}`,
        href: firstUnread ? `/lessons/${slug}/${firstUnread.slug}` : `/lessons/${slug}`,
        done: readDone,
        optional: optionalReading,
      });
    }
    tasks.push({
      key: "practice",
      label: `Luyện ${DOMAIN_RECENT} câu của domain`,
      detail:
        recent.length < DOMAIN_RECENT
          ? `Đã làm ${recent.length}/${DOMAIN_RECENT} câu${percent !== null ? `, đúng ${percent}%` : ""}`
          : `${DOMAIN_RECENT} câu gần nhất đúng ${percent}% (cần ${PASS_PERCENT}%)`,
      href: `/practice/${slug}?domain=${d.id}`,
      done: practiced,
    });
    const caption = [
      ls.length ? `Bài học ${read}/${ls.length}` : null,
      recent.length ? `${recent.length >= DOMAIN_RECENT ? `${DOMAIN_RECENT} câu gần nhất` : `${recent.length} câu`} đúng ${percent}%` : "Chưa làm câu nào",
    ]
      .filter(Boolean)
      .join(" · ");
    return {
      id: `domain:${d.id}`,
      phase: 1,
      title: d.name.vi,
      caption,
      done: practiced && (readDone || optionalReading),
      tasks,
    };
  });

  // Giai đoạn 2: làm đủ phần ngân hàng câu, không còn domain dưới mốc.
  const answered = questions.filter((q) => last.has(q.id)).length;
  const target = Math.min(questions.length, Math.round((questions.length * DEEP_COVERAGE) / 10) * 10);
  const weak = cert.domains
    .map((d) => {
      const done = questions.filter((q) => q.domain === d.id && last.has(q.id));
      const ok = done.filter((q) => last.get(q.id)!.correct).length;
      return { d, n: done.length, percent: done.length ? Math.round((ok / done.length) * 100) : null };
    })
    .filter((x) => x.n >= 3 && x.percent! < PASS_PERCENT)
    .sort((a, b) => a.percent! - b.percent!);
  const deepTasks: PlanTask[] = [
    {
      key: "coverage",
      label: "Làm thêm câu mới",
      detail:
        target >= questions.length
          ? `Đã làm ${answered}/${questions.length} câu trong ngân hàng`
          : `Đã làm ${answered}/${target} câu mục tiêu (${questions.length} câu trong ngân hàng)`,
      href: `/practice/${slug}`,
      done: answered >= target,
    },
    weak.length
      ? {
          key: "weak",
          label: `Luyện domain yếu: ${weak[0].d.name.vi}`,
          detail: `Đang đúng ${weak[0].percent}%, cần ${PASS_PERCENT}%${weak.length > 1 ? `; còn ${weak.length - 1} domain khác dưới mốc` : ""}`,
          href: `/practice/${slug}?domain=${weak[0].d.id}`,
          done: false,
        }
      : {
          key: "weak",
          label: "Không còn domain dưới mốc",
          detail: `Mọi domain đã làm đều đúng từ ${PASS_PERCENT}%`,
          href: `/stats/${slug}`,
          done: true,
        },
  ];
  const deepStep: PlanStep = {
    id: "deep",
    phase: 2,
    title: "Phủ ngân hàng câu, sửa domain yếu",
    caption: `Đã làm ${answered}/${target} câu · ${weak.length ? `${weak.length} domain dưới ${PASS_PERCENT}%` : "không còn domain yếu"}`,
    done: deepTasks.every((t) => t.done),
    tasks: deepTasks,
  };

  // Giai đoạn 3. Có đề gốc: thi lần lượt từng đề gốc (Đề đầy đủ chọn đúng đề đó), mỗi đề có một lần đạt mốc.
  // Không có đề gốc: hai đề đầy đủ liên tiếp đạt mốc, chỉ tính đề theo định dạng hiện tại (đủ số câu tính điểm của đề thật).
  const boards = examSetScores(cert.code, examSets, exams);
  let examStep: PlanStep;
  let examsLeft: number;
  if (boards.length) {
    const passed = boards.filter((b) => b.passed).length;
    const next = boards.find((b) => !b.passed)!;
    const lastBoard = boards.filter((b) => b.last).sort((x, y) => y.last!.at - x.last!.at)[0];
    examsLeft = boards.length - passed;
    examStep = {
      id: "exam",
      phase: 3,
      title: `Thi đủ ${boards.length} đề gốc, mỗi đề đạt ${PASS_PERCENT}%`,
      caption: `Đã đạt ${passed}/${boards.length} đề${lastBoard ? ` · lần gần nhất ${lastBoard.name} ${examPercent(lastBoard.last!)}%` : ""}`,
      done: examsLeft === 0,
      tasks: next
        ? [
            {
              key: "exam",
              label: `Thi đề ${next.name}`,
              detail: next.attempts
                ? `Cao nhất ${next.best}%, cần ${PASS_PERCENT}%; xem lại câu sai rồi thi lại`
                : `${EXAM_FORMATS[cert.code].count} câu, ${EXAM_FORMATS[cert.code].minutes} phút như đề thật; xem lại câu sai sau khi nộp`,
              href: `/exam/${slug}?set=${next.id}`,
              done: false,
            },
          ]
        : [
            {
              key: "exam",
              label: `Đã đạt cả ${boards.length} đề gốc`,
              detail: "Thi lại đề có điểm thấp nhất hoặc Đề ngẫu nhiên để giữ phong độ",
              href: `/exam/${slug}`,
              done: true,
            },
          ],
    };
  } else {
    const full = exams.filter((e) => e.cert === cert.code && e.preset === "full" && e.total >= fullScored(cert.code)).sort((a, b) => a.at - b.at);
    let streak = 0;
    for (let i = full.length - 1; i >= 0 && examPercent(full[i]) >= PASS_PERCENT; i--) streak++;
    const lastFull = full.at(-1);
    examsLeft = EXAMS_IN_A_ROW - Math.min(streak, EXAMS_IN_A_ROW);
    examStep = {
      id: "exam",
      phase: 3,
      title: `${EXAMS_IN_A_ROW} đề thi thử đầy đủ liên tiếp đạt ${PASS_PERCENT}%`,
      caption: lastFull ? `Lần gần nhất ${examPercent(lastFull)}% · đạt liên tiếp ${Math.min(streak, EXAMS_IN_A_ROW)}/${EXAMS_IN_A_ROW}` : "Chưa làm đề đầy đủ",
      done: streak >= EXAMS_IN_A_ROW,
      tasks: [
        {
          key: "exam",
          label: "Làm một đề thi thử đầy đủ",
          detail: lastFull
            ? `Đạt liên tiếp ${Math.min(streak, EXAMS_IN_A_ROW)}/${EXAMS_IN_A_ROW} đề; xem lại câu sai sau mỗi đề`
            : `${EXAM_FORMATS[cert.code].count} câu, ${EXAM_FORMATS[cert.code].minutes} phút như đề thật; xem lại câu sai sau khi nộp`,
          href: `/exam/${slug}`,
          done: streak >= EXAMS_IN_A_ROW,
        },
      ],
    };
  }

  // Giai đoạn 4: 7 ngày cuối trước ngày thi.
  const examDay = settings.examDate ? parseDate(settings.examDate) : null;
  const daysLeft = examDay !== null ? daysBetween(now, examDay) : null;
  const sprintActive = daysLeft !== null && daysLeft >= 0 && daysLeft <= SPRINT_DAYS;
  const sprintStep: PlanStep = {
    id: "sprint",
    phase: 4,
    title: "Nước rút trước ngày thi",
    caption:
      daysLeft === null
        ? `Bắt đầu ${SPRINT_DAYS} ngày trước ngày thi; đặt ngày thi để có lịch`
        : daysLeft < 0
          ? "Đã qua ngày thi"
          : sprintActive
            ? `Còn ${daysLeft} ngày: ôn câu sai, domain yếu, thi thử cách ngày`
            : `Bắt đầu từ ${formatDate(examDay! - SPRINT_DAYS * DAY)}`,
    done: daysLeft !== null && daysLeft < 0,
    tasks: [
      { key: "review", label: "Ôn câu sai đến hạn", detail: "5 tới 10 phút mỗi ngày", href: `/review/${slug}`, done: false },
      {
        key: "weakest",
        label: weak.length ? `Luyện domain yếu nhất: ${weak[0].d.name.vi}` : "Luyện lại câu từng sai",
        detail: weak.length ? `Đang đúng ${weak[0].percent}%` : "Lọc Sai trong danh sách câu ở Luyện tập",
        href: weak.length ? `/practice/${slug}?domain=${weak[0].d.id}` : `/practice/${slug}`,
        done: false,
      },
      { key: "exam", label: "Thi thử cách ngày", detail: "Một đề đầy đủ, rồi xem lại câu sai", href: `/exam/${slug}`, done: false },
      ...(hasCards
        ? [{ key: "cards", label: "Lật thẻ thuật ngữ", detail: "Lướt nhanh thẻ thuật ngữ, nhất là thẻ còn quên", href: `/flashcards/${slug}`, done: false }]
        : []),
    ],
  };

  const core = [...domainSteps, deepStep, examStep];

  // Có ngày thi: chia ngày từ lúc tạo lộ trình tới trước nước rút cho các chặng (Nền tảng 50%, Luyện sâu 30%, Thi thử 20%;
  // trong Nền tảng chia theo tỷ trọng domain).
  if (examDay !== null) {
    const start = startOfDay(Math.min(settings.createdAt, now));
    const total = Math.max(core.length, daysBetween(start, examDay) - SPRINT_DAYS);
    const weights = cert.domains.map((d) => d.weight ?? 1);
    const wSum = weights.reduce((a, b) => a + b, 0);
    const shares = [...weights.map((w) => (0.5 * w) / wSum), 0.3, 0.2];
    let acc = 0;
    core.forEach((s, i) => {
      acc += shares[i] * total;
      s.due = start + Math.max(i + 1, Math.round(acc)) * DAY;
    });
    sprintStep.due = examDay;
  }

  const phases: PlanPhase[] = [
    { id: 1, title: "Nền tảng", description: lessons.length
        ? "Mỗi domain: đọc bài học, rồi luyện cho tới khi 20 câu gần nhất đúng từ 70%."
        : "Mỗi domain: luyện cho tới khi 20 câu gần nhất đúng từ 70%.", steps: domainSteps },
    { id: 2, title: "Luyện sâu", description: `${DEEP_COVERAGE >= 1 ? "Làm hết" : `Làm tới ${Math.round(DEEP_COVERAGE * 100)}%`} ngân hàng câu, ưu tiên domain yếu; ôn câu sai đến hạn mỗi ngày.`, steps: [deepStep] },
    { id: 3, title: "Thi thử", description: boards.length
        ? `Thi lần lượt ${boards.length} đề gốc có đồng hồ như đề thật, xem lại câu sai sau mỗi đề.`
        : "Làm đề đầy đủ có đồng hồ để đo mức sẵn sàng, xem lại câu sai sau mỗi đề.",
      steps: [examStep] },
    { id: 4, title: "Nước rút", description: "Bảy ngày cuối: không học thêm nhiều, tập trung vào chỗ còn sai.", steps: [sprintStep] },
  ];

  const doneCount = core.filter((s) => s.done).length;
  // Tổng chặng hiển thị tính cả Nước rút để khớp với số thứ tự trên trang Lộ trình.
  const allSteps = [...core, sprintStep];
  const current = sprintActive ? sprintStep : (core.find((s) => !s.done) ?? (examDay !== null && daysLeft! >= 0 ? sprintStep : null));
  const nextTask = current?.tasks.find((t) => !t.done && !t.optional) ?? current?.tasks.find((t) => !t.done) ?? null;

  // Tiến độ so với lịch (khi có ngày thi): số chặng lẽ ra đã xong tới hôm nay.
  const today = startOfDay(now);
  const expected = examDay !== null ? core.filter((s) => s.due !== undefined && s.due <= today).length : null;
  const behind = expected !== null ? Math.max(0, expected - doneCount) : 0;

  // Không có ngày thi: ước tính số ngày còn lại theo số phút mỗi ngày.
  const remainingMinutes =
    domainSteps.reduce((sum, s) => {
      if (s.done) return sum;
      const readTask = s.tasks.find((t) => t.key === "read");
      const unread = readTask && !readTask.done && !readTask.optional ? lessons.filter((l) => `domain:${l.domain}` === s.id && !readLessons.has(l.slug)).length : 0;
      return sum + unread * MIN_PER_LESSON + DOMAIN_RECENT * MIN_PER_QUESTION;
    }, 0) +
    Math.max(0, target - answered) * MIN_PER_QUESTION +
    (examStep.done ? 0 : examsLeft * MIN_PER_EXAM);
  const estimatedDays = Math.ceil(remainingMinutes / settings.minutes);

  return {
    phases,
    steps: core,
    doneCount: allSteps.filter((s) => s.done).length,
    totalSteps: allSteps.length,
    current,
    nextTask,
    daysLeft,
    examDay,
    sprintActive,
    behind,
    estimatedDays,
    finished: core.every((s) => s.done),
  };
}

export type Plan = ReturnType<typeof buildPlan>;

/** Số câu đã làm hôm nay và chuỗi ngày học liên tiếp (tính tới hôm nay hoặc hôm qua). */
export function dailyActivity(attempts: { at: number }[], now: number) {
  const days = new Set(attempts.map((a) => startOfDay(a.at)));
  const today = startOfDay(now);
  const todayCount = attempts.filter((a) => a.at >= today).length;
  let streak = 0;
  let d = days.has(today) ? today : today - DAY;
  while (days.has(d)) {
    streak++;
    d = startOfDay(d - DAY / 2);
  }
  return { todayCount, streak };
}

export function formatDate(t: number): string {
  const d = new Date(t);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}
