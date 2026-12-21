"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CircleCheck } from "lucide-react";
import { readJSON, writeJSON } from "@/lib/kv.ts";
import { useHydrated, useStoredValue } from "@/lib/storage.ts";
import type { Lesson } from "@/data/lessons/types.ts";
import { cn } from "@/lib/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { SectionTitle } from "./PageHeader.tsx";

const KEY = "lessons:read";
const NONE: string[] = [];

/** Các bài đã đọc; null khi chưa đọc được localStorage (server, lúc hydrate). */
function useReadSet() {
  const hydrated = useHydrated();
  const stored = useStoredValue(KEY, NONE);
  const read = useMemo(() => (hydrated ? new Set(stored) : null), [hydrated, stored]);
  const toggle = (slug: string) => {
    const s = new Set(readJSON<string[]>(KEY, []));
    if (s.has(slug)) s.delete(slug);
    else s.add(slug);
    writeJSON(KEY, [...s]);
  };
  return { read, toggle };
}

/** Nút đánh dấu đã đọc ở cuối bài (lưu trên máy). */
export function ReadToggle({ slug }: { slug: string }) {
  const { read, toggle } = useReadSet();
  const done = read?.has(slug) ?? false;
  return (
    <Button size="lg" variant="outline" onClick={() => toggle(slug)} aria-pressed={done}>
      {done && <CircleCheck data-icon="inline-start" className="text-success" aria-hidden />}
      {done ? "Đã đọc (bấm để bỏ đánh dấu)" : "Đánh dấu đã đọc"}
    </Button>
  );
}

/** Mục lục bài học theo domain, có dấu đã đọc. */
export function LessonIndex({
  cert,
  groups,
}: {
  cert: string;
  groups: { id: string; name: string; lessons: (Pick<Lesson, "slug" | "title" | "summary"> & { minutes: number; questions: number })[] }[];
}) {
  const { read } = useReadSet();
  const total = groups.reduce((s, g) => s + g.lessons.length, 0);
  const done = read ? groups.flatMap((g) => g.lessons).filter((l) => read.has(l.slug)).length : 0;
  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="m-0 text-xs text-muted-foreground tabular-nums">
          {total} bài · đã đọc {done}/{total}
        </p>
        <Progress value={total ? (done / total) * 100 : 0} aria-label="Số bài đã đọc" />
      </div>
      {groups.map((g) => (
        <section key={g.id} className="flex flex-col gap-3">
          <SectionTitle>{g.name}</SectionTitle>
          <ul className="m-0 grid list-none gap-3 p-0">
            {g.lessons.map((l) => {
              const isRead = read?.has(l.slug);
              return (
                <li key={l.slug}>
                  <Link
                    href={`/lessons/${cert}/${l.slug}`}
                    className={cn(
                      "flex flex-col gap-1 rounded-2xl border bg-card p-4 text-sm no-underline outline-none transition-colors hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
                    )}
                  >
                    <span className="flex items-center gap-2 text-base font-medium text-foreground">
                      {isRead && <CircleCheck className="size-4 shrink-0 text-success" aria-label="Đã đọc" />}
                      {l.title}
                    </span>
                    <span className="text-muted-foreground">{l.summary}</span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {l.minutes} phút đọc · {l.questions} câu luyện tập
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
