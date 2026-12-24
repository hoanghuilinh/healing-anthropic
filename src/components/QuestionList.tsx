"use client";

import { useMemo, useRef, useState } from "react";
import { Grid3x3, RotateCcw } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile.ts";
import { statusOf, type LastResult, type QuestionStatus } from "@/lib/practice.ts";
import { cn } from "@/lib/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";

const GROUP = 50;

type Filter = "all" | QuestionStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "todo", label: "Chưa làm" },
  { value: "wrong", label: "Sai" },
  { value: "correct", label: "Đúng" },
];

const STATUS_TEXT: Record<QuestionStatus, string> = { todo: "chưa làm", correct: "đúng", wrong: "sai" };

const CELL: Record<QuestionStatus, string> = {
  todo: "border-border bg-card text-foreground hover:bg-muted",
  correct: "border-success bg-success/10 text-success hover:bg-success/20",
  wrong: "border-destructive bg-destructive/10 text-destructive hover:bg-destructive/20",
};

/**
 * Danh sách câu của bộ lọc đang luyện: lưới ô số theo trạng thái (chưa làm, đúng, sai), lọc, nhảy tới câu số,
 * tới câu chưa làm tiếp theo. Mở trong Sheet (bên phải từ lg, từ dưới lên dưới lg).
 */
export function QuestionList({
  ids,
  index,
  last,
  onPick,
  onReset,
  size = "sm",
}: {
  ids: string[];
  index: number;
  last: Map<string, LastResult>;
  onPick: (index: number) => void;
  /** Bấm "Làm lại từ đầu" (nơi gọi hỏi xác nhận). */
  onReset: () => void;
  /** `default` khi nút nằm chung hàng với các ô chọn (cùng chiều cao). */
  size?: "sm" | "default";
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [goto, setGoto] = useState("");
  const currentRef = useRef<HTMLButtonElement>(null);

  const statuses = useMemo(() => ids.map((id) => statusOf(last, id)), [ids, last]);
  const counts = useMemo(() => {
    const c = { todo: 0, correct: 0, wrong: 0 };
    for (const s of statuses) c[s]++;
    return c;
  }, [statuses]);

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

  // Câu chưa làm tiếp theo: tính từ sau câu đang xem, hết danh sách thì quay lại đầu.
  const nextTodo = useMemo(() => {
    for (let k = 1; k <= ids.length; k++) {
      const i = (index + k) % ids.length;
      if (statuses[i] === "todo") return i;
    }
    return -1;
  }, [ids.length, index, statuses]);

  const pick = (i: number) => {
    setOpen(false);
    onPick(i);
  };

  const gotoNumber = Number(goto);
  const gotoValid = Number.isInteger(gotoNumber) && gotoNumber >= 1 && gotoNumber <= ids.length;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size={size} className="tabular-nums" aria-label={`Câu ${index + 1} trên ${ids.length}, mở danh sách câu`}>
          <Grid3x3 data-icon="inline-start" aria-hidden />
          Câu {index + 1}/{ids.length}
        </Button>
      </SheetTrigger>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="gap-0 data-[side=bottom]:h-5/6 data-[side=bottom]:rounded-t-2xl"
        onOpenAutoFocus={(e) => {
          // Focus và cuộn tới ô câu đang xem thay vì ô đầu tiên.
          if (!currentRef.current) return;
          e.preventDefault();
          currentRef.current.focus();
          currentRef.current.scrollIntoView({ block: "center" });
        }}
      >
        <SheetHeader className="gap-3 pb-4">
          <div className="flex flex-col gap-1.5">
            <SheetTitle>Danh sách câu</SheetTitle>
            <SheetDescription className="tabular-nums">
              Đã làm {counts.correct + counts.wrong}/{ids.length} câu. Bấm một ô để tới câu đó.
            </SheetDescription>
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-muted-foreground tabular-nums">
            <Legend className={CELL.todo}>Chưa làm {counts.todo}</Legend>
            <Legend className={CELL.correct}>Đúng {counts.correct}</Legend>
            <Legend className={CELL.wrong}>Sai {counts.wrong}</Legend>
          </ul>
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
              if (gotoValid) pick(gotoNumber - 1);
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
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto border-t px-6 py-4">
          {groups.length === 0 && (
            <p className="m-0 py-8 text-center text-sm text-muted-foreground">Không có câu nào ở mục này.</p>
          )}
          {groups.map((g) => (
            <section key={g.from} aria-label={`Câu ${g.from + 1} đến ${g.to}`} className="flex flex-col gap-2">
              <h3 className="m-0 text-xs font-medium text-muted-foreground tabular-nums">
                {g.from + 1} đến {g.to}
              </h3>
              <div className="grid grid-cols-8 gap-2 sm:grid-cols-10 lg:grid-cols-8">
                {g.items.map((i) => {
                  const s = statuses[i];
                  const current = i === index;
                  return (
                    <button
                      key={i}
                      ref={current ? currentRef : undefined}
                      type="button"
                      onClick={() => pick(i)}
                      aria-current={current ? "step" : undefined}
                      aria-label={`Câu ${i + 1}, ${STATUS_TEXT[s]}${current ? ", đang xem" : ""}`}
                      className={cn(
                        "flex h-8 items-center justify-center rounded-lg border text-xs font-medium tabular-nums transition-colors outline-none",
                        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30",
                        CELL[s],
                        current && "ring-2 ring-foreground ring-offset-2 ring-offset-popover focus-visible:ring-foreground",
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

        <SheetFooter className="border-t pt-4">
          {nextTodo >= 0 && (
            <Button onClick={() => pick(nextTodo)}>Tới câu chưa làm tiếp theo (câu {nextTodo + 1})</Button>
          )}
          {counts.todo < ids.length && (
            <Button
              variant={nextTodo < 0 ? "default" : "outline"}
              onClick={() => {
                setOpen(false);
                onReset();
              }}
            >
              <RotateCcw data-icon="inline-start" aria-hidden />
              Làm lại từ đầu
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5">
      <span aria-hidden className={cn("size-3 rounded-sm border", className)} />
      {children}
    </li>
  );
}
