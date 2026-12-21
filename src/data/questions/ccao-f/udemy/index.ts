import type { Question } from "@/lib/types.ts";
// CCAO-F bộ Udemy (docs/CCAO-F-UDEMY-PLAN.md). Mỗi lô đã làm giàu: thêm một dòng import và một dòng trong mảng,
// giữ thứ tự theo số câu. Nạp vào app ở src/data/questions/index.ts.
import lot0001 from "./0001-0025.json";
import lot0026 from "./0026-0050.json";
import lot0051 from "./0051-0075.json";
import lot0076 from "./0076-0100.json";
import lot0101 from "./0101-0125.json";
import lot0126 from "./0126-0150.json";
import lot0151 from "./0151-0175.json";
import lot0176 from "./0176-0200.json";
import lot0201 from "./0201-0225.json";
import lot0226 from "./0226-0250.json";
import lot0251 from "./0251-0275.json";
import lot0276 from "./0276-0300.json";
import lot0301 from "./0301-0325.json";
import lot0326 from "./0326-0350.json";
import lot0351 from "./0351-0375.json";
import lot0376 from "./0376-0400.json";
import lot0401 from "./0401-0425.json";
import lot0426 from "./0426-0450.json";
import lot0451 from "./0451-0475.json";
import lot0476 from "./0476-0500.json";
import lot0501 from "./0501-0525.json";
import lot0526 from "./0526-0550.json";
import lot0551 from "./0551-0575.json";
import lot0576 from "./0576-0600.json";
import lot0601 from "./0601-0625.json";
import lot0626 from "./0626-0630.json";

export const CCAO_F_UDEMY: Question[] = [
  lot0001,
  lot0026,
  lot0051,
  lot0076,
  lot0101,
  lot0126,
  lot0151,
  lot0176,
  lot0201,
  lot0226,
  lot0251,
  lot0276,
  lot0301,
  lot0326,
  lot0351,
  lot0376,
  lot0401,
  lot0426,
  lot0451,
  lot0476,
  lot0501,
  lot0526,
  lot0551,
  lot0576,
  lot0601,
  lot0626,
].flat() as Question[];
