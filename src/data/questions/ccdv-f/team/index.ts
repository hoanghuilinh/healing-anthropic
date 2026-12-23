import type { Question } from "@/lib/types.ts";
import batch0001 from "./0001-0025.json";
import batch0026 from "./0026-0075.json";
import batch0076 from "./0076-0125.json";
import batch0126 from "./0126-0175.json";
import batch0176 from "./0176-0225.json";
import batch0226 from "./0226-0275.json";
import batch0276 from "./0276-0325.json";
import batch0326 from "./0326-0375.json";
import batch0376 from "./0376-0425.json";
import batch0426 from "./0426-0475.json";
import batch0476 from "./0476-0525.json";
import batch0526 from "./0526-0575.json";
import batch0576 from "./0576-0625.json";
import batch0626 from "./0626-0675.json";
import batch0676 from "./0676-0725.json";
import batch0726 from "./0726-0775.json";
import batch0776 from "./0776-0825.json";
import batch0826 from "./0826-0875.json";
import batch0876 from "./0876-0925.json";
import batch0926 from "./0926-0975.json";
import batch0976 from "./0976-1025.json";
import batch1026 from "./1026-1075.json";
import batch1076 from "./1076-1128.json";
import batch1129 from "./1129-1130.json"; // câu thêm từ đề Udemy mới
// Bộ đề chính CCDV-F (nguồn NxSkillUp, data/source/ccdv-f-nxskillup.json): các lô câu team đã làm giàu, id ccdv-f-0001… giữ số gốc.
// Thêm một dòng import cho mỗi lô mới rồi thêm vào mảng BATCHES (npm run enrich:prepare -- --cert ccdv-f <từ> <đến> in sẵn dòng cần thêm).
// Chưa có lô nào thì mảng rỗng, chứng chỉ có 0 câu.

const BATCHES: unknown[][] = [batch0001, batch0026, batch0076, batch0126, batch0176, batch0226, batch0276, batch0326, batch0376, batch0426, batch0476, batch0526, batch0576, batch0626, batch0676, batch0726, batch0776, batch0826, batch0876, batch0926, batch0976, batch1026, batch1076, batch1129];

export const CCDV_F_TEAM = BATCHES.flat() as Question[];
