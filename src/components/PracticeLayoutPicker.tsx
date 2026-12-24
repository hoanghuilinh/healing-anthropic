"use client";

import { useId } from "react";
import { createPortal } from "react-dom";
import { LayoutPanelLeft } from "lucide-react";
import { useHydrated } from "@/lib/storage.ts";
import { cn } from "@/lib/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover.tsx";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group.tsx";
import { TOPBAR_SLOT } from "./topbarSlot.ts";

/**
 * Bố cục trang Luyện tập. `basic`: một cột, cuộn cả trang. `columns`: đề trái, đáp án phải, cuộn cả trang.
 * `exam`: khung cố định, đề và đáp án cuộn riêng, bảng câu ghim bên phải. `focus`: khung cố định, một câu giữa màn hình.
 */
export type PracticeLayout = "basic" | "columns" | "exam" | "focus";

const LAYOUTS: { value: PracticeLayout; label: string; hint: string }[] = [
  { value: "basic", label: "Cơ bản", hint: "Đọc lần lượt từ trên xuống" },
  { value: "columns", label: "Hai cột", hint: "Đề bên trái, đáp án bên phải" },
  { value: "exam", label: "Phòng thi", hint: "Như phần mềm thi, luôn thấy danh sách câu" },
  { value: "focus", label: "Tập trung", hint: "Mỗi lần một câu, ít phân tâm" },
];

export function toLayout(value: unknown): PracticeLayout {
  return LAYOUTS.find((l) => l.value === value)?.value ?? "basic";
}

const LINE = "h-1 rounded-full bg-muted-foreground/40";
const BOX = "rounded-sm border border-muted-foreground/40";

/** Hình thu nhỏ của bố cục (chỉ để nhìn, tên và mô tả nằm bên dưới). */
function Thumb({ layout }: { layout: PracticeLayout }) {
  const stem = (
    <div className="flex flex-col gap-1">
      <div className={LINE} />
      <div className={cn(LINE, "w-2/3")} />
    </div>
  );
  const options = (n: number) => Array.from({ length: n }, (_, i) => <div key={i} className={cn(BOX, "h-2")} />);
  return (
    <div aria-hidden className="flex h-20 overflow-hidden rounded-lg border bg-background">
      {layout === "basic" && (
        <div className="mx-auto flex w-3/5 flex-col gap-1.5 py-2">
          {stem}
          <div className="flex flex-col gap-1">{options(4)}</div>
        </div>
      )}
      {layout === "columns" && (
        <div className="grid flex-1 grid-cols-2 gap-3 p-3">
          {stem}
          <div className="flex flex-col gap-1">{options(4)}</div>
        </div>
      )}
      {layout === "exam" && (
        <>
          <div className="flex-1 p-2">{stem}</div>
          <div className="flex flex-1 flex-col gap-1 border-l p-2">{options(4)}</div>
          <div className="grid w-1/4 grid-cols-3 content-start gap-1 border-l bg-muted/50 p-1.5">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="aspect-square rounded-xs bg-muted-foreground/40" />
            ))}
          </div>
        </>
      )}
      {layout === "focus" && (
        <div className="flex flex-1 flex-col justify-between">
          <div className="mx-auto flex w-3/4 flex-col gap-2 pt-3">
            {stem}
            <div className="grid grid-cols-2 gap-1">{options(4)}</div>
          </div>
          <div className="h-3 border-t bg-muted/50" />
        </div>
      )}
    </div>
  );
}

/** Nút "Bố cục" ở thanh trên cùng (cùng một chỗ trong mọi bố cục). Chỉ dùng từ `xl`, hẹp hơn thì mọi bố cục đều là một cột. */
export function PracticeLayoutPicker({ value, onChange }: { value: PracticeLayout; onChange: (next: PracticeLayout) => void }) {
  const uid = useId();
  const slot = useHydrated() ? document.getElementById(TOPBAR_SLOT) : null;
  if (!slot) return null;
  return createPortal(
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <LayoutPanelLeft data-icon="inline-start" aria-hidden />
          Bố cục: {LAYOUTS.find((l) => l.value === value)!.label}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-120" aria-label="Bố cục Luyện tập">
        <PopoverHeader>
          <PopoverTitle>Bố cục Luyện tập</PopoverTitle>
          <PopoverDescription>Đổi ngay ở câu đang xem, dùng cho mọi chứng chỉ trên máy này.</PopoverDescription>
        </PopoverHeader>
        <RadioGroup
          value={value}
          onValueChange={(v) => onChange(toLayout(v))}
          aria-label="Chọn bố cục"
          className="grid-cols-2 gap-2"
        >
          {LAYOUTS.map((l) => (
            <label
              key={l.value}
              htmlFor={`${uid}-${l.value}`}
              className={cn(
                "relative flex cursor-pointer flex-col gap-2 rounded-2xl border p-3 transition-colors",
                "has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30",
                value === l.value ? "border-foreground bg-muted" : "hover:bg-muted/50",
              )}
            >
              <RadioGroupItem id={`${uid}-${l.value}`} value={l.value} className="absolute sr-only" />
              <Thumb layout={l.value} />
              <span className="flex flex-col">
                <span className="font-medium">{l.label}</span>
                <span className="text-xs text-muted-foreground">{l.hint}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </PopoverContent>
    </Popover>,
    slot,
  );
}
