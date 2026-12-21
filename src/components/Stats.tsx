"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChevronRight } from "lucide-react";
import type { ExamRecord } from "@/lib/exam.ts";
import { PRESET_LABELS } from "@/lib/exam.ts";
import { readJSON } from "@/lib/kv.ts";
import { useNow } from "@/lib/storage.ts";
import { STAGES, backfillFromAttempts, getItems, onReviewChange, type ReviewItem } from "@/lib/review.ts";
import { MIN_DOMAIN_ANSWERS, RECENT_EXAMS, computeStats, type AttemptLike, type Stats as StatsData } from "@/lib/stats.ts";
import { trapName, type Cert, type QuestionMeta } from "@/lib/types.ts";
import { filterBySet } from "@/data/questionSets.ts";
import { cn } from "@/lib/utils.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart.tsx";
import { HowItWorks } from "./HowItWorks.tsx";
import { LoginNudge } from "./LoginNudge.tsx";
import { PageHeader, SectionTitle } from "./PageHeader.tsx";
import { SetNote, SetPicker, setName, useQuestionSet } from "./SetPicker.tsx";
import { StatCard } from "./StatCard.tsx";

const pct = (x: number) => `${Math.round(x * 100)}%`;
const fmtDate = (t: number) => new Date(t).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
const DAY = 86_400_000;
/** Số ngày hiện trên biểu đồ hoạt động. */
const ACTIVITY_DAYS = 14;
const link = "text-foreground underline underline-offset-4";

/** Đầu ngày (giờ máy) của một thời điểm. */
const dayStart = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** Số câu trả lời mỗi ngày (14 ngày gần nhất) và chuỗi ngày học liên tiếp tính tới hôm nay (hoặc hôm qua). */
function activity(attempts: AttemptLike[], now: number) {
  const today = dayStart(now);
  const days = new Set(attempts.map((a) => dayStart(a.at)));
  const perDay = Array.from({ length: ACTIVITY_DAYS }, (_, i) => {
    const start = today - (ACTIVITY_DAYS - 1 - i) * DAY;
    // Đổi giờ mùa hè không có ở Việt Nam; vẫn dùng dayStart để chắc chắn khớp ngày.
    const key = dayStart(start + DAY / 2);
    return { day: fmtDate(key), count: attempts.filter((a) => dayStart(a.at) === key).length };
  });
  let streak = 0;
  let d = days.has(today) ? today : today - DAY;
  while (days.has(dayStart(d + DAY / 2))) {
    streak++;
    d -= DAY;
  }
  return { perDay, streak };
}

const CHART: ChartConfig = {
  percent: { label: "Tỷ lệ đúng", color: "var(--chart-4)" },
  count: { label: "Số câu", color: "var(--chart-4)" },
};

export function Stats({ cert, questions }: { cert: Cert; questions: QuestionMeta[] }) {
  const slug = cert.code.toLowerCase();
  const [data, setData] = useState<{ attempts: AttemptLike[]; exams: ExamRecord[]; review: ReviewItem[] } | null>(null);

  useEffect(() => {
    const load = () => {
      const attempts = readJSON<AttemptLike[]>("attempts", []);
      backfillFromAttempts(attempts);
      setData({ attempts, exams: readJSON<ExamRecord[]>("exam:history", []), review: getItems(slug + "-") });
    };
    load();
    return onReviewChange(load);
  }, [slug]);

  // Bộ đề (dùng chung với Luyện tập, Thi thử, Ôn câu sai): thống kê chỉ tính các câu và lần thi của bộ đang chọn.
  const [qset, setQset] = useQuestionSet(cert.code);
  const pool = useMemo(() => filterBySet(questions, qset), [questions, qset]);
  const s = useMemo(() => {
    if (!data) return null;
    const ids = new Set(pool.map((q) => q.id));
    const exams = qset === "all" ? data.exams : data.exams.filter((e) => e.set === qset);
    return computeStats(cert, pool, data.attempts, exams, data.review.filter((r) => ids.has(r.qid)));
  }, [data, cert, pool, qset]);
  const now = useNow();
  const act = useMemo(() => {
    if (!data) return null;
    const ids = new Set(pool.map((q) => q.id));
    return activity(data.attempts.filter((a) => ids.has(a.qid)), now);
  }, [data, pool, now]);
  if (!s || !act) return <p className="m-0 py-12 text-center text-sm text-muted-foreground">Đang tải…</p>;

  const setBar = (
    <div className="flex flex-col gap-2">
      <div className="grid gap-2 *:min-w-0 sm:grid-cols-2">
        <SetPicker cert={cert.code} questions={questions} value={qset} onChange={setQset} />
      </div>
      <SetNote value={qset} />
    </div>
  );

  if (!s.hasData) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={`Thống kê ${cert.code}`}
          description="Tỷ lệ đúng theo domain, kỹ năng và kiểu bẫy, tính từ các câu bạn đã làm."
          when="mỗi tuần một lần, để biết domain nào còn yếu và kiểu bẫy hay mắc."
        />
        {setBar}
        <LoginNudge />
        <Card>
          <CardHeader>
            <CardTitle>Chưa có dữ liệu để thống kê</CardTitle>
            <CardDescription>
              Thống kê được tính từ các câu bạn đã trả lời ở Luyện tập, Thi thử và Ôn câu sai trên máy này. Làm vài câu
              hoặc một đề thi thử, rồi quay lại đây để xem tỷ lệ đúng theo domain, kiểu bẫy hay mắc và mức sẵn sàng đi thi.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href={`/practice/${slug}`}>Bắt đầu luyện tập</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/exam/${slug}`}>Làm đề thi thử</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const accuracy = s.answered ? s.domains.reduce((n, d) => n + d.correct, 0) / s.answered : 0;
  const domainData = s.domains.map((d) => ({ name: d.name, percent: d.percent ?? 0, answered: d.answered }));
  const trapData = s.traps.slice(0, 5).map((t) => ({ name: trapName(t.tag), count: t.count }));
  const examData = s.exams.map((e, i) => ({ n: `Lần ${i + 1}`, percent: e.percent, detail: `${e.correct}/${e.total} câu, ${fmtDate(e.at)}` }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <PageHeader
          title={`Thống kê ${cert.code}`}
          description={`${s.totalAttempts} lượt trả lời · ${s.answered}/${s.totalQuestions} câu đã làm · ${s.exams.length} lần thi thử`}
          when="mỗi tuần một lần, để biết domain nào còn yếu và kiểu bẫy hay mắc."
        />
        {setBar}
        <LoginNudge />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Câu đã làm" value={`${s.answered}`} caption={`trên ${s.totalQuestions} câu trong bộ đề`} />
        <StatCard label="Tỷ lệ đúng" value={pct(accuracy)} caption="lần trả lời gần nhất mỗi câu" />
        <StatCard label="Chuỗi ngày học" value={`${act.streak} ngày`} caption="liên tiếp tới hôm nay" />
        <StatCard label="Mức sẵn sàng" value={`${s.readiness.score}/100`} caption={s.readiness.level.label} />
      </div>

      <Readiness s={s} />
      <Suggestions s={s} slug={slug} />

      <section className="flex flex-col gap-3">
        <SectionTitle>Tỷ lệ đúng theo domain</SectionTitle>
        <Card size="sm">
          <CardContent>
            <ChartContainer config={CHART} className="aspect-auto w-full" style={{ height: domainData.length * 44 + 32 }}>
              <BarChart data={domainData} layout="vertical" margin={{ left: 0, right: 40 }}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" width={150} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <ReferenceLine x={70} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideIndicator formatter={(v, _n, item) => `${v}% đúng (${item.payload.answered} câu đã làm)`} />}
                />
                <Bar dataKey="percent" fill="var(--color-percent)" radius={4} barSize={20}>
                  <LabelList dataKey="percent" position="right" className="fill-foreground" fontSize={12} formatter={(v) => `${v}%`} />
                </Bar>
              </BarChart>
            </ChartContainer>
            <p className="m-0 mt-2 text-xs text-muted-foreground">Đường đứt nét: mốc đạt tham khảo 70%.</p>
          </CardContent>
        </Card>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {s.domains.map((d) => {
            const weak = s.weakest?.id === d.id;
            return (
              <li
                key={d.id}
                className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border bg-card px-4 py-3 text-sm", weak && "border-primary")}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-2 font-medium">
                    {d.name}
                    {weak && <Badge>Yếu nhất</Badge>}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {d.answered}/{d.total} câu đã làm{d.answered ? `, ${d.correct} câu đúng ở lần gần nhất` : ""}
                  </span>
                </span>
                {d.percent === null ? (
                  <Badge variant="outline">chưa làm</Badge>
                ) : (
                  <Badge variant={d.percent >= 70 ? "success" : "destructive"} className="tabular-nums">
                    {d.percent}%
                  </Badge>
                )}
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/practice/${slug}?domain=${d.id}`}>
                    Luyện domain này
                    <ChevronRight data-icon="inline-end" aria-hidden />
                  </Link>
                </Button>
              </li>
            );
          })}
        </ul>
        {s.weakest && s.weakest.answered < MIN_DOMAIN_ANSWERS && (
          <p className="m-0 text-xs text-muted-foreground">
            Chưa domain nào có từ {MIN_DOMAIN_ANSWERS} câu trở lên nên &quot;yếu nhất&quot; mới là tạm tính.
          </p>
        )}
      </section>

      <SkillSection s={s} cert={cert} slug={slug} />

      <section className="flex flex-col gap-3">
        <SectionTitle>Số câu làm mỗi ngày</SectionTitle>
        <Card size="sm">
          <CardContent>
            <ChartContainer config={CHART} className="aspect-auto h-48 w-full">
              <BarChart data={act.perDay} margin={{ top: 16 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} interval="preserveStartEnd" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator formatter={(v) => `${v} câu`} />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={4} />
              </BarChart>
            </ChartContainer>
            <p className="m-0 mt-2 text-xs text-muted-foreground">{ACTIVITY_DAYS} ngày gần nhất, tính cả Luyện tập, Thi thử và Ôn câu sai.</p>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Kiểu bẫy hay mắc</SectionTitle>
        {trapData.length === 0 ? (
          <p className="m-0 text-sm text-muted-foreground">Hiện không có câu nào còn sai ở lần trả lời gần nhất.</p>
        ) : (
          <Card size="sm">
            <CardContent>
              <ChartContainer config={CHART} className="aspect-auto w-full" style={{ height: trapData.length * 44 + 8 }}>
                <BarChart data={trapData} layout="vertical" margin={{ left: 0, right: 40 }}>
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={200} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator formatter={(v) => `${v} câu còn sai`} />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={4} barSize={20}>
                    <LabelList dataKey="count" position="right" className="fill-foreground" fontSize={12} />
                  </Bar>
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Điểm thi thử qua các lần</SectionTitle>
        {s.exams.length === 0 ? (
          <p className="m-0 text-sm text-muted-foreground">
            Chưa có lần thi thử nào.{" "}
            <Link href={`/exam/${slug}`} className={link}>
              Làm một đề
            </Link>{" "}
            để xem xu hướng điểm.
          </p>
        ) : (
          <>
            <Card size="sm">
              <CardContent>
                <ChartContainer config={CHART} className="aspect-auto h-56 w-full">
                  <LineChart data={examData} margin={{ top: 16, right: 16 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="n" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} width={40} />
                    <ReferenceLine y={s.readiness.passMark} stroke="var(--muted-foreground)" strokeDasharray="4 4" />
                    <ChartTooltip
                      content={<ChartTooltipContent hideIndicator formatter={(v, _n, item) => `${v}% (${item.payload.detail})`} />}
                    />
                    <Line
                      dataKey="percent"
                      type="linear"
                      stroke="var(--color-percent)"
                      strokeWidth={2}
                      dot={{ r: 4, fill: "var(--color-percent)", strokeWidth: 2, stroke: "var(--card)" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ChartContainer>
                <p className="m-0 mt-2 text-xs text-muted-foreground">
                  Đường đứt nét: mốc đạt tham khảo {s.readiness.passMark}%.
                </p>
              </CardContent>
            </Card>
            <div className="overflow-x-auto rounded-2xl border">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">Bảng điểm các lần thi thử</caption>
                <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 font-medium">Lần</th>
                    <th className="px-4 py-2 font-medium">Ngày</th>
                    <th className="px-4 py-2 font-medium">Đề</th>
                    <th className="px-4 py-2 text-right font-medium">Đúng</th>
                    <th className="px-4 py-2 text-right font-medium">Điểm</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {[...s.exams].reverse().map((e, i) => (
                    <tr key={e.at} className="border-t">
                      <td className="px-4 py-2">{s.exams.length - i}</td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        {new Date(e.at).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" })}
                      </td>
                      <td className="px-4 py-2">
                        {PRESET_LABELS[e.preset] ?? e.preset}
                        {qset === "all" && <span className="text-xs text-muted-foreground"> · {setName(e.set)}</span>}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {e.correct}/{e.total}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <Badge variant={e.percent >= s.readiness.passMark ? "success" : "destructive"}>{e.percent}%</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle>Tiến độ ôn câu sai</SectionTitle>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STAGES.map((d, i) => (
            <StatCard key={d} label={`Mốc ${d} ngày`} value={s.review.byStage[i]} />
          ))}
          <StatCard label="Đã thuộc" value={s.review.mastered} />
        </div>
        {s.review.due.length > 0 ? (
          <Button className="self-start" asChild>
            <Link href={`/review/${slug}`}>
              Ôn ngay {s.review.due.length} câu đến hạn
              <ChevronRight data-icon="inline-end" aria-hidden />
            </Link>
          </Button>
        ) : (
          <p className="m-0 text-sm text-muted-foreground">
            Không có câu đến hạn hôm nay{s.review.nextDue ? `; lần ôn tiếp theo ${fmtDate(s.review.nextDue)}` : ""}.
          </p>
        )}
      </section>

      <HowItWorks title="Cách tính các số liệu">
        <ul>
          <li>Mỗi câu chỉ tính lần trả lời gần nhất (ở bất kỳ chế độ nào), để phản ánh mức nắm bài hiện tại.</li>
          <li>Domain yếu nhất: tỷ lệ đúng thấp nhất trong các domain đã làm từ {MIN_DOMAIN_ANSWERS} câu trở lên.</li>
          <li>Kiểu bẫy: đếm theo các câu mà lần gần nhất vẫn sai.</li>
          <li>Chuỗi ngày học: số ngày liên tiếp có trả lời ít nhất một câu, tính tới hôm nay (hoặc hôm qua nếu hôm nay chưa học).</li>
          <li>Dữ liệu lấy từ trình duyệt trên máy này; đăng nhập để gộp tiến độ giữa các máy.</li>
        </ul>
      </HowItWorks>
    </div>
  );
}

function Readiness({ s }: { s: StatsData }) {
  const r = s.readiness;
  const rows = [
    { label: `Điểm thi thử trung bình (${r.recentCount || 0}/${RECENT_EXAMS} lần gần nhất)`, value: r.parts.exam, w: r.weights.exam },
    { label: "Độ chính xác hiện tại (theo tỷ trọng domain)", value: r.parts.accuracy, w: r.weights.accuracy },
    { label: `Độ phủ ngân hàng câu hỏi (${s.answered}/${s.totalQuestions} câu)`, value: r.parts.coverage, w: r.weights.coverage },
  ].filter((x) => x.w > 0);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-4xl font-semibold tracking-tight tabular-nums">
            {r.score}
            <span className="text-base font-normal text-muted-foreground">/100</span>
          </span>
          <Badge variant={r.level.tone === "ok" ? "success" : r.level.tone === "bad" ? "destructive" : "secondary"}>{r.level.label}</Badge>
        </CardTitle>
        <CardDescription>
          Mức sẵn sàng là chỉ số tham khảo để tự theo dõi, không phải dự đoán điểm thi thật.
          {r.parts.exam === null && " Chưa có bài thi thử nên đây là tạm tính."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">Cách tính mức sẵn sàng</caption>
          <tbody className="tabular-nums">
            {rows.map((x) => (
              <tr key={x.label} className="border-b">
                <td className="py-2 pr-3">{x.label}</td>
                <td className="py-2 text-right whitespace-nowrap">{x.value === null ? "chưa có" : pct(x.value)}</td>
                <td className="py-2 pl-3 text-right whitespace-nowrap text-muted-foreground">× {pct(x.w)}</td>
                <td className="py-2 pl-3 text-right whitespace-nowrap">= {x.value === null ? 0 : Math.round(x.value * x.w * 100)}</td>
              </tr>
            ))}
            <tr className="font-medium">
              <td colSpan={3} className="py-2">
                Tổng (làm tròn)
              </td>
              <td className="py-2 text-right">{r.score}</td>
            </tr>
          </tbody>
        </table>
        <p className="m-0 text-xs text-muted-foreground">
          Thang: dưới 50 chưa sẵn sàng · 50 đến 69 đang tiến bộ · 70 đến 84 gần sẵn sàng · từ 85 sẵn sàng. Mốc đạt tham khảo
          của thi thử là {r.passMark}%.
        </p>
      </CardContent>
    </Card>
  );
}

function Suggestions({ s, slug }: { s: StatsData; slug: string }) {
  const now = useNow();
  const items: { text: string; href: string; cta: string }[] = [];
  if (s.review.due.length > 0)
    items.push({ text: `${s.review.due.length} câu sai đã đến hạn ôn hôm nay.`, href: `/review/${slug}`, cta: "Ôn câu sai" });
  if (s.weakest && s.weakest.percent !== null && s.weakest.percent < 85)
    items.push({
      text: `Domain yếu nhất: ${s.weakest.name} (${s.weakest.percent}% đúng).`,
      href: `/practice/${slug}?domain=${s.weakest.id}`,
      cta: "Luyện domain này",
    });
  const untouched = s.domains.filter((d) => d.answered === 0);
  if (untouched.length)
    items.push({
      text: `Còn ${untouched.length} domain chưa làm câu nào, ví dụ ${untouched[0].name}.`,
      href: `/practice/${slug}?domain=${untouched[0].id}`,
      cta: "Làm thử",
    });
  const lastExam = s.exams.at(-1);
  if (!lastExam || now - lastExam.at > 7 * 86_400_000)
    items.push({
      text: lastExam ? "Đã hơn 7 ngày chưa thi thử." : "Chưa có lần thi thử nào; điểm thi thử chiếm 50% mức sẵn sàng.",
      href: `/exam/${slug}`,
      cta: "Làm đề thi thử",
    });
  if (s.traps[0]) items.push({ text: `Bẫy hay mắc nhất: ${trapName(s.traps[0].tag)}. Đọc lại mẹo nhớ ở các câu này khi ôn.`, href: `/review/${slug}`, cta: "Xem câu sai" });

  if (!items.length) return null;
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Nên ôn gì tiếp</SectionTitle>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {items.slice(0, 4).map((x) => (
          <li key={x.text} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-3 text-sm">
            <span>{x.text}</span>
            <Button variant="outline" size="sm" asChild>
              <Link href={x.href}>
                {x.cta}
                <ChevronRight data-icon="inline-end" aria-hidden />
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Tỷ lệ đúng theo các kỹ năng của exam guide, nhóm theo domain; mỗi kỹ năng có nút luyện riêng. */
function SkillSection({ s, cert, slug }: { s: StatsData; cert: Cert; slug: string }) {
  if (!s.skills.length) return null;
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>Tỷ lệ đúng theo kỹ năng</SectionTitle>
      <p className="m-0 text-xs text-muted-foreground">
        Exam guide chia {cert.domains.length} domain thành {s.skills.length} kỹ năng. Kỹ năng dưới 70% là chỗ nên luyện thêm, kể cả khi cả domain đã đạt.
      </p>
      {cert.domains.map((d, i) => {
        const rows = s.skills.filter((k) => k.domain === d.id);
        if (!rows.length) return null;
        return (
          <div key={d.id} className="flex flex-col gap-2">
            <p className="m-0 text-xs text-muted-foreground">
              Domain {i + 1}: {d.name.vi}
            </p>
            <ul className="m-0 list-none divide-y rounded-2xl border bg-card p-0">
              {rows.map((k) => (
                <li key={k.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm">
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-medium">{k.vi}</span>
                    <span className="text-xs text-muted-foreground">
                      <span lang="en">{k.en}</span>
                      <span className="tabular-nums"> · {k.answered}/{k.total} câu đã làm</span>
                    </span>
                  </span>
                  {k.percent === null ? (
                    <Badge variant="outline">chưa làm</Badge>
                  ) : (
                    <Badge variant={k.percent >= 70 ? "success" : "destructive"} className="tabular-nums">
                      {k.percent}%
                    </Badge>
                  )}
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/practice/${slug}?skill=${k.id}`}>
                      Luyện
                      <ChevronRight data-icon="inline-end" aria-hidden />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
