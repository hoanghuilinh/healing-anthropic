"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CircleCheck, CircleX, Grid3x3, RotateCcw } from "lucide-react";
import { certSlug } from "@/data/certs.ts";
import { lessonMeta } from "@/data/lessons/meta.ts";
import { recordAttempt, useHydrated, useStoredState, useStoredValue, type Attempt, type LangMode } from "@/lib/storage.ts";
import { POS_KEY, RESET_KEY, lastResults, positionKey, resetPractice, savePosition, type PracticePositions, type PracticeResets } from "@/lib/practice.ts";
import { prefetchQuestions, useQuestions } from "@/lib/questionLoader.ts";
import type { Cert, OptionKey, QuestionMeta } from "@/lib/types.ts";
import { QuestionCard } from "./QuestionCard.tsx";
import { PracticeLayoutPicker, toLayout, type PracticeLayout } from "./PracticeLayoutPicker.tsx";
import { PlanBar } from "./PlanBar.tsx";
import { useIsWide } from "@/hooks/use-wide.ts";
import { QuestionLoading } from "./QuestionLoading.tsx";
import { QuestionList } from "./QuestionList.tsx";
import { LoginNudge } from "./LoginNudge.tsx";
import { SetNote, SetPicker, useQuestionSet } from "./SetPicker.tsx";
import { filterBySet } from "@/data/questionSets.ts";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import { cn } from "@/lib/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover.tsx";
import { useFocusMode } from "./FocusMode.tsx";
import { PracticePanel } from "./PracticePanel.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { LangToggle } from "./LangToggle.tsx";
import { PracticeModeToggle, type PracticeMode } from "./PracticeModeToggle.tsx";
import { PageHeader } from "./PageHeader.tsx";

const NO_ATTEMPTS: Attempt[] = [];
const NO_POSITIONS: PracticePositions = {};
const NO_RESETS: PracticeResets = {};

export function Practice({
  cert,
  questions: certQuestions,
}: {
  cert: Cert;
  questions: QuestionMeta[];
}) {
  const router = useRouter();
  const [lang, setLang] = useStoredState<LangMode>("lang", "bilingual");
  // Xem đáp án (học trước) hay Tự làm; nhớ trên máy, dùng chung cho mọi chứng chỉ.
  const [mode, setMode] = useStoredState<PracticeMode>("practice:mode", "do");
  const study = mode === "study";
  // Bố cục người học chọn (nhớ trên máy). Màn hình hẹp thì luôn là bố cục cơ bản, một cột.
  const [savedLayout, setLayout] = useStoredState<PracticeLayout>("practice:layout", "basic");
  const wide = useIsWide();
  const layout = wide ? toLayout(savedLayout) : "basic";
  const framed = layout === "exam" || layout === "focus";
  // Lọc theo bộ đề (lưu trên máy, dùng chung với Thi thử).
  const [qset, setQset] = useQuestionSet(cert.code);
  const allQuestions = useMemo(() => filterBySet(certQuestions, qset), [certQuestions, qset]);
  // Lọc theo domain qua ?domain=<id> (trang Thống kê dẫn sang đây).
  const params = useSearchParams();
  const domainParam = params.get("domain");
  const domain = cert.domains.find((d) => d.id === domainParam);
  // Lọc theo bài học qua ?lesson=<slug> (nút "Luyện các câu của bài này").
  const lesson = lessonMeta(params.get("lesson") ?? "");
  // Lọc theo kỹ năng qua ?skill=<id> (trang Thống kê và Lộ trình dẫn sang đây).
  const skillParam = params.get("skill");
  const skill = lesson ? undefined : cert.domains.flatMap((d) => d.skills ?? []).find((k) => k.id === skillParam);
  const questions = useMemo(
    () =>
      lesson
        ? allQuestions.filter((x) => x.lessonRef === lesson.slug)
        : skill
          ? allQuestions.filter((x) => x.skill === skill.id)
          : domain
            ? allQuestions.filter((x) => x.domain === domain.id)
            : allQuestions,
    [allQuestions, domain, lesson, skill],
  );

  // Kết quả lần trả lời gần nhất của từng câu: trạng thái trong danh sách câu, tiến độ thật.
  const attempts = useStoredValue<Attempt[]>("attempts", NO_ATTEMPTS);
  const resets = useStoredValue<PracticeResets>(RESET_KEY, NO_RESETS);
  const last = useMemo(() => lastResults(attempts, resets), [attempts, resets]);
  const [confirmReset, setConfirmReset] = useState(false);
  // Khung cố định (Phòng thi, Tập trung): thanh bên thu về icon cho rộng chỗ; danh sách câu; chỗ đặt nút "Kiểm tra".
  useFocusMode(framed);
  const [gridOpen, setGridOpen] = useState(false);
  const [actionSlot, setActionSlot] = useState<HTMLElement | null>(null);
  // Câu vừa trả lời: thanh dưới báo kết quả, và đổi bố cục giữa chừng thì không mất phần giải thích đang xem.
  const [justAnswered, setJustAnswered] = useState<{ id: string; correct: boolean; picked: OptionKey[] } | null>(null);
  const ids = useMemo(() => questions.map((x) => x.id), [questions]);
  const answered = ids.filter((id) => last.has(id));

  // Vị trí câu đang xem, nhớ theo từng bộ lọc (đồng bộ qua tài khoản). Trong phiên, `moved` giữ vị trí vừa chọn.
  const posKey = positionKey(cert.code, qset, { domain: domain?.id, lesson: lesson?.slug, skill: skill?.id });
  const positions = useStoredValue<PracticePositions>(POS_KEY, NO_POSITIONS);
  const [moved, setMoved] = useState<{ key: string; id: string } | null>(null);
  const currentId = moved?.key === posKey ? moved.id : positions[posKey]?.id;
  const index = Math.max(0, currentId ? ids.indexOf(currentId) : 0);
  const resumed = !moved && index > 0;
  const goTo = (i: number, scroll = true) => {
    const id = ids[i];
    if (!id) return;
    setJustAnswered(null);
    setMoved({ key: posKey, id });
    savePosition(posKey, id);
    if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Nhảy tới một câu cụ thể qua ?q=<id> (trang Thuật ngữ dẫn sang đây).
  const qParam = params.get("q");
  // Nhảy một lần cho mỗi ?q=, sau khi đọc được bộ đề đã lưu. Chưa nhảy xong thì chưa tải câu,
  // tránh tải nhầm câu đầu danh sách.
  const hydrated = useHydrated();
  const [jumpedTo, setJumpedTo] = useState<string | null>(null);
  const jumping = !!qParam && jumpedTo !== qParam;
  const jumpIndex = jumping ? questions.findIndex((x) => x.id === qParam) : -1;
  // Câu cần tới không thuộc bộ đề đang chọn: chuyển sang tất cả bộ đề rồi mới nhảy.
  const needAllSets =
    jumping && hydrated && jumpIndex < 0 && qset !== "all" && certQuestions.some((x) => x.id === qParam);
  if (jumping && hydrated && !needAllSets) {
    setJumpedTo(qParam);
    if (jumpIndex >= 0) setMoved({ key: posKey, id: qParam });
  }
  // Lưu vị trí của lần nhảy (không ghi localStorage trong lúc render).
  useEffect(() => {
    if (moved) savePosition(moved.key, moved.id);
  }, [moved]);
  useEffect(() => {
    if (needAllSets) setQset("all");
  }, [needAllSets, setQset]);

  // Câu đang xem: danh mục nhẹ có sẵn, nội dung đầy đủ tải khi cần (tải trước 2 câu kế tiếp).
  const meta = questions[index];
  // Chờ đọc xong vị trí đã lưu rồi mới tải câu, tránh tải nhầm câu đầu danh sách.
  const loaded = useQuestions(meta && hydrated && !jumping ? [meta.id] : []);
  const q = meta && loaded.questions.get(meta.id);
  useEffect(() => {
    if (jumping) return;
    prefetchQuestions(questions.slice(index + 1, index + 3).map((x) => x.id));
  }, [questions, index, jumping]);
  const setDomain = (id: string) => {
    router.replace(`/practice/${certSlug(cert.code)}${id ? `?domain=${id}` : ""}`);
  };

  const domainSelect = (
    <Select value={domain?.id ?? "all"} onValueChange={(v) => setDomain(v === "all" ? "" : v)}>
      <SelectTrigger className="w-full min-w-0" aria-label="Lọc theo domain">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="all">Tất cả domain ({allQuestions.length} câu)</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Theo domain</SelectLabel>
          {cert.domains.map((d) => (
            <SelectItem key={d.id} value={d.id}>
              {d.name.vi} ({allQuestions.filter((x) => x.domain === d.id).length} câu)
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );

  const filterNotice = (
    <>
      {lesson && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-3 text-sm">
          <p className="m-0">
            Đang luyện {questions.length} câu của bài{" "}
            <Link href={`/lessons/${certSlug(cert.code)}/${lesson.slug}`} className="text-foreground underline underline-offset-4">
              {lesson.title}
            </Link>
            .
          </p>
          <Button variant="ghost" size="sm" onClick={() => setDomain("")}>
            Luyện tất cả câu
          </Button>
        </div>
      )}

      {skill && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-3 text-sm">
          <p className="m-0">
            Đang luyện {questions.length} câu của kỹ năng <span className="font-medium">{skill.vi}</span> (
            <span lang="en">{skill.en}</span>).
          </p>
          <Button variant="ghost" size="sm" onClick={() => setDomain("")}>
            Luyện tất cả câu
          </Button>
        </div>
      )}
    </>
  );

  const resetDialog = (
    <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Làm lại {questions.length} câu này từ đầu?</AlertDialogTitle>
          <AlertDialogDescription>
            Các câu đang lọc trở về chưa làm và bắt đầu lại từ câu 1. Thống kê, Lộ trình và Ôn câu sai vẫn giữ nguyên.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Huỷ</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              resetPractice(ids);
              goTo(0);
            }}
          >
            Làm lại từ đầu
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  const answeredNow = !study && !!q && justAnswered?.id === q.id;
  const changeMode = (next: PracticeMode) => {
    setJustAnswered(null);
    setMode(next);
  };
  const modeToggle = (className?: string) => (
    <PracticeModeToggle value={mode} onChange={changeMode} size={layout === "basic" ? "sm" : "default"} className={className} />
  );
  const startDoing = () => {
    changeMode("do");
    goTo(0, !framed);
  };
  const picker = wide && <PracticeLayoutPicker value={layout} onChange={setLayout} />;
  const progress = (className?: string) => (
    <Progress
      className={className}
      value={questions.length ? (answered.length / questions.length) * 100 : 0}
      aria-label="Số câu đã làm trong bộ lọc"
    />
  );
  const questionCard = q ? (
    <QuestionCard
      // Làm lại từ đầu thì dựng lại thẻ để câu về trạng thái chưa trả lời.
      // Đổi chế độ cũng dựng lại: về Tự làm thì đáp án được ẩn.
      key={`${q.id}:${resets[q.id] ?? 0}:${mode}`}
      q={q}
      study={study}
      review={answeredNow ? justAnswered.picked : undefined}
      domain={cert.domains.find((d) => d.id === q.domain)}
      lang={lang}
      layout={layout}
      actionSlot={framed ? actionSlot : undefined}
      onAnswered={(correct, picked) => {
        setJustAnswered({ id: q.id, correct, picked });
        recordAttempt({ qid: q.id, correct, picked, at: Date.now() });
      }}
    />
  ) : (
    <QuestionLoading failed={loaded.failed} onRetry={loaded.retry} />
  );
  const empty = (
    <p className="m-0 flex-1 py-12 text-center text-sm text-muted-foreground">
      {certQuestions.length ? "Bộ lọc này chưa có câu hỏi." : "Chứng chỉ này chưa có câu hỏi."}
    </p>
  );

  if (framed) {
    const focus = layout === "focus";
    // Ô chọn nằm trong bảng bên phải (Phòng thi) hoặc ở thanh trên (Tập trung).
    const panel = (
      <PracticePanel
        ids={ids}
        index={index}
        last={last}
        onPick={(i) => {
          setGridOpen(false);
          goTo(i, false);
        }}
        onReset={() => {
          setGridOpen(false);
          setConfirmReset(true);
        }}
      >
        {!focus && (
          <>
            <SetPicker cert={cert.code} questions={certQuestions} value={qset} onChange={setQset} />
            <SetNote value={qset} />
            {domainSelect}
            <LangToggle value={lang} onChange={setLang} className="sm:w-full" />
            {modeToggle("sm:w-full")}
          </>
        )}
      </PracticePanel>
    );
    return (
      <>
        {picker}
        <div className="flex min-h-0 flex-1" data-frame>
          <h1 className="sr-only">Luyện tập {cert.code}</h1>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            {focus && (
              <>
                {progress("h-1 rounded-none")}
                <div className="flex shrink-0 flex-wrap items-center gap-2 border-b px-6 py-2">
                  <Popover open={gridOpen} onOpenChange={setGridOpen}>
                    <PopoverTrigger asChild>
                      <Button variant="outline">
                        <Grid3x3 data-icon="inline-start" aria-hidden />
                        Danh sách câu
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      align="start"
                      aria-label="Danh sách câu"
                      className="h-144 max-h-(--radix-popover-content-available-height) w-96 gap-0 p-0"
                    >
                      {panel}
                    </PopoverContent>
                  </Popover>
                  <div className="min-w-0 max-w-64 flex-1 basis-36">
                    <SetPicker cert={cert.code} questions={certQuestions} value={qset} onChange={setQset} />
                  </div>
                  <div className="min-w-0 max-w-64 flex-1 basis-36">{domainSelect}</div>
                  <LangToggle value={lang} onChange={setLang} />
                  {modeToggle()}
                  <span className="ml-auto text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                    Đã làm {answered.length}/{questions.length}
                  </span>
                </div>
              </>
            )}
            <div className="flex shrink-0 flex-col gap-2 px-6 pt-4 empty:hidden">
              <PlanBar section="practice" cert={certSlug(cert.code)} />
              <LoginNudge />
              {(lesson || skill) && filterNotice}
            </div>
            {!meta ? empty : q ? questionCard : <div className="min-h-0 flex-1 overflow-hidden p-6">{questionCard}</div>}
            <nav
              aria-label="Chuyển câu"
              className={cn(
                "shrink-0 border-t py-3",
                focus && answeredNow && (justAnswered.correct ? "border-success bg-success/10" : "border-destructive bg-destructive/10"),
              )}
            >
              {/* Nút thẳng hàng với nội dung, không dạt ra mép màn hình rộng. */}
              <div className={cn("grid grid-cols-[1fr_auto_1fr] items-center gap-2", focus ? "mx-auto max-w-5xl px-6" : "px-8")}>
                <div className="flex items-center gap-4">
                  <Button variant="outline" size="lg" disabled={index === 0} onClick={() => goTo(index - 1, false)}>
                    <ChevronLeft data-icon="inline-start" aria-hidden />
                    Câu trước
                  </Button>
                  {focus && answeredNow && (
                    <p
                      className={cn(
                        "m-0 flex items-center gap-2 font-semibold",
                        justAnswered.correct ? "text-success" : "text-destructive",
                      )}
                    >
                      {justAnswered.correct ? <CircleCheck className="size-5" aria-hidden /> : <CircleX className="size-5" aria-hidden />}
                      {justAnswered.correct ? "Chính xác!" : `Chưa đúng. Đáp án: ${[...q.answer].sort().join(", ")}`}
                    </p>
                  )}
                </div>
                <p className="m-0 flex flex-col items-center text-sm font-medium tabular-nums">
                  {meta && `Câu ${index + 1}/${questions.length}`}
                  {study && <span className="text-xs font-normal text-muted-foreground">Đang hiện đáp án, không tính là đã làm</span>}
                </p>
                <div className="flex items-center justify-end gap-2">
                  <div ref={setActionSlot} className="contents" />
                  {study && meta && index === questions.length - 1 ? (
                    <Button size="lg" onClick={startDoing}>
                      Ẩn đáp án, tự làm từ câu 1
                    </Button>
                  ) : (
                    // Chưa trả lời thì "Câu tiếp" là bỏ qua (nút phụ); trả lời xong hoặc đang xem đáp án mới là hành động chính.
                    <Button
                      variant={answeredNow || study ? "default" : "outline"}
                      size="lg"
                      disabled={index >= questions.length - 1}
                      onClick={() => goTo(index + 1, false)}
                    >
                      Câu tiếp
                      <ChevronRight data-icon="inline-end" aria-hidden />
                    </Button>
                  )}
                </div>
              </div>
            </nav>
          </div>
          {!focus && (
            <aside aria-label="Bảng câu hỏi" className="flex min-h-0 w-80 shrink-0 flex-col border-l">
              {panel}
            </aside>
          )}
          {resetDialog}
        </div>
      </>
    );
  }

  const columns = layout === "columns";
  const list = (
    <QuestionList
      ids={ids}
      index={index}
      last={last}
      size={columns ? "default" : "sm"}
      onPick={(i) => goTo(i)}
      onReset={() => setConfirmReset(true)}
    />
  );
  const doneCount = (
    <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
      Đã làm {answered.length}/{questions.length}
    </span>
  );
  const studyNote = study && (
    <p className="m-0 text-xs text-muted-foreground">
      Đang hiện sẵn đáp án, không tính là đã làm. Học xong, chọn Tự làm để ẩn đáp án và luyện tập.
    </p>
  );
  // Dải cuối danh sách: học xong thì mời tự làm, làm hết thì mời làm lại.
  const endStrip = (
    <>
      {study && index === questions.length - 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-3 text-sm">
          <p className="m-0 tabular-nums">Đây là câu cuối trong {questions.length} câu. Giờ thử tự làm lại nhé.</p>
          <Button variant="outline" size="sm" onClick={startDoing}>
            Ẩn đáp án, tự làm từ câu 1
          </Button>
        </div>
      )}
      {!study && answered.length === questions.length && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-3 text-sm">
          <p className="m-0 tabular-nums">Bạn đã làm hết {questions.length} câu.</p>
          <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw data-icon="inline-start" aria-hidden />
            Làm lại từ đầu
          </Button>
        </div>
      )}
    </>
  );

  return (
    <>
      {picker}
      <div className={cn("flex flex-col", columns ? "flex-1 gap-4" : "gap-6")} data-wide={columns || undefined}>
        {columns ? (
          <div className="flex flex-col gap-3">
            <h1 className="sr-only">Luyện tập {cert.code}</h1>
            <div className="flex flex-wrap items-center gap-2">
              {meta && list}
              <div className="min-w-0 max-w-64 flex-1 basis-36">
                <SetPicker cert={cert.code} questions={certQuestions} value={qset} onChange={setQset} />
              </div>
              <div className="min-w-0 max-w-64 flex-1 basis-36">{domainSelect}</div>
              <LangToggle value={lang} onChange={setLang} />
              {modeToggle()}
              <div className="ml-auto">{doneCount}</div>
            </div>
            {progress()}
            {studyNote}
          </div>
        ) : (
          <>
            <PageHeader
              title={`Luyện tập ${cert.code}`}
              description="Xem đáp án để học trước, rồi tự làm từng câu. Tiến độ lưu trên máy, đăng nhập để đồng bộ."
              when="mỗi ngày, theo chặng trong Lộ trình; lọc theo domain để luyện chỗ còn yếu."
            />
            <div className="flex flex-col gap-3">
              <div className="grid gap-2 *:min-w-0 sm:grid-cols-3">
                <SetPicker cert={cert.code} questions={certQuestions} value={qset} onChange={setQset} />
                {domainSelect}
                <LangToggle value={lang} onChange={setLang} className="sm:w-full" />
              </div>
              <SetNote value={qset} />
            </div>
          </>
        )}

        <LoginNudge />
        {filterNotice}

        {!meta ? (
          empty
        ) : (
          <>
            {!columns && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    {list}
                    {doneCount}
                  </div>
                  {modeToggle()}
                </div>
                {progress()}
                {studyNote}
              </div>
            )}

            {resumed && !columns && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-2 text-sm">
                <p className="m-0 tabular-nums">Tiếp tục từ câu {index + 1}, nơi bạn dừng lần trước.</p>
                <Button variant="ghost" size="sm" onClick={() => goTo(0)}>
                  Về câu 1
                </Button>
              </div>
            )}

            {questionCard}
            {columns && endStrip}

            <nav
              aria-label="Chuyển câu"
              className={cn(
                "flex justify-between gap-2",
                // Nền và đường kẻ tràn hết vùng nội dung (AppShell cắt phần thừa), nút vẫn thẳng hàng với thẻ câu hỏi.
                columns &&
                  "sticky bottom-0 z-10 mt-auto -mb-4 py-3 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:border-t before:border-border before:bg-background/80 before:backdrop-blur",
              )}
            >
              <Button variant="outline" size="lg" disabled={index === 0} onClick={() => goTo(index - 1, columns)}>
                <ChevronLeft data-icon="inline-start" aria-hidden />
                Câu trước
              </Button>
              <Button size="lg" disabled={index === questions.length - 1} onClick={() => goTo(index + 1)}>
                Câu tiếp
                <ChevronRight data-icon="inline-end" aria-hidden />
              </Button>
            </nav>

            {!columns && endStrip}
            {resetDialog}
          </>
        )}
      </div>
    </>
  );
}
