"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronRight, Flame, RotateCcw, Timer } from "lucide-react";
import { DAILY_QUESTIONS, type Plan, type PlanSettings } from "@/lib/plan.ts";
import { setPlanTrail } from "@/lib/planTrail.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Progress } from "@/components/ui/progress.tsx";

const PHASE_TITLE = { 1: "Nền tảng", 2: "Luyện sâu", 3: "Thi thử", 4: "Nước rút" } as const;

export interface SideTask {
  key: string;
  icon: LucideIcon;
  label: string;
  href: string;
}

/** Việc phụ của hôm nay theo thứ tự ưu tiên. */
export function sideTasks(slug: string, opts: { examRunning?: string; reviewDue: number }): SideTask[] {
  const out: SideTask[] = [];
  if (opts.examRunning) out.push({ key: "exam", icon: Timer, label: opts.examRunning, href: `/exam/${slug}` });
  if (opts.reviewDue) out.push({ key: "review", icon: RotateCcw, label: `Ôn ${opts.reviewDue} câu sai đến hạn`, href: `/review/${slug}` });
  return out;
}

/** Đầu Trang chủ khi đã có lộ trình: chặng đang làm, một việc chính, mục tiêu ngày, chuỗi ngày học, việc phụ. */
export function TodayCard({
  slug,
  plan,
  settings,
  activity,
  side,
}: {
  slug: string;
  plan: Plan;
  settings: PlanSettings;
  activity: { todayCount: number; streak: number };
  side: SideTask[];
}) {
  const goal = DAILY_QUESTIONS[settings.minutes];
  const reached = activity.todayCount >= goal;
  const stepNo = plan.current ? plan.steps.findIndex((s) => s.id === plan.current!.id) + 1 : 0;

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <CardTitle>Hôm nay</CardTitle>
          <CardDescription className="tabular-nums">
            {plan.current
              ? `Giai đoạn ${plan.current.phase} · ${PHASE_TITLE[plan.current.phase]}${
                  plan.current.phase === 1 ? ` · Chặng ${stepNo}/${plan.phases[0].steps.length}` : ""
                }`
              : "Bạn đã xong lộ trình. Giữ nhịp bằng ôn câu sai và thi thử."}
          </CardDescription>
        </div>
        {activity.streak > 0 && (
          <Badge variant="outline" className="tabular-nums">
            <Flame aria-hidden />
            {activity.streak} ngày liên tiếp
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {plan.current && plan.nextTask && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted/50 p-4">
            <div className="flex min-w-0 flex-col gap-0.5 text-sm">
              <span className="text-xs text-muted-foreground">{plan.current.title}</span>
              <span className="font-medium">{plan.nextTask.label}</span>
              <span className="text-muted-foreground tabular-nums">{plan.nextTask.detail}</span>
            </div>
            <Button asChild>
              <Link
                href={plan.nextTask.href}
                onClick={() => setPlanTrail({ cert: slug, step: plan.current!.title, task: plan.nextTask!.label })}
              >
                Tiếp tục
                <ChevronRight data-icon="inline-end" aria-hidden />
              </Link>
            </Button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>Mục tiêu hôm nay</span>
            <span>
              {Math.min(activity.todayCount, goal)}/{goal} câu{reached ? ", đã đạt" : ""}
            </span>
          </div>
          <Progress value={Math.min(100, (activity.todayCount / goal) * 100)} aria-label="Mục tiêu số câu hôm nay" />
        </div>

        {side.length > 0 && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {side.map((t) => (
              <li key={t.key}>
                <Link
                  href={t.href}
                  className="flex items-center gap-3 rounded-xl border p-3 text-sm no-underline outline-none transition-colors hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
                >
                  <t.icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="min-w-0 flex-1 text-foreground">{t.label}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/roadmap/${slug}`}>
            Xem lộ trình
            <ChevronRight data-icon="inline-end" aria-hidden />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
