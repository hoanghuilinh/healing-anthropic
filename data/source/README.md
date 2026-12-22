# Dữ liệu nguồn

## `ccao-f-810.json`

Bộ 810 câu CCAO-F lấy từ đề luyện thi CCAO-F trên Udemy (các bộ Practice Exam của Stephane Maarek và Frank Kane), công ty đã mua bản quyền, phát hành nội bộ trên NxSkillUp (NTQ); bộ phận pháp lý đã cho phép phát hành trên web này (2026-12-16). Nhãn "Đề thi thực" trên bản gốc là nhãn nội bộ, **không phải** đề thi thật. (Trước 2026-12-16 file này ghi nhầm là "do team tác giả tự viết".) Công ty đã cho phép công bố miễn phí cho cộng đồng, nên dữ liệu này được đưa vào repo công khai.

Đây là **dữ liệu thô** cào từ giao diện web. App không đọc trực tiếp file này: mỗi câu được chuyển sang schema của app và làm giàu (bản dịch, giải thích tiếng Việt...) theo quy trình trong `docs/ENRICHMENT.md`, rồi lưu ở `src/data/questions/ccao-f/team/`.

Cấu trúc mỗi câu:

| Trường | Ý nghĩa |
|---|---|
| `n` | Số thứ tự gốc, 1–810. **Giữ nguyên** làm số câu trong app (`ccao-f-001` … `ccao-f-810`). |
| `type` | `SINGLE_CHOICE` (658 câu, 4 đáp án) hoặc `MULTIPLE_CHOICE` (152 câu, chọn 2; 118 câu có 5 đáp án, 34 câu có 4). |
| `question` | Đề tiếng Anh. 56 câu là dạng sắp xếp thứ tự: các bước `(1) … (2) …` nằm trong đề, đáp án là dãy số như `2, 4, 1, 5, 3`. |
| `options` | `[{ key, text }]`. |
| `correct` | Các key đúng. |
| `explanation` | Giải thích gốc tiếng Anh (chữ thuần). |
| `links` | `[{ text, href }]` tới tài liệu chính thức của Anthropic (65 câu không có link). |

## Lỗi đã biết của dữ liệu cào về

Giữ nguyên nghĩa và đáp án gốc. Chỉ sửa lỗi hiển thị rõ ràng khi làm giàu, và ghi chú lại trong trường `original.notes` của câu đã làm giàu.

1. **Giải thích là chữ thuần**: mất in đậm và định dạng; link nằm riêng trong `links`.
2. **Mất con số ở cuối dòng**: trang gốc làm rơi con số đứng cuối một dòng, ví dụ câu 521 ("The correct sequence is 5, 1, 4, 2," thiếu ", 3") và câu 703 ("fell from 12 minutes to" thiếu số). Một phép quét tự động thấy 48 câu có dòng kết thúc bất thường, cần kiểm tra khi làm giàu: 36, 51, 52, 56, 60, 68, 73, 81, 93, 138, 196, 198, 222, 248, 256, 257, 301, 308, 345, 347, 391, 408, 416, 421, 427, 434, 464, 471, 477, 489, 508, 520, 521, 523, 567, 615, 625, 632, 643, 698, 703, 748, 766, 769, 780, 804, 805, 808. Danh sách này có thể có câu báo nhầm.
3. **Gắn nhầm chữ cái ở "Why not the others"**: nhiều câu có giải thích ngắn dạng "Why not the others: A …; B …" ghi sai chữ cái đáp án (lệch hoặc đảo chỗ), dù nội dung lý do vẫn đúng. Đã gặp ở câu 3, 29, 32, 58, 69, 78, 92, 94, 106, 129, 136, 142, 148, 161, 164, 177, 183, 186, 228, 235, 240, 258, 274, 277, 304, 327, 349, 354, 365, 379, 380, 384, 410, 412, 440, 448, 452, 492, 494, 506, 548, 574, 592, 631, 654, 664, 678, 687, 693, 704, 709, 718, 734, 735, 767, 771, 781, 800, 803, cả câu chọn 1 lẫn chọn 2. Khi làm giàu, đối chiếu từng lý do với nội dung đáp án, sửa chữ cái trong `original.explanationEn` và ghi vào `original.notes`. Đã rà đủ 810 câu.
4. **Câu 2**: giải thích đã được sửa tay trong lúc thu thập.
5. **Chưa có domain / chủ đề**: domain của từng câu được gán khi làm giàu, theo 7 domain trong `src/data/certs.ts` (tham khảo cách phân loại trong `docs/ccao-f-analysis.md`).

## `ccao-f-extra-118.json`

Bộ 118 câu CCAO-F sưu tầm thêm (thêm ngày 2026-12-05), trích nguyên văn từ một trang luyện thi HTML do người dùng cung cấp. Trang đó còn có các bộ CCAR-F (182), CCAR-P (119), Developer Foundation (85) và Developer Professional (208), chưa đưa vào repo.

Cấu trúc mỗi câu: `n` (số gốc 1–118, giữ làm id `ccao-f-x-001`…), `q` (đề tiếng Anh; câu sắp xếp có các bước `(1) … (2) …` trong đề), `type` (`single` 86 câu, `multi` 32 câu), `opts` `[{ k, t }]`, `ans`, `ex` (`vi`: bản dịch đề; `why`: vì sao đáp án đúng; `opts`: vì sao từng đáp án sai, dạng "diễn giải đáp án: lý do"), `note` (ghi chú của người sưu tầm, có ở một số câu).

Khi chuyển sang app (`src/data/questions/ccao-f/extra/0001-0118.json`): giữ nguyên đề, đáp án và chữ tiếng Anh; `ex.vi` thành `stem.vi`; với đáp án sai, phần trước dấu ":" thành `vi`, phần sau thành `why`; đáp án đúng dùng chung `ex.why` (đáp án đúng chưa có bản dịch riêng); `note` vào `original.notes`. Domain và `lessonRef` do Claude gán. Từ khoá, mẹo nhớ, "đề hỏi gì" và bẫy được bổ sung khi làm giàu theo lô 25 câu (cùng lúc dịch đáp án đúng và tách các bước của câu sắp xếp ra `steps`). Đã làm giàu đủ 118 câu.

So khớp tự động với 810 câu team: không có câu trùng (cao nhất 79% từ chung, ở câu 91 so với câu team 769, cùng chủ đề nhưng khác tình huống).

## `nxskillup-exams.json`

Danh sách câu của 13 đề CCAO-F trên NxSkillUp (trang Thi thử, nguồn "Đề luyện thi biên soạn"), lấy ngày 2026-12-16 bằng `scripts/nxskillup/capture-console.js` (dán vào Console của Brave khi đã đăng nhập; cách dùng ghi ở đầu file). Mỗi đề: `{ code, title, capturedAt, questions: [đề bài tiếng Anh], options: [[đáp án, ...], ...] }`, đúng thứ tự câu trong đề.

| Đề | Mã | Số câu |
|---|---|---|
| Practice Exam 1–6, Stephane Maarek (Udemy) | `ccao-f-udemy-stephane-maarek-01` … `-06` | 70 mỗi đề |
| Practice Exam 1–3, Frank Kane (Udemy) | `ccao-f-udemy-frank-kane-01` … `-03` | 60 mỗi đề |
| Practice Exam 4–6, Frank Kane (Udemy) | `ccao-f-udemy-frank-kane-04` … `-06` | 70 mỗi đề |
| Practice Exam 01, Matthew Purcell (LinkedIn) | `claude-ccao-f-practice-01` | 60 |

So khớp với `ccao-f-810.json` bằng `node scripts/nxskillup/match-exams.mjs`: ghi `nxskillup-exam-sets.json` (trước 2026-12-21 là `src/data/examSets.json`, các bộ đề con Maarek 1 … Purcell 1 của app cũ; nay app dùng đề Udemy) và báo cáo `docs/nxskillup-match.md`. Kết quả 2026-12-16: 599/810 câu thuộc một đề (không câu nào ở hai đề); câu 61–70 của các đề Maarek và cả ba đề Kane 4–6 không có trong bộ 810; 211 câu của bộ 810 không thuộc đề nào hiện có trên NxSkillUp. 60 câu Purcell cũng nằm trong bộ 810 (trước đây ghi là bộ 810 chỉ gồm đề Maarek và Kane).

## `ccdv-f-nxskillup.json` (và các chứng chỉ khác sau này)

Bộ câu chính của CCDV-F, lấy ngày 2026-12-16 từ NxSkillUp (nguồn "Đề luyện thi biên soạn", `REAL_EXAM`; không lấy câu do AI tạo) qua MCP server của NxSkillUp, bằng lượt luyện tập: mỗi câu trả lời xong NxSkillUp trả đáp án đúng và giải thích (lượt thi thì không). Công ty đã mua bản quyền, phát hành nội bộ trên NxSkillUp; xem mục `ccao-f-810.json` về phép phát hành.

- Lấy: `python3 scripts/nxskillup/study-harvest.py <MÃ> <certificationId> [số lượt tối đa]` (chạy trong thư mục có `mcp.sh` gọi MCP với token của người dùng; token không nằm trong repo). Mỗi lượt 50 câu; dừng khi 3 lượt liền không có câu mới. CCDV-F: 1128 câu sau 38 lượt (1900 câu trả lời trên tài khoản NxSkillUp của Linh, Linh đồng ý). Kho CCDV-F trên NxSkillUp có 1130 câu.
- Chuyển: `python3 scripts/nxskillup/harvest-to-source.py <harvest_MÃ.json> data/source/<mã>-nxskillup.json`. Chạy lại với dữ liệu lấy thêm thì câu cũ giữ số, câu mới nối sau.

Cấu trúc mỗi câu:

| Trường | Ý nghĩa |
|---|---|
| `n` | Số thứ tự theo lúc lấy, 1..N. Giữ làm số câu trong app. |
| `nxId` | Id câu trên NxSkillUp. |
| `type` | `SINGLE_CHOICE` hoặc `MULTIPLE_CHOICE`. CCDV-F: 947 câu chọn 1 (4 đáp án); 177 câu chọn 2 (145 câu 5 đáp án, 32 câu 4 đáp án); 4 câu 6 đáp án (3 câu chọn 3, 1 câu chọn 4). |
| `question` | Đề tiếng Anh. |
| `options` | `[{ key, text }]`, key A, B, C... theo thứ tự NxSkillUp trả về. |
| `correct` | Các key đúng. |
| `explanation` | Giải thích gốc tiếng Anh, dạng Markdown (in đậm, link), thường có phần "Correct options", "Incorrect options", "References". |
| `links` | `[{ text, href }]` tách từ "References" hoặc từ link trong giải thích (53 câu không có link). |

NxSkillUp không gắn câu vào domain hay đề (mọi câu ở chủ đề "General"); domain gán khi làm giàu, theo exam guide của chứng chỉ (`docs/exam-guide-<mã>.md`). Không có bản tiếng Việt.

## `ccdv-p-nxskillup.json`

Bộ câu chính của CCDV-P, lấy cùng cách như CCDV-F (mục trên) ngày 2026-12-16: 840 câu sau 12 lượt (600 câu trả lời). Kho CCDV-P trên NxSkillUp có đúng 840 câu; chủ đề "AI Generated" có 0 câu nên không có câu do AI tạo. Gồm 741 câu chọn 1 (4 đáp án) và 99 câu chọn 2 (5 đáp án); câu nào cũng có link.


## `ccar-f-nxskillup.json`

Bộ câu chính của CCAR-F, lấy cùng cách như CCDV-F ngày 2026-12-16: 907 câu sau 22 lượt (1100 câu trả lời; 9 lượt cuối không có câu mới). Kho CCAR-F trên NxSkillUp có đúng 907 câu và không có domain hay chủ đề "AI Generated", nên không có câu do AI tạo. Gồm 776 câu chọn 1 (4 đáp án), 54 câu chọn 2 với 5 đáp án và 77 câu chọn 2 với chỉ 4 đáp án (schema của app cần kiểm lại khi làm giàu). 847 câu có link, 60 câu không có link. 360 câu mở đầu bằng "SCENARIO: ... QUESTION: ..." theo các tình huống của đề thi kiến trúc.

## `ccar-p-nxskillup.json`

Bộ câu chính của CCAR-P, lấy cùng cách như CCDV-F ngày 2026-12-16: 1556 câu sau khoảng 39 lượt (lượt chạy bị ngắt một lần do lỗi phía NxSkillUp, chạy lại thì tiếp từ chỗ dừng). Kho CCAR-P trên NxSkillUp có 1581 câu, 7 domain đều chỉ có chủ đề "General" (không có chủ đề "AI Generated", nên không có câu do AI tạo). Còn thiếu 25 câu: các lượt cuối không ra câu mới nên dừng lại; cần thì chạy thêm sau. Gồm 1338 câu chọn 1 (4 đáp án), 172 câu chọn 2 (79 câu 4 đáp án, 93 câu 5 đáp án) và 46 câu chọn 3 (36 câu 6 đáp án, 10 câu 5 đáp án; giao diện cần nhãn "Chọn 3 đáp án" khi làm giàu tới). 1013 câu có link, 543 câu không có link. 205 câu mở đầu bằng "SCENARIO: ...".

## `udemy/` (bộ đề Udemy mới, lấy ngày 2026-12-21)

Bộ đề mới lấy từ các khoá Udemy Linh đã mua (CCAO-F 2 khoá, CCAR-P 2 khoá, CCDV-F 2 khoá, CCAR-F 1 khoá; danh sách và trạng thái ở artifact "Theo dõi lấy đề Udemy"); Linh cho phép đưa lên repo công khai như bộ cũ (2026-12-21). Lấy bằng `scripts/udemy/udemy-harvest.js` chạy trong Console trình duyệt đã đăng nhập (xem `docs/UDEMY-HARVEST.md`). Dữ liệu thô từ API `api-2.0`, không sửa tay.

| File | Khoá | Cập nhật trên Udemy | Đề | Câu |
|---|---|---|---|---|
| `udemy-practice-exams-claude-certified-associate-foundations-ccao-f.json` | Practice Exams Claude Certified Associate Foundations CCAO-F | 2026-12-04 | 6 | 420 (đủ 420 câu khác nhau sau khi lấy lại bằng script bản 6), 338 chọn 1 (4 đáp án), 82 chọn 2 (5 đáp án). Tác giả: Abhishek Singh, Stephane Maarek |
| `udemy-claude-certified-associate-foundations-practice-exam-pack.json` | Claude Certified Associate - Foundations Practice Exam Pack ("CCAO-F version 1.1") | 2026-12-19 | 3 | 210, đều chọn 1 (4 đáp án) |
| `udemy-practice-exams-claude-certified-architect-professional-ccarp.json` | **CCAR-P**: Practice Exams Claude Certified Architect Professional CCARP | 2026-12-05 | 6 | 420 (đủ 420 câu khác nhau), 312 chọn 1 (4 đáp án), 78 chọn 2 (5 đáp án), 30 chọn 3 (6 đáp án). Tác giả: Abhishek Singh, Stephane Maarek. `section` theo 7 domain CCAR-P |
| `udemy-practice-exams-claude-certified-developer-foundations-ccdv-f.json` | **CCDV-F**: Practice Exams Claude Certified Developer Foundations CCDV-F | 2026-12-05 | 6 | 420 (đủ 420 câu khác nhau), 343 chọn 1 (4 đáp án), 77 chọn 2 (5 đáp án). Tác giả: Abhishek Singh, Stephane Maarek. `section` theo 8 domain CCDV-F |
| `udemy-anthropic-claude-certified-architect-3-full-practice-exams.json` | **CCAR-F**: Claude Certified Architect Foundations - 6 Practice Exams | 2026-12-15 | 6 | 360 (đủ 360 câu khác nhau, 60 câu mỗi đề), đều chọn 1 (4 đáp án). Tác giả: Frank Kane. `section` theo 5 domain CCAR-F |
| `udemy-claude-certified-architect-professional-practice-exam-pack.json` | **CCAR-P**: Claude Certified Architect - Professional Practice Exam Pack | 2026-12-12 | 3 | 210 (đủ 210 câu khác nhau, đề "CCAR-P version 1.1"), 189 chọn 1 (4 đáp án), 21 chọn 2 (4 đáp án). Tác giả: Frank Kane. `section` theo 7 domain CCAR-P |
| `udemy-claude-certified-developer-foundations-practice-exam-pack.json` | **CCDV-F**: Claude Certified Developer - Foundations Practice Exam Pack | 2026-12-16 | 3 | 210 (đủ 210 câu khác nhau, đề "CCDV-F version 1.1"), đều chọn 1 (4 đáp án). Tác giả: Frank Kane. `section` theo 8 domain CCDV-F |

Cấu trúc: `{ harvestedAt, course, tests: [ { quiz, apiCount, questions: [ { id, assessment_type, prompt: { question, answers[], feedbacks[], explanation, links, relatedLectureIds }, correct_response, section } ] } ] }`. `question`, `answers`, `explanation` là HTML; `explanation` gồm đáp án đúng, lý do từng đáp án sai và link tài liệu. `correct_response` là chữ cái a, b, c… theo thứ tự `answers`. `section` là domain, ghi đúng tên 6 domain của exam guide v1.1 (trùng `src/data/certs.ts`); khớp domain app đã gán cho câu cũ ở 254/341 câu, nên vẫn rà lại khi làm giàu.

Lưu ý khi lấy lại: gọi `assessments/` **không** kèm `version=1`; có tham số đó API chỉ trả 60/70 câu mỗi đề (bản cũ của đề).

**Lỗi của lần lấy 2026-12-21:** "18 câu lặp" ở khoá Practice Exams không phải câu lặp thật mà là lỗi phân trang: cùng Udemy id xuất hiện hai lần trong Practice Exam 5 (11 câu) và 6 (7 câu), nên hai đề này chỉ có 59 và 63 câu khác nhau, thiếu 18 câu. Đã lấy lại cả khoá cùng ngày bằng script bản 6 (trang 100 câu, gộp theo id, lấy lại tới khi đủ): đủ 70/70 câu mỗi đề; 18 câu bù vào đều là câu cũ của Maarek 5 và 6. So khớp với bộ cũ: `npm run udemy:match-ccao-f` ghi `udemy/ccao-f-match.json`, báo cáo ở `docs/udemy-ccao-f-compare.md`.

## `ccao-f-udemy.json` (630 câu CCAO-F bộ Udemy, nguồn của web CCAO-F từ giai đoạn 3)

Tạo bằng `npm run udemy:build-ccao-f` (`scripts/udemy/build-ccao-f-source.mjs`) từ 2 file thô CCAO-F trong `udemy/` và `udemy/ccao-f-match.json`; chạy lại được, không sửa tay. Kế hoạch: `docs/CCAO-F-UDEMY-PLAN.md`. Cùng cấu trúc `ccao-f-810.json` (`{ cert, source, count, knownIssues, questions }`), mỗi câu thêm vài trường:

| Trường | Ý nghĩa |
|---|---|
| `n` | 1..630, đánh số lại: Maarek đề 1 câu 1–70 là 1–70, …, đề 6 là 351–420; Kane đề 1 là 421–490, đề 2 là 491–560, đề 3 là 561–630. id trong app `ccao-f-0001`… (`docs/NUMBERING.md`). |
| `type` | `SINGLE_CHOICE` (548 câu) hoặc `MULTIPLE_CHOICE` (82 câu, đều của Maarek, 5 đáp án chọn 2). |
| `question` | Đề, chuyển HTML sang văn bản: mỗi `<p>` một đoạn cách nhau một dòng trống; câu Kane "SCENARIO: ... QUESTION: ..." tách hai đoạn (hai `<br>`). Câu sắp xếp thứ tự giữ các bước "(1) ..." mỗi bước một đoạn (46 câu). |
| `options` | `[{ key, text }]`, key A, B, C... **theo đúng thứ tự `answers` của Udemy**. Câu cùng nội dung trong `ccao-f-810.json` có thứ tự đáp án khác (bộ 810 đã bị xáo): quyết định dùng thứ tự Udemy, nên key đáp án đúng của câu identical/revised thường khác bộ 810. |
| `correct` | Key đúng, từ `correct_response` của Udemy (đã kiểm 630/630). |
| `explanation` | Giải thích gốc: bỏ in đậm, nghiêng (như bộ 810); `<code>` thành `` `backtick` `` (6 câu); `<a>` giữ chữ của link; ảnh bỏ khỏi chữ. Không sửa chữ. |
| `links` | `[{ text, href }]` gom từ mọi link trong giải thích, bỏ trùng theo `href`. |
| `images` | URL ảnh minh hoạ trong giải thích (185 câu Maarek, dòng "via - ..." ngay sau ảnh vẫn giữ trong chữ). Chỉ có khi câu có ảnh. |
| `domain` | Id domain app (`src/data/certs.ts`) đổi từ `section` của Udemy. Lệch domain app đã gán cho câu cũ ở 88/359 câu. |
| `status` | `identical` (177), `revised` (182), `new` (271) theo `udemy/ccao-f-match.json`. |
| `oldN` | Số câu cũ trong `ccao-f-810.json` (chỉ câu identical/revised), để tra cứu và điền sẵn phần làm giàu. |
| `udemy` | `{ course: "maarek" \| "kane", test: 1..6, pos: 1..70, id }`: khoá, đề, vị trí trong đề, id câu trên Udemy. |
| `feedbacks` | Chỉ câu Kane (210 câu): giải thích riêng từng đáp án, `{ A: "...", B: "...", ... }`. |

Script kiểm và dừng nếu sai: đủ 630 câu, `n` không trùng, `oldN` không trùng (359 câu), đáp án đúng và thứ tự đáp án khớp Udemy (kiểm lại trên file đã ghi), câu identical khớp câu cũ (đề, tập đáp án, đáp án đúng), không còn thẻ HTML hay entity. Đề của 177 câu identical sau khi chuyển khớp nguyên văn (cả xuống dòng) với `ccao-f-810.json`. Câu identical n 90 (câu cũ 396) chỉ khác câu cũ một dấu phẩy trong một đáp án (`ccao-f-match.json` bỏ dấu câu khi so).

## `udemy-updates.json` (câu CCDV-F, CCAR-F, CCAR-P theo bản Udemy mới)

Tạo bằng `npm run udemy:exam-sets` (`scripts/udemy/build-exam-sets.mjs`), không sửa tay. Mỗi chứng chỉ một mảng: `status: "updated"` là câu có trong `<mã>-nxskillup.json` nhưng tác giả đã sửa đề, đáp án (giữ `n`), `"new"` là câu chưa có (số tiếp theo). Validator so các câu này với file này thay cho bản NxSkillUp.
