"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { statusOf, type LastResult, type QuestionStatus } from "@/lib/practice.ts";
import { cn } from "@/lib/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";

/** Đúng một đề gốc (70 câu) và chia hết cho 7 cột nên không có hàng lẻ giữa danh sách. */
const GROUP = 70;

type Filter = "all" | QuestionStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "todo", label: "Chưa làm" },
  { value: "wrong", label: "Sai" },
  { value: "correct", label: "Đúng" },
];

const RESULT_CELL: Record<QuestionStatus, string> = {
  todo: "border-border bg-background text-foreground hover:bg-muted",
  correct: "border-success bg-success/10 text-success hover:bg-success/20",
  wrong: "border-destructive bg-destructive/10 text-destructive hover:bg-destructive/20",
};
const DONE_CELL = "border-transparent bg-muted text-muted-foreground hover:bg-muted/70";

/**
 * Bảng câu hỏi của Luyện tập: bộ lọc, tiến độ, lưới số câu. Hiện cố định bên phải từ lg, trong Sheet dưới lg.
 * Bảng luôn nằm trong tầm mắt nên lưới "Tất cả" chỉ phân biệt đã làm / chưa làm, không lộ đúng sai của câu sắp làm;
 * đúng sai chỉ hiện khi người học tự chọn bộ lọc Sai hoặc Đúng.
 */
export function PracticePanel({
  ids,
  index,
  last,
  onPick,
  onReset,
  children,
}: {
  ids: string[];
  index: number;
  last: Map<string, LastResult>;
  onPick: (index: number) => void;
  /** Bấm "Làm lại từ đầu" (nơi gọi hỏi xác nhận). */
  onReset: () => void;
  /** Các ô chọn bộ đề, domain, ngôn ngữ (khi chúng không nằm sẵn ở thanh trên). */
  children?: React.ReactNode;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const currentRef = useRef<HTMLButtonElement>(null);
  const statuses = useMemo(() => ids.map((id) => statusOf(last, id)), [ids, last]);
  const counts = useMemo(() => {
    const c = { todo: 0, correct: 0, wrong: 0 };
    for (const s of statuses) c[s]++;
    return c;
  }, [statuses]);
  const done = counts.correct + counts.wrong;

  // Câu chưa làm tiếp theo: tính từ sau câu đang xem, hết danh sách thì quay lại đầu.
  const nextTodo = useMemo(() => {
    for (let k = 1; k <= ids.length; k++) {
      const i = (index + k) % ids.length;
      if (statuses[i] === "todo") return i;
    }
    return -1;
  }, [ids.length, index, statuses]);

  const [goto, setGoto] = useState("");
  const gotoNumber = Number(goto);
  const gotoValid = Number.isInteger(gotoNumber) && gotoNumber >= 1 && gotoNumber <= ids.length;

  const groups = useMemo(() => {
    const out: { from: number; to: number; items: number[] }[] = [];
    for (let from = 0; from < ids.length; from += GROUP) {
      const to = Math.min(from + GROUP, ids.length);
      const items: number[] = [];
      for (let i = from; i < to; i++) if (filter === "all" || statuses[i] === filter) items.push(i);
      if (items.length) out.push({ from, to, items });
    }
    return out;
  }, [ids.length, statuses, filter]);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: "nearest" });
  }, [index, filter]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {children && <div className="flex flex-col gap-2 border-b p-4">{children}</div>}

      <div className="flex flex-col gap-3 px-4 pt-4 pb-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="m-0 text-sm font-medium">Danh sách câu</h2>
          <span className="text-xs text-muted-foreground tabular-nums">
            Đã làm {done}/{ids.length}
          </span>
        </div>
        <Progress value={ids.length ? (done / ids.length) * 100 : 0} aria-label="Số câu đã làm trong bộ lọc" />
        <p className="m-0 text-xs text-muted-foreground tabular-nums">
          Đúng {counts.correct}, sai {counts.wrong}, chưa làm {counts.todo}
        </p>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          size="sm"
          value={filter}
          onValueChange={(v) => v && setFilter(v as Filter)}
          aria-label="Lọc danh sách câu"
          className="w-full"
        >
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f.value} value={f.value} className="grow">
              {f.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!gotoValid) return;
            setGoto("");
            onPick(gotoNumber - 1);
          }}
        >
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            max={ids.length}
            placeholder={`Tới câu số (1 đến ${ids.length})`}
            aria-label="Tới câu số"
            value={goto}
            onChange={(e) => setGoto(e.target.value)}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="outline" disabled={!gotoValid}>
            Tới câu
          </Button>
        </form>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-1 pb-4">
        {groups.length === 0 && (
          <p className="m-0 py-8 text-center text-sm text-muted-foreground">Không có câu nào ở mục này.</p>
        )}
        {groups.map((g) => (
          <section key={g.from} aria-label={`Câu ${g.from + 1} đến ${g.to}`} className="flex flex-col gap-2">
            {ids.length > GROUP && (
              <h3 className="m-0 text-xs font-medium text-muted-foreground tabular-nums">
                {g.from + 1} đến {g.to}
              </h3>
            )}
            <div className="grid grid-cols-7 gap-2">
              {g.items.map((i) => {
                const s = statuses[i];
                const current = i === index;
                return (
                  <button
                    key={i}
                    ref={current ? currentRef : undefined}
                    type="button"
                    onClick={() => onPick(i)}
                    aria-current={current ? "step" : undefined}
                    aria-label={`Câu ${i + 1}, ${s === "todo" ? "chưa làm" : "đã làm"}${current ? ", đang xem" : ""}`}
                    className={cn(
                      "flex h-8 scroll-my-2 items-center justify-center rounded-lg border text-xs font-medium tabular-nums transition-colors outline-none",
                      "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
                      filter === "all" && s !== "todo" ? DONE_CELL : RESULT_CELL[s],
                      current && "ring-2 ring-foreground focus-visible:ring-foreground",
                    )}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {done > 0 && (
        <div className="flex flex-col gap-2 border-t p-4">
          {nextTodo >= 0 && (
            <Button variant="outline" className="w-full" onClick={() => onPick(nextTodo)}>
              Tới câu chưa làm tiếp theo (câu {nextTodo + 1})
            </Button>
          )}
          <Button variant={nextTodo < 0 ? "outline" : "ghost"} className="w-full" onClick={onReset}>
            <RotateCcw data-icon="inline-start" aria-hidden />
            Làm lại từ đầu
          </Button>
        </div>
      )}
    </div>
  );
}
