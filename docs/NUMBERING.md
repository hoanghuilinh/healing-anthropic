# Đánh số và id câu hỏi

Từ 2026-12-21 mọi chứng chỉ dùng id 4 chữ số `<mã>-NNNN` đúng số gốc, `source: "team"`: CCAO-F là bộ Udemy `ccao-f-0001…0630` (mục "CCAO-F bộ Udemy"), 4 chứng chỉ còn lại là Bộ đề chính NxSkillUp. Mục "Ba nguồn câu hỏi" ngay dưới là lịch sử (bộ CCAO-F cũ, đã xoá khỏi app ngày 2026-12-21); id của nó không dùng lại.

## Ba nguồn câu hỏi (CCAO-F, lịch sử: quyết định 2026-12-04, xoá 2026-12-21)

| Nguồn | `source` | id | Số hiển thị | Ở đâu |
|---|---|---|---|---|
| Bộ câu của team (810 câu gốc, câu team thêm sau) | `"team"` | `ccao-f-001` … `ccao-f-810`, câu thêm sau `ccao-f-811`, `ccao-f-812`… (sang 4 chữ số từ 1000) | "Câu #12" | `src/data/questions/ccao-f/team/<từ>-<đến>.json` |
| Câu Claude tự viết | `"ai"` | `ccao-f-ai-001` … `ccao-f-ai-100`, tiếp tục `ccao-f-ai-101`… | "AI #012" | `src/data/questions/ccao-f/ai/<domain>.json` |
| Bộ đề sưu tầm (thêm ngày 2026-12-05, 118 câu) | `"extra"`, `set: "extra"` | `ccao-f-x-001` … `ccao-f-x-118` (giữ số gốc trong bộ) | "Sưu tầm #12" | `src/data/questions/ccao-f/extra/0001-0118.json` |

- **Câu team giữ đúng số thứ tự gốc**: câu số 12 trong bộ 810 câu có id `ccao-f-012` và `original.n = 12`. Không đánh số lại, không lấp chỗ trống.
- Câu team thêm sau nối tiếp từ 811. Câu 811 trở đi không có trong `data/source/ccao-f-810.json`; khi team đưa câu mới, thêm vào một file nguồn mới (ví dụ `data/source/ccao-f-811-1100.json`) cùng cấu trúc.
- Câu tự viết có dãy riêng `-ai-` nên không bao giờ trùng số với câu team. Đã đủ 300 câu tự viết (`ccao-f-ai-001…300`); câu 301–654 viết thêm theo exam guide v1.1; câu tiếp theo bắt đầu từ `ccao-f-ai-655`.
- Câu sưu tầm có dãy riêng `-x-`, giữ số gốc trong bộ (`data/source/ccao-f-extra-118.json`). Bộ sưu tầm khác sau này dùng một chữ khác (ví dụ `-y-`) và một file nguồn riêng.
- Thứ tự hiển thị trong app: câu team theo số gốc, rồi câu sưu tầm theo số gốc, rồi câu tự viết theo id.
- Validator (`npm run validate`) kiểm tra: id đúng dạng theo thư mục, `source` khớp, `original.n` bằng số trong id và nằm trong khoảng tên file, và với câu 1–810 thì đáp án, danh sách đáp án, chữ tiếng Anh của đáp án và phần đầu đề phải khớp bản gốc. Câu sưu tầm được kiểm tương tự với `data/source/ccao-f-extra-118.json` (toàn bộ đề, đáp án, chữ tiếng Anh của đáp án).

## CCAO-F bộ Udemy (thay toàn bộ bộ cũ, quyết định 2026-12-21)

Linh quyết định web CCAO-F chỉ còn 630 câu của 2 khoá Udemy và cho phép reset tiến độ học (web chỉ có Linh dùng). Vì vậy **đánh số lại từ đầu**, id 4 chữ số giống 4 chứng chỉ còn lại:

| Nguồn | `source` | id | Số hiển thị | Ở đâu |
|---|---|---|---|---|
| Bộ Udemy (630 câu) | `"team"` | `ccao-f-0001` … `ccao-f-0630` (luôn 4 chữ số) | "Câu #12" | `src/data/questions/ccao-f/udemy/<từ>-<đến>.json` (tên file 4 chữ số), liệt kê trong `ccao-f/udemy/index.ts` |

- Thứ tự: Maarek đề 1 câu 1–70 là 0001–0070, đề 2 là 0071–0140, …, đề 6 là 0351–0420; rồi Kane đề 1 là 0421–0490, đề 2 là 0491–0560, đề 3 là 0561–0630. Vị trí câu theo thứ tự API Udemy trả về.
- Số trong id bằng `n` trong `data/source/ccao-f-udemy.json` và bằng `original.n`. `original.udemy` ghi khoá, đề, vị trí, id Udemy; `original.oldN` ghi số câu cũ trong `ccao-f-810.json` (177 câu giống hệt, 182 câu đã sửa) chỉ để tra cứu.
- Id 4 chữ số không trùng id cũ 3 chữ số (`ccao-f-001`).
- Giai đoạn 3 (`docs/CCAO-F-UDEMY-PLAN.md`, xong 2026-12-21) đã xoá bộ cũ khỏi app: câu team `ccao-f-001…810`, câu tự viết `ccao-f-ai-001…654`, câu sưu tầm `ccao-f-x-001…118`. Các id này không dùng lại. Tiến độ học theo id cũ bị bỏ (`pruneRetired` trong `src/lib/syncMerge.ts`, phiên bản dữ liệu 3 trong `src/lib/kv.ts`).
- Bộ đề con theo đề gốc (Maarek 1–6, Kane 1–3) ở `src/data/examSets.json`, tạo bằng `npm run udemy:exam-sets-ccao-f`; nhãn "Câu #12" có chú thích vị trí trong đề gốc.
- Câu Udemy lấy thêm sau (nếu khoá thêm đề) nối tiếp từ 0631, không đánh số lại.
- Validator kiểm id `ccao-f-NNNN` theo thư mục `udemy/`, `original.n`, khoảng tên file, và so với `data/source/ccao-f-udemy.json`: đề (kể cả các bước câu sắp xếp), danh sách và chữ đáp án theo thứ tự Udemy, đáp án đúng, `original.udemy`. Domain khác `section` của Udemy chỉ cảnh báo.

## 4 chứng chỉ còn lại (CCDV-F, CCDV-P, CCAR-F, CCAR-P)

Quyết định ngày 2026-12-16. Mỗi chứng chỉ chỉ có **Bộ đề chính** lấy từ NxSkillUp (`source: "team"`), có thể thêm bộ sưu tầm sau; không có bộ Claude biên soạn.

| Nguồn | `source` | id | Số hiển thị | Ở đâu |
|---|---|---|---|---|
| Bộ đề chính (NxSkillUp) | `"team"` | `<mã>-0001` … luôn **4 chữ số**, ví dụ `ccdv-f-0001` … `ccdv-f-1128` | "Câu #12" | `src/data/questions/<mã>/team/<từ>-<đến>.json` (tên file 4 chữ số), liệt kê trong `<mã>/team/index.ts` |

- Số trong id bằng `n` trong `data/source/<mã>-nxskillup.json` và bằng `original.n`. Không đánh số lại; câu lấy thêm sau nối tiếp số cuối của file nguồn (`harvest-to-source.py` giữ số cũ).
- `<mã>/team/index.ts` có sẵn cho cả 4 chứng chỉ với mảng `BATCHES` rỗng (chứng chỉ có 0 câu); mỗi lô làm giàu thêm một dòng import và thêm vào mảng. `src/data/questions/index.ts` đọc từ đó (thay các file rỗng `ccdv-f.json`… trước đây).
- CCAO-F bộ Udemy cũng dùng 4 chữ số (mục trên); bộ cũ 3 chữ số đã bỏ.
- Validator kiểm tra id đúng dạng `<mã>-NNNN` theo thư mục, `original.n`, khoảng tên file, và so với `data/source/<mã>-nxskillup.json` (nếu có file): đáp án, danh sách đáp án, chữ tiếng Anh của đáp án, phần đầu đề.

## Đổi id 100 câu tự viết cũ

Trước ngày 2026-12-04, 100 câu Claude tự viết dùng id `ccao-f-001` … `ccao-f-100`, trùng với số câu gốc. Chúng đã được đổi sang `ccao-f-ai-001` … `ccao-f-ai-100` (giữ nguyên ba chữ số cuối) và chuyển vào `ccao-f/ai/`.

Tham chiếu tới câu hỏi trong code đều tính động từ dữ liệu (thuật ngữ, bài học dùng `lessonRef` theo slug bài, flashcard dùng id thuật ngữ), nên không phải sửa tay chỗ nào khác.

### Dữ liệu cũ trên trình duyệt

Tiến độ học lưu ở localStorage theo id câu. `src/lib/kv.ts` có bước chuyển đổi chạy một lần (phiên bản dữ liệu 1 → 2): đổi `ccao-f-001…100` thành `ccao-f-ai-001…100` trong lịch sử trả lời (`acp:attempts`), lịch Ôn câu sai (`acp:review`) và bài thi thử đang làm dở (`acp:exam:session:*`). Lịch sử điểm thi (`acp:exam:history`), flashcard và bài đã đọc không chứa id câu nên giữ nguyên. Nhờ vậy tiến độ cũ không bị gán nhầm sang câu team cùng số.

Phiên bản dữ liệu 3 (2026-12-21): bỏ tiến độ của bộ CCAO-F cũ khi chuyển sang bộ Udemy (`pruneRetired` trong `src/lib/syncMerge.ts`), xem mục "CCAO-F bộ Udemy".

Khi đổi cách lưu lần sau: tăng `SCHEMA_VERSION` trong `src/lib/kv.ts` và thêm bước chuyển đổi tương ứng.
