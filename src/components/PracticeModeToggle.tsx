"use client";

import { cn } from "@/lib/utils.ts";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group.tsx";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip.tsx";

/** "study": hiện sẵn đáp án và giải thích để học trước; "do": ẩn đáp án, tự làm. */
export type PracticeMode = "study" | "do";

const MODES: { value: PracticeMode; label: string; hint: string }[] = [
  { value: "study", label: "Xem đáp án", hint: "Hiện sẵn đáp án và giải thích để học trước" },
  { value: "do", label: "Tự làm", hint: "Ẩn đáp án, chọn xong mới xem giải thích" },
];

/** Chế độ của Luyện tập, đặt sát thẻ câu hỏi để đổi ngay ở câu đang xem. */
export function PracticeModeToggle({
  value,
  onChange,
  size = "sm",
  className,
}: {
  value: PracticeMode;
  onChange: (next: PracticeMode) => void;
  /** `default` khi nằm chung hàng với các ô chọn (cùng chiều cao). */
  size?: "sm" | "default";
  className?: string;
}) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size={size}
      spacing={0}
      value={value}
      onValueChange={(v) => v && onChange(v as PracticeMode)}
      aria-label="Chế độ luyện tập"
      className={cn("w-full sm:w-fit", className)}
    >
      {MODES.map((m) => (
        <Tooltip key={m.value}>
          <TooltipTrigger asChild>
            <ToggleGroupItem value={m.value} className="grow basis-0 sm:basis-auto">
              {m.label}
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent side="bottom">{m.hint}</TooltipContent>
        </Tooltip>
      ))}
    </ToggleGroup>
  );
}
