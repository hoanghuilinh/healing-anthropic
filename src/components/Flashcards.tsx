"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookA, ChevronLeft, ChevronRight, Grid3x3, Shuffle } from "lucide-react";
import { EXTENDED_LABEL, type GlossaryTerm } from "@/data/glossary.ts";
import { readJSON, writeJSON } from "@/lib/kv.ts";
import { useStoredState } from "@/lib/storage.ts";
import { SORTED_TERMS, WEAK_FILTER } from "@/lib/terms.ts";
import type { Cert } from "@/lib/types.ts";
import { cn } from "@/lib/utils.ts";
import { useIsMobile } from "@/hooks/use-mobile.ts";
import { Button } from "@/components/ui/button.tsx";
import { Progress } from "@/components/ui/progress.tsx";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.tsx";
import { PageHeader } from "./PageHeader.tsx";
import { WeakToggle, useWeakTerms } from "./WeakTerm.tsx";

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-md border bg-muted px-1.5 font-mono text-xs text-muted-foreground" aria-hidden>
      {children}
    </kbd>
  );
}

type Front = "term" | "meaning";
type Order = "default" | "shuffle";
/** Thẻ đang học theo từng bộ lọc: khoá `<thứ tự>:<domain hoặc all>`, giá trị là mã thuật ngữ. */
type Positions = Record<string, string>;

const FRONT_KEY = "cards:front";
const DOMAIN_KEY = "cards:domain";
const ORDER_KEY = "cards:order";
const SHUFFLE_KEY = "cards:shuffle";
const POS_KEY = "cards:pos";
const NO_IDS: string[] = [];
const NO_POS: Positions = {};
const SWIPE_PX = 50;
const FRONTS: { value: Front; label: string; hint: string }[] = [
  { value: "term", label: "Thuật ngữ", hint: "Mặt trước là thuật ngữ tiếng Anh, lật để xem nghĩa" },
  { value: "meaning", label: "Nghĩa", hint: "Mặt trước là nghĩa tiếng Việt, lật để xem thuật ngữ" },
];
const ORDERS: { value: Order; label: string; hint: string }[] = [
  { value: "default", label: "Mặc định", hint: "Thứ tự A–Z, giống trang Thuật ngữ" },
  { value: "shuffle", label: "Xáo thẻ", hint: "Thứ tự ngẫu nhiên, giữ nguyên tới khi bấm Xáo lại" },
];

const posKey = (order: Order, domain: string) => `${order}:${domain || "all"}`;
const asPositions = (v: unknown): Positions => (v && typeof v === "object" && !Array.isArray(v) ? (v as Positions) : NO_POS);

function shuffled(ids: string[]): string[] {
  const out = [...ids];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Flashcard thuật ngữ: vào là học ngay, lọc domain, thứ tự A–Z hoặc xáo, chọn thẻ từ danh sách. Không chấm điểm hay hẹn lịch ôn. */
export function Flashcards({ cert }: { cert: Cert }) {
  const slug = cert.code.toLowerCase();
  const [front, setFront] = useStoredState<Front>(FRONT_KEY, "term");
  const [domain, setDomain] = useStoredState<string>(DOMAIN_KEY, "");
  const [order, setOrder] = useStoredState<Order>(ORDER_KEY, "default");
  const [shuffleIds, setShuffleIds] = useStoredState<string[]>(SHUFFLE_KEY, NO_IDS);
  const [rawPos, setRawPos] = useStoredState<unknown>(POS_KEY, NO_POS);
  const [flipped, setFlipped] = useState(false);
  const cardRef = useRef<HTMLButtonElement>(null);
  const positions = asPositions(rawPos);
  const { ids: weak, toggle: toggleWeak } = useWeakTerms();

  const byId = new Map(SORTED_TERMS.map((t) => [t.id, t]));
  const validDomain = domain === WEAK_FILTER || cert.domains.some((d) => d.id === domain) ? domain : "";
  const inDomain = (t: GlossaryTerm) =>
    !validDomain || (validDomain === WEAK_FILTER ? weak.includes(t.id) : t.domain === validDomain);
  const shuffleOk = Array.isArray(shuffleIds) && shuffleIds.length === SORTED_TERMS.length && shuffleIds.every((id) => byId.has(id));
  const deck =
    order === "shuffle" && shuffleOk ? shuffleIds.map((id) => byId.get(id)!).filter(inDomain) : SORTED_TERMS.filter(inDomain);
  const key = posKey(order, validDomain);
  const found = deck.findIndex((t) => t.id === positions[key]);
  const index = found >= 0 ? found : 0;
  const t = deck[index];
  const total = deck.length;

  const goTo = (i: number) => {
    const next = deck[(i + total) % total];
    if (!next) return;
    setRawPos({ ...positions, [key]: next.id });
    setFlipped(false);
  };
  const go = (delta: number) => goTo(index + delta);

  const changeOrder = (next: Order) => {
    if (next === "shuffle" && !shuffleOk) setShuffleIds(shuffled(SORTED_TERMS.map((x) => x.id)));
    setOrder(next);
    setFlipped(false);
  };
  const reshuffle = () => {
    setShuffleIds(shuffled(SORTED_TERMS.map((x) => x.id)));
    const { [key]: _drop, ...rest } = positions;
    void _drop;
    setRawPos(rest);
    setFlipped(false);
  };

  // Mở từ thẻ Hôm nay (?filter=weak): học riêng các thẻ chưa nắm.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("filter") !== WEAK_FILTER) return;
    writeJSON(DOMAIN_KEY, WEAK_FILTER);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // Mở từ trang Thuật ngữ (?term=<mã>): tới đúng thẻ đó, bỏ lọc domain nếu thẻ nằm ngoài domain đang lọc.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("term");
    const term = id ? SORTED_TERMS.find((x) => x.id === id) : undefined;
    if (!term) return;
    const curDomain = readJSON<string>(DOMAIN_KEY, "");
    const curOrder = readJSON<Order>(ORDER_KEY, "default") === "shuffle" ? "shuffle" : "default";
    const nextDomain = curDomain && curDomain !== term.domain ? "" : curDomain;
    if (nextDomain !== curDomain) writeJSON(DOMAIN_KEY, nextDomain);
    writeJSON(POS_KEY, { ...asPositions(readJSON(POS_KEY, {})), [posKey(curOrder, nextDomain)]: term.id });
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // Phím tắt: Space lật thẻ, mũi tên trái / phải chuyển thẻ. Bỏ qua khi đang ở ô nhập, ô chọn hay nhóm nút tự xử lý phím.
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, [role=group], [role=combobox], [role=listbox], [role=dialog]")) return;
      if (e.key === " ") {
        if (el?.closest("button, a")) return; // nút tự xử lý Space
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        goRef.current(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Vuốt trái / phải trên màn hình cảm ứng để chuyển thẻ; vuốt thì không tính là chạm để lật.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const onTouchStart = (e: React.TouchEvent) => {
    const p = e.touches[0];
    touch.current = { x: p.clientX, y: p.clientY };
    swiped.current = false;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - start.x;
    const dy = p.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      go(dx < 0 ? 1 : -1);
    }
  };

  const domainName = (id: string) => cert.domains.find((d) => d.id === id)?.name.vi ?? id;
  const showTerm = front === "term" ? !flipped : flipped;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Flashcard thuật ngữ ${cert.code}`}
        description={`${SORTED_TERMS.length} thẻ thuật ngữ, cùng thứ tự A–Z với trang Thuật ngữ. Lật thẻ để xem nghĩa và ví dụ.`}
        when="lúc rảnh vài phút, để nhớ tên tính năng và thuật ngữ tiếng Anh trong đề."
      >
        <Button variant="outline" asChild>
          <Link href={`/glossary/${slug}`}>
            <BookA data-icon="inline-start" aria-hidden />
            Bảng thuật ngữ
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-2 *:min-w-0 sm:grid-cols-3">
        <Select
          value={validDomain || "all"}
          onValueChange={(v) => {
            setDomain(v === "all" ? "" : v);
            setFlipped(false);
          }}
        >
          <SelectTrigger className="w-full min-w-0" aria-label="Lọc theo domain">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Tất cả domain ({SORTED_TERMS.length} thẻ)</SelectItem>
              <SelectItem value={WEAK_FILTER}>Chưa nắm ({weak.length})</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Theo domain</SelectLabel>
              {cert.domains.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name.vi} ({SORTED_TERMS.filter((x) => x.domain === d.id).length})
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={front}
          onValueChange={(v) => {
            if (!v) return;
            setFront(v as Front);
            setFlipped(false);
          }}
          aria-label="Mặt trước của thẻ"
          className="w-full"
        >
          {FRONTS.map((f) => (
            <Tooltip key={f.value}>
              <TooltipTrigger asChild>
                <ToggleGroupItem value={f.value} className="grow basis-0">
                  {f.label}
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent side="bottom">{f.hint}</TooltipContent>
            </Tooltip>
          ))}
        </ToggleGroup>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={order}
          onValueChange={(v) => v && changeOrder(v as Order)}
          aria-label="Thứ tự thẻ"
          className="w-full"
        >
          {ORDERS.map((o) => (
            <Tooltip key={o.value}>
              <TooltipTrigger asChild>
                <ToggleGroupItem value={o.value} className="grow basis-0">
                  {o.label}
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent side="bottom">{o.hint}</TooltipContent>
            </Tooltip>
          ))}
        </ToggleGroup>
      </div>

      {!t && validDomain === WEAK_FILTER && (
        <p className="m-0 text-sm text-muted-foreground">
          Chưa có thẻ nào được đánh dấu chưa nắm. Bấm &quot;Chưa nắm&quot; trên thẻ bạn hay quên (ở đây hoặc trang Thuật ngữ) để
          ôn riêng các thẻ đó.
        </p>
      )}
      {t && (
        <>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <CardList deck={deck} index={index} onPick={goTo} focusAfterPick={() => cardRef.current?.focus()} />
              <div className="flex items-center gap-1">
                <WeakToggle active={weak.includes(t.id)} onToggle={() => toggleWeak(t.id)} />
                {order === "shuffle" && (
                  <Button variant="ghost" size="sm" onClick={reshuffle}>
                    <Shuffle data-icon="inline-start" aria-hidden />
                    Xáo lại
                  </Button>
                )}
              </div>
            </div>
            <Progress value={((index + 1) / total) * 100} aria-label="Vị trí thẻ" />
          </div>

          <button
            ref={cardRef}
            type="button"
            onClick={() => {
              if (swiped.current) {
                swiped.current = false;
                return;
              }
              setFlipped((f) => !f);
            }}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            aria-live="polite"
            aria-label={flipped ? "Mặt sau của thẻ, bấm để lật lại" : "Mặt trước của thẻ, bấm để lật"}
            className="relative flex min-h-64 w-full touch-pan-y flex-col items-center justify-center gap-4 rounded-3xl bg-card px-6 pt-10 pb-6 text-center shadow-sm ring-1 ring-foreground/5 outline-none transition-colors hover:bg-muted/30 focus-visible:ring-3 focus-visible:ring-ring/30 dark:ring-foreground/10"
          >
            {(!validDomain || validDomain === WEAK_FILTER || t.extended) && (
              <span className="absolute top-4 right-5 left-5 truncate text-left text-xs text-muted-foreground">
                {[!validDomain || validDomain === WEAK_FILTER ? domainName(t.domain) : null, t.extended ? EXTENDED_LABEL : null]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
            {showTerm ? (
              <span className="text-2xl font-semibold tracking-tight" lang="en">
                {t.term}
              </span>
            ) : (
              <span className="text-lg">{t.vi}</span>
            )}
            {flipped && (
              <span className="flex max-w-prose flex-col gap-1 text-sm">
                <span lang="en">{t.example.en}</span>
                <span className="text-muted-foreground">{t.example.vi}</span>
              </span>
            )}
          </button>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              <Button size="lg" variant="outline" onClick={() => go(-1)} aria-label="Thẻ trước">
                <ChevronLeft data-icon="inline-start" aria-hidden />
                <span className="hidden sm:inline">Thẻ trước</span>
              </Button>
              <Button size="lg" onClick={() => setFlipped((f) => !f)}>
                Lật thẻ
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => go(1)}
                aria-label={index === total - 1 ? "Về thẻ 1" : "Thẻ tiếp"}
              >
                <span className="hidden sm:inline">{index === total - 1 ? "Về thẻ 1" : "Thẻ tiếp"}</span>
                <ChevronRight data-icon="inline-end" aria-hidden />
              </Button>
            </div>
            <p className="m-0 text-center text-xs text-muted-foreground">
              <span className="pointer-coarse:hidden">
                Bấm vào thẻ hoặc nhấn <Kbd>Space</Kbd> để lật thẻ, phím mũi tên trái / phải để chuyển thẻ.
              </span>
              <span className="hidden pointer-coarse:inline">Chạm vào thẻ để lật, vuốt trái / phải để chuyển thẻ.</span>
            </p>
          </div>
        </>
      )}
    </div>
  );
}

/** Nút "Thẻ N/M" mở danh sách thẻ (số thứ tự và tên thuật ngữ) theo thứ tự đang dùng; bấm một dòng để tới thẻ đó. */
function CardList({
  deck,
  index,
  onPick,
  focusAfterPick,
}: {
  deck: GlossaryTerm[];
  index: number;
  onPick: (i: number) => void;
  /** Sau khi chọn thẻ: đưa focus vào thẻ để Space lật thẻ, không mở lại danh sách. */
  focusAfterPick: () => void;
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const currentRef = useRef<HTMLButtonElement>(null);
  const picked = useRef(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="tabular-nums"
          aria-label={`Thẻ ${index + 1} trên ${deck.length}, mở danh sách thẻ`}
        >
          <Grid3x3 data-icon="inline-start" aria-hidden />
          Thẻ {index + 1}/{deck.length}
        </Button>
      </SheetTrigger>
      <SheetContent
        side={isMobile ? "bottom" : "right"}
        className="gap-0 data-[side=bottom]:h-5/6 data-[side=bottom]:rounded-t-2xl"
        onOpenAutoFocus={(e) => {
          if (!currentRef.current) return;
          e.preventDefault();
          currentRef.current.focus();
          currentRef.current.scrollIntoView({ block: "center" });
        }}
        onCloseAutoFocus={(e) => {
          if (!picked.current) return;
          picked.current = false;
          e.preventDefault();
          focusAfterPick();
        }}
      >
        <SheetHeader className="pb-4">
          <SheetTitle>Danh sách thẻ</SheetTitle>
          <SheetDescription className="tabular-nums">
            {deck.length} thẻ theo thứ tự đang học. Bấm một thẻ để tới thẻ đó.
          </SheetDescription>
        </SheetHeader>
        <ol className="m-0 flex min-h-0 flex-1 list-none flex-col gap-1 overflow-y-auto border-t px-4 py-4">
          {deck.map((term, i) => {
            const current = i === index;
            return (
              <li key={term.id}>
                <button
                  ref={current ? currentRef : undefined}
                  type="button"
                  onClick={() => {
                    onPick(i);
                    picked.current = true;
                    setOpen(false);
                  }}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm outline-none transition-colors hover:bg-muted/50",
                    "focus-visible:ring-3 focus-visible:ring-ring/30",
                    current && "bg-primary/5 font-medium ring-1 ring-primary hover:bg-primary/5",
                  )}
                >
                  <span className="w-6 shrink-0 text-right text-xs text-muted-foreground tabular-nums">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate" lang="en">
                    {term.term}
                  </span>
                  {current && <span className="text-xs text-muted-foreground">Đang học</span>}
                </button>
              </li>
            );
          })}
        </ol>
      </SheetContent>
    </Sheet>
  );
}
