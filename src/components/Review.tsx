"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronRight, SquareStop } from "lucide-react";
import { STAGES, backfillFromAttempts, reviewAnswer, summarize, type ReviewItem } from "@/lib/review.ts";
import { readJSON, recordAttempt, useNow, useSrsItems, useStoredState, type Attempt, type LangMode } from "@/lib/storage.ts";
import { prefetchQuestions, useQuestions } from "@/lib/questionLoader.ts";
import type { Cert, QuestionMeta } from "@/lib/types.ts";
import { seededShuffle } from "@/lib/exam.ts";
import { QuestionCard } from "./QuestionCard.tsx";
import { QuestionLoading } from "./QuestionLoading.tsx";
import { SetNote, SetPicker, useQuestionSet } from "./SetPicker.tsx";
import { filterBySet } from "@/data/questionSets.ts";
import { cn } from "@/lib/utils.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent } from "@/components/ui/card.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { HowItWorks } from "./HowItWorks.tsx";
import { LangToggle } from "./LangToggle.tsx";
import { PageHeader, SectionTitle } from "./PageHeader.tsx";
import { StatCard } from "./StatCard.tsx";

/** Ôn sớm tối đa bao nhiêu câu khi hôm nay không còn câu đến hạn. */
const EARLY_LIMIT = 10;

const fmtDate = (t: number) => new Date(t).toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" });
const stageLabel = (i: number) => `Mốc ${STAGES[i]} ngày`;

type Outcome = { qid: string; correct: boolean; after: ReviewItem };

export function Review({ cert, questions }: { cert: Cert; questions: QuestionMeta[] }) {
  const prefix = cert.code.toLowerCase() + "-";
  // Bộ đề (dùng chung với Luyện tập, Thi thử, Thống kê): chỉ ôn các câu thuộc bộ đang chọn.
  const [qset, setQset] = useQuestionSet(cert.code);
  const allById = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const byId = useMemo(() => new Map(filterBySet(questions, qset).map((q) => [q.id, q])), [questions, qset]);
  // Toàn bộ hàng ôn của chứng chỉ; null = chưa đọc localStorage xong.
  const stored = useSrsItems("review", prefix);
  const allItems = useMemo(() => stored?.filter((x) => allById.has(x.qid)) ?? null, [stored, allById]);
  // Tính ngay theo bộ đang chọn để đổi bộ không bị lệch một lượt render.
  const items = useMemo(() => allItems?.filter((x) => byId.has(x.qid)) ?? null, [allItems, byId]);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  // Seed xáo đáp án của từng câu trong lượt ôn, để người học không nhớ vị trí đáp án.
  const [seeds, setSeeds] = useState<Record<string, number>>({});
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [lang, setLang] = useStoredState<LangMode>("lang", "bilingual");
  // Câu đang ôn: tải nội dung đầy đủ khi cần, tải trước 2 câu kế tiếp.
  const currentId = queue && index < queue.length ? queue[index] : null;
  const loaded = useQuestions(currentId ? [currentId] : []);
  useEffect(() => {
    if (queue) prefetchQuestions(queue.slice(index + 1, index + 3));
  }, [queue, index]);

  // Lần đầu dùng: dựng hàng ôn từ lịch sử trả lời (ghi vào localStorage, hàng ôn tự cập nhật).
  useEffect(() => backfillFromAttempts(readJSON<Attempt[]>("attempts", [])), []);

  const now = useNow();

  if (!items) return <p className="m-0 py-12 text-center text-sm text-muted-foreground">Đang tải…</p>;
  const s = summarize(items);

  const langToggle = <LangToggle value={lang} onChange={setLang} />;

  const begin = (ids: string[]) => {
    setQueue(ids);
    setSeeds(Object.fromEntries(ids.map((id) => [id, Math.floor(Math.random() * 2 ** 32)])));
    setIndex(0);
    setOutcomes([]);
    window.scrollTo({ top: 0 });
  };

  // Đang ôn
  if (queue && index < queue.length) {
    const qid = queue[index];
    const q = allById.get(qid)!;
    const full = loaded.questions.get(qid);
    const before = items.find((x) => x.qid === qid);
    const outcome = outcomes.find((o) => o.qid === qid);
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title={`Ôn câu sai ${cert.code}`} description="Trả lời lại các câu đến hạn. Đúng thì lên mốc, sai thì về mốc 1 ngày." />
        {langToggle}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>
              Câu {index + 1}/{queue.length}
            </span>
            <span>{before && !before.mastered ? stageLabel(before.stage) : ""}</span>
          </div>
          <Progress value={((index + 1) / queue.length) * 100} aria-label="Tiến độ lượt ôn" />
        </div>

        {full ? (
          <QuestionCard
            key={qid}
            q={full}
            order={seeds[qid] === undefined ? undefined : seededShuffle(full.options.map((o) => o.key), seeds[qid])}
            domain={cert.domains.find((d) => d.id === q.domain)}
            lang={lang}
            onAnswered={(correct, picked) => {
              const at = Date.now();
              recordAttempt({ qid, correct, picked, at, mode: "review" });
              const after = reviewAnswer(qid, correct, at);
              setOutcomes((o) => [...o, { qid, correct, after }]);
            }}
          />
        ) : (
          <QuestionLoading failed={loaded.failed} onRetry={loaded.retry} />
        )}

        {outcome && (
          <p
            aria-live="polite"
            className={cn(
              "m-0 rounded-2xl px-4 py-3 text-sm",
              outcome.correct ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
            )}
          >
            {outcome.after.mastered
              ? "Đúng ở mốc 7 ngày: câu này đã thuộc, ra khỏi hàng ôn."
              : outcome.correct
                ? `Đúng: lên ${stageLabel(outcome.after.stage)}, ôn lại ${fmtDate(outcome.after.due)}.`
                : `Sai: về ${stageLabel(0)}, ôn lại ${fmtDate(outcome.after.due)}.`}
          </p>
        )}

        <nav aria-label="Chuyển câu" className="flex justify-between gap-2">
          <Button variant="outline" size="lg" onClick={() => setQueue(null)}>
            <SquareStop data-icon="inline-start" aria-hidden />
            Dừng
          </Button>
          <Button
            size="lg"
            disabled={!outcome}
            onClick={() => {
              setIndex(index + 1);
              window.scrollTo({ top: 0 });
            }}
          >
            {index === queue.length - 1 ? "Xem kết quả" : "Câu tiếp"}
            <ChevronRight data-icon="inline-end" aria-hidden />
          </Button>
        </nav>
      </div>
    );
  }

  // Xong một lượt
  if (queue && index >= queue.length) {
    const right = outcomes.filter((o) => o.correct).length;
    const mastered = outcomes.filter((o) => o.after.mastered).length;
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Xong lượt ôn" description={cert.code} />
        <Card>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="text-5xl font-semibold tracking-tight tabular-nums">
              {right}/{outcomes.length}
            </span>
            <p className="m-0 text-sm text-muted-foreground">
              {right} câu đúng (lên mốc), {outcomes.length - right} câu sai (về mốc 1 ngày)
              {mastered > 0 && `, ${mastered} câu đã thuộc`}.
            </p>
          </CardContent>
        </Card>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={() => setQueue(null)}>
            Về màn Ôn câu sai
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href={`/practice/${cert.code.toLowerCase()}`}>Luyện tập tiếp</Link>
          </Button>
        </div>
      </div>
    );
  }

  // Tổng quan
  const early = s.upcoming.slice(0, EARLY_LIMIT);
  const active = s.due.length + s.upcoming.length;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Ôn câu sai ${cert.code}`}
        description="Câu sai hoặc bỏ trống được hẹn ôn lại theo mốc 1, 3 rồi 7 ngày."
        when="mỗi ngày 5 tới 10 phút, trước khi luyện câu mới."
      />

      <div className="flex flex-col gap-2">
        <div className="grid gap-2 *:min-w-0 sm:grid-cols-2">
          <SetPicker
            cert={cert.code}
            questions={(allItems ?? []).filter((x) => !x.mastered).map((x) => allById.get(x.qid)!)}
            value={qset}
            onChange={setQset}
            emptyLabel="không có câu"
            showTarget={false}
          />
        </div>
        <SetNote value={qset} />
      </div>

      <Card className={cn(s.due.length > 0 && "ring-primary/40")}>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="text-5xl font-semibold tracking-tight tabular-nums">{s.due.length}</span>
          <div className="flex flex-col gap-1">
            <span className="font-medium">câu cần ôn hôm nay</span>
            <span className="text-sm text-muted-foreground">
              {s.due.length
                ? "Gồm các câu bạn từng làm sai hoặc bỏ trống đã đến hạn."
                : s.nextDue
                  ? `Không còn câu đến hạn. Lần ôn tiếp theo: ${fmtDate(s.nextDue)}.`
                  : "Chưa có câu sai nào. Làm Luyện tập hoặc Thi thử, câu sai sẽ tự vào đây."}
            </span>
          </div>
        </CardContent>
      </Card>

      {(s.due.length > 0 || early.length > 0 || active === 0) && (
        <div className="flex flex-wrap gap-2">
          {s.due.length > 0 ? (
            <Button size="lg" onClick={() => begin(s.due.map((x) => x.qid))}>
              Bắt đầu ôn ({s.due.length} câu)
            </Button>
          ) : (
            early.length > 0 && (
              <Button size="lg" variant="outline" onClick={() => begin(early.map((x) => x.qid))}>
                Ôn sớm {early.length} câu sắp đến hạn
              </Button>
            )
          )}
          {active === 0 && (
            <>
              <Button size="lg" asChild>
                <Link href={`/practice/${cert.code.toLowerCase()}`}>Luyện tập</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href={`/exam/${cert.code.toLowerCase()}`}>Thi thử</Link>
              </Button>
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STAGES.map((d, i) => (
          <StatCard key={d} label={stageLabel(i)} value={s.byStage[i]} />
        ))}
        <StatCard label="Đã thuộc" value={s.mastered} />
      </div>

      <HowItWorks title="Cách tính lịch ôn">
        <ul>
          <li>Câu sai hoặc bỏ trống ở Luyện tập, Thi thử hay Ôn câu sai được hẹn ôn lại sau 1 ngày.</li>
          <li>Ôn đúng thì lên mốc tiếp theo: 1, 3 rồi 7 ngày. Đúng ở mốc 7 ngày là đã thuộc.</li>
          <li>Ôn sai thì về lại mốc 1 ngày.</li>
          <li>Ôn sớm cũng tính như ôn đúng hạn. Đăng nhập thì lịch ôn đồng bộ giữa các máy.</li>
        </ul>
      </HowItWorks>

      {active > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Hàng ôn ({active} câu)</SectionTitle>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {[...s.due, ...s.upcoming].map((x) => {
              const q = allById.get(x.qid)!;
              const due = x.due <= now;
              return (
                <li key={x.qid} className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-sm">
                  <span className="min-w-0 flex-1 truncate" lang="en">
                    {q.preview}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{stageLabel(x.stage)}</span>
                  <Badge variant={due ? "default" : "outline"} className="shrink-0">
                    {due ? "Đến hạn" : fmtDate(x.due)}
                  </Badge>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
