"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { LucideIcon } from "lucide-react";
import { BookOpen, ChartColumn, ChevronRight, LayoutGrid, ListChecks, RotateCcw, Timer } from "lucide-react";
import type { ExamRecord, ExamSession } from "@/lib/exam.ts";
import { PASS_PERCENT } from "@/lib/exam.ts";
import { useHydrated, useNow, useSrsItems, useStoredValue } from "@/lib/storage.ts";
import { computeStats, type AttemptLike } from "@/lib/stats.ts";
import { POS_KEY, positionKey, type PracticePositions } from "@/lib/practice.ts";
import { filterBySet } from "@/data/questionSets.ts";
import type { Cert, QuestionMeta } from "@/lib/types.ts";
import { cn } from "@/lib/utils.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { Skeleton } from "@/components/ui/skeleton.tsx";
import { useDueCount } from "./DueCount.tsx";
import { CertLogo } from "./BrandLogo.tsx";
import { LoginNudge } from "./LoginNudge.tsx";
import { PageHeader, SectionTitle } from "./PageHeader.tsx";
import { StatCard } from "./StatCard.tsx";
import { PlanSetupCard } from "./PlanSetup.tsx";
import { TodayCard, sideTasks } from "./TodayCard.tsx";
import { usePlan } from "./usePlan.ts";
import { setName, useQuestionSet } from "./SetPicker.tsx";

const NO_ATTEMPTS: AttemptLike[] = [];
const NO_EXAMS: ExamRecord[] = [];
const NO_POSITIONS: PracticePositions = {};
const DAY = 86_400_000;
/** Lâu hơn số ngày này chưa thi thử thì gợi ý thi một đề. */
const EXAM_GAP_DAYS = 7;

interface Action {
  key: string;
  icon: LucideIcon;
  title: string;
  caption: string;
  href: string;
}

const row =
  "flex items-center gap-3 rounded-2xl border bg-card p-4 text-sm no-underline outline-none transition-colors hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30";

/**
 * Trang chủ: bảng điều khiển của chứng chỉ đang học. Người mới thấy lời chào và lộ trình gợi ý;
 * người đã học thấy việc nên làm hôm nay, mức sẵn sàng và tiến độ theo domain.
 */
export function Dashboard({
  cert,
  questions,
  lessonCount,
  termCount,
}: {
  cert: Cert;
  questions: QuestionMeta[];
  lessonCount: number;
  termCount: number;
}) {
  const slug = cert.code.toLowerCase();
  const hydrated = useHydrated();
  const attempts = useStoredValue("attempts", NO_ATTEMPTS);
  const exams = useStoredValue("exam:history", NO_EXAMS);
  const running = useStoredValue<ExamSession | null>(`exam:session:${cert.code}`, null);
  const review = useSrsItems("review", slug + "-");
  const reviewDue = useDueCount(slug);
  const now = useNow();
  const { state: planState, settings, plan, activity } = usePlan(cert, questions);
  // Vị trí Luyện tập của bộ đề đang chọn (không lọc domain): gợi ý "Luyện tiếp từ câu N".
  const [qset] = useQuestionSet(cert.code);
  const positions = useStoredValue<PracticePositions>(POS_KEY, NO_POSITIONS);
  const setQuestions = useMemo(() => filterBySet(questions, qset), [questions, qset]);
  const savedId = positions[positionKey(cert.code, qset, {})]?.id;
  const resumeIndex = savedId ? setQuestions.findIndex((x) => x.id === savedId) : -1;

  const s = useMemo(
    () => (review ? computeStats(cert, questions, attempts, exams, review) : null),
    [cert, questions, attempts, exams, review],
  );

  if (!hydrated || !s) return <DashboardSkeleton />;

  const header = (
    <div className="flex items-center gap-3">
      <CertLogo code={cert.code} className="size-12" />
      <PageHeader title={`Tổng quan ${cert.code}`} description={cert.name} />
    </div>
  );

  const examRunning =
    running && !running.submittedAt && running.endsAt > now
      ? `Làm tiếp bài thi thử đang dở (còn ${running.ids.filter((id) => !(running.answers[id] ?? []).length).length} câu chưa trả lời)`
      : undefined;
  const today =
    plan && settings ? (
      <TodayCard
        slug={slug}
        plan={plan}
        settings={settings}
        activity={activity}
        side={sideTasks(slug, { examRunning, reviewDue: reviewDue ?? 0 })}
      />
    ) : null;

  if (!s.hasData) {
    // Người mới: tạo lộ trình trước; đã có lộ trình thì thẻ Hôm nay; đã bỏ qua thì lời chào như cũ.
    if (!planState || today) {
      return (
        <div className="flex flex-col gap-6">
          {header}
          {today ?? <PlanSetupCard code={cert.code} />}
        </div>
      );
    }
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Welcome cert={cert} slug={slug} questionCount={questions.length} lessonCount={lessonCount} termCount={termCount} />
      </div>
    );
  }

  // Việc nên làm, xếp theo mức ưu tiên: bài thi dở, câu và thẻ đến hạn, domain yếu, thi thử định kỳ.
  const actions: Action[] = [];
  if (running && !running.submittedAt && running.endsAt > now) {
    const left = running.ids.filter((id) => !(running.answers[id] ?? []).length).length;
    actions.push({
      key: "exam-running",
      icon: Timer,
      title: "Làm tiếp bài thi thử đang dở",
      caption: `Còn ${left} trên ${running.ids.length} câu chưa trả lời, đồng hồ vẫn đang chạy.`,
      href: `/exam/${slug}`,
    });
  }
  if (reviewDue) {
    actions.push({
      key: "review",
      icon: RotateCcw,
      title: `Ôn ${reviewDue} câu sai đến hạn`,
      caption: "Ôn đúng hạn giúp nhớ lâu hơn học câu mới.",
      href: `/review/${slug}`,
    });
  }
  if (s.weakest && s.weakest.percent !== null && s.weakest.percent < PASS_PERCENT) {
    actions.push({
      key: "weakest",
      icon: LayoutGrid,
      title: `Luyện domain yếu nhất: ${s.weakest.name}`,
      caption: `Đang đúng ${s.weakest.percent}% (${s.weakest.correct} trên ${s.weakest.answered} câu), mốc tham khảo ${PASS_PERCENT}%.`,
      href: `/practice/${slug}?domain=${s.weakest.id}`,
    });
  }
  const lastExam = s.exams.at(-1);
  if (!running?.endsAt || running.submittedAt || running.endsAt <= now) {
    if (!lastExam || now - lastExam.at > EXAM_GAP_DAYS * DAY) {
      actions.push({
        key: "exam",
        icon: Timer,
        title: lastExam ? "Làm một đề thi thử mới" : "Làm đề thi thử đầu tiên",
        caption: lastExam
          ? `Lần gần nhất cách đây hơn ${EXAM_GAP_DAYS} ngày. Thi định kỳ để đo mức sẵn sàng.`
          : "Có đồng hồ, chấm theo domain; điểm thi chiếm một nửa mức sẵn sàng.",
        href: `/exam/${slug}`,
      });
    }
  }
  actions.push({
    key: "practice",
    icon: ListChecks,
    title: resumeIndex > 0 ? `Luyện tiếp từ câu ${resumeIndex + 1}` : "Luyện tiếp câu mới",
    caption:
      resumeIndex > 0
        ? `${setName(qset)}, ${setQuestions.length} câu. Đã làm ${s.answered} trên ${s.totalQuestions} câu của ngân hàng.`
        : `Đã làm ${s.answered} trên ${s.totalQuestions} câu của ngân hàng.`,
    href: `/practice/${slug}`,
  });

  const levelVariant = s.readiness.level.tone === "ok" ? "success" : s.readiness.level.tone === "warn" ? "secondary" : "destructive";
  const accuracy = Math.round(s.readiness.parts.accuracy * 100);

  return (
    <div className="flex flex-col gap-6">
      {header}
      {today}
      {!planState && <PlanSetupCard code={cert.code} compact />}
      <LoginNudge />

      <section aria-label="Số liệu chính" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Mức sẵn sàng"
          value={s.readiness.score}
          caption={<Badge variant={levelVariant}>{s.readiness.level.label}</Badge>}
        />
        <StatCard
          label="Câu đã làm"
          value={s.answered}
          caption={`${Math.round((s.answered / s.totalQuestions) * 100)}% trong ${s.totalQuestions} câu`}
        />
        <StatCard label="Tỷ lệ đúng" value={`${accuracy}%`} caption="Lần trả lời gần nhất mỗi câu" />
        <StatCard
          label="Thi thử gần nhất"
          value={lastExam ? `${lastExam.percent}%` : "Chưa thi"}
          caption={lastExam ? `${lastExam.correct} trên ${lastExam.total} câu` : `Mốc tham khảo ${PASS_PERCENT}%`}
          valueClassName={lastExam ? undefined : "text-muted-foreground"}
        />
      </section>

      {/* Đã có lộ trình: thẻ Hôm nay thay cho danh sách này. */}
      {!today && (
        <section className="flex flex-col gap-3">
        <SectionTitle>Việc nên làm hôm nay</SectionTitle>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {actions.map((a, i) => (
            <li key={a.key}>
              <Link href={a.href} className={row}>
                <span
                  aria-hidden
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl",
                    i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  <a.icon className="size-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                    {a.title}
                    {i === 0 && <Badge variant="outline">Nên làm trước</Badge>}
                  </span>
                  <span className="text-muted-foreground">{a.caption}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      )}

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>Tiến độ theo domain</SectionTitle>
          <Button variant="ghost" asChild>
            <Link href={`/stats/${slug}`}>
              <ChartColumn data-icon="inline-start" aria-hidden />
              Thống kê chi tiết
            </Link>
          </Button>
        </div>
        <Card>
          <CardContent className="flex flex-col gap-1 py-1">
            {s.domains.map((d) => (
              <Link
                key={d.id}
                href={`/practice/${slug}?domain=${d.id}`}
                className="-mx-3 flex flex-col gap-2 rounded-xl px-3 py-3 text-sm no-underline outline-none transition-colors hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate font-medium text-foreground">{d.name}</span>
                  {d.percent === null ? (
                    <span className="shrink-0 text-xs text-muted-foreground">Chưa làm</span>
                  ) : (
                    <Badge variant={d.percent >= PASS_PERCENT ? "success" : "outline"} className="shrink-0 tabular-nums">
                      Đúng {d.percent}%
                    </Badge>
                  )}
                </span>
                <Progress value={(d.answered / d.total) * 100} aria-label={`Đã làm ${d.answered} trên ${d.total} câu`} />
                <span className="text-xs text-muted-foreground tabular-nums">
                  Đã làm {d.answered} trên {d.total} câu
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

/** Người mới: giới thiệu ngắn, một hành động chính và lộ trình ba bước. */
function Welcome({
  cert,
  slug,
  questionCount,
  lessonCount,
  termCount,
}: {
  cert: Cert;
  slug: string;
  questionCount: number;
  lessonCount: number;
  termCount: number;
}) {
  const steps: { icon: LucideIcon; title: string; desc: string; href: string; cta: string }[] = [
    lessonCount
      ? {
          icon: BookOpen,
          title: "Đọc bài học theo domain",
          desc: `${lessonCount} bài ngắn 3 tới 5 phút: ý chính, ví dụ, bẫy hay gặp, kèm câu luyện tập.`,
          href: `/lessons/${slug}`,
          cta: "Mở bài học",
        }
      : {
          icon: BookOpen,
          title: "Xem thông tin kỳ thi",
          desc: "Định dạng đề, tỷ lệ từng domain và kỹ năng được hỏi theo exam guide.",
          href: `/exam-info/${slug}`,
          cta: "Về kỳ thi",
        },
    {
      icon: ListChecks,
      title: "Luyện tập, xem giải thích",
      desc: "Kiểm tra ngay sau mỗi câu, xem vì sao đúng và vì sao sai cho từng đáp án.",
      href: `/practice/${slug}`,
      cta: "Bắt đầu luyện tập",
    },
    {
      icon: Timer,
      title: "Thi thử, ôn câu sai",
      desc: "Thi có đồng hồ để đo mức sẵn sàng; câu sai tự vào lịch ôn sau 1, 3 rồi 7 ngày.",
      href: `/exam/${slug}`,
      cta: "Thi thử",
    },
  ];
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Bắt đầu ôn {cert.code}, song ngữ Anh – Việt</CardTitle>
          <CardDescription>
            Đề tiếng Anh kèm bản dịch, gạch chân từ khoá tín hiệu, giải thích vì sao đúng và vì sao sai cho từng đáp án.
            Tiến độ lưu trên máy này; đăng nhập để học tiếp trên máy khác.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            [questionCount, "câu hỏi"],
            [cert.domains.length, "domain"],
            [lessonCount, "bài học"],
            [termCount, "thuật ngữ"],
          ].filter(([n]) => n).map(([n, label]) => (
            <div key={label} className="flex flex-col">
              <span className="text-2xl font-semibold tabular-nums">{n}</span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href={`/practice/${slug}`}>Bắt đầu luyện tập</Link>
          </Button>
          {lessonCount > 0 && (
            <Button variant="outline" asChild>
              <Link href={`/lessons/${slug}`}>Đọc bài học</Link>
            </Button>
          )}
        </CardFooter>
      </Card>

      <section className="flex flex-col gap-3">
        <SectionTitle>Lộ trình gợi ý</SectionTitle>
        <ol className="m-0 grid list-none gap-4 p-0 sm:grid-cols-3">
          {steps.map((st, i) => (
            <li key={st.title}>
              <Link href={st.href} className={cn(row, "h-full flex-col items-start gap-2")}>
                <span className="flex items-center gap-2 text-base font-medium text-foreground">
                  <span
                    aria-hidden
                    className="flex size-6 items-center justify-center rounded-full border text-xs font-medium tabular-nums"
                  >
                    {i + 1}
                  </span>
                  {st.title}
                </span>
                <span className="flex-1 text-muted-foreground">{st.desc}</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                  {st.cta}
                  <ChevronRight className="size-3" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Đang tải">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
