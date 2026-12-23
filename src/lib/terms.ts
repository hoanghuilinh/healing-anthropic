import type { CertCode } from "@/lib/types.ts";
import { termsFor, type GlossaryTerm } from "@/data/glossary.ts";

/** Thứ tự chung của thuật ngữ: A–Z theo tên tiếng Anh. Trang Thuật ngữ và Flashcard dùng cùng thứ tự này. */
export const byTerm = (a: GlossaryTerm, b: GlossaryTerm) => a.term.localeCompare(b.term, "en", { sensitivity: "base" });

/** Thuật ngữ của một chứng chỉ theo thứ tự chung (tính một lần). */
const sorted = new Map<CertCode, GlossaryTerm[]>();
export function sortedTerms(cert: CertCode): GlossaryTerm[] {
  if (!sorted.has(cert)) sorted.set(cert, [...termsFor(cert)].sort(byTerm));
  return sorted.get(cert)!;
}

/** Bỏ dấu tiếng Việt, chữ thường, để tìm kiếm không phân biệt dấu. Giữ nguyên số ký tự với chữ dựng sẵn. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");
