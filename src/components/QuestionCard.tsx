"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  BookOpen,
  Bug,
  Check,
  ChevronDown,
  CircleCheck,
  CircleX,
  ExternalLink,
  Highlighter,
  Lightbulb,
  X,
} from "lucide-react";
import { TRAP_SHORT, TRAP_TAGS, trapName, type CertCode, type Domain, type OptionKey, type Question } from "@/lib/types.ts";
import { termsInText } from "@/data/glossary.ts";
import { lessonMeta } from "@/data/lessons/meta.ts";
import { type LangMode } from "@/lib/storage.ts";
import { cn } from "@/lib/utils.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardHeader } from "@/components/ui/card.tsx";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.tsx";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.tsx";
import { examPositionOf } from "@/data/questionSets.ts";
import type { PracticeLayout } from "./PracticeLayoutPicker.tsx";
import { RichText, type Mark } from "./RichText.tsx";

const REPO = "https://github.com/hoanghuilinh/anthropic-cert-prep";

function reportUrl(q: Question) {
  const title = `Báo lỗi câu ${q.id}`;
  const body = `Câu hỏi: ${q.id} (${q.cert})\n\nMô tả lỗi (đề, bản dịch, đáp án hay giải thích?):\n`;
  return `${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

/** Chú thích của nhãn số câu: vị trí trong đề gốc (mọi chứng chỉ có đề gốc) hoặc số gốc trong bộ. */
function idTitle(q: Question): string {
  const at = examPositionOf(q);
  return at ? `${at.name}, câu ${at.pos} trong đề gốc` : "Số câu gốc trong bộ đề";
}

const POSITION_LABELS = ["A", "B", "C", "D", "E", "F"] as const;
const ARROW_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

export type OptionState = "idle" | "picked" | "correct" | "missed" | "wrong" | "dim" | "answer" | "read";

export function QuestionCard({
  q,
  domain,
  lang,
  onAnswered,
  review,
  study = false,
  order,
  layout = "basic",
  actionSlot,
}: {
  q: Question;
  domain?: Domain;
  lang: LangMode;
  onAnswered?: (correct: boolean, picked: OptionKey[]) => void;
  /** Chế độ xem lại (sau khi thi): hiện sẵn lựa chọn đã nộp và toàn bộ giải thích. */
  review?: OptionKey[];
  /** Chế độ Xem đáp án của Luyện tập: hiện sẵn đáp án đúng và giải thích, không chấm, không ghi lần trả lời. */
  study?: boolean;
  /**
   * Thứ tự hiển thị đáp án (Thi thử xáo đáp án). Khi có, chữ cái hiển thị theo vị trí
   * (A, B, C…) thay vì mã gốc; dữ liệu chấm điểm vẫn dùng mã gốc.
   */
  order?: OptionKey[];
  /**
   * Bố cục của Luyện tập. `columns`: thẻ hai cột. `exam` và `focus`: không có thẻ bao ngoài, chiếm hết khung cố định.
   * Vùng làm bài hẹp hơn 56rem (mở thanh bên) thì về một cột.
   */
  layout?: PracticeLayout;
  /** Nơi đặt nút "Kiểm tra" (thanh dưới của khung cố định). Bỏ trống thì nút nằm dưới các đáp án. */
  actionSlot?: HTMLElement | null;
}) {
  const compact = layout !== "basic";
  const uid = useId();
  const [picked, setPicked] = useState<OptionKey[]>(study ? q.answer : (review ?? []));
  const [checked, setChecked] = useState(study || review !== undefined);
  const [hint, setHint] = useState(false);
  /** Đang di chuyển bằng phím mũi tên: chỉ đổi lựa chọn, chưa kiểm tra. */
  const arrowKey = useRef(false);

  const isMulti = q.type === "multi";
  const options = order
    ? order.map((k) => q.options.find((o) => o.key === k)).filter((o): o is Question["options"][number] => !!o)
    : q.options;
  const labelOf = (key: OptionKey) => (order ? POSITION_LABELS[options.findIndex((o) => o.key === key)] : key);
  const answerLabels = q.answer.map(labelOf).sort().join(", ");
  const correct = picked.length === q.answer.length && q.answer.every((k) => picked.includes(k));

  const check = (keys: OptionKey[]) => {
    if (checked || keys.length === 0) return;
    setChecked(true);
    const ok = keys.length === q.answer.length && q.answer.every((k) => keys.includes(k));
    onAnswered?.(ok, keys);
  };

  const toggle = (key: OptionKey) => {
    if (checked) return;
    // Câu chọn N (N = số đáp án đúng): chọn thêm khi đã đủ N thì bỏ lựa chọn cũ nhất, giống Thi thử.
    setPicked((p) => (p.includes(key) ? p.filter((k) => k !== key) : [...p, key].slice(-q.answer.length)));
  };

  const stateOf = (key: OptionKey): OptionState => {
    const isPicked = picked.includes(key);
    // Xem đáp án: đáp án sai cũng để đọc nên không làm mờ.
    if (study) return isPicked ? "answer" : "read";
    if (!checked) return isPicked ? "picked" : "idle";
    if (q.answer.includes(key)) return isPicked ? "correct" : "missed";
    return isPicked ? "wrong" : "dim";
  };

  const stemMarks: Mark[] = checked || hint ? q.keywords.map((k, i) => ({ phrase: k.stem, n: i + 1 })) : [];
  const optionMarks: Mark[] = checked ? q.keywords.map((k, i) => ({ phrase: k.option, n: i + 1 })) : [];

  const optionCards = options.map((o) => {
    const id = `${uid}-${o.key}`;
    const state = stateOf(o.key);
    const isAnswer = q.answer.includes(o.key);
    return (
      <OptionCard
        key={o.key}
        htmlFor={id}
        state={state}
        letter={labelOf(o.key)}
        square={isMulti}
        compact={compact}
        control={
          isMulti ? (
            <Checkbox
              id={id}
              className="absolute sr-only"
              checked={picked.includes(o.key)}
              disabled={checked}
              onCheckedChange={() => toggle(o.key)}
            />
          ) : (
            <RadioGroupItem
              id={id}
              value={o.key}
              className="absolute sr-only"
              onClick={() => {
                if (checked) return;
                setPicked([o.key]);
                // Chuột hoặc Space: chọn và kiểm tra ngay. Phím mũi tên: chỉ đổi lựa chọn.
                if (arrowKey.current) arrowKey.current = false;
                else check([o.key]);
              }}
            />
          )
        }
      >
        <OptionText option={o} lang={lang} revealEn={checked} marks={isAnswer ? optionMarks : []} cert={q.cert} />
        {checked && (
          <span className="mt-1 text-sm text-muted-foreground">
            <strong className="font-medium text-foreground">{isAnswer ? "Vì sao đúng: " : "Vì sao sai: "}</strong>
            {o.why.replace(/^(Đúng|Sai)\.\s*/, "")}
          </span>
        )}
      </OptionCard>
    );
  });

  const badges = (
    <>
      <Badge variant="secondary">{domain ? domain.name.vi : q.domain}</Badge>
      <Badge variant="outline">{isMulti ? `Chọn ${q.answer.length} đáp án` : "Chọn 1 đáp án"}</Badge>
      <Badge variant="outline" className="tabular-nums" title={idTitle(q)}>
        Câu #{q.original?.n}
      </Badge>
    </>
  );

  const stem = (
    <>
      <QuestionStem q={q} lang={lang} revealEn={checked || hint} marks={stemMarks} />
      {!checked && q.keywords.length > 0 && (
        <Button variant="ghost" size="sm" className="self-start" aria-pressed={hint} onClick={() => setHint((h) => !h)}>
          <Highlighter data-icon="inline-start" aria-hidden />
          {hint
            ? "Ẩn gợi ý từ khoá"
            : lang === "vietnamese"
              ? "Gợi ý: xem đề tiếng Anh, gạch chân từ khoá"
              : "Gợi ý: gạch chân từ khoá trong đề"}
        </Button>
      )}
    </>
  );

  // `focus`: đáp án xếp lưới hai cột dưới đề khi đủ rộng, để cả đề và đáp án nằm gọn một màn hình.
  const listClass = cn("flex flex-col", compact ? "gap-2" : "gap-3", layout === "focus" && "@3xl/main:grid @3xl/main:grid-cols-2");

  const answers = (
    <>
      {isMulti ? (
        <div role="group" aria-label={`Đáp án, chọn ${q.answer.length}`} className={listClass}>
          {optionCards}
        </div>
      ) : (
        <RadioGroup
          aria-label="Đáp án"
          value={picked[0] ?? ""}
          disabled={checked}
          className={listClass}
          onKeyDown={(e) => {
            if (ARROW_KEYS.has(e.key)) arrowKey.current = true;
            if (e.key === "Enter") check(picked);
          }}
          onKeyUp={() => {
            arrowKey.current = false;
          }}
        >
          {optionCards}
        </RadioGroup>
      )}
    </>
  );

  const checkButton = !checked && (isMulti || picked.length > 0) && (
    <Button size="lg" className="self-start" disabled={picked.length === 0} onClick={() => check(picked)}>
      Kiểm tra
    </Button>
  );

  const explanation = checked && (
    <section aria-live="polite" className="flex min-w-0 flex-col gap-4 self-start rounded-2xl bg-muted/50 p-4 text-sm">
      {study ? (
        <p className="m-0 flex items-center gap-2 text-base font-semibold text-success">
          <CircleCheck className="size-5" aria-hidden />
          Đáp án: {answerLabels}
        </p>
      ) : (
        // Bố cục Tập trung: thanh dưới đã hiện Đúng / Sai nên ở đây chỉ để cho trình đọc màn hình.
        <p
          className={cn(
            "m-0 flex items-center gap-2 text-base font-semibold",
            layout === "focus" && "sr-only",
            correct ? "text-success" : "text-destructive",
          )}
        >
          {correct ? <CircleCheck className="size-5" aria-hidden /> : <CircleX className="size-5" aria-hidden />}
          {correct
            ? "Chính xác!"
            : picked.length === 0
              ? `Bỏ trống. Đáp án: ${answerLabels}`
              : `Chưa đúng. Đáp án: ${answerLabels}`}
        </p>
      )}

      <dl className={cn("m-0 grid", compact ? "grid-cols-1 gap-1 [&>dd:not(:last-child)]:mb-2" : "gap-x-4 gap-y-3 sm:grid-cols-[8rem_1fr]")}>
        {q.asks && (
          <>
            <dt className="font-medium text-muted-foreground">Đề hỏi gì</dt>
            <dd className="m-0">{q.asks}</dd>
          </>
        )}

        {q.keywords.length > 0 && (
          <>
            <dt className="font-medium text-muted-foreground">Từ khoá tín hiệu</dt>
            <dd className="m-0">
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {q.keywords.map((k, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {i + 1}
                    </span>
                    <em lang="en">{k.stem}</em>
                    <ArrowRight className="size-4 text-muted-foreground" aria-label="dẫn tới" />
                    <em lang="en">{k.option}</em>
                  </li>
                ))}
              </ul>
            </dd>
          </>
        )}

        {q.trapTags.length > 0 && (
          <>
            <dt className="font-medium text-muted-foreground">Kiểu bẫy</dt>
            <dd className="m-0 flex flex-col gap-2">
              {q.trapTags.map((t) => (
                <div key={t} className="flex flex-col items-start gap-1">
                  <Badge variant="outline" className="h-auto max-w-full whitespace-normal">{trapName(t)}</Badge>
                  {TRAP_SHORT[t] && <span className="text-xs text-muted-foreground">{TRAP_TAGS[t]}</span>}
                </div>
              ))}
            </dd>
          </>
        )}
      </dl>

      {q.tip && (
        <div className="flex gap-3 rounded-xl border bg-card p-3">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <div className="flex flex-col gap-1">
            <strong className="font-medium">Mẹo nhớ</strong>
            <p className="m-0">{q.tip}</p>
          </div>
        </div>
      )}

      <QuestionTerms q={q} />

      {q.original?.explanationEn && (
        <Collapsible className="flex flex-col gap-2">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm" className="group self-start">
              <ChevronDown data-icon="inline-start" className="transition-transform group-data-[state=open]:rotate-180" aria-hidden />
              Giải thích gốc (tiếng Anh)
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col gap-2">
            <p className="m-0 leading-relaxed" lang="en">
              {q.original.explanationEn.replace(/\*\*/g, "")}
            </p>
            {q.original.notes?.map((n) => (
              <p key={n} className="m-0 text-xs text-muted-foreground">
                Ghi chú: {n}
              </p>
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}
      {!q.original?.explanationEn &&
        q.original?.notes?.map((n) => (
          <p key={n} className="m-0 text-xs text-muted-foreground">
            Ghi chú: {n}
          </p>
        ))}

      {q.sources && q.sources.length > 0 && (
        <div className="flex flex-col gap-2">
          <strong className="font-medium">Tài liệu chính thức</strong>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {q.sources.map((s) => (
              <li key={s.url}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-foreground underline underline-offset-4"
                >
                  {s.title}
                  <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {/* Chứng chỉ chưa có bài học thì câu để lessonRef rỗng: không có nút học lại. */}
        {q.lessonRef && (
          <Button variant="outline" size="sm" className="max-w-full" asChild>
            <Link href={`/lessons/${q.cert.toLowerCase()}/${q.lessonRef}`}>
              <BookOpen data-icon="inline-start" aria-hidden />
              <span className="truncate">Học lại bài: {lessonMeta(q.lessonRef)?.title ?? q.lessonRef}</span>
            </Link>
          </Button>
        )}
        <Button variant="ghost" size="sm" asChild>
          <a href={reportUrl(q)} target="_blank" rel="noreferrer">
            <Bug data-icon="inline-start" aria-hidden />
            Báo lỗi câu này
          </a>
        </Button>
      </div>
    </section>
  );

  if (layout === "focus") {
    return (
      <div className="@container/question relative flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto @4xl/question:flex-row @4xl/question:overflow-hidden">
          <div className="@container/main min-w-0 @4xl/question:flex-1 @4xl/question:overflow-y-auto">
            <div className="mx-auto flex max-w-5xl flex-col gap-4 p-4 sm:p-6">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">{badges}</div>
                {stem}
              </div>
              {answers}
              {actionSlot ? createPortal(checkButton, actionSlot) : checkButton}
            </div>
          </div>
          {/* Đủ rộng (116rem) thì cột giải thích nằm trong lề trống bên phải, câu hỏi không bị xê dịch. */}
          {explanation && (
            <div className="px-4 pb-4 sm:px-6 sm:pb-6 @4xl/question:w-96 @4xl/question:shrink-0 @4xl/question:overflow-y-auto @4xl/question:border-l @4xl/question:p-4 @[116rem]/question:absolute @[116rem]/question:inset-y-0 @[116rem]/question:right-0 @[116rem]/question:w-104">
              {explanation}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (layout === "columns") {
    return (
      <Card className="@container/question">
        <CardContent className="grid gap-4 @4xl/question:grid-cols-2 @4xl/question:grid-rows-[auto_1fr] @4xl/question:gap-x-8">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">{badges}</div>
            {stem}
          </div>
          <div className="flex min-w-0 flex-col gap-4 @4xl/question:row-span-2">
            {answers}
            {checkButton}
          </div>
          {explanation}
        </CardContent>
      </Card>
    );
  }

  if (layout === "exam") {
    return (
      <div className="@container/question flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-6 @4xl/question:grid @4xl/question:grid-cols-2 @4xl/question:gap-0 @4xl/question:overflow-hidden @4xl/question:p-0">
          {/* Hẹp: khối này "tan ra" (contents) để thứ tự là đề, đáp án, giải thích. Rộng: thành cột trái cuộn riêng. */}
          <div className="contents @4xl/question:flex @4xl/question:min-h-0 @4xl/question:flex-col @4xl/question:gap-6 @4xl/question:overflow-y-auto @4xl/question:p-8">
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">{badges}</div>
              {stem}
            </div>
            <div className="order-3 empty:hidden">{explanation}</div>
          </div>
          <div className="order-2 flex min-w-0 flex-col gap-4 @4xl/question:min-h-0 @4xl/question:overflow-y-auto @4xl/question:border-l @4xl/question:p-8">
            {answers}
            {actionSlot ? createPortal(checkButton, actionSlot) : checkButton}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center gap-2">{badges}</CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">{stem}</div>
        {answers}
        {checkButton}
        {explanation}
      </CardContent>
    </Card>
  );
}

const CARD_STATE: Record<OptionState, string> = {
  idle: "cursor-pointer hover:bg-muted/50",
  picked: "cursor-pointer border-foreground bg-muted",
  correct: "border-success bg-success/10",
  missed: "border-dashed border-success",
  wrong: "border-destructive bg-destructive/10",
  dim: "opacity-70",
  answer: "border-success bg-success/10",
  read: "",
};

const LETTER_STATE: Record<OptionState, string> = {
  idle: "border-border text-muted-foreground",
  picked: "border-foreground bg-foreground text-background",
  correct: "border-success bg-success text-success-foreground",
  missed: "border-success text-success",
  wrong: "border-destructive text-destructive",
  dim: "border-border text-muted-foreground",
  answer: "border-success bg-success text-success-foreground",
  read: "border-border text-muted-foreground",
};

const STATE_TEXT: Partial<Record<OptionState, string>> = {
  correct: "Bạn chọn, đúng",
  missed: "Đáp án đúng, bạn chưa chọn",
  wrong: "Bạn chọn, sai",
  answer: "Đáp án đúng",
};

/** Cỡ chữ bản chính và bản phụ (nhỏ hơn một bậc, chữ phụ) theo thang chữ ở docs/ui-rules.md mục 3. */
const STEM_TEXT = {
  primary: "m-0 text-base leading-relaxed font-medium sm:text-lg",
  secondary: "m-0 text-sm leading-relaxed text-muted-foreground sm:text-base",
};
const LINE_TEXT = {
  primary: "text-sm text-foreground sm:text-base",
  secondary: "text-xs text-muted-foreground sm:text-sm",
};

/**
 * Bản nào hiện và bản nào là chữ chính. Song ngữ: tiếng Anh chính, tiếng Việt phụ. Tiếng Anh: chỉ tiếng Anh.
 * Tiếng Việt: tiếng Việt chính; tiếng Anh hiện thành bản phụ khi `revealEn` (bấm gợi ý, đã kiểm tra) để đối
 * chiếu từ khoá, vì đề thi thật bằng tiếng Anh và từ khoá được gạch chân trên chữ tiếng Anh.
 */
function langLayout(lang: LangMode, revealEn: boolean) {
  const viFirst = lang === "vietnamese";
  return { viFirst, showEn: !viFirst || revealEn, showVi: lang !== "english" };
}

/** Đề (tiếng Anh, tiếng Việt, các bước nếu là câu sắp xếp) theo chế độ ngôn ngữ. */
export function QuestionStem({
  q,
  lang,
  revealEn = false,
  marks = [],
  glossary = true,
}: {
  q: Question;
  lang: LangMode;
  revealEn?: boolean;
  marks?: Mark[];
  /** Tắt popup thuật ngữ (lúc làm bài Thi thử, như đề thật). */
  glossary?: boolean;
}) {
  const { viFirst, showEn, showVi } = langLayout(lang, revealEn);
  const cert = glossary ? q.cert : undefined;
  const en = (
    <p className={viFirst ? STEM_TEXT.secondary : STEM_TEXT.primary} lang="en">
      <RichText text={q.stem.en} marks={marks} cert={cert} />
    </p>
  );
  const vi = (
    <p className={viFirst ? STEM_TEXT.primary : STEM_TEXT.secondary}>
      {viFirst ? <RichText text={q.stem.vi} cert={cert} /> : q.stem.vi}
    </p>
  );
  return (
    <>
      {viFirst ? vi : en}
      {viFirst ? showEn && en : showVi && vi}
      {q.steps && (
        <ol className="m-0 flex list-decimal flex-col gap-1 pl-6 text-sm sm:text-base">
          {q.steps.map((s, i) => (
            <li key={i}>
              {(viFirst ? ["vi", "en"] : ["en", "vi"]).map((l, j) =>
                l === "en"
                  ? showEn && (
                      <span key={l} className={cn("block", j > 0 && LINE_TEXT.secondary)} lang="en">
                        <RichText text={s.en} cert={cert} />
                      </span>
                    )
                  : showVi && (
                      <span key={l} className={cn("block", j > 0 && LINE_TEXT.secondary)}>
                        {s.vi}
                      </span>
                    ),
              )}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** Chữ của một đáp án theo chế độ ngôn ngữ (cùng quy tắc với `QuestionStem`). */
export function OptionText({
  option,
  lang,
  revealEn = false,
  marks = [],
  cert,
}: {
  option: { en: string; vi: string };
  lang: LangMode;
  revealEn?: boolean;
  marks?: Mark[];
  /** Chứng chỉ để gắn popup thuật ngữ; bỏ trống thì không gắn (lúc làm bài Thi thử). */
  cert?: CertCode;
}) {
  const { viFirst, showEn, showVi } = langLayout(lang, revealEn);
  const same = option.vi === option.en;
  const en = (
    <span className={viFirst ? LINE_TEXT.secondary : LINE_TEXT.primary} lang="en">
      <RichText text={option.en} marks={marks} cert={cert} />
    </span>
  );
  if (same) return en;
  const vi = (
    <span className={viFirst ? LINE_TEXT.primary : LINE_TEXT.secondary}>
      {viFirst ? <RichText text={option.vi} cert={cert} /> : option.vi}
    </span>
  );
  return (
    <>
      {viFirst ? vi : en}
      {viFirst ? showEn && en : showVi && vi}
    </>
  );
}

/** Một ô đáp án: cả ô là label của control (ẩn), chữ cái A/B/C/D thể hiện trạng thái. */
export function OptionCard({
  htmlFor,
  state,
  letter,
  square,
  compact = false,
  control,
  children,
}: {
  htmlFor: string;
  state: OptionState;
  letter: string;
  square: boolean;
  /** Đệm trong nhỏ hơn (bố cục hai cột). */
  compact?: boolean;
  control: React.ReactNode;
  children: React.ReactNode;
}) {
  const stateText = STATE_TEXT[state];
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "relative flex items-start gap-3 rounded-2xl border bg-card text-left transition-colors",
        compact ? "p-3" : "p-4",
        "has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30",
        CARD_STATE[state],
      )}
    >
      {control}
      <span
        aria-hidden
        className={cn(
          "flex size-6 shrink-0 items-center justify-center border text-xs font-semibold transition-colors",
          square ? "rounded-md" : "rounded-full",
          LETTER_STATE[state],
        )}
      >
        {letter}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">{children}</span>
      {(state === "correct" || state === "missed" || state === "answer") && <Check className="size-4 shrink-0 text-success" aria-hidden />}
      {state === "wrong" && <X className="size-4 shrink-0 text-destructive" aria-hidden />}
      {stateText && <span className="sr-only">{stateText}</span>}
    </label>
  );
}

/** Các thuật ngữ trong bảng thuật ngữ xuất hiện ở đề và đáp án, kèm link sang trang Thuật ngữ. */
function QuestionTerms({ q }: { q: Question }) {
  const terms = termsInText([q.stem.en, ...(q.steps ?? []).map((s) => s.en), ...q.options.map((o) => o.en)].join("\n"), q.cert);
  if (!terms.length) return null;
  return (
    <div className="flex flex-col gap-2">
      <strong className="font-medium">Thuật ngữ trong câu</strong>
      <div className="flex flex-wrap gap-2">
        {terms.map((t) => (
          <Badge key={t.id} variant="outline" asChild>
            <Link href={`/glossary/${q.cert.toLowerCase()}#${t.id}`} className="no-underline">
              {t.term}
            </Link>
          </Badge>
        ))}
      </div>
    </div>
  );
}
