import { GLOSSARY, type GlossaryTerm } from "@/data/glossary.ts";

/** Thứ tự chung của thuật ngữ: A–Z theo tên tiếng Anh. Trang Thuật ngữ và Flashcard dùng cùng thứ tự này. */
export const byTerm = (a: GlossaryTerm, b: GlossaryTerm) => a.term.localeCompare(b.term, "en", { sensitivity: "base" });

/** Toàn bộ thuật ngữ theo thứ tự chung. */
export const SORTED_TERMS: GlossaryTerm[] = [...GLOSSARY].sort(byTerm);

/** Bỏ dấu tiếng Việt, chữ thường, để tìm kiếm không phân biệt dấu. Giữ nguyên số ký tự với chữ dựng sẵn. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");
