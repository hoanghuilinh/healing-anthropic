# So sánh bộ đề CCAO-F mới (Udemy, 2026-12-21) với bộ cũ

> Sau bản so sánh này Linh quyết định thay hẳn bộ cũ bằng 630 câu Udemy (mục "Nhận xét" dưới không còn áp dụng); kế hoạch ở `docs/CCAO-F-UDEMY-PLAN.md`.

Tạo bằng `npm run udemy:match-ccao-f` (`scripts/udemy/match-ccao-f.mjs`), kết quả từng câu ở `data/source/udemy/ccao-f-match.json`. Chỉ phân tích: chưa đổi dữ liệu app.

- Bộ mới: 2 khoá Udemy ở `data/source/udemy/` (630 câu, 612 câu khác nhau).
- Bộ cũ: `data/source/ccao-f-810.json` (810 câu team, đều đã làm giàu ở `src/data/questions/ccao-f/team/`), nhóm đề theo `src/data/examSets.json`, và đề NxSkillUp `data/source/nxskillup-exams.json` (có cả câu không nằm trong bộ 810).

## Cách so khớp

1. Chuẩn hoá: bỏ thẻ HTML, giải mã `&gt;`..., NFKC, viết thường, bỏ dấu câu, gộp khoảng trắng.
2. Độ giống đề bài: Jaccard trên tập 3-gram ký tự. Độ giống đáp án: ghép cặp tham lam từng đáp án mới với đáp án cũ giống nhất, lấy trung bình (không phụ thuộc thứ tự, vì thứ tự đáp án trong bộ 810 đã bị xáo so với Udemy: 175/180 câu giống hệt có thứ tự khác). Điểm tổng = 0,5 đề + 0,5 đáp án.
3. Đáp án đúng được so qua phép ghép cặp: đáp án đúng mới phải ghép với đúng đáp án đúng cũ.
4. Ngưỡng: khớp khi điểm tổng từ 0,6 hoặc riêng đề bài từ 0,7. Phân bố điểm tách rất rõ: câu khớp thấp nhất 0,72 (câu cũ 710, đổi tên model thành mô tả tầng model), câu không khớp cao nhất 0,32 (khác tình huống hoàn toàn). Không có câu nào trong khoảng 0,33 tới 0,72, nên ngưỡng không ảnh hưởng kết quả. Đã kiểm tay các câu khớp có điểm thấp nhất (và 10 câu có đáp án đúng bị viết lại nhiều nhất) cùng 3 câu không khớp điểm cao nhất.
5. Câu trùng trong bộ mới: so từng cặp câu mới với nhau, cùng cách tính.

## Bảng tổng

| Khoá | Câu | Câu khác nhau | Giống hệt | Đã sửa | Mới | Câu cũ còn lại |
|---|---|---|---|---|---|---|
| Practice Exams Claude Certified Associate Foundations CCAO-F (cập nhật 2026-12-04) | 420 | 420 | 177 | 182 | 61 | 359 |
| Claude Certified Associate - Foundations Practice Exam Pack (cập nhật 2026-12-19) | 210 | 210 | 0 | 0 | 210 | 0 |
| **Cộng** | **630** | **630** | **177** | **182** | **271** | **359** |

Câu cũ bị bỏ (không có trong bộ mới): **451/810**, gồm:

| Nhóm đề cũ (`examSets.json`) | Câu trong bộ 810 | Bị bỏ | Ghi chú |
|---|---|---|---|
| Maarek 1–6 | 359 | 0 | Đủ cả 359 câu sau khi lấy lại đề 5 và 6 ngày 2026-12-21 (xem dưới) |
| Kane 1–3 | 180 | 180 | Khoá Kane mới chỉ còn 3 đề "version 1.1" |
| Purcell 1 | 60 | 60 | Đề LinkedIn, không phải Udemy: không có trong 2 khoá này không có nghĩa là đã lỗi thời |
| Đề cũ (không thuộc đề NxSkillUp nào) | 211 | 211 | |

### "18 câu lặp" là lỗi lấy dữ liệu, không phải câu lặp (đã xử lý)

18 cặp trùng đều nằm trong **cùng một đề** và có **cùng Udemy id**: Practice Exam 5 câu 21–31 lặp lại câu 7–17, Practice Exam 6 câu 2–8 lặp lại ở câu 31, 47–52. Hai đề này chỉ có 59 và 63 id khác nhau dù API báo 70. Nguyên nhân: script lấy theo trang 20 câu, API không giữ thứ tự ổn định giữa các trang nên trang sau trả lại câu đã có và bỏ sót câu khác. Giữa 2 khoá không có câu nào trùng.

**Đã lấy lại (2026-12-21, script bản 6: trang 100 câu, gộp theo id, lấy lại tới khi đủ):** cả 6 đề đủ 70/70 câu khác nhau, 420 câu, không còn cặp trùng. 18 câu bù vào (11 câu đề 5, 7 câu đề 6) đều là câu cũ của Maarek 5 và 6 như dự đoán: 6 câu giống hệt, 12 câu chỉ sửa chữ đáp án, không câu nào đổi đáp án đúng. 402 câu có sẵn từ lần trước giữ nguyên nội dung.

## Câu "đã sửa" (182 câu khác nhau)

Sau khi lấy lại đề 5 và 6: 182 câu (178 chỉ sửa chữ đáp án, 3 sửa đề và đáp án, 1 chỉ sửa đề), vẫn **0 câu đổi đáp án đúng**. Các số liệu chi tiết dưới đây tính trên 170 câu của lần lấy đầu; 12 câu bù thêm cùng kiểu (chỉ sửa chữ đáp án).

| Loại thay đổi | Số câu |
|---|---|
| **Đổi đáp án đúng** | **0** |
| Đổi loại câu (chọn 1 / chọn 2) | 0 |
| Chỉ sửa chữ đáp án | 166 |
| Sửa chữ đề và đáp án | 3 (câu cũ 83, 710, 779) |
| Chỉ sửa chữ đề | 1 (câu cũ 446) |

Trong 170 câu, chữ của **đáp án đúng** bị viết lại ở 89 câu (39 câu gần như giữ nguyên, độ giống từ 0,9), **chỉ đáp án sai** bị viết lại ở 81 câu. Kiểu sửa phổ biến:

- Kéo dài hoặc viết lại đáp án sai cho đều độ dài với đáp án đúng. Ở câu chọn 1 đã sửa, tỷ lệ "đáp án dài nhất là đáp án đúng" giảm từ 36/141 xuống 28/141; độ dài trung bình đáp án đúng so với đáp án sai giảm từ 1,01 xuống 0,98 lần. Tác giả đang bỏ dấu hiệu "chọn đáp án dài nhất".
- Bỏ tên model cụ thể (Haiku, Sonnet, Opus) thay bằng mô tả tầng model, đổi hướng chọn model (2 câu), và cập nhật cách dùng Google Drive trong Project (1 câu).

Không câu nào đổi đáp án đúng, nên không có ví dụ loại đó. Dưới đây là 5 câu có **nội dung đáp án đúng** đổi nhiều nhất (đáp án vẫn ở cùng vị trí ý nghĩa, nhưng bản dịch và giải thích tiếng Việt cần sửa theo):

| Câu cũ | Đề mới (Udemy) | Đáp án đúng cũ | Đáp án đúng mới |
|---|---|---|---|
| 710 | Đề 4, câu 32 | "Choose Sonnet as the balanced starting model..." | "Choose the everyday speed-and-capability tier as the starting model, then confirm it by testing representative meeting briefs" (đề cũng bỏ "Haiku, Sonnet, and Opus") |
| 108 | Đề 1, câu 30 | "Start with Sonnet, ... move to Opus only if real quality gaps remain" | "Start with the strongest model for the task, ... then test whether lower effort or a lighter model keeps that quality" (**đảo chiều**: bắt đầu từ model mạnh nhất rồi thử hạ xuống) |
| 779 | Đề 6, câu 18 | "Connect the relevant Drive folders, scoped to the steering documents, and remove the stale uploaded copies" | "Add the relevant Google Docs to the Project from Drive, and remove the stale uploaded copies of those documents" |
| 630 | Đề 2, câu 42 | "Compare the update with the reporting requirements and source records, and add the dependencies, risks, and pending decisions it left out" | "Check the update against the reporting requirements and source records, add the missing dependencies and risks, and include pending decisions" (chỉ đổi lời) |
| 580 | Đề 3, câu 57 (chọn 2) | "...workstreams for demand, operations, and regulation..." | "...workstreams for the three areas under assessment..." (chỉ đổi lời) |

## Câu mới (271 câu)

- **61 câu của khoá Practice Exams**: đúng câu 61–70 của cả 6 đề (60 câu) và câu 41 của đề 4. Đây chính là những câu NxSkillUp đã có trong đề Maarek nhưng không nằm trong bộ 810 (xem `docs/nxskillup-match.md`): khớp nguyên văn đề NxSkillUp. 57 câu chọn 1, 4 câu chọn 2.
- **210 câu của khoá Exam Pack**: đều chọn 1, 4 đáp án, mọi câu mở đầu bằng "SCENARIO: ... QUESTION: ...", mỗi đáp án có lời giải thích riêng (`feedbacks`). Khớp với đề Kane 4–6 trên NxSkillUp (188 câu nguyên văn, 22 câu đã được tác giả sửa nhẹ sau khi NxSkillUp lấy về, độ giống 0,7–0,9).

Phân bố domain (`section` của Udemy, đã đúng tên 6 domain exam guide v1.1):

| Domain | Practice Exams (61) | Exam Pack (210) | Cộng (271) | Tỷ lệ | Tỷ lệ chính thức |
|---|---|---|---|---|---|
| Task Definition and Prompting | 0 | 33 | 33 | 12% | 15% |
| Output Evaluation and Quality Control | 2 | 42 | 44 | 16% | 20% |
| Capability, Model, and Context Selection | 24 | 30 | 54 | 20% | 15% |
| Workflow Design and Integration | 4 | 39 | 43 | 16% | 18% |
| Configuration and Knowledge Management | 13 | 30 | 43 | 16% | 15% |
| Responsible Use, Data Protection, and Governance | 18 | 36 | 54 | 20% | 17% |

Exam Pack chia domain đúng theo tỷ lệ chính thức (mỗi đề 70 câu). 61 câu mới của Practice Exams dồn vào chọn model, quản trị và Project (câu 61–70 mỗi đề có vẻ là phần bổ sung theo exam guide v1.1). Lưu ý: `section` của Udemy khớp domain app đã gán cho câu cũ ở 254/341 câu (74%); lệch nhiều nhất là Udemy xếp Workflow Design mà app xếp Output Evaluation (20 câu). Dùng `section` làm domain khởi điểm cho câu mới, vẫn rà khi làm giàu.

## Tác giả

| Khoá mới | Tương ứng bộ cũ | Căn cứ |
|---|---|---|
| Practice Exams Claude Certified Associate Foundations CCAO-F | **Stephane Maarek** (Maarek 1–6) | Đề 1–6 khớp lần lượt đề NxSkillUp `ccao-f-udemy-stephane-maarek-01` … `-06` (cả 420 câu, cùng vị trí câu ở 382 câu); 341 câu cũ khớp đều thuộc nhóm Maarek, không câu nào thuộc Kane, Purcell hay "Đề cũ"; cùng 70 câu mỗi đề, có câu chọn 2, giải thích cùng mẫu "Correct option: ... Incorrect options: ..." như bộ 810. |
| Claude Certified Associate - Foundations Practice Exam Pack | **Frank Kane** (Kane 4–6) | Đề 1, 2, 3 khớp lần lượt đề NxSkillUp `ccao-f-udemy-frank-kane-04`, `-05`, `-06` (cả 210 câu, cùng vị trí); không câu nào có trong bộ 810 (đúng như Kane 4–6 trên NxSkillUp). Kane 1–3 (60 câu mỗi đề, theo exam guide v1.0) đã không còn trong khoá. |

API không trả tên giảng viên (`visible_instructors` trống), nên tác giả suy ra từ việc khớp với đề NxSkillUp. Purcell (LinkedIn) không có khoá tương ứng.

## Nhận xét: thay toàn bộ hay giữ câu cũ

**Không nên thay toàn bộ.** Lý do:

- Không câu nào đổi đáp án đúng: 359 câu cũ còn trong bộ mới vẫn đúng đáp án, đã làm giàu đủ, tiến độ học của người dùng gắn với id câu.
- 451 câu "bị bỏ" không phải câu sai: 60 câu Purcell đến từ nguồn khác, còn Kane 1–3 và "Đề cũ" là đề theo exam guide v1.0 mà tác giả rút khỏi khoá. Chúng vẫn là câu luyện tập tốt, nhưng nên rà những câu nói về domain đã bỏ ở v1.1 (Troubleshooting and Optimization) hoặc gọi tên model cụ thể.
- Phần thực sự mới là 271 câu: nên thêm vào Bộ đề chính.

Đề xuất theo nhóm:

1. **177 câu giống hệt**: giữ nguyên.
2. **182 câu đã sửa**: giữ id `ccao-f-NNN`, cập nhật chữ tiếng Anh theo bản mới (đáp án không đổi) và sửa bản dịch, `why` của đáp án bị viết lại; ghi vào `original.notes`. Validator đang so với `ccao-f-810.json`, nên cần một file bản sửa riêng (ví dụ `data/source/ccao-f-810-udemy-2026-12.json`, mỗi câu `n` kèm đề và đáp án mới) và cho validator ưu tiên file đó. Làm trước 3 câu đổi nội dung (108, 710, 779), sau đó 86 câu khác có đáp án đúng bị viết lại, cuối cùng 81 câu chỉ sửa đáp án sai.
3. **271 câu mới**: thêm như câu team, đánh số tiếp (mục dưới), làm giàu theo `docs/ENRICHMENT.md`. Sau đó cập nhật `src/data/examSets.json` để Maarek 1–6 và Kane 4–6 đủ 70 câu.
4. **451 câu bị bỏ**: giữ trong Bộ đề chính; có thể để riêng trong bộ con "Đề cũ" hoặc gắn nhãn "Đề theo exam guide v1.0", không xoá.
5. ~~Lấy lại Practice Exam 5 và 6~~: đã xong 2026-12-21, 18 câu thiếu đều là câu cũ.

## Đánh số câu mới (theo `docs/NUMBERING.md`)

> **Đã thay (2026-12-21):** Linh quyết định web CCAO-F chỉ còn 630 câu Udemy và cho reset tiến độ, nên cả 630 câu được đánh số lại `ccao-f-0001` … `ccao-f-0630` (Maarek đề 1–6 rồi Kane đề 1–3), không giữ số cũ. Xem `docs/NUMBERING.md` và `docs/CCAO-F-UDEMY-PLAN.md`; file nguồn là `data/source/ccao-f-udemy.json`. Phần dưới giữ lại làm lịch sử.

Không đánh số lại, không dùng lại số. Câu team thêm sau nối tiếp từ 811 và sang 4 chữ số từ 1000:

| Câu | id | Thứ tự |
|---|---|---|
| 61 câu mới của Practice Exams (Maarek) | `ccao-f-811` … `ccao-f-871` | Theo đề rồi theo vị trí câu (đề 1 câu 61–70, đề 2 câu 61–70, ..., đề 4 có thêm câu 41 đứng trước câu 61) |
| 210 câu của Exam Pack (Kane) | `ccao-f-872` … `ccao-f-999`, `ccao-f-1000` … `ccao-f-1081` | Theo đề 1, 2, 3 rồi theo vị trí câu |

- File nguồn mới `data/source/ccao-f-811-1081.json`, cùng cấu trúc `ccao-f-810.json` (`n`, `type`, `question`, `options`, `correct`, `explanation`, `links`), thêm `udemy: { course, quizId, pos, id }` để truy lại. Câu đã làm giàu lưu ở `src/data/questions/ccao-f/team/0811-0835.json`...
- Đã lấy lại Practice Exam 5 và 6: 18 câu thiếu đều là câu cũ, nên số câu mới giữ nguyên 271 (`ccao-f-811` … `ccao-f-1081`).
- Câu "đã sửa" giữ số cũ, không cấp số mới.
