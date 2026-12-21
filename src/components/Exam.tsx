"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, FileText, Flag, Timer, X } from "lucide-react";
import {
  DEFAULT_PRESET,
  EXAM_FORMATS,
  PASS_PERCENT,
  SCALE_PASS,
  WEAK_MIN_ANSWERED,
  estimateScaled,
  examPercent,
  examPresets,
  examSetScores,
  formatClock,
  isCorrect,
  pickQuestions,
  reminderMinutes,
  scoreExam,
  shuffle,
  weakPlan,
  type ExamPreset,
  type ExamPresetId,
  type ExamRecord,
  type ExamSession,
} from "@/lib/exam.ts";
import { removeKey } from "@/lib/kv.ts";
import { readJSON, recordAttempt, useHydrated, useNow, useStoredState, useStoredValue, writeJSON, type Attempt, type LangMode } from "@/lib/storage.ts";
import { loadQuestions, useQuestions } from "@/lib/questionLoader.ts";
import { TRAP_SHORT, TRAP_TAGS, trapName, type Cert, type OptionKey, type Question, type QuestionMeta } from "@/lib/types.ts";
import { cn } from "@/lib/utils.ts";
import { certSlug } from "@/data/certs.ts";
import { EXAM_INFO } from "@/data/examInfo.ts";
import { hasGlossary } from "@/data/glossary.ts";
import { EXAM_SETS, examSetOf, filterBySet } from "@/data/questionSets.ts";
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
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.tsx";
import { Toggle } from "@/components/ui/toggle.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";
import { useFocusMode } from "./FocusMode.tsx";
import { LangToggle } from "./LangToggle.tsx";
import { PageHeader, SectionTitle } from "./PageHeader.tsx";
import { OptionCard, OptionText, QuestionCard, QuestionStem } from "./QuestionCard.tsx";
import { QuestionLoading } from "./QuestionLoading.tsx";
import { SetNote, SetPicker, setName, useQuestionSet } from "./SetPicker.tsx";

const NO_HISTORY: ExamRecord[] = [];
const NO_ATTEMPTS: Attempt[] = [];

type Phase = "loading" | "setup" | "running" | "result";

export function Exam({ cert, questions }: { cert: Cert; questions: QuestionMeta[] }) {
  const sessionKey = `exam:session:${cert.code}`;
  const [phase, setPhase] = useState<Phase>("loading");
  const [session, setSession] = useState<ExamSession | null>(null);
  const [preset, setPreset] = useState<ExamPresetId>(DEFAULT_PRESET);
  // Định dạng đề theo chứng chỉ (src/lib/exam.ts): CCAO-F 70 câu, 10 không tính điểm; CCAR-F 60 câu, không có câu thử nghiệm.
  const presets = useMemo(() => examPresets(cert.code), [cert.code]);
  const format = EXAM_FORMATS[cert.code];
  const guideEffective = EXAM_INFO[cert.code]?.guide.effective;
  const allHistory = useStoredValue<ExamRecord[]>("exam:history", NO_HISTORY);
  const history = useMemo(() => allHistory.filter((r) => r.cert === cert.code), [allHistory, cert.code]);
  const [lang, setLang] = useStoredState<LangMode>("lang", "bilingual");
  const [strict, setStrict] = useStoredState<boolean>("exam:strict", false);
  const [preparing, setPreparing] = useState(false);
  const [prepFailed, setPrepFailed] = useState(false);

  const byId = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  // Bộ đề chỉ quyết định nguồn chọn câu; chấm điểm và bài làm dở dùng toàn bộ câu của chứng chỉ.
  const [qset, setQset] = useQuestionSet(cert.code);
  const pool = useMemo(() => filterBySet(questions, qset), [questions, qset]);
  // ?set=<đề gốc> (từ Lộ trình): chọn sẵn đề gốc đó với Đề đầy đủ.
  const setParam = useSearchParams().get("set");
  useEffect(() => {
    const exam = setParam ? examSetOf(setParam) : undefined;
    if (!exam || exam.cert !== cert.code) return;
    setQset(exam.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- áp tham số URL một lần khi mở trang
    setPreset("full");
  }, [setParam, cert.code, setQset]);
  const boards = useMemo(() => examSetScores(cert.code, EXAM_SETS, history), [cert.code, history]);
  const wholeExamSelected = !!examSetOf(qset);
  // Lần trả lời gần nhất của từng câu (cho Đề điểm yếu).
  const attempts = useStoredValue<Attempt[]>("attempts", NO_ATTEMPTS);
  const last = useMemo(() => {
    const m = new Map<string, boolean>();
    for (const a of attempts) if (byId.has(a.qid)) m.set(a.qid, a.correct);
    return m;
  }, [attempts, byId]);
  const weakReady = last.size >= WEAK_MIN_ANSWERED;
  // Nội dung đầy đủ của các câu trong bài (danh mục nhẹ không có đề và đáp án chi tiết).
  const full = useQuestions(session && (phase === "running" || phase === "result") ? session.ids : []);

  // Đọc bài đang làm dở (nếu có) ngay khi đọc được localStorage (sau hydrate), mỗi chứng chỉ một lần.
  const hydrated = useHydrated();
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  if (hydrated && loadedKey !== sessionKey) {
    setLoadedKey(sessionKey);
    const saved = readJSON<ExamSession | null>(sessionKey, null);
    if (saved && saved.ids.every((id) => byId.has(id))) {
      setSession(saved);
      setPhase(saved.submittedAt ? "result" : "setup");
    } else {
      setSession(null);
      setPhase("setup");
    }
  }
  const now = useNow();

  const save = useCallback(
    (s: ExamSession | null) => {
      setSession(s);
      if (s) writeJSON(sessionKey, s);
      else removeKey(sessionKey);
    },
    [sessionKey],
  );

  const start = async () => {
    const p = presets.find((x) => x.id === preset)!;
    // Đề gốc (Maarek 1, Kane 2...) + Đề đầy đủ: làm đúng các câu của đề gốc (xáo thứ tự), chỉ bỏ câu sắp xếp ở chế độ Như thi thật.
    const wholeExam = p.id === "full" && !!examSetOf(qset);
    // Đề thật chỉ có trắc nghiệm theo tình huống: Đề đầy đủ (theo tỷ lệ domain) và chế độ Như thi thật bỏ câu sắp xếp thứ tự.
    const base = strict || (p.id === "full" && !wholeExam) ? pool.filter((q) => !q.ordering) : pool;
    let picked: QuestionMeta[];
    if (wholeExam) {
      picked = shuffle(base);
    } else if (p.id === "weak") {
      const plan = weakPlan(cert.domains, base, last);
      picked = pickQuestions(base, p.count, plan.weights, plan.rank);
    } else {
      picked = pickQuestions(base, p.count, cert.domains);
    }
    // Tải đủ đề trước khi bắt đầu tính giờ.
    setPreparing(true);
    setPrepFailed(false);
    let loaded: Question[];
    try {
      loaded = await loadQuestions(picked.map((q) => q.id));
    } catch {
      setPrepFailed(true);
      return;
    } finally {
      setPreparing(false);
    }
    const now = Date.now();
    // Câu thử nghiệm như đề thật: chỉ có khi đủ số câu tính điểm.
    const scored = p.count - p.unscored;
    const nUnscored = Math.max(0, Math.min(p.unscored, picked.length - scored));
    save({
      cert: cert.code,
      preset,
      set: qset,
      ids: picked.map((q) => q.id),
      // Xáo thứ tự đáp án từng câu; chữ cái hiển thị theo vị trí mới.
      order: Object.fromEntries(loaded.map((q) => [q.id, shuffle(q.options.map((o) => o.key))])),
      answers: {},
      unscored: shuffle(picked.map((q) => q.id)).slice(0, nUnscored),
      ...(strict ? { strict: true } : {}),
      flags: [],
      startedAt: now,
      endsAt: now + p.minutes * 60_000,
    });
    setPhase("running");
    window.scrollTo({ top: 0 });
  };

  const submit = useCallback(
    (s: ExamSession) => {
      const done: ExamSession = { ...s, submittedAt: Math.min(Date.now(), s.endsAt) };
      save(done);
      const result = scoreExam(done, questions, cert);
      const all = readJSON<ExamRecord[]>("exam:history", []);
      all.push({ cert: cert.code, preset: done.preset, set: done.set ?? "all", at: done.submittedAt!, correct: result.correct, total: result.total, seconds: result.seconds });
      writeJSON("exam:history", all);
      for (const id of done.ids) {
        const q = byId.get(id)!;
        const picked = done.answers[id] ?? [];
        recordAttempt({ qid: id, correct: isCorrect(q, picked), picked, at: done.submittedAt!, mode: "exam" });
      }
      setPhase("result");
      window.scrollTo({ top: 0 });
    },
    [save, questions, cert, byId],
  );

  if (phase === "loading") return <p className="m-0 py-12 text-center text-sm text-muted-foreground">Đang tải…</p>;

  const langToggle = <LangToggle value={lang} onChange={setLang} />;

  if ((phase === "running" || phase === "result") && session && !full.ready) {
    return <QuestionLoading failed={full.failed} onRetry={full.retry} />;
  }

  if (phase === "running" && session) {
    return (
      <Running
        session={session}
        byId={full.questions}
        cert={cert}
        lang={session.strict ? "english" : lang}
        langToggle={session.strict ? null : langToggle}
        onChange={save}
        onSubmit={submit}
      />
    );
  }

  if (phase === "result" && session?.submittedAt) {
    return (
      <Result
        session={session}
        questions={questions}
        byId={full.questions}
        cert={cert}
        lang={lang}
        langToggle={langToggle}
        onNew={() => {
          save(null);
          setPhase("setup");
        }}
      />
    );
  }

  const inProgress = session && !session.submittedAt;
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Thi thử ${cert.code}`}
        description={cert.name}
        when="sau giai đoạn Nền tảng, mỗi tuần một đề để đo mức sẵn sàng; tuần cuối thì cách ngày một đề."
      >
        <Button variant="outline" asChild>
          <Link href={`/exam-info/${certSlug(cert.code)}`}>
            <FileText data-icon="inline-start" aria-hidden />
            Về kỳ thi
          </Link>
        </Button>
      </PageHeader>

      {inProgress && (
        <Card size="sm">
          <CardContent className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0">
              Bạn có một bài đang làm dở ({Object.keys(session.answers).length}/{session.ids.length} câu đã trả lời
              {session.endsAt > now ? `, còn ${formatClock((session.endsAt - now) / 1000)}` : ", đã hết giờ"}).
            </p>
            <div className="flex shrink-0 gap-2">
              {session.endsAt > now ? (
                <Button onClick={() => setPhase("running")}>Làm tiếp</Button>
              ) : (
                <Button onClick={() => submit(session)}>Xem kết quả</Button>
              )}
              <Button variant="ghost" onClick={() => save(null)}>
                Bỏ bài này
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <section className="flex flex-col gap-3">
        <SectionTitle>Bộ đề và ngôn ngữ</SectionTitle>
        <div className="grid gap-2 *:min-w-0 sm:grid-cols-2">
          <SetPicker cert={cert.code} questions={questions} value={qset} onChange={setQset} />
          <LangToggle value={lang} onChange={setLang} className="sm:w-full" />
        </div>
        <SetNote value={qset} />
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Chọn đề</SectionTitle>
        <PresetPicker presets={presets} value={preset} onChange={setPreset} poolSize={pool.length} weakReady={weakReady} />
        <StrictToggle value={strict} onChange={setStrict} />
        <ul className="m-0 flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
          <li>
            Đề đầy đủ giống đề thật {cert.code}
            {guideEffective ? ` (từ ${guideEffective})` : ""}: {format.count} câu trong {format.minutes} phút
            {format.unscored > 0
              ? `, trong đó ${format.unscored} câu thử nghiệm không tính điểm. Bạn không biết câu nào không tính cho tới khi nộp bài, nên hãy làm hết mọi câu.`
              : "."}{" "}
            {wholeExamSelected
              ? "Đang chọn một đề gốc: Đề đầy đủ gồm đúng các câu của đề đó, kể cả câu sắp xếp thứ tự (chế độ Như thi thật thì bỏ các câu này)."
              : "Đề đầy đủ không có câu sắp xếp thứ tự (đề thật chỉ có trắc nghiệm theo tình huống)."}
          </li>
          <li>
            {wholeExamSelected
              ? "Thứ tự câu và thứ tự đáp án được xáo."
              : `Câu hỏi chọn ngẫu nhiên, chia theo tỷ lệ ${cert.domains.length} domain trong exam guide chính thức; thứ tự đáp án cũng được xáo.`}
          </li>
          <li>
            Đề điểm yếu dồn câu vào domain bạn đang đúng ít và câu lần trước làm sai; không theo tỷ lệ domain của đề thật.
          </li>
          <li>Không hiện đáp án trong lúc làm. Có thể đánh dấu câu để xem lại trước khi nộp.</li>
          <li>
            Hết giờ bài tự nộp. Đề thật chấm theo thang 100–1000, đạt từ 720 điểm; app dùng mốc tham khảo{" "}
            {PASS_PERCENT}% số câu tính điểm.
          </li>
          <li>Bài đang làm được lưu trên máy này; tải lại trang vẫn làm tiếp được.</li>
        </ul>
      </section>

      {prepFailed && (
        <p role="alert" className="m-0 rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          Không tải được đề. Hãy kiểm tra kết nối mạng rồi bấm Bắt đầu lại.
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          size="lg"
          onClick={start}
          disabled={!!inProgress || pool.length === 0 || preparing || (preset === "weak" && !weakReady)}
        >
          {preparing ? "Đang chuẩn bị đề…" : "Bắt đầu"}
        </Button>
      </div>

      {boards.length > 0 && (
        <ExamSetBoard
          boards={boards}
          selected={preset === "full" ? qset : null}
          onPick={(id) => {
            setQset(id as typeof qset);
            setPreset("full");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      {history.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Lần thi trước</SectionTitle>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {[...history]
              .reverse()
              .slice(0, 5)
              .map((r) => {
                const pct = Math.round((r.correct / r.total) * 100);
                return (
                  <li
                    key={r.at}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border bg-card px-4 py-3 text-sm"
                  >
                    <span className="tabular-nums">{new Date(r.at).toLocaleString("vi-VN")}</span>
                    <span className="text-xs text-muted-foreground">{setName(r.set)}</span>
                    <span className="ml-auto text-muted-foreground tabular-nums">
                      {r.correct}/{r.total} câu
                    </span>
                    <Badge variant={pct >= PASS_PERCENT ? "success" : "destructive"} className="tabular-nums">
                      {pct}%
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

/** Chọn đề ngắn / đầy đủ / điểm yếu: RadioGroup dạng card. */
function PresetPicker({
  presets,
  value,
  onChange,
  poolSize,
  weakReady,
}: {
  presets: ExamPreset[];
  value: ExamPresetId;
  onChange: (id: ExamPresetId) => void;
  poolSize: number;
  weakReady: boolean;
}) {
  const uid = useId();
  return (
    <RadioGroup
      aria-label="Chọn đề"
      value={value}
      onValueChange={(v) => onChange(v as ExamPresetId)}
      className="grid gap-3 sm:grid-cols-3"
    >
      {presets.map((p) => {
        const on = value === p.id;
        const disabled = p.id === "weak" && !weakReady;
        return (
          <label
            key={p.id}
            htmlFor={`${uid}-${p.id}`}
            className={cn(
              "flex items-center gap-3 rounded-2xl border bg-card p-4 transition-colors",
              "has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30",
              disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
              on ? "border-primary bg-primary/5" : !disabled && "hover:bg-muted/50",
            )}
          >
            <RadioGroupItem id={`${uid}-${p.id}`} value={p.id} disabled={disabled} />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">{p.label}</span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {Math.min(p.count, poolSize)} câu
                {p.unscored > 0 && poolSize >= p.count && ` (${p.count - p.unscored} tính điểm)`} · {p.minutes} phút
              </span>
              {p.id === "weak" && (
                <span className="text-xs text-muted-foreground">
                  {weakReady ? "Domain yếu và câu từng sai" : `Cần làm ít nhất ${WEAK_MIN_ANSWERED} câu trước`}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </RadioGroup>
  );
}

/** Bật chế độ Như thi thật: Checkbox dạng card. */
function StrictToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-2xl border bg-card p-4 transition-colors",
        "has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30",
        value ? "border-primary bg-primary/5" : "hover:bg-muted/50",
      )}
    >
      <Checkbox id={id} checked={value} onCheckedChange={(v) => onChange(v === true)} className="mt-0.5" />
      <span className="flex flex-col gap-0.5">
        <span className="font-medium">Như thi thật</span>
        <span className="text-sm text-muted-foreground">
          Chỉ tiếng Anh, không có popup thuật ngữ, không có câu sắp xếp thứ tự (đề thật chỉ có trắc nghiệm theo tình
          huống).
        </span>
      </span>
    </label>
  );
}

function Running({
  session,
  byId,
  cert,
  lang,
  langToggle,
  onChange,
  onSubmit,
}: {
  session: ExamSession;
  byId: Map<string, Question>;
  cert: Cert;
  lang: LangMode;
  langToggle: React.ReactNode;
  onChange: (s: ExamSession) => void;
  onSubmit: (s: ExamSession) => void;
}) {
  // Đang làm bài: thu thanh bên để tập trung (bài làm vẫn tự lưu nếu rời trang).
  useFocusMode(true);
  // Làm tiếp bài dở: mở ở câu đầu tiên chưa trả lời (hoặc câu cuối nếu đã trả lời hết).
  const [index, setIndex] = useState(() => {
    const i = session.ids.findIndex((x) => (session.answers[x] ?? []).length === 0);
    return i === -1 ? session.ids.length - 1 : i;
  });
  const [now, setNow] = useState(() => Date.now());
  const [confirming, setConfirming] = useState(false);
  const remaining = (session.endsAt - now) / 1000;
  const strict = !!session.strict;
  const id = session.ids[index];

  // Thời gian xem từng câu: cộng dồn khi rời câu hoặc nộp bài.
  const enteredAt = useRef(0);
  useEffect(() => {
    enteredAt.current = Date.now();
  }, [index]);
  const withTime = useCallback(
    (s: ExamSession, qid: string): ExamSession => {
      const t = Date.now();
      const dt = enteredAt.current ? Math.max(0, t - enteredAt.current) : 0;
      enteredAt.current = t;
      return { ...s, time: { ...s.time, [qid]: (s.time?.[qid] ?? 0) + dt } };
    },
    [],
  );

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (remaining <= 0) onSubmit(withTime(session, id));
  }, [remaining, onSubmit, session, withTime, id]);

  const uid = useId();
  const q = byId.get(id)!;
  const picked = session.answers[id] ?? [];
  const order = session.order?.[id];
  const options = order
    ? order.map((k) => q.options.find((o) => o.key === k)).filter((o): o is Question["options"][number] => !!o)
    : q.options;
  const flagged = session.flags.includes(id);
  const answeredCount = session.ids.filter((x) => (session.answers[x] ?? []).length > 0).length;
  const unanswered = session.ids.length - answeredCount;
  const unansweredIdx = session.ids.flatMap((x, i) => ((session.answers[x] ?? []).length === 0 ? [i] : []));
  const flaggedIdx = session.ids.flatMap((x, i) => (session.flags.includes(x) ? [i] : []));

  // Nhịp làm bài: số câu lẽ ra đã làm nếu chia đều thời gian.
  const totalMs = session.endsAt - session.startedAt;
  const expected = Math.floor(((now - session.startedAt) / totalMs) * session.ids.length);
  const behind = expected - answeredCount;
  // Nhắc giờ: hiện trong một phút kể từ mốc.
  const reminder = reminderMinutes(totalMs / 60_000).find((m) => remaining <= m * 60 && remaining > m * 60 - 60);

  const choose = (key: OptionKey) => {
    let next: OptionKey[];
    if (q.type === "multi") {
      if (picked.includes(key)) next = picked.filter((k) => k !== key);
      else next = [...picked, key].slice(-q.answer.length);
    } else {
      next = [key];
    }
    // Ghi đáp án đầy đủ đầu tiên để biết câu nào đổi đáp án.
    const first = !session.first?.[id] && next.length === q.answer.length ? { ...session.first, [id]: next } : session.first;
    onChange({ ...session, answers: { ...session.answers, [id]: next }, ...(first ? { first } : {}) });
  };

  const toggleFlag = () =>
    onChange({ ...session, flags: flagged ? session.flags.filter((x) => x !== id) : [...session.flags, id] });

  const askSubmit = () => setConfirming(true);

  const go = (i: number) => {
    if (i !== index) onChange(withTime(session, id));
    setIndex(i);
    setConfirming(false);
    window.scrollTo({ top: 0 });
  };

  const isMulti = q.type === "multi";
  const optionCards = options.map((o, i) => {
    const on = picked.includes(o.key);
    const htmlFor = `${uid}-${id}-${o.key}`;
    return (
      <OptionCard
        key={o.key}
        htmlFor={htmlFor}
        state={on ? "picked" : "idle"}
        letter={order ? "ABCDEF"[i] : o.key}
        square={isMulti}
        control={
          isMulti ? (
            <Checkbox id={htmlFor} className="absolute sr-only" checked={on} onCheckedChange={() => choose(o.key)} />
          ) : (
            <RadioGroupItem id={htmlFor} value={o.key} className="absolute sr-only" />
          )
        }
      >
        <OptionText option={o} lang={lang} glossary={!strict && hasGlossary(q.cert)} />
      </OptionCard>
    );
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-14 z-20 -mx-4 flex items-center gap-3 border-b bg-background/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-mono text-lg font-semibold tabular-nums",
            remaining < 300 && "text-destructive",
          )}
          aria-live="off"
          title="Thời gian còn lại"
        >
          <Timer className="size-5" aria-hidden />
          {formatClock(remaining)}
        </span>
        <span className="text-sm text-muted-foreground tabular-nums">
          Đã làm {answeredCount}/{session.ids.length}
          {behind >= 3 && <span className="hidden sm:inline"> · chậm {behind} câu so với nhịp</span>}
        </span>
        <Button className="ml-auto" onClick={askSubmit}>
          Nộp bài
        </Button>
      </div>

      {reminder !== undefined && (
        <p role="status" className="m-0 flex items-start gap-2 rounded-2xl border bg-muted px-4 py-3 text-sm">
          <Timer className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            Còn {reminder} phút.{" "}
            {unanswered > 0
              ? `Còn ${unanswered} câu chưa trả lời: trả lời hết trước, câu chưa chắc thì đánh dấu để quay lại.`
              : "Bạn đã trả lời hết; dùng thời gian còn lại để xem lại các câu đã đánh dấu."}
          </span>
        </p>
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rà soát trước khi nộp</AlertDialogTitle>
            <AlertDialogDescription>
              {unanswered > 0 ? `Còn ${unanswered} câu chưa trả lời. ` : "Bạn đã trả lời tất cả các câu. "}
              {flaggedIdx.length > 0 && `${flaggedIdx.length} câu đang đánh dấu. `}
              Còn {formatClock(remaining)}. Nộp rồi sẽ không sửa được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {(
            [
              ["Chưa trả lời", unansweredIdx],
              ["Đang đánh dấu", flaggedIdx],
            ] as const
          ).map(
            ([label, idx]) =>
              idx.length > 0 && (
                <div key={label} className="flex flex-col gap-2">
                  <p className="m-0 text-sm font-medium">{label}</p>
                  <div className="flex flex-wrap gap-1">
                    {idx.map((i) => (
                      <Button
                        key={i}
                        variant="outline"
                        size="icon-sm"
                        className="tabular-nums"
                        aria-label={`Tới câu ${i + 1}`}
                        onClick={() => go(i)}
                      >
                        {i + 1}
                      </Button>
                    ))}
                  </div>
                </div>
              ),
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Làm tiếp</AlertDialogCancel>
            <AlertDialogAction onClick={() => onSubmit(withTime(session, id))}>Nộp bài</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {langToggle ?? (
          <Badge variant="outline" className="self-start sm:self-auto">
            Như thi thật: chỉ tiếng Anh
          </Badge>
        )}
        <Toggle variant="outline" pressed={flagged} onPressedChange={toggleFlag} aria-label="Đánh dấu câu này để xem lại">
          <Flag data-icon="inline-start" aria-hidden />
          {flagged ? "Bỏ đánh dấu" : "Đánh dấu câu này"}
        </Toggle>
      </div>

      <Card>
        <CardHeader className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="tabular-nums">
            Câu {index + 1}/{session.ids.length}
          </Badge>
          <Badge variant="outline">
            {q.steps ? "Sắp xếp thứ tự" : isMulti ? `Chọn ${q.answer.length} đáp án` : "Chọn 1 đáp án"}
          </Badge>
          {flagged && (
            <Badge variant="secondary">
              <Flag aria-hidden />
              Đã đánh dấu
            </Badge>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <QuestionStem q={q} lang={lang} glossary={!strict} />
          </div>
          {isMulti ? (
            <div role="group" aria-label={`Đáp án, chọn ${q.answer.length}`} className="flex flex-col gap-3">
              {optionCards}
            </div>
          ) : (
            <RadioGroup
              key={id}
              aria-label="Đáp án"
              value={picked[0] ?? ""}
              onValueChange={(v) => choose(v as OptionKey)}
              className="flex flex-col gap-3"
            >
              {optionCards}
            </RadioGroup>
          )}
        </CardContent>
      </Card>

      <nav aria-label="Chuyển câu" className="flex justify-between gap-2">
        <Button variant="outline" size="lg" disabled={index === 0} onClick={() => go(index - 1)}>
          <ChevronLeft data-icon="inline-start" aria-hidden />
          Câu trước
        </Button>
        {index < session.ids.length - 1 ? (
          <Button size="lg" onClick={() => go(index + 1)}>
            Câu tiếp
            <ChevronRight data-icon="inline-end" aria-hidden />
          </Button>
        ) : (
          <Button size="lg" onClick={askSubmit}>
            Nộp bài
          </Button>
        )}
      </nav>

      <section aria-label="Danh sách câu hỏi" className="flex flex-col gap-3">
        <SectionTitle>Danh sách câu</SectionTitle>
        <div className="grid grid-cols-8 gap-2 sm:grid-cols-10">
          {session.ids.map((x, i) => {
            const done = (session.answers[x] ?? []).length > 0;
            const fl = session.flags.includes(x);
            return (
              <Button
                key={x}
                size="icon"
                variant={i === index ? "default" : done ? "secondary" : "outline"}
                className="relative w-full tabular-nums"
                aria-current={i === index ? "step" : undefined}
                onClick={() => go(i)}
                aria-label={`Câu ${i + 1}${done ? ", đã trả lời" : ", chưa trả lời"}${fl ? ", đã đánh dấu" : ""}`}
              >
                {i + 1}
                {fl && <Flag className="absolute -top-1 -right-1 size-3! fill-current" aria-hidden />}
              </Button>
            );
          })}
        </div>
        <p className="m-0 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-secondary ring-1 ring-border" aria-hidden /> Đã trả lời
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-sm border" aria-hidden /> Chưa trả lời
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-sm bg-primary" aria-hidden /> Câu đang xem
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Flag className="size-3" aria-hidden /> Đánh dấu
          </span>
        </p>
      </section>
      <p className="m-0 text-xs text-muted-foreground">{cert.code} · Bài được lưu tự động trên máy này.</p>
    </div>
  );
}

type Filter = "all" | "wrong" | "flagged" | "changed";

function Result({
  session,
  questions,
  byId,
  cert,
  lang,
  langToggle,
  onNew,
}: {
  session: ExamSession;
  questions: QuestionMeta[];
  byId: Map<string, Question>;
  cert: Cert;
  lang: LangMode;
  langToggle: React.ReactNode;
  onNew: () => void;
}) {
  const r = useMemo(() => scoreExam(session, questions, cert), [session, questions, cert]);
  const [filter, setFilter] = useState<Filter>("wrong");
  const [open, setOpen] = useState<string | null>(null);
  const unscored = new Set(session.unscored ?? []);

  // Đổi đáp án: so đáp án đầy đủ đầu tiên với đáp án cuối.
  const changes = session.ids.flatMap((id, i) => {
    const first = session.first?.[id];
    const final = session.answers[id] ?? [];
    const q = byId.get(id)!;
    if (!first || (first.length === final.length && first.every((k) => final.includes(k)))) return [];
    const a = isCorrect(q, first);
    const b = isCorrect(q, final);
    return [{ id, n: i + 1, kind: a && !b ? "toWrong" : !a && b ? "toRight" : "same" }];
  });
  const changed = new Set(changes.map((c) => c.id));
  const toWrong = changes.filter((c) => c.kind === "toWrong").length;
  const toRight = changes.filter((c) => c.kind === "toRight").length;
  const times = session.time ? session.ids.map((id, i) => ({ id, n: i + 1, ms: session.time?.[id] ?? 0 })) : [];
  const spent = times.reduce((s, t) => s + t.ms, 0);
  const slowest = [...times].sort((a, b) => b.ms - a.ms).slice(0, 3).filter((t) => t.ms >= 1000);
  const paceSec = (session.endsAt - session.startedAt) / 1000 / session.ids.length;

  const items = session.ids
    .map((id, i) => ({ id, n: i + 1, q: byId.get(id)!, picked: session.answers[id] ?? [] }))
    .filter((x) =>
      filter === "all"
        ? true
        : filter === "wrong"
          ? !isCorrect(x.q, x.picked)
          : filter === "changed"
            ? changed.has(x.id)
            : session.flags.includes(x.id),
    );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={`Kết quả thi thử ${cert.code}`} description={cert.name} />

      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span
            className={cn(
              "text-5xl font-semibold tracking-tight tabular-nums",
              r.passed ? "text-success" : "text-destructive",
            )}
          >
            {r.percent}%
          </span>
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-2 font-medium">
              {r.passed ? <Check className="size-5 text-success" aria-hidden /> : <X className="size-5 text-destructive" aria-hidden />}
              {r.passed ? "Đạt mốc tham khảo" : "Chưa đạt mốc tham khảo"}
            </span>
            <span className="text-sm text-muted-foreground tabular-nums">
              Đúng {r.correct}/{r.total} câu tính điểm · Mốc {PASS_PERCENT}% · Thời gian {formatClock(r.seconds)}
            </span>
            <span className="text-sm tabular-nums">
              Điểm quy đổi ước tính: <span className="font-medium">{estimateScaled(r.percent)}</span>/1000 (đạt từ{" "}
              {SCALE_PASS})
            </span>
            <span className="text-xs text-muted-foreground">
              Ước tính: quy {PASS_PERCENT}% số câu tính điểm về mốc {SCALE_PASS}. Exam guide không công bố cách quy đổi
              từ số câu đúng sang điểm.
            </span>
            {unscored.size > 0 && (
              <span className="text-xs text-muted-foreground tabular-nums">
                {unscored.size} câu thử nghiệm không tính điểm, có nhãn &quot;Không tính điểm&quot; ở phần xem lại.
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <SectionTitle>Theo domain</SectionTitle>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {r.byDomain.map((d) => {
            const pct = Math.round((d.correct / d.total) * 100);
            return (
              <li key={d.id} className="flex flex-col gap-1.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span>{d.name}</span>
                  <span className="flex items-center gap-2 text-muted-foreground tabular-nums">
                    {d.correct}/{d.total}
                    <Badge variant={pct >= PASS_PERCENT ? "success" : "destructive"}>{pct}%</Badge>
                  </span>
                </div>
                <Progress value={pct} aria-label={`${d.name}: ${pct}%`} />
              </li>
            );
          })}
        </ul>
      </section>

      {times.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Cách làm bài</SectionTitle>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card size="sm">
              <CardHeader>
                <CardDescription>Trung bình mỗi câu</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums">
                  {formatClock(spent / 1000 / session.ids.length)}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground tabular-nums">
                Nhịp của đề: {formatClock(paceSec)} mỗi câu
              </CardContent>
            </Card>
            <Card size="sm">
              <CardHeader>
                <CardDescription>Đổi đáp án từ đúng sang sai</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums">{toWrong}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground tabular-nums">
                Từ sai sang đúng: {toRight} · tổng {changes.length} câu đổi
              </CardContent>
            </Card>
            <Card size="sm">
              <CardHeader>
                <CardDescription>Câu làm lâu nhất</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums">
                  {slowest[0] ? formatClock(slowest[0].ms / 1000) : "00:00"}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground tabular-nums">
                {slowest.map((t) => `Câu ${t.n}: ${formatClock(t.ms / 1000)}`).join(" · ") || "Chưa có dữ liệu"}
              </CardContent>
            </Card>
          </div>
          {toWrong > toRight && (
            <p className="m-0 text-sm text-muted-foreground">
              Bạn đổi từ đúng sang sai nhiều hơn ngược lại: chỉ đổi đáp án khi tìm ra lý do cụ thể trong đề.
            </p>
          )}
        </section>
      )}

      {r.traps.length > 0 && (
        <section className="flex flex-col gap-3">
          <SectionTitle>Kiểu bẫy bạn hay mắc</SectionTitle>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {r.traps.slice(0, 4).map((t) => (
              <li key={t.tag} className="flex flex-col gap-1 text-sm">
                <div className="flex items-center justify-between gap-3 sm:justify-start">
                  <Badge variant="outline">{trapName(t.tag)}</Badge>
                  <span className="shrink-0 whitespace-nowrap text-muted-foreground tabular-nums">{t.count} câu sai</span>
                </div>
                {TRAP_SHORT[t.tag] && <span className="text-xs text-muted-foreground">{TRAP_TAGS[t.tag]}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle>Xem lại từng câu</SectionTitle>
          {langToggle}
        </div>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={filter}
          onValueChange={(v) => v && setFilter(v as Filter)}
          aria-label="Lọc câu"
          className="w-full sm:w-fit"
        >
          {(
            [
              ["wrong", "Câu sai / bỏ trống"],
              ["flagged", "Đã đánh dấu"],
              ...(changes.length ? ([["changed", "Đổi đáp án"]] as const) : []),
              ["all", "Tất cả"],
            ] as const
          ).map(([k, label]) => (
            <ToggleGroupItem key={k} value={k} className="grow">
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {items.length === 0 && <p className="m-0 text-sm text-muted-foreground">Không có câu nào trong mục này.</p>}
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {items.map((x) => {
            const ok = isCorrect(x.q, x.picked);
            const isOpen = open === x.id;
            return (
              <li key={x.id} className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : x.id)}
                  className="flex w-full items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-left text-sm outline-none transition-colors hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                >
                  {ok ? (
                    <Check className="size-4 shrink-0 text-success" aria-hidden />
                  ) : (
                    <X className="size-4 shrink-0 text-destructive" aria-hidden />
                  )}
                  <span className="shrink-0 font-medium tabular-nums">Câu {x.n}</span>
                  <span className="min-w-0 flex-1 truncate text-muted-foreground" lang="en">
                    {x.q.stem.en}
                  </span>
                  {unscored.has(x.id) && (
                    <Badge variant="outline" className="shrink-0">
                      Không tính điểm
                    </Badge>
                  )}
                  <Badge variant={ok ? "success" : "destructive"} className="shrink-0">
                    {ok ? "Đúng" : x.picked.length ? "Sai" : "Bỏ trống"}
                  </Badge>
                  <ChevronDown
                    className={cn("size-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")}
                    aria-hidden
                  />
                </button>
                {isOpen && (
                  <QuestionCard
                    q={x.q}
                    domain={cert.domains.find((d) => d.id === x.q.domain)}
                    lang={lang}
                    review={x.picked}
                    order={session.order?.[x.id]}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button size="lg" onClick={onNew}>
          Làm đề mới
        </Button>
        <Button size="lg" variant="outline" asChild>
          <Link href={`/practice/${cert.code.toLowerCase()}`}>Về luyện tập</Link>
        </Button>
      </div>
    </div>
  );
}

/** Bảng các đề gốc (Maarek 1–6, Kane 1–3...): điểm cao nhất, lần gần nhất, nút chọn đề để thi Đề đầy đủ. */
function ExamSetBoard({
  boards,
  selected,
  onPick,
}: {
  boards: ReturnType<typeof examSetScores>;
  selected: string | null;
  onPick: (id: string) => void;
}) {
  const passed = boards.filter((b) => b.passed).length;
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Đề gốc</SectionTitle>
      <p className="m-0 text-sm text-muted-foreground">
        Thi lần lượt từng đề bằng Đề đầy đủ; mỗi đề cần một lần đạt {PASS_PERCENT}%. Đã đạt{" "}
        <span className="tabular-nums">
          {passed}/{boards.length}
        </span>{" "}
        đề.
      </p>
      <Progress value={(passed / boards.length) * 100} aria-label={`Đã đạt ${passed}/${boards.length} đề gốc`} />
      <ul className="m-0 flex list-none flex-col divide-y rounded-2xl border p-0">
        {boards.map((b) => {
          const isSelected = selected === b.id;
          return (
            <li key={b.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{b.name}</span>
                  {b.best === null ? (
                    <Badge variant="outline">Chưa thi</Badge>
                  ) : (
                    <Badge variant={b.passed ? "success" : "destructive"} className="tabular-nums">
                      {b.passed ? <Check aria-hidden /> : <X aria-hidden />}
                      Cao nhất {b.best}%
                    </Badge>
                  )}
                </div>
                {b.last && (
                  <span className="text-xs text-muted-foreground tabular-nums">
                    Lần gần nhất {examPercent(b.last)}%, {new Date(b.last.at).toLocaleDateString("vi-VN")} · {b.attempts} lần thi
                  </span>
                )}
              </div>
              <Button variant="outline" size="sm" disabled={isSelected} onClick={() => onPick(b.id)}>
                {isSelected ? "Đang chọn" : b.best === null ? "Chọn đề này" : "Thi lại"}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
