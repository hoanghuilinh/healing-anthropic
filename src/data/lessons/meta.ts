import { CERTS } from "../certs.ts";
import META from "./meta.json" with { type: "json" };
import type { CertCode } from "@/lib/types.ts";

/**
 * Danh mục nhẹ của bài học (không có nội dung) cho component chạy ở trình duyệt, để trang không phải tải cả bài.
 * meta.json sinh từ LESSONS bằng `npm run lessons:meta`; validator báo lỗi khi cũ.
 */
export interface LessonMeta {
  slug: string;
  domain: string;
  title: string;
}
export const LESSON_META: LessonMeta[] = META;

export const lessonMeta = (slug: string): LessonMeta | undefined => LESSON_META.find((l) => l.slug === slug);

export function lessonMetaFor(code: CertCode): LessonMeta[] {
  const domains = new Set(CERTS.find((c) => c.code === code)?.domains.map((d) => d.id));
  return LESSON_META.filter((l) => domains.has(l.domain));
}
