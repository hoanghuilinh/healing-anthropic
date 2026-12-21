import type { Question } from "@/lib/types.ts";
// CCAO-F bộ Udemy (docs/CCAO-F-UDEMY-PLAN.md). Mỗi lô đã làm giàu: thêm một dòng import và một dòng trong mảng,
// giữ thứ tự theo số câu. Chưa nạp vào app cho tới giai đoạn 3.
import lot0001 from "./0001-0025.json";

export const CCAO_F_UDEMY: Question[] = [
  lot0001,
].flat() as Question[];
