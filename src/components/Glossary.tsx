"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ExternalLink, Layers, Search } from "lucide-react";
import { EXTENDED_LABEL, GLOSSARY, type GlossaryTerm } from "@/data/glossary.ts";
import { useStoredState } from "@/lib/storage.ts";
import { SORTED_TERMS, WEAK_FILTER, fold } from "@/lib/terms.ts";
import type { Cert } from "@/lib/types.ts";
import { cn } from "@/lib/utils.ts";
import { Badge } from "@/components/ui/badge.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Card, CardContent } from "@/components/ui/card.tsx";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select.tsx";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.tsx";
import { PageHeader } from "./PageHeader.tsx";
import { Confusables, WeakToggle, useWeakTerms } from "./WeakTerm.tsx";

type View = "compact" | "full";
const VIEW_KEY = "terms:view";
const VIEWS: { value: View; label: string; hint: string }[] = [
  {
    value: "compact",
    label: "Gọn",
    hint: 'Chỉ hiện định nghĩa; bấm "Ví dụ và nguồn" ở từng thẻ khi cần',
  },
  {
    value: "full",
    label: "Chi tiết",
    hint: "Hiện cả ví dụ song ngữ và tài liệu chính thức ở mọi thẻ",
  },
];
/** Số thẻ tối thiểu để hiện chỉ mục A–Z (ít hơn thì cuộn là đủ). */
const INDEX_MIN = 10;

const letterOf = (t: GlossaryTerm) => t.term[0].toUpperCase();
const LETTERS = [...new Set(SORTED_TERMS.map(letterOf))];

/** Tô phần chữ khớp từ khoá tìm kiếm (không phân biệt dấu). */
function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return text;
  // Chữ đã bỏ dấu, kèm vị trí ký tự gốc của từng ký tự để cắt đúng trên chữ có dấu.
  let folded = "";
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const f = fold(text[i]);
    folded += f;
    for (let k = 0; k < f.length; k++) at.push(i);
  }
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (let s = folded.indexOf(q); s >= 0; s = folded.indexOf(q, s + q.length)) {
    const start = at[s];
    const end = at[s + q.length - 1] + 1;
    if (start < last) continue;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      <mark key={start} className="rounded-sm bg-primary/20 text-foreground">
        {text.slice(start, end)}
      </mark>,
    );
    last = end;
  }
  if (!parts.length) return text;
  parts.push(text.slice(last));
  return parts;
}

export function Glossary({ cert }: { cert: Cert }) {
  const slug = cert.code.toLowerCase();
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("");
  const [view, setView] = useStoredState<View>(VIEW_KEY, "compact");
  const { ids: weak, toggle: toggleWeak } = useWeakTerms();
  // Lượt "tới thuật ngữ" gần nhất (n tăng mỗi lần bấm để bấm lại cùng thẻ vẫn cuộn).
  const [jump, setJump] = useState<{ id: string; n: number } | null>(null);
  const q = fold(query.trim());

  const terms = useMemo(
    () =>
      SORTED_TERMS.filter(
        (t) =>
          (!domain || (domain === WEAK_FILTER ? weak.includes(t.id) : t.domain === domain)) &&
          (!q || fold([t.term, ...(t.aliases ?? []), t.vi, t.example.en, t.example.vi].join(" ")).includes(q)),
      ),
    [q, domain, weak],
  );
  const firstOf = new Map<string, string>();
  for (const t of terms) if (!firstOf.has(letterOf(t))) firstOf.set(letterOf(t), t.id);

  const domainName = (id: string) => cert.domains.find((d) => d.id === id)?.name.vi ?? id;
  const link = "text-foreground underline underline-offset-4";

  // Tới một thuật ngữ khác (chỉ mục A–Z, "Đừng nhầm với"): sau khi danh sách đã hiện thẻ đó thì cuộn tới và đánh dấu.
  useEffect(() => {
    if (!jump) return;
    const el = document.getElementById(jump.id);
    if (el) {
      window.history.replaceState(null, "", `#${jump.id}`);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.querySelector<HTMLElement>("[data-term-title]")?.focus({
        preventScroll: true,
      });
    }
  }, [jump]);
  const goToTerm = (id: string) => {
    const t = SORTED_TERMS.find((x) => x.id === id);
    if (t && !terms.includes(t)) {
      setQuery("");
      setDomain("");
    }
    setJump((j) => ({ id, n: (j?.n ?? 0) + 1 }));
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Thuật ngữ ${cert.code}`}
        description={`${GLOSSARY.length} thuật ngữ. Giữ nguyên tên tiếng Anh như trong đề (viết hoa khi là tên riêng như tính năng, model, khung; viết thường khi là khái niệm chung); định nghĩa tiếng Việt ngắn gọn, dễ hiểu.`}
        when="tra cứu khi gặp thuật ngữ lạ trong câu hỏi hoặc bài học."
      >
        <Button variant="outline" asChild>
          <Link href={`/flashcards/${slug}`}>
            <Layers data-icon="inline-start" aria-hidden />
            Học bằng flashcard
          </Link>
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-2">
        <div className="grid gap-2 *:min-w-0 sm:grid-cols-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              placeholder="Tìm (không cần gõ dấu)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Tìm thuật ngữ"
              className="pl-9"
            />
          </div>
          <Select value={domain || "all"} onValueChange={(v) => setDomain(v === "all" ? "" : v)}>
            <SelectTrigger className="w-full min-w-0" aria-label="Lọc theo domain">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Tất cả domain ({GLOSSARY.length})</SelectItem>
                <SelectItem value={WEAK_FILTER}>Chưa nắm ({weak.length})</SelectItem>
              </SelectGroup>
              <SelectSeparator />
              <SelectGroup>
                <SelectLabel>Theo domain</SelectLabel>
                {cert.domains.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name.vi} ({GLOSSARY.filter((t) => t.domain === d.id).length})
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <ToggleGroup
            type="single"
            variant="outline"
            spacing={0}
            value={view}
            onValueChange={(v) => v && setView(v as View)}
            aria-label="Cách hiển thị thẻ"
            className="w-full"
          >
            {VIEWS.map((o) => (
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
        {terms.length !== GLOSSARY.length && terms.length > 0 && (
          <p className="m-0 text-xs text-muted-foreground tabular-nums" aria-live="polite">
            {terms.length}/{GLOSSARY.length} thuật ngữ
          </p>
        )}
      </div>

      {terms.length >= INDEX_MIN && (
        <nav aria-label="Chỉ mục A–Z" className="sticky top-14 z-20 -my-3 flex gap-1 overflow-x-auto bg-background py-2">
          {LETTERS.map((l) => {
            const id = firstOf.get(l);
            return (
              <Button
                key={l}
                variant="ghost"
                size="icon-sm"
                className="shrink-0 text-xs"
                disabled={!id}
                onClick={() => id && goToTerm(id)}
                aria-label={`Tới thuật ngữ bắt đầu bằng ${l}`}
              >
                {l}
              </Button>
            );
          })}
        </nav>
      )}

      {terms.length === 0 &&
        (domain === WEAK_FILTER && !weak.length ? (
          <p className="m-0 text-sm text-muted-foreground">
            Chưa có thuật ngữ nào được đánh dấu. Bấm &quot;Chưa nắm&quot; trên thẻ thuật ngữ bạn hay quên, rồi ôn riêng các thẻ đó
            bằng Flashcard.
          </p>
        ) : (
          <p className="m-0 text-sm text-muted-foreground">Không tìm thấy thuật ngữ phù hợp.</p>
        ))}
      <ul className="m-0 flex list-none flex-col gap-4 p-0">
        {terms.map((t) => (
          <TermCard
            key={t.id}
            t={t}
            q={q}
            full={view === "full"}
            domainName={domainName(t.domain)}
            weak={weak.includes(t.id)}
            onToggleWeak={() => toggleWeak(t.id)}
            slug={slug}
            onGoTo={goToTerm}
            active={jump?.id === t.id}
            link={link}
          />
        ))}
      </ul>
    </div>
  );
}

function TermCard({
  t,
  q,
  full,
  domainName,
  weak,
  onToggleWeak,
  onGoTo,
  slug,
  link,
  active,
}: {
  t: GlossaryTerm;
  q: string;
  full: boolean;
  domainName: string;
  weak: boolean;
  onToggleWeak: () => void;
  onGoTo: (id: string) => void;
  slug: string;
  link: string;
  /** Vừa được nhảy tới (chỉ mục A–Z, "Đừng nhầm với"). */
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  // Đang tìm và chữ khớp nằm trong ví dụ thì mở sẵn để thấy vì sao thẻ hiện ra.
  const matchInDetails = Boolean(q) && fold(`${t.example.en} ${t.example.vi}`).includes(q);
  const showDetails = full || open || matchInDetails;

  const details = (
    <div className="flex flex-col gap-3">
      <p className="m-0 flex flex-col gap-1 rounded-xl bg-muted/50 px-3 py-2">
        <span lang="en">
          <Highlight text={t.example.en} q={q} />
        </span>
        <span className="text-muted-foreground">
          <Highlight text={t.example.vi} q={q} />
        </span>
      </p>
      {t.sources && t.sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {t.sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1 ${link}`}>
              {s.title}
              <ExternalLink className="size-3 shrink-0" aria-hidden />
            </a>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <li id={t.id} className="group scroll-mt-28">
      <Card size="sm" className={cn("group-target:ring-2 group-target:ring-primary/40", active && "ring-2 ring-primary/40")}>
        <CardContent className="flex flex-col gap-3 text-sm">
          <div className="flex items-start gap-2">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <strong data-term-title tabIndex={-1} className="text-base font-semibold outline-none" lang="en">
                <Highlight text={t.term} q={q} />
              </strong>
              <Badge variant="secondary">{domainName}</Badge>
              {t.extended && <Badge variant="outline">{EXTENDED_LABEL}</Badge>}
            </div>
            <WeakToggle active={weak} onToggle={onToggleWeak} className="shrink-0" />
          </div>
          <p className="m-0 text-sm sm:text-base">
            <Highlight text={t.vi} q={q} />
          </p>
          <Confusables id={t.id} slug={slug} onGoTo={onGoTo} />
          {full || matchInDetails ? (
            details
          ) : (
            <Collapsible open={open} onOpenChange={setOpen} className="flex flex-col gap-3">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="xs" className="-ml-2 self-start text-muted-foreground">
                  Ví dụ và nguồn
                  <ChevronDown
                    data-icon="inline-end"
                    className="transition-transform in-data-[state=open]:rotate-180"
                    aria-hidden
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent>{showDetails && details}</CollapsibleContent>
            </Collapsible>
          )}
        </CardContent>
      </Card>
    </li>
  );
}
