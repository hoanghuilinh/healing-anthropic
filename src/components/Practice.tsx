"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CircleCheck, CircleX, Grid3x3, RotateCcw, SlidersHorizontal } from "lucide-react";
import { certSlug } from "@/data/certs.ts";
import { lessonMeta } from "@/data/lessons/meta.ts";
import { recordAttempt, useHydrated, useStoredState, useStoredValue, type Attempt, type LangMode } from "@/lib/storage.ts";
import { POS_KEY, RESET_KEY, lastResults, positionKey, resetPractice, savePosition, type PracticePositions, type PracticeResets } from "@/lib/practice.ts";
import { prefetchQuestions, useQuestions } from "@/lib/questionLoader.ts";
import type { Cert, QuestionMeta } from "@/lib/types.ts";
import { QuestionCard, type PracticeLayout } from "./QuestionCard.tsx";
import { QuestionLoading } from "./QuestionLoading.tsx";
import { QuestionList } from "./QuestionList.tsx";
import { LoginNudge } from "./LoginNudge.tsx";
import { SetNote, SetPicker, setName, useQuestionSet } from "./SetPicker.tsx";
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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover.tsx";
import { useFocusMode } from "./FocusMode.tsx";
import { PracticePanel } from "./PracticePanel.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { LangToggle } from "./LangToggle.tsx";
import { PageHeader } from "./PageHeader.tsx";

const NO_ATTEMPTS: Attempt[] = [];
const NO_POSITIONS: PracticePositions = {};
const NO_RESETS: PracticeResets = {};

export function Practice({
  cert,
  questions: certQuestions,
  layout,
}: {
  cert: Cert;
  questions: QuestionMeta[];
  /**
   * Khung cố định, chỉ vùng câu hỏi cuộn (bản thử; bỏ trống là bố cục đang dùng). `split`: bảng câu ghim bên phải.
   * `focus`: một câu giữa màn hình, bảng câu mở từ thanh dưới, thanh dưới đổi màu theo kết quả.
   */
  layout?: PracticeLayout;
}) {
  const router = useRouter();
  const [lang, setLang] = useStoredState<LangMode>("lang", "bilingual");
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
  // Khung thi: thanh bên thu về icon cho rộng chỗ; Sheet bảng câu (dưới lg); chỗ đặt nút "Kiểm tra"; câu vừa trả lời.
  useFocusMode(layout !== undefined);
  const [panelOpen, setPanelOpen] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [actionSlot, setActionSlot] = useState<HTMLElement | null>(null);
  const [justAnswered, setJustAnswered] = useState<{ id: string; correct: boolean } | null>(null);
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

  if (layout) {
    const focus = layout === "focus";
    const answeredNow = !!q && justAnswered?.id === q.id;
    // Ô chọn nằm trong bảng (bản 2 và điện thoại) hoặc ở thanh trên (bản 3 từ lg).
    const renderPanel = (withFilters: boolean) => (
      <PracticePanel
        ids={ids}
        index={index}
        last={last}
        onPick={(i) => {
          setPanelOpen(false);
          setGridOpen(false);
          goTo(i, false);
        }}
        onReset={() => {
          setPanelOpen(false);
          setGridOpen(false);
          setConfirmReset(true);
        }}
      >
        {withFilters ? (
          <>
            <SetPicker cert={cert.code} questions={certQuestions} value={qset} onChange={setQset} />
            <SetNote value={qset} />
            {domainSelect}
            <LangToggle value={lang} onChange={setLang} className="sm:w-full" />
          </>
        ) : undefined}
      </PracticePanel>
    );
    return (
      <div className="flex min-h-0 flex-1" data-frame>
        <h1 className="sr-only">Luyện tập {cert.code}</h1>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {/* Thanh công cụ: luôn thấy bộ đề, domain, ngôn ngữ. Dưới lg gộp vào Sheet; bản 2 từ lg đã có bảng bên phải. */}
          <div className={cn("flex shrink-0 items-center gap-2 border-b px-4 py-2 sm:px-6", !focus && "lg:hidden")}>
            <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden">
                  <Grid3x3 data-icon="inline-start" aria-hidden />
                  Danh sách câu
                </Button>
              </SheetTrigger>
              <SheetTrigger asChild>
                <Button variant="outline" className="min-w-0 flex-1 justify-start lg:hidden" aria-label="Cài đặt: bộ đề, domain, ngôn ngữ">
                  <SlidersHorizontal data-icon="inline-start" aria-hidden />
                  <span className="truncate">
                    {setName(qset)}, {domain?.name.vi ?? "tất cả domain"}
                  </span>
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="gap-0 data-[side=bottom]:h-5/6 data-[side=bottom]:rounded-t-2xl">
                <SheetHeader className="pb-0">
                  <SheetTitle>Cài đặt và danh sách câu</SheetTitle>
                  <SheetDescription className="sr-only">Đổi bộ đề, domain, ngôn ngữ hoặc nhảy tới một câu.</SheetDescription>
                </SheetHeader>
                {renderPanel(true)}
              </SheetContent>
            </Sheet>
            {focus && (
              <div className="hidden min-w-0 flex-1 items-center gap-2 lg:flex">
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
                    {renderPanel(false)}
                  </PopoverContent>
                </Popover>
                <SetPicker cert={cert.code} questions={certQuestions} value={qset} onChange={setQset} className="w-52" />
                <div className="w-72 min-w-0">{domainSelect}</div>
                <LangToggle value={lang} onChange={setLang} />
                <span className="ml-auto text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                  Đã làm {answered.length}/{questions.length}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 px-4 pt-4 empty:hidden sm:px-6">
            <LoginNudge />
            {(lesson || skill) && filterNotice}
          </div>
          {!meta ? (
            <p className="m-0 flex-1 py-12 text-center text-sm text-muted-foreground">
              {certQuestions.length ? "Bộ lọc này chưa có câu hỏi." : "Chứng chỉ này chưa có câu hỏi."}
            </p>
          ) : q ? (
            <QuestionCard
              key={`${q.id}:${resets[q.id] ?? 0}`}
              q={q}
              domain={cert.domains.find((d) => d.id === q.domain)}
              lang={lang}
              layout={layout}
              actionSlot={actionSlot}
              onAnswered={(correct, picked) => {
                setJustAnswered({ id: q.id, correct });
                recordAttempt({ qid: q.id, correct, picked, at: Date.now() });
              }}
            />
          ) : (
            <div className="min-h-0 flex-1 overflow-hidden p-4 sm:p-6">
              <QuestionLoading failed={loaded.failed} onRetry={loaded.retry} />
            </div>
          )}
          {focus && (
            <Progress
              className="order-first h-1 rounded-none"
              value={questions.length ? (answered.length / questions.length) * 100 : 0}
              aria-label="Số câu đã làm trong bộ lọc"
            />
          )}
          <nav
            aria-label="Chuyển câu"
            className={cn(
              "grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-t px-4 py-3 sm:px-6",
              focus && answeredNow && (justAnswered.correct ? "border-success bg-success/10" : "border-destructive bg-destructive/10"),
            )}
          >
            <div className="flex items-center gap-4">
            <Button variant="outline" size="lg" disabled={index === 0} onClick={() => goTo(index - 1, false)} aria-label="Câu trước">
              <ChevronLeft data-icon="inline-start" aria-hidden />
              <span className="hidden sm:inline">Câu trước</span>
            </Button>
            {focus && answeredNow && q && (
              <p
                className={cn(
                  "m-0 hidden items-center gap-2 font-semibold md:flex",
                  justAnswered.correct ? "text-success" : "text-destructive",
                )}
              >
                {justAnswered.correct ? <CircleCheck className="size-5" aria-hidden /> : <CircleX className="size-5" aria-hidden />}
                {justAnswered.correct ? "Chính xác!" : `Chưa đúng. Đáp án: ${[...q.answer].sort().join(", ")}`}
              </p>
            )}
            </div>
            <span className="text-sm font-medium tabular-nums">
              Câu {index + 1}/{questions.length}
            </span>
            <div className="flex items-center justify-end gap-2">
              <div ref={setActionSlot} className="contents" />
              {/* Chưa trả lời thì "Câu tiếp" là bỏ qua (nút phụ); trả lời xong mới là hành động chính. */}
              <Button
                variant={answeredNow ? "default" : "outline"}
                size="lg"
                disabled={index >= questions.length - 1}
                onClick={() => goTo(index + 1, false)}
                aria-label="Câu tiếp"
              >
                {/* Điện thoại: đang có nút "Kiểm tra" thì chỉ hiện icon cho đủ chỗ. */}
                <span className={cn(q?.type === "multi" && !answeredNow && "hidden sm:inline")}>Câu tiếp</span>
                <ChevronRight data-icon="inline-end" aria-hidden />
              </Button>
            </div>
          </nav>
        </div>
        {!focus && (
          <aside aria-label="Bảng câu hỏi" className="hidden min-h-0 w-80 shrink-0 flex-col border-l lg:flex">
            {renderPanel(true)}
          </aside>
        )}
        {resetDialog}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Luyện tập ${cert.code}`}
        description="Làm từng câu, xem giải thích ngay sau khi chọn. Tiến độ lưu trên máy này, đăng nhập để đồng bộ giữa các máy."
        when="mỗi ngày, theo chặng trong Lộ trình; lọc theo domain để luyện chỗ còn yếu."
      />

      <div className="flex flex-col gap-3">
        <div className="grid gap-2 *:min-w-0 sm:grid-cols-3">
          <SetPicker
            cert={cert.code}
            questions={certQuestions}
            value={qset}
            onChange={setQset}
          />
          {domainSelect}
          <LangToggle value={lang} onChange={setLang} className="sm:w-full" />
        </div>
        <SetNote value={qset} />
      </div>

      <LoginNudge />

      {filterNotice}

      {!meta ? (
        <p className="m-0 py-12 text-center text-sm text-muted-foreground">
          {certQuestions.length ? "Bộ lọc này chưa có câu hỏi." : "Chứng chỉ này chưa có câu hỏi."}
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <QuestionList ids={ids} index={index} last={last} onPick={(i) => goTo(i)} onReset={() => setConfirmReset(true)} />
              <span className="text-xs text-muted-foreground tabular-nums">
                Đã làm {answered.length}/{questions.length}
              </span>
            </div>
            <Progress value={(answered.length / questions.length) * 100} aria-label="Số câu đã làm trong bộ lọc" />
          </div>

          {resumed && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-2 text-sm">
              <p className="m-0 tabular-nums">Tiếp tục từ câu {index + 1}, nơi bạn dừng lần trước.</p>
              <Button variant="ghost" size="sm" onClick={() => goTo(0)}>
                Về câu 1
              </Button>
            </div>
          )}

          {q ? (
            <QuestionCard
              // Làm lại từ đầu thì dựng lại thẻ để câu về trạng thái chưa trả lời.
              key={`${q.id}:${resets[q.id] ?? 0}`}
              q={q}
              domain={cert.domains.find((d) => d.id === q.domain)}
              lang={lang}
              onAnswered={(correct, picked) => {
                recordAttempt({ qid: q.id, correct, picked, at: Date.now() });
              }}
            />
          ) : (
            <QuestionLoading failed={loaded.failed} onRetry={loaded.retry} />
          )}

          <nav aria-label="Chuyển câu" className="flex justify-between gap-2">
            <Button variant="outline" size="lg" disabled={index === 0} onClick={() => goTo(index - 1, false)}>
              <ChevronLeft data-icon="inline-start" aria-hidden />
              Câu trước
            </Button>
            <Button
              size="lg"
              disabled={index === questions.length - 1}
              onClick={() => goTo(index + 1)}
            >
              Câu tiếp
              <ChevronRight data-icon="inline-end" aria-hidden />
            </Button>
          </nav>

          {answered.length === questions.length && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/50 px-4 py-3 text-sm">
              <p className="m-0 tabular-nums">Bạn đã làm hết {questions.length} câu.</p>
              <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
                <RotateCcw data-icon="inline-start" aria-hidden />
                Làm lại từ đầu
              </Button>
            </div>
          )}

          {resetDialog}
        </>
      )}
    </div>
  );
}
