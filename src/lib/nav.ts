import type { LucideIcon } from "lucide-react";
import { BookA, BookOpen, ChartColumn, FileText, House, Layers, ListChecks, RotateCcw, Route, Timer } from "lucide-react";
import { CERTS, certSlug } from "@/data/certs.ts";

/** Một mục điều hướng. `section` là phần đầu đường dẫn (`/practice/<cert>`); trang chủ để rỗng. */
export interface NavItem {
  section: string;
  label: string;
  icon: LucideIcon;
  /** Huy hiệu số câu Ôn câu sai đến hạn. */
  due?: "review";
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Điều hướng chính, chia nhóm theo việc người học đang làm. Thêm tính năng mới: thêm một mục vào nhóm hợp lý
 * (và một dòng trong bảng icon của docs/ui-rules.md).
 */
export const NAV: NavGroup[] = [
  {
    label: "Tổng quan",
    items: [
      { section: "", label: "Trang chủ", icon: House },
      { section: "exam-info", label: "Về kỳ thi", icon: FileText },
      { section: "roadmap", label: "Lộ trình", icon: Route },
      { section: "stats", label: "Thống kê", icon: ChartColumn },
    ],
  },
  {
    label: "Luyện thi",
    items: [
      { section: "practice", label: "Luyện tập", icon: ListChecks },
      { section: "exam", label: "Thi thử", icon: Timer },
      { section: "review", label: "Ôn câu sai", icon: RotateCcw, due: "review" },
    ],
  },
  {
    label: "Học",
    items: [
      { section: "lessons", label: "Bài học", icon: BookOpen },
      { section: "flashcards", label: "Flashcard", icon: Layers },
      { section: "glossary", label: "Thuật ngữ", icon: BookA },
    ],
  },
];

/** Trang chủ của chứng chỉ khác mặc định: `/home/<cert>`. Chứng chỉ mặc định dùng `/`. */
export const HOME_SECTION = "home";

const SECTIONS = new Set(NAV.flatMap((g) => g.items.map((i) => i.section)).filter(Boolean));
/** Đoạn script chạy trước khi trang hiện: đặt data-cert trên <html> để màu thương hiệu đúng ngay từ đầu (không nháy màu). */
export function certThemeScript(): string {
  const slugs = JSON.stringify(CERTS.map((c) => certSlug(c.code)));
  return `try{var s=location.pathname.split("/").filter(Boolean)[1];document.documentElement.dataset.cert=${slugs}.indexOf(s)>=0?s:${JSON.stringify(DEFAULT_CERT)}}catch(e){}`;
}

export const DEFAULT_CERT = certSlug(CERTS.find((c) => c.status === "active")!.code);

/** Mục và chứng chỉ (slug, chữ thường) của một đường dẫn. Trang không thuộc chứng chỉ nào dùng chứng chỉ mặc định. */
export function parsePath(pathname: string): { section: string; cert: string } {
  const [first = "", second] = pathname.split("/").filter(Boolean);
  if (first === HOME_SECTION || SECTIONS.has(first)) {
    const cert = CERTS.find((c) => certSlug(c.code) === second);
    return { section: first === HOME_SECTION ? "" : first, cert: cert ? certSlug(cert.code) : DEFAULT_CERT };
  }
  return { section: "", cert: DEFAULT_CERT };
}

export function navHref(item: Pick<NavItem, "section">, cert: string): string {
  if (item.section) return `/${item.section}/${cert}`;
  return cert === DEFAULT_CERT ? "/" : `/${HOME_SECTION}/${cert}`;
}

export function navLabel(section: string): string {
  return NAV.flatMap((g) => g.items).find((i) => i.section === section)?.label ?? "Trang chủ";
}
