import type { Question } from "@/lib/types.ts";
import batch0001 from "./0001-0050.json";
import batch0051 from "./0051-0100.json";
import batch0101 from "./0101-0150.json";
import batch0151 from "./0151-0200.json";
import batch0201 from "./0201-0250.json";
import batch0251 from "./0251-0300.json";
import batch0301 from "./0301-0350.json";
import batch0351 from "./0351-0400.json";
import batch0401 from "./0401-0450.json";
import batch0451 from "./0451-0500.json";
import batch0501 from "./0501-0550.json";
import batch0551 from "./0551-0600.json";
import batch0601 from "./0601-0650.json";
import batch0651 from "./0651-0700.json";
import batch0701 from "./0701-0750.json";
import batch0751 from "./0751-0800.json";
import batch0801 from "./0801-0850.json";
import batch0851 from "./0851-0900.json";
import batch0901 from "./0901-0950.json";
import batch0951 from "./0951-1000.json";
import batch1001 from "./1001-1050.json";
import batch1051 from "./1051-1100.json";
import batch1101 from "./1101-1150.json";
import batch1151 from "./1151-1200.json";
import batch1201 from "./1201-1250.json";
import batch1251 from "./1251-1300.json";
import batch1301 from "./1301-1350.json";
import batch1351 from "./1351-1400.json";
import batch1401 from "./1401-1450.json";
import batch1451 from "./1451-1500.json";
import batch1501 from "./1501-1556.json";
import batch1557 from "./1557-1570.json"; // câu thêm từ đề Udemy mới
// Bộ đề chính CCAR-P (nguồn NxSkillUp, data/source/ccar-p-nxskillup.json): các lô câu team đã làm giàu, id ccar-p-0001… giữ số gốc.
// Thêm một dòng import cho mỗi lô mới rồi thêm vào mảng BATCHES (npm run enrich:prepare -- --cert ccar-p <từ> <đến> in sẵn dòng cần thêm).
// Chưa có lô nào thì mảng rỗng, chứng chỉ có 0 câu.

const BATCHES: unknown[][] = [batch0001, batch0051, batch0101, batch0151, batch0201, batch0251, batch0301, batch0351, batch0401, batch0451, batch0501, batch0551, batch0601, batch0651, batch0701, batch0751, batch0801, batch0851, batch0901, batch0951, batch1001, batch1051, batch1101, batch1151, batch1201, batch1251, batch1301, batch1351, batch1401, batch1451, batch1501, batch1557];

export const CCAR_P_TEAM = BATCHES.flat() as Question[];
