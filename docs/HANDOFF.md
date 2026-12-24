# Bàn giao (cập nhật 2026-12-21)

Dành cho một phiên Claude Code mới (máy khác hoặc tài khoản khác), không có bộ nhớ hay hội thoại trước. Đọc `CLAUDE.md` trước, rồi file này. Mọi thứ cần biết đều nằm trong repo; không phụ thuộc vào bộ nhớ (memory) của phiên cũ. Từ 2026-12-13 Linh đã xoá các hội thoại cũ và dọn các nhánh `claude/...` đã gộp; mọi PR từ #1 tới #50 đã gộp vào `main` (trừ #43, bản thử Kubai Icons, đóng không gộp). Ngày 2026-12-14: Linh chuyển sang tài khoản Claude khác và làm tiếp ở đó (xem mục 1a000); cuối ngày không còn PR mở, không còn nhánh nào ngoài `main`, không có việc dở dang.

## 1. Trạng thái hiện tại

- Web: https://anthropic-cert-prep.vercel.app/ (tự deploy khi push `main`; biến môi trường Supabase công khai, xem `.env.example`). Repo công khai (dự án cộng đồng; Linh mở lại công khai ngày 2026-12-16 sau một thời gian để private): https://github.com/hoanghuilinh/anthropic-cert-prep. Web vẫn công khai, không bắt đăng nhập.
- CCAO-F có đủ tính năng:
  - **Luyện tập:** lọc theo domain `?domain=`, theo bài `?lesson=`, nhảy tới câu `?q=`.
  - **Thi thử:** Đề đầy đủ theo đề thật CCAO-F (exam guide v1.1, từ 7/12/2026): 70 câu / 120 phút, 10 câu thử nghiệm không tính điểm chọn ngẫu nhiên, chỉ lộ ra sau khi nộp (`unscored` trong `ExamSession`). Mọi bài như đề thật (chỉ tiếng Anh, không popup thuật ngữ); chọn đề gốc hoặc Đề ngẫu nhiên, không còn Đề ngắn, Đề điểm yếu, ô ngôn ngữ, chế độ Như thi thật (bỏ ngày 2026-12-22). Đề thật đạt từ 720/1000 (điểm quy đổi); app dùng mốc tham khảo 70% số câu tính điểm. Trước 2026-12-06 app để 40 câu / 50 phút do tự đặt, không theo exam guide: đổi định dạng đề phải đối chiếu exam guide chính thức và ghi nguồn. Chia câu theo tỷ lệ domain đích (`weight` trong `src/data/certs.ts`), xáo thứ tự đáp án từng câu.
  - **Ôn câu sai:** lặp lại ngắt quãng 1/3/7 ngày.
  - **Lộ trình** 4 giai đoạn (thiết lập 3 câu hỏi), thẻ **Hôm nay** ở Trang chủ. Dưới lộ trình: tự đánh giá theo 21 kỹ năng (`selfcheck:<MÃ>`) và việc thực hành trên Claude theo mục 6 exam guide (`prep:<MÃ>`, `src/data/prep.ts`).
  - **Thống kê** có tỷ lệ đúng theo 21 kỹ năng; Luyện tập lọc theo kỹ năng `?skill=`.
  - **Flashcard** 68 thẻ thuật ngữ, vào là học ngay (không lịch ôn); **Bài học** (34 bài, 3–5 phút); **Thuật ngữ** (68, có "Đừng nhầm với"; đã bỏ đánh dấu "Chưa nắm" ngày 2026-12-22).
  - **Thống kê:** mức sẵn sàng, có công thức minh bạch.
  - Tiến độ học lưu ở localStorage.
- Bộ lọc bộ đề (`SetPicker`) có ở Luyện tập, Ôn câu sai và Thống kê (Thi thử chọn đề ngay trong danh sách đề). Lựa chọn dùng chung giữa các trang; lịch sử thi ghi lại bộ đề.
- Ngân hàng câu CCAO-F (từ 2026-12-21) chỉ còn **630 câu bộ Udemy** (`ccao-f-0001…0630`, `src/data/questions/ccao-f/udemy/`), đã làm giàu đủ, một Bộ đề chính chia 9 bộ đề con theo đề gốc: Maarek 1–6 (khoá Stephane Maarek, Abhishek Singh) và Kane 1–3 (khoá Frank Kane), mỗi đề 70 câu. Kế hoạch và bảng lô: `docs/CCAO-F-UDEMY-PLAN.md`. Bộ cũ (810 câu team, 654 câu Claude biên soạn, 118 câu sưu tầm) đã xoá khỏi app; dữ liệu thô vẫn ở `data/source/` (`ccao-f-810.json`, `ccao-f-extra-118.json`), mã nguồn cũ ở lịch sử git.
- Bốn chứng chỉ còn lại (CCAR-F, CCAR-P, CCDV-F, CCDV-P) đã mở từ 2026-12-22, dùng chung mọi tính năng (mục 1a0000000).
- **Giao diện (2026-12-06):** toàn bộ trang đã làm lại bằng shadcn/ui + Tailwind (preset `b1HXwyDE8`, icon Lucide, chế độ tối). Quy tắc bắt buộc ở `docs/ui-rules.md`; không còn `legacy.css`. Đã gộp vào `main`.

## 1a00000000. Phiên 2026-12-24 (cloud): Luyện tập có chế độ Xem đáp án

- **Yêu cầu của Linh:** người học muốn xem câu hỏi kèm đáp án để học trước, rồi mới chủ động ẩn đáp án để luyện.
- **Đã làm:** nút đổi "Xem đáp án / Tự làm" cạnh thẻ câu hỏi, cho cả 5 chứng chỉ (`PracticeModeToggle`, prop `study` của `QuestionCard`, khoá `practice:mode`). Xem đáp án không ghi lần trả lời.
- **Bố cục Luyện tập:** Linh chốt dùng cả 3 bản thử cùng bố cục cũ, người học tự chọn (Cơ bản, Hai cột, Phòng thi, Tập trung). Chi tiết ở `docs/ui-rules.md` mục 6 "Luyện tập". Góp ý sau này cho Luyện tập phải sửa và kiểm ở cả 4 bố cục.

## 1a0000000. Phiên 2026-12-22 (cloud): mở cả 5 chứng chỉ

- **Yêu cầu của Linh:** làm nốt 4 chứng chỉ, tính năng đồng bộ giữa các chứng chỉ (góp ý CCAO-F thì các chứng chỉ khác cũng đổi theo).
- **Mở:** `status: "active"` cho cả 5. Trang chủ từng chứng chỉ ở `/home/<mã>` (CCAO-F là `/`, xem `navHref`). Mỗi chứng chỉ nhớ bộ đề đang chọn riêng (`questionSet` của CCAO-F, `questionSet:<MÃ>` của chứng chỉ khác).
- **Đề gốc:** CCDV-F 9 đề, CCAR-P 9 đề, CCAR-F 6 đề (60 câu mỗi đề), ghép câu Udemy với ngân hàng NxSkillUp bằng `npm run udemy:exam-sets`. CCDV-P chưa mua khoá Udemy nên chỉ có "Tất cả bộ đề" và Đề ngẫu nhiên.
- **Cập nhật nội dung:** 153 câu tác giả đã sửa trên Udemy (nhất là câu Kane chọn 2 đổi thành chọn 1) thay theo bản mới, giữ id; 16 câu mới (ccdv-f-1129…1130, ccar-p-1557…1570). Câu ngoài đề gốc vẫn giữ trong "Tất cả bộ đề", chưa đối chiếu được với bản Udemy mới.
- **Bài học, thuật ngữ, flashcard, việc thực hành của 4 chứng chỉ mới:** 118 bài (CCDV-F 24, CCDV-P 25, CCAR-F 30, CCAR-P 39, mỗi kỹ năng một bài), 161 thuật ngữ (39, 42, 39, 41). Căn cứ là mô tả kỹ năng và lời giải trong ngân hàng đề; đã đối chiếu khoảng 20 con số dễ đổi với tài liệu chính thức ngày 2026-12-22, phần còn lại chưa đối chiếu từng câu.
- **Vercel:** lần gộp #221 bị từ chối vì "Deployment rate limited, retry in 24 hours"; PR #222 chờ gộp khoảng 10:50 sáng 23/12 (giờ Việt Nam) để kích hoạt lại. Từ nay gộp vào `main` mỗi ngày một lần (xem `CLAUDE.md`).

## 1a000000. Phiên 2026-12-21 (cloud): CCAO-F chuyển sang bộ Udemy

- **Lý do:** Linh thấy bộ Udemy là bộ chuẩn và mới nhất (exam guide v1.1), quyết định web CCAO-F chỉ còn câu Udemy, lọc theo đề; được reset tiến độ (web chỉ Linh dùng).
- **Lấy đề:** 7 khoá Udemy, 2.880 câu (`docs/UDEMY-HARVEST.md`, dữ liệu thô `data/source/udemy/`). CCAO-F: 630 câu, file nguồn `data/source/ccao-f-udemy.json` (`npm run udemy:build-ccao-f`).
- **Nguyên tắc:** lấy 100% từ Udemy (đề, đáp án theo đúng thứ tự, đáp án đúng, giải thích, link, domain), chỉ thêm phần tiếng Việt; không đổi đáp án; câu có giải thích mâu thuẫn đáp án thì ghi "Cần Linh xem" trong `original.notes` (26 lô không có câu nào). Validator so từng câu 100% với file nguồn.
- **PR:** nền móng #179, thư mục `udemy/` #180, 26 lô làm giàu #181–#206, chuyển web (PR "CCAO-F Udemy: chuyển web sang bộ Udemy").
- **Chuyển web:** nạp `ccao-f/udemy/`, xoá `ccao-f/team/`, `ai/`, `extra/`; `QUESTION_SETS` chỉ còn "core", `source` chỉ còn `"team"`; `examSets.json` tạo bằng `npm run udemy:exam-sets` (bản NxSkillUp cũ chuyển sang `data/source/nxskillup-exam-sets.json`); nhãn "Câu #N" có chú thích "Maarek 1, câu 5 trong đề gốc". Validator mặc định chặn câu CCAO-F ngoài bộ Udemy và đòi đủ 630 câu.
- **Reset tiến độ:** `SCHEMA_VERSION` 3 (`src/lib/kv.ts`) và `pruneRetired` (`src/lib/syncMerge.ts`, chạy cả khi gộp với Supabase để dữ liệu cũ ở máy khác không quay lại): bỏ lịch sử trả lời, Ôn câu sai, vị trí Luyện tập, bài thi dở theo id cũ, và lịch sử thi CCAO-F trước 2026-12-21 05:30 UTC.
- **Ghi chú nội dung chưa kiểm** (không ảnh hưởng đáp án): 0343, 0529, 0598 nói Claude không đọc được tên, mô tả Project; 0621, 0625 nói Project có công tắc "Use account memory"; 0374 đề gốc nhắc "the associate" chưa giới thiệu (lỗi gốc, giữ nguyên); 0231 nội dung gần context-memory nhưng Udemy xếp task-prompting.
- **Ưu tiên (Linh, 2026-12-21; đã thay bằng mục 1a0000000):** Linh đang ôn và sẽ thi CCAO-F trước, nên chỉ cải tiến và hoàn thiện CCAO-F (theo góp ý của Linh). Các chứng chỉ khác sau này dùng chung tính năng với CCAO-F, chỉ khác câu hỏi: làm tính năng dùng chung được cho mọi chứng chỉ, không viết riêng cho CCAO-F. **Không tự làm chứng chỉ khác** (CCAR-P, CCDV-F, CCAR-F từ dữ liệu Udemy) cho tới khi Linh bảo; không đổi trạng thái chứng chỉ nào.

## 1a00000. Phiên 2026-12-16 (cloud): bắt đầu 4 chứng chỉ còn lại

- **Thông tin kỳ thi** (PR #55): domain, tỷ lệ và kỹ năng chính thức của CCDV-F (v1.1, 8 domain), CCDV-P (v1.0, 8), CCAR-F (v1.2, 5), CCAR-P (v1.1, 7) trong `src/data/certs.ts`, thông tin kỳ thi trong `src/data/examInfo.ts`, tóm tắt ở `docs/exam-guide-<mã>.md`. Vẫn để "Sắp có". **CCAR-F khác định dạng:** 60 câu, không có câu không tính điểm, đề chia theo 4 trên 6 tình huống; `src/lib/exam.ts` đang cứng theo CCAO-F (70 câu, 10 không tính điểm), phải cấu hình theo chứng chỉ trước khi mở CCAR-F.
- **Lấy câu từ NxSkillUp qua MCP** (`https://nxskillup.ntq.solutions/api/v1/mcp`, token lưu bằng network secret của môi trường cloud, host `nxskillup.ntq.solutions`):
  - Lượt thi (EXAM) **không** trả đáp án qua MCP, kể cả sau khi nộp (đã thử Kane 4: nộp trống, 0%; Kane 5: trả lời 1 câu). Trên tài khoản Linh còn 7 lượt thi CCAO-F dở (Maarek 1–6, Kane 6) và Kane 5 dở 1 câu.
  - Lượt luyện tập (STUDY, `start_study_session` nguồn `REAL_EXAM`, tối đa 50 câu) trả `correctOptionIds`, giải thích từng đáp án và link tài liệu sau mỗi câu, kể cả khi trả lời sai; NxSkillUp ưu tiên câu chưa gặp. Không có bản tiếng Việt.
  - Linh đồng ý để Claude trả lời hàng nghìn câu trên tài khoản của Linh (điểm luyện tập thấp, nhiều thẻ FSRS đến hạn). Script (ở scratchpad của phiên, chưa đưa vào repo): mở lượt 50 câu, trả lời đáp án cố định, lưu đề, lựa chọn, đáp án, giải thích; dừng khi 3 lượt liền không có câu mới hoặc 60 lượt. Chạy lần lượt CCDV-F, CCDV-P, CCAR-F, CCAR-P.
- **Hạ tầng cho 4 chứng chỉ** (nhánh `claude/multi-cert-infra`): id Bộ đề chính `<mã>-0001` (4 chữ số, `docs/NUMBERING.md`), thư mục `src/data/questions/<mã>/team/` với `index.ts` rỗng; validator kiểm theo từng chứng chỉ (domain, kỹ năng, bài học, so với `data/source/<mã>-nxskillup.json`, tới 6 đáp án); `npm run enrich:prepare -- --cert <mã> <từ> <đến>`; `enrich:progress` thêm mục cho mỗi chứng chỉ có file nguồn; Thi thử theo `EXAM_FORMATS` (CCAR-F 60 câu, không có câu không tính điểm); trang Bài học, Thuật ngữ, Flashcard của chứng chỉ chưa có nội dung hiện "Sắp có". Vẫn để cả 4 chứng chỉ "Sắp có".
- **Việc tiếp:** đưa dữ liệu thô vào `data/source/<mã>-nxskillup.json` (CCDV-F đã có), rồi làm giàu theo lô như CCAO-F (domain theo exam guide của chứng chỉ, dịch, giải thích tiếng Việt, từ khoá), mở chứng chỉ khi đủ câu. Bài học, thuật ngữ cho từng chứng chỉ chưa có.

## 1a0000. Phiên 2026-12-16 (trên máy): chia Bộ đề chính theo đề gốc NxSkillUp

- **Lấy đề:** dùng Claude in Chrome trên Brave của Linh (đã đăng nhập NxSkillUp; computer use chỉ được xem trình duyệt). Trang Thi thử → CCAO-F → "Đề luyện thi biên soạn" có 13 đề. Câu hỏi lấy từ phản hồi `GET /api/v1/sessions/<id>/questions` khi bấm "Bắt đầu thi" (API cần token của trang nên không gọi thẳng; đề giữ thứ tự câu gốc). Script dùng lại: `scripts/nxskillup/capture-console.js` (dán vào Console). Mỗi đề đã tạo một lượt thi dở trong Lịch sử NxSkillUp của Linh. Dữ liệu: `data/source/nxskillup-exams.json` (870 câu).
- **So khớp:** `node scripts/nxskillup/match-exams.mjs` → `src/data/examSets.json` và `docs/nxskillup-match.md`. 599/810 câu thuộc một đề: Maarek 1, 2, 3, 5, 6 mỗi đề 60/70, Maarek 4 59/70 (câu 41 và 61–70 không có), Kane 1–3 và Purcell 1 đủ 60/60, **Kane 4–6 (210 câu dạng SCENARIO) không có câu nào trong bộ 810**. 4 câu khớp gần đúng vì NxSkillUp đã sửa chữ (ví dụ câu 710). **211 câu của bộ 810 không thuộc đề nào** hiện có trên NxSkillUp.
- **App:** bộ lọc bộ đề (`SetPicker`) có nhóm "Bộ đề chính theo đề gốc" với Maarek 1 … Purcell 1 (Kane 4–6 hiện mờ, "chưa có trong bộ"), dùng ở Luyện tập, Thi thử, Ôn câu sai, Thống kê; bộ con giữ thứ tự câu đề gốc. Kiểu `ExamSetId`, `QuestionSetFilter` ở `src/lib/types.ts`; `EXAM_SETS`, `filterBySet` ở `src/data/questionSets.ts`. Validator kiểm tra `examSets.json` (câu có thật, không trùng).
- **Đề cũ** (phiên cloud, cùng ngày): 211 câu không thuộc đề nào gom thành bộ đề con `old`, tên "Đề cũ", cuối nhóm "Bộ đề chính theo đề gốc" (`match-exams.mjs` tự tạo lại).
- **Có thể làm tiếp:** thêm 270 câu NxSkillUp chưa có (Maarek 61–70, Maarek 4 câu 41, Kane 4–6) vào Bộ đề chính từ `ccao-f-811` (cần lấy thêm đáp án đúng và giải thích, ở trang kết quả sau khi nộp bài); tìm nguồn của 211 câu không thuộc đề nào.

## 1a000. Phiên 2026-12-14 (tài khoản mới): rà bộ Claude biên soạn, sửa tương phản (PR #50)

- **Bộ Claude biên soạn:** sửa hình thức đáp án để người học không đoán được nhờ độ dài hay vị trí: cân độ dài 101 câu chọn 1, thêm lựa chọn thứ 5 cho 38 câu chọn 2, chia đều cặp đáp án đúng của 99 câu chọn 2, cân lại 55 câu để đáp án đúng dài nhất ở 17,5% (chuẩn 15–20%). Số liệu trước / sau và chỉ số cần đo khi viết câu mới: cuối `docs/ccao-f-analysis.md`. Đổi thứ tự đáp án làm dòng "Lần trước: chọn A, C" của câu chọn 2 đã làm trước đó có thể chỉ sai chữ cái (đúng / sai vẫn đúng).
- **Kiểm tra web thật** (10 trang, 375px và 1280px, sáng và tối, axe-core): không lỗi console, không tràn ngang. Lỗi duy nhất là tương phản chữ phụ trên nền `muted` (4.34:1): đổi `--muted-foreground` sáng sang `oklch(0.53 0 0)`, ghi ở `docs/ui-rules.md` mục 10.
- Đã đối chiếu câu ai-400 với bài memory hiện hành: xoá chat không xoá các mục memory tạo từ chat đó, đáp án giữ nguyên.

## 1a00. Phiên 2026-12-07 (tiếp): màu thương hiệu theo chứng chỉ (PR #46)

- Bỏ màu Amber của preset. `primary`, `chart-*`, `sidebar-primary`, `cert` lấy từ họ màu Tailwind của chứng chỉ đang học, trùng màu huy hiệu: CCAO-F `emerald`, CCDV-F `sky`, CCDV-P `indigo`, CCAR-F `purple`, CCAR-P `rose`. Sáng: `primary` bậc 700 chữ trắng; tối: bậc 400 chữ bậc 950.
- Cách làm: `data-cert` trên `<html>` (script `certThemeScript` trong `layout.tsx` chạy trước khi trang hiện, `AppShell` cập nhật khi chuyển trang), mỗi chứng chỉ một khối `--brand-*` trong `globals.css`.
- Ô đáp án đang chọn và ô câu đang xem trong danh sách câu dùng màu trung tính, để "đang chọn" không bị nhầm với Đúng / Sai (emerald gần `success`, rose gần `destructive`).
- Quy tắc đầy đủ: `docs/ui-rules.md` mục 2. Thêm chứng chỉ mới thì tránh họ xanh lá và đỏ.

## 1a0. Phiên 2026-12-07: đã thử Kubai Icons, không dùng

- Đã thử chuyển icon sang Kubai Icons (https://icons.kubai.design/), kiểu Layered (PR #42, đã gộp rồi revert) và bản Layered cho nav + Line cho icon tiện ích, nav 24px, icon mục đang mở tô màu chứng chỉ (PR #43, đóng không gộp). **Linh quyết định không dùng, giữ Lucide.** Không đề xuất lại bộ này cho điều hướng hay icon trong nút.
- Lý do:
  - Icon Layered quá chi tiết, ở 16 đến 24px khó nhận ra tính năng; phải tới khoảng 48px mới nhìn rõ, chỉ hợp với thẻ hoặc khối UI lớn.
  - Tương phản kém: các lớp con pha trắng, có độ trong suốt, kể cả khi tô màu đậm hơn.
  - Icon nào cũng có animation khi rê chuột là lạm dụng, gây khó chịu và nặng hiệu suất.
- Giữ lại một ý từ đợt thử, áp cho Lucide: icon của mục nav đang mở tô màu huy hiệu chứng chỉ (`text-cert`, token `--cert` theo `data-cert`, CCAO-F xanh lá), xem `docs/ui-rules.md` mục 2 và 6.

## 1a. Phiên 2026-12-06 (cuối ngày): theo exam guide chính thức

- **Nguyên tắc:** mọi thông tin về kỳ thi lấy từ exam guide chính thức; tóm tắt, link PDF và lịch sử ở `docs/exam-guide-ccao-f.md`. Trước đó app tự đặt đề 40 câu / 50 phút và 7 domain ước lượng: đã sửa.
- **6 domain chính thức v1.1** (`src/data/certs.ts`, kèm 21 kỹ năng): 1228 câu, 29 bài học, 53 thuật ngữ đã gán lại; cách chuyển ghi trong `docs/exam-guide-ccao-f.md`. Câu AI nằm ở `ai/<domain mới>.json`; slug bài học giữ tiền tố cũ (validator không còn bắt slug trùng domain).
- **Trang Về kỳ thi** (`/exam-info/<cert>`, `src/data/examInfo.ts`): định dạng đề, chấm điểm, domain và kỹ năng, đăng ký, quy định, thay đổi so với v1.0.
- **Thi thử:** đề đầy đủ 70 câu / 120 phút với 10 câu không tính điểm; chỉ đề như thật (đề gốc hoặc Đề ngẫu nhiên); nhịp làm bài, nhắc giờ; rà soát trước khi nộp; điểm quy đổi ước tính; phân tích thời gian và đổi đáp án (`time`, `first` trong `ExamSession`).

## 1b. Phiên 2026-12-06: chuyển sang thanh bên (PR #3, đã gộp)

- Bỏ top nav, thay bằng **thanh bên** shadcn (`AppShell`, `AppSidebar`, `src/lib/nav.ts`): nav chia nhóm Tổng quan, Luyện thi, Học; chọn chứng chỉ ở đầu; giao diện sáng / tối và tài khoản ở chân; thu gọn còn icon (Ctrl/Cmd + B); dưới 1024px thành Sheet.
- **Mọi trang cùng độ rộng** `max-w-4xl` (trước đây 3xl và 5xl xen kẽ làm nội dung co dãn khi chuyển trang).
- **Chế độ tập trung** khi đang làm bài Thi thử: thanh bên tự thu về icon.
- **Trang chủ thành bảng điều khiển** (`Dashboard`): việc nên làm hôm nay, mức sẵn sàng, tiến độ theo domain; người mới thấy lộ trình 3 bước.
- Quy tắc mới ở mục 5, 6 của `docs/ui-rules.md`.

## 1c. Phiên 2026-12-06 (tiếp): các PR đã gộp vào `main`

Cách làm hiện tại: mỗi việc một nhánh `claude/<chủ đề>-<số>` tạo từ `main`, mở PR nháp, Linh duyệt ("Duyệt tất cả theo đề xuất") thì squash merge, đợi Vercel deploy rồi kiểm tra web thật bằng Playwright.

| PR | Nội dung |
|---|---|
| #4, #5 | Logo CertPrep và favicon SVG, huy hiệu SVG cho 5 chứng chỉ (`public/certs/`). |
| #6 | Ba chế độ ngôn ngữ Song ngữ / Tiếng Anh / Tiếng Việt (`LangToggle`, thiết lập chung `lang`). |
| #7 | Trạng thái active của `ToggleGroup` dựa vào `aria-checked` vì Tooltip ghi đè `data-state`. |
| #8 | Luyện tập: danh sách câu (`Sheet`), nhớ vị trí theo bộ lọc (`practice:pos`), tiến độ thật. |
| #9, #11 | Lộ trình học (`src/lib/plan.ts`, `Roadmap`, `PlanSetup`, `TodayCard`); tổng số chặng tính cả chặng Nước rút. |
| #10 | Dòng "Khi nào dùng" ở khối tiêu đề, thanh "Đang theo lộ trình" (`PlanBar`). |
| #12 | Flashcard làm lại: bỏ lượt học, lịch ôn và tự chấm; lọc domain, mặt trước Thuật ngữ / Nghĩa, thứ tự Mặc định / Xáo thẻ, danh sách thẻ, vuốt trên màn hình cảm ứng. Thứ tự A–Z dùng chung với Thuật ngữ (`src/lib/terms.ts`); trang Thuật ngữ có nút "Lật thẻ này". Bỏ huy hiệu thẻ đến hạn ở thanh bên, Trang chủ, Hôm nay. |
| #13 | Thi thử: ô ngôn ngữ cạnh ô bộ đề (lưới 2 cột), nút "Bắt đầu" đứng riêng. |
| #14 | `Select` dùng chung: nhãn dài rút gọn bằng "…", chevron luôn hiện, `title` là nhãn đầy đủ (sửa ở `ui/select.tsx`). |
| #15, #16 | Ôn câu sai, Thống kê: ô bộ đề trong lưới 2 cột; khoảng cách giữa các khối `gap-6`. |
| #17 | Thuật ngữ: bỏ "Lật thẻ này" và "Có trong N câu"; chế độ Gọn / Chi tiết, chỉ mục A–Z, tô chữ khớp khi tìm, dòng "Đừng nhầm với" (`CONFUSABLE_PAIRS` trong `src/data/glossary.ts`), đánh dấu "Chưa nắm" (`terms:weak`, lọc ở Thuật ngữ và Flashcard). Bỏ footer; miễn trừ ngắn ở chân thanh bên. Mô tả trang nói rõ quy tắc viết hoa thuật ngữ (giữ cách viết trong đề). |
| #18 | `WeakToggle`, `Confusables`, `useWeakTerms` dùng chung (`src/components/WeakTerm.tsx`); "Thuật ngữ liên quan" cuối bài học có định nghĩa, "Đừng nhầm với", "Chưa nắm"; thẻ Hôm nay có việc phụ "Ôn N thuật ngữ chưa nắm" (Flashcard `?filter=weak`). |
| #19 | Popup thuật ngữ trong câu hỏi có "Đừng nhầm với" và "Chưa nắm"; thêm 12 cặp dễ nhầm (34 cặp, 52/53 thuật ngữ có cặp, trừ AI Fluency); `PageHeader` giữ nút bên phải khi mô tả dài. |
| #20 | Thanh bên: rê chuột lên mục đang mở thì vẫn nền trắng, bóng đậm hơn (`shadow-md`), mục chưa mở vẫn xám; thẻ tài khoản trắng; dải chọn Sáng / Tối (`ThemeToggle`, kiểu tab, có icon), mặc định sáng, nhớ lựa chọn và đồng bộ qua tài khoản (khoá `theme`, `ThemeSync` trong `theme-provider.tsx`), màu thanh địa chỉ theo giao diện. Bỏ dòng miễn trừ ở chân thanh bên và chữ "không chính thức" trong mô tả trang. |

Quy tắc thanh công cụ (lưới cột bằng nhau) và vị trí nút sang trang liên quan đã ghi ở mục 5, 6 của `docs/ui-rules.md`; ô bộ đề đứng một mình (Ôn câu sai, Thống kê) cũng đặt trong lưới 2 cột.

## 2. Đã làm trong phiên 2026-12-05

| Commit | Nội dung |
|---|---|
| `49af11f` … `1628726` | Bộ Claude biên soạn, câu 176–300 (mỗi lô 25 câu một commit). Bộ đạt 300 câu. |
| `c8bb138` | Duyệt bộ Claude: sửa câu ai-239 (tính năng không có trong tài liệu chính thức), thêm nguồn cho ai-247. |
| `3a040b4` | **Tối ưu tải dữ liệu.** Các trang Luyện tập, Thi thử, Ôn câu sai, Thống kê chỉ nhận danh mục nhẹ `QUESTION_META`. Nội dung đầy đủ là tệp tĩnh `/data/q/<id>` (`src/app/data/q/[id]/route.ts`), tải khi cần qua `src/lib/questionLoader.ts`. Mỗi trang giảm từ 5,7 MB xuống khoảng 420 KB. Chi tiết: mục "Lưu ý kích thước" trong `docs/ENRICHMENT.md`. |
| `ceb8c2f` | **Duyệt toàn bộ 1228 câu**, xem chi tiết bên dưới. |
| `9bf0858` | Câu 574: bản gốc chỉ có tiếng Việt. Đã viết `stem.en` và `options[].en` bằng tiếng Anh (dịch từ bản Việt, ghi trong `original.notes`). Validator bỏ qua việc so chữ gốc cho riêng câu này (`EN_TRANSLATED_FROM_VI` trong `scripts/validate-questions.ts`). |
| (commit bàn giao) | Thêm `npm run audit:vi` (`scripts/audit-vi-length.mjs`) và viết lại file này. |

**Kết quả duyệt 1228 câu (`ceb8c2f`):**

- **Lỗi lớn:** bản tiếng Việt của đáp án sai bị rút gọn, còn đáp án đúng thì dịch đủ, nên chọn câu tiếng Việt dài nhất là đoán được đáp án (bộ chính 65%, bộ Claude 54%, bộ sưu tầm 100%). Cách sửa:
  - Dịch lại đầy đủ mọi đáp án của 861 câu, và cả đề của bộ sưu tầm.
  - Cân lại 148 câu mà đáp án đúng vẫn dài hơn hẳn.
  - Kết quả: tỷ lệ "đáp án đúng dài hơn mọi đáp án sai trên 10%" giờ ngang với bản tiếng Anh. Kiểm tra lại bất cứ lúc nào bằng `npm run audit:vi`.
- **Giải thích:** viết lại 321 giải thích (`why`) quá ngắn thành 1–2 câu nói rõ vì sao.
- **Link nguồn:** 112/112 link còn sống (HTTP 200).
- **Chuẩn mới** đã ghi vào `docs/ENRICHMENT.md`: dịch mọi đáp án với cùng mức chi tiết; `why` khoảng 15–40 từ.

## 2b. Phiên tối 2026-12-05: kiểm tra web, duyệt bài học và thuật ngữ

| Commit | Nội dung |
|---|---|
| (không có commit) | **Kiểm tra web thật** sau `ceb8c2f` và `9bf0858`: câu 574 ở chế độ "Luyện đọc tiếng Anh" và x-004 song ngữ hiển thị đúng, nộp đáp án và giải thích đúng; dữ liệu `/data/q/<id>` trên web khớp repo; 37 trang (8 trang chính + 29 bài học) đều HTTP 200, không lỗi JS. |
| `2400c95` | **Duyệt 29 bài học** theo Help Center, Claude Docs và Claude Academy hiện hành (xem bên dưới). |
| `cb2b6c3` | **Duyệt 52 thuật ngữ:** sửa 14 định nghĩa, thêm thuật ngữ **Fable** (nay 53), sửa link. |

**Điểm chính đã sửa:**

- **Model:** tài liệu hiện có bốn dòng Haiku, Sonnet, Opus, **Fable** (mạnh nhất). Opus là mặc định trên gói Pro, Max, Ultra, Team và là điểm khởi đầu Anthropic khuyên. Khi kết quả chưa đạt: sửa prompt, rồi tăng effort, rồi mới đổi model. Bộ câu team lại hay coi Sonnet là "mặc định hằng ngày", nên bài học nêu cả hai cách nhìn. Bài đổi tiêu đề thành "Chọn model: Haiku, Sonnet, Opus hay Fable" (slug giữ nguyên).
- **Effort và thinking:** effort có các mức Low tới Max; thinking là thiết lập riêng, luôn bật ở các model mới nhất.
- **Projects:** RAG chỉ trên gói trả phí, tự bật khi gần giới hạn context; chia sẻ có quyền Can view, Can edit; chat trong Project vẫn riêng tư.
- **Skills:** là thư mục hướng dẫn, chỉ nạp khi cần, cần bật code execution; Owner gói Team, Enterprise cấp Skill cho cả tổ chức.
- **Memory, incognito:** mỗi Project có memory riêng; chat search trong Project chỉ tìm trong Project đó; incognito chỉ mở ngoài Project, vẫn lưu giữ ít nhất 30 ngày; tắt Memory cho một chat qua menu "+". Personal preferences nay tên là "Instructions for Claude".
- **Research, connector:** Research dùng cả connector đã bật, cần bật web search; connector kế thừa quyền của từng người và có thể thao tác (tạo, sửa); Owner giới hạn hành động.
- **4D:** thêm các thành phần con (Problem, Platform Awareness, Task Delegation; Product, Process, Performance; Creation, Transparency, Deployment) và vòng lặp Description-Discernment.
- **Link:** 6 link bị chuyển hướng đã thay bằng địa chỉ mới; `strengthen-guardrails` nay trỏ sang "Reduce hallucinations"; thêm nguồn "Mitigate jailbreaks and prompt injections".
- **Nhóm Prompting và Reliability:** khớp tài liệu, không cần sửa.

**Môi trường cloud:** đã tạo môi trường riêng `anthropic-cert-prep` cho phép truy cập web Vercel và các trang tài liệu Anthropic (support.claude.com, platform.claude.com, academy.claude.com, www.anthropic.com, claude.com...). Môi trường mặc định chặn các host này.

## 2c. Phiên tối 2026-12-05 (tiếp): duyệt giao diện và các đề xuất 2–4

| Commit | Nội dung |
|---|---|
| `05ef0a5` | **Duyệt giao diện trên web thật** (desktop, iPhone, chế độ tối, luồng Thi thử bắt đầu, làm dở, tải lại, nộp, xem lại; Ôn câu sai; Thống kê). Sửa: thẻ chứng chỉ tràn ngang 33px trên mobile; tương phản chữ trên nút cam (chế độ tối dùng chữ tối, chế độ sáng đậm màu cam thành `#b4552f`); làm tiếp bài dở mở ở câu chưa trả lời đầu tiên; bấm "Nộp bài" ở cuối trang thì cuộn lên hộp xác nhận; rút ngắn placeholder ô tìm thuật ngữ. |
| `b60af8f` | **Validator cảnh báo** khi bản tiếng Việt lộ đáp án qua độ dài (cùng quy tắc `audit:vi`, không chặn build). |
| `3b6918f` | Cân lại bản tiếng Việt của 10 câu bị cảnh báo; hiện không còn cảnh báo. |
| `d78acef` | Bỏ chữ cái "(B)", "(E)" trong 80 dòng giải thích bộ sưu tầm (cần trước khi xáo đáp án). |
| `86bf812` | **Thi thử:** chia câu theo tỷ lệ domain đích (trước đây theo số câu trong ngân hàng, AI Fluency chiếm 12% so với đích 7%); domain thiếu câu thì phần thiếu chia cho domain khác. Mức sẵn sàng ở Thống kê dùng cùng trọng số. **Xáo đáp án** từng câu khi bắt đầu, nhãn A, B, C theo vị trí, đáp án vẫn lưu theo mã gốc; phần xem lại dùng cùng thứ tự. |

Thêm: **lint sạch** (`c0da8ae`): đọc localStorage qua hook `useSyncExternalStore` trong `src/lib/storage.ts`, `useNow` thay `Date.now()` khi render. **Ôn câu sai xáo đáp án** mỗi vòng ôn (`seededShuffle` trong `src/lib/exam.ts`, cùng nhãn A, B, C theo vị trí như Thi thử); Luyện tập giữ thứ tự gốc.

**Lưu ý khi thêm chứng chỉ mới:** khai báo `weight` cho từng domain trong `src/data/certs.ts` khi đã có số liệu đề thật; chưa có thì Thi thử chia theo số câu mỗi domain. Không viết chữ cái đáp án trong `why`, `tip` (Thi thử xáo đáp án).

## 2d. Đồng bộ tiến độ qua Supabase

- **Project Supabase** `anthropic-cert-prep` (gói miễn phí, Singapore) của Linh. Bảng `public.progress` tạo bằng `supabase/progress.sql` (RLS: mỗi người chỉ đọc, ghi dòng của mình; khách chưa đăng nhập không có quyền). Đăng nhập bằng Google (đã bỏ đăng nhập bằng link email theo ý Linh: lạ và khó hiểu với người dùng). Provider Email trong Supabase cũng đã tắt (2026-12-05), chỉ còn Google. Auth → URL Configuration: Site URL là web thật, Redirect URLs gồm web thật và `http://localhost:3000/**`.
- **Vercel** có `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Config, mọi môi trường). Chạy máy nhà: chép `.env.example` thành `.env.local`.
- **Code:** `src/lib/sync.ts` (client, đăng nhập, tự đồng bộ khi mở trang, khi quay lại tab, 4 giây sau mỗi thay đổi), `src/lib/syncMerge.ts` (gộp: attempts và exam:history cộng dồn, review và cards lấy mục có updatedAt mới hơn, lessons:read hợp lại, còn lại lấy bản sửa sau cùng theo `_mtimes`), `src/components/AccountMenu.tsx` (nút Đăng nhập / tên tài khoản trên thanh điều hướng; đồng bộ chạy ngầm, chỉ hiện nút Thử lại khi lỗi; chưa đăng nhập thì chỉ có nút "Tiếp tục với Google"). `kv.ts` ghi thời điểm sửa từng khoá vào `acp:_mtimes`.
- **Khi thêm khoá localStorage mới:** ghi qua `writeJSON` (để có thời điểm sửa và được đồng bộ); nếu là danh sách cộng dồn thì thêm quy tắc gộp trong `syncMerge.ts`.
- **Đã kiểm tra:** RLS chặn khách chưa đăng nhập (gọi thẳng API); luồng hai máy chạy thử bằng Playwright với phiên giả và Supabase giả lập (A đẩy, B kéo và gộp, B trả lời sai thì tự đẩy, A thấy). Linh đã đăng nhập bằng email thật và đồng bộ thành công trên web thật (lần đầu báo lỗi vì thiếu dòng `grant`, đã chạy lại `supabase/progress.sql`). Lỗi đồng bộ hiện trong menu tài khoản (chấm đỏ cạnh tên, nút Thử lại, thông báo của Supabase).
- **Quyết định (Linh, 2026-12-05):** web không bắt đăng nhập; chưa đăng nhập thì học bình thường, lưu trên máy. Đăng nhập là để lưu vào tài khoản và dùng trên nhiều máy. Giao diện theo kiểu phổ biến (nút Đăng nhập, menu tài khoản), không có nút "Đồng bộ" riêng.
- **Đăng nhập Google:** đã bật (2026-12-05). OAuth client loại Web application trong project Google Cloud `anthropic-cert-prep` của Linh (app `CertPrep`, chỉ xin email và profile), JavaScript origin là web thật, redirect URI `https://bongvttwpjqdohqztxve.supabase.co/auth/v1/callback`; Client ID và secret nhập trong Supabase (Authentication → Sign In / Providers → Google). Client secret không lưu ở repo. Linh đã đăng nhập Google bằng cùng email với tài khoản email cũ: Supabase gộp vào một tài khoản, tiến độ giữ nguyên.
- **Lời nhắc đăng nhập** (`src/components/LoginNudge.tsx`, ở Luyện tập và Thống kê): chưa đăng nhập và đã làm từ 10 câu thì hiện một dòng gợi ý đăng nhập Google; "Để sau" ghi `acp:nudge:login` để không hiện lại.
- **Gói miễn phí:** project tạm dừng sau khoảng một tuần không dùng (vào dashboard khôi phục).

## 3. Quyết định đã chốt

1. Bộ 810 câu lấy từ đề luyện thi CCAO-F trên Udemy (các bộ Practice Exam của Stephane Maarek và Frank Kane) và đề Practice Exam 01 của Matthew Purcell (LinkedIn), chia theo đề ở `src/data/examSets.json`, công ty đã mua bản quyền, phát hành nội bộ trên NxSkillUp (NTQ); bộ phận pháp lý đã cho phép phát hành trên web này (2026-12-16). Trước 2026-12-16 tài liệu ghi nhầm là "do team tự viết". Repo từng chuyển sang private theo yêu cầu của Linh, rồi mở lại công khai cùng ngày (2026-12-16) vì là dự án cộng đồng; web công khai, không cần đăng nhập bằng email công ty.
2. **Đánh số** (chi tiết: `docs/NUMBERING.md`). Không đánh số lại, không dùng lại số.
   - Câu team giữ số gốc (`ccao-f-001…810`); câu team thêm sau bắt đầu từ 811.
   - Câu Claude viết dùng `ccao-f-ai-…`; câu viết thêm sau bắt đầu từ 301.
   - Câu sưu tầm dùng `ccao-f-x-…`.
3. **Câu team và câu sưu tầm:** giữ nghĩa, đáp án và chữ tiếng Anh gốc. Validator so `options[].en` với dữ liệu thô và báo lỗi nếu khác, nên kể cả lỗi chính tả trong bản gốc cũng giữ nguyên (ví dụ x-061 "team member’s store"). Chỉ sửa lỗi hiển thị và ghi vào `original.notes`. Chuẩn: `docs/ENRICHMENT.md`.
4. **Bộ Claude biên soạn** phải tốt nhất và giống đề thật, vì người học có thể dựa vào bộ này nhiều nhất:
   - Phương án sai hợp lý.
   - Đáp án đúng chia đều A/B/C/D.
   - Đáp án đúng chỉ dài nhất ở khoảng 15–20% câu chọn 1.
   - Kiểm chứng sự thật theo tài liệu chính thức của Anthropic.
   - Được đề xuất thêm câu (vượt 300) hoặc tính năng giống đề thật nếu có lý do.
5. **Làm xong CCAO-F rồi mới sang chứng chỉ khác.** Không tự bắt đầu chứng chỉ khác. Mỗi chứng chỉ sau có cùng cấu trúc:
   - **Bộ chính:** lấy từ NxSkillUp, chỉ nguồn "Đề luyện thi biên soạn" (`REAL_EXAM`), **không lấy câu do AI tạo** (`AI_GENERATED`) (Linh, 2026-12-16). Cách lấy: mục 1a00000.
   - ~~Bộ Claude biên soạn khoảng 300 câu~~: **bỏ** cho 4 chứng chỉ mới (Linh, 2026-12-16). Chỉ CCAO-F có bộ này.
   - **Bộ sưu tầm:** từ file HTML người dùng có (`Downloads/Claude Cert Practice.html` trên máy người dùng: CCAR-F 182, CCAR-P 119, Developer Foundation 85, Developer Professional 208 câu). Nếu không thấy file thì hỏi người dùng.
6. **Câu gốc chỉ có tiếng Việt:** viết bản tiếng Anh, ghi vào `original.notes`, và thêm số câu vào `EN_TRANSLATED_FROM_VI` (đã làm với câu 574).

## 4. Việc chưa làm, cần kiểm tra

- [x] **Kiểm tra web thật** sau các deploy `ceb8c2f` và `9bf0858` (phiên tối 2026-12-05).
- [x] **Độ dài bản dịch** (`d0dd822`, `72b8a4e`, `01c5b3e`): viết gọn bản tiếng Việt của đáp án đúng ở 181 câu mà đáp án đúng chỉ dài nhất ở bản tiếng Việt (bộ Claude biên soạn 52, bộ chính 124, bộ sưu tầm 5); chữ tiếng Anh không đổi. Đáp án đúng dài nhất ở bản tiếng Việt giờ thấp hơn bản tiếng Anh ở cả ba bộ: Claude biên soạn 27/221 (EN 32), bộ chính 89/602 (EN 117), sưu tầm 17/74 (EN 21). `npm run audit:vi` liệt kê câu mới vi phạm; khi dịch câu mới, giữ danh sách đó trống.
- [ ] **Câu bộ sưu tầm có đáp án dễ tranh cãi:** x-065, x-076, x-077, x-078, x-107. Đã đọc lại; đáp án theo bản gốc và giải thích hợp lý, nên giữ nguyên. Nếu người học báo lỗi thì xem lại.
- [ ] **Câu 327 (team):** đề chọn nhiều nhưng có câu "Each correct answer presents a complete solution" (chữ gốc). Giữ nguyên theo quy tắc.
- [x] **Duyệt nội dung 29 bài học và 52 thuật ngữ** (`2400c95`, `cb2b6c3`).
- [x] **Câu hỏi nhắc tới model mặc định** (`eb281a2`): sửa câu ai-054 (đáp án đúng không còn là "mặc định Sonnet" mà là chọn model theo việc), mẹo nhớ ai-030, ai-094; câu team 005, 133 giữ đáp án, mẹo nhớ thêm ghi chú "ứng dụng hiện để Opus mặc định, đề vẫn coi Sonnet là lựa chọn hằng ngày". Các câu team khác dùng "Sonnet default" là chữ gốc của đề, giữ nguyên.
- [x] **Link nguồn trong câu hỏi** (`fa08b00`): thay 131 link bị chuyển hướng trong trường `sources`; 3 link `strengthen-guardrails` nay trỏ "Reduce hallucinations". Chưa kiểm tra được các link `privacy.claude.com` và `www-cdn.anthropic.com` (môi trường chưa cho phép hai host này).
- [x] **Kiểm lại toàn bộ link nguồn (2026-12-07):** 100 link khác nhau trong trường `sources`; 95 link mở được và tiêu đề khớp. Hai PDF AI Fluency trên `www-cdn.anthropic.com` (trang khoá học không còn liên kết tới) đã thay bằng trang khoá học AI Fluency: Framework & Foundations trong 14 câu tự viết và 6 câu team. 5 link `privacy.claude.com` / `privacy.anthropic.com` môi trường cloud không mở được (host bị chặn); Linh đã mở thử trên máy, cả 5 mở được và đúng tiêu đề, giữ nguyên.
- [x] **Thêm 3 thuật ngữ** (2026-12-07, nay 67): AI diligence statement (24 câu nhắc tới), Cowork và audit log (cờ `extended`, exam guide không nhắc), kèm 3 cặp "Đừng nhầm với"; định nghĩa theo bài chính thức Get started with Claude Cowork, Use Claude Cowork safely, Writing an AI diligence statement, Access audit logs.
- [x] **Mọi câu đều có link tài liệu** (2026-12-07): thêm 2 link cho 183 câu chưa có (118 câu sưu tầm, 65 câu team), chọn theo bài học và nội dung câu, chỉ dùng link đã kiểm còn sống; câu team ghi vào `original.notes`.
- [x] **Duyệt giao diện trên web thật** (`05ef0a5`).
- [x] **eslint:** `npm run lint` với `eslint.config.mjs` (cấu hình Next.js core-web-vitals và TypeScript). Sạch, 0 cảnh báo: dữ liệu trên máy đọc qua `useStoredValue`, `useStoredState`, `useSrsItems` (dùng `useSyncExternalStore`, tự cập nhật khi khoá đổi, cả ở tab khác), thời gian qua `useNow`, đều trong `src/lib/storage.ts`. Code mới nên dùng các hook này thay vì đọc localStorage trong effect hay gọi `Date.now()` khi render.

## 5. Đề xuất (theo thứ tự ưu tiên)

1. **Khi team gửi câu mới (811+):** thêm file nguồn trong `data/source/`, mở rộng `enrich:prepare` để đọc file đó.
2. **4 chứng chỉ còn lại (đang làm, Linh bảo làm cả 4 ngày 2026-12-16):** xem mục 1a00000. Bộ sưu tầm vẫn cần file `Claude Cert Practice.html` (phiên cloud không đọc được máy Linh nên cần tải file lên).
3. ~~**Đăng nhập để đồng bộ tiến độ**~~: đã làm (xem mục 2d).
4. ~~**Ôn câu sai, Luyện tập:** xáo đáp án~~: đã làm cho Ôn câu sai (mỗi vòng ôn xáo lại). Luyện tập cố ý giữ thứ tự gốc để khớp với đề gốc của team khi đối chiếu.

## 6. Công cụ hay dùng

```bash
npm run validate      # kiểm tra câu hỏi, bài học (chạy tự động trong build)
npm run build         # build production (cần trước khi commit dữ liệu)
npm run lint          # eslint, phải sạch (0 cảnh báo)
npm run audit:vi      # đo bản tiếng Việt có làm lộ đáp án qua độ dài không
npm run enrich:prepare -- 21 45   # tạo nháp một lô câu team
npm run enrich:progress           # cập nhật docs/ENRICHMENT-PROGRESS.md
npx next start -p 3100            # chạy bản build để thử trên trình duyệt
```

**Cách làm việc với khối lượng lớn** (đã dùng khi dịch lại 861 câu):

1. Viết script tách các câu cần sửa thành lô 40–50 câu (JSON) trong thư mục tạm.
2. Viết một file hướng dẫn chung, giao mỗi lô cho một subagent. Subagent chỉ ghi file kết quả, không sửa repo.
3. Ghép kết quả bằng script, có kiểm tra (đủ key, dấu câu, không gạch ngang dài).
4. Đo lại, chạy `npm run validate` và `npm run build`, rồi commit.

**Lưu ý kỹ thuật:**
- File dữ liệu dùng xuống dòng LF hoặc CRLF tuỳ file. Khi sửa bằng script, giữ nguyên kiểu xuống dòng và thụt lề 2 dấu cách.

## 7. Cài trên máy mới

1. Cài Node.js LTS (22.6 trở lên) và Git.
2. ```bash
   git clone https://github.com/hoanghuilinh/healing-anthropic.git
   cd healing-anthropic
   npm install
   npm run dev
   ```
3. Mở http://localhost:3000.
4. Mỗi lần làm: `git pull` trước, push khi xong.

## 8. PROMPT để dán vào phiên Claude Code mới

```
Đây là dự án anthropic-cert-prep: web miễn phí luyện thi chứng chỉ Claude cho người Việt (Next.js 16 + TypeScript + shadcn/ui, đồng bộ tiến độ qua Supabase, deploy Vercel tự động khi có commit vào main). Repo: https://github.com/hoanghuilinh/healing-anthropic. Hãy luôn trả lời bằng tiếng Việt, giữ thuật ngữ tiếng Anh. Tôi vừa chuyển sang tài khoản Claude mới; phiên trước không còn, mọi thông tin nằm trong repo.

Bắt đầu: đọc CLAUDE.md, docs/HANDOFF.md (mục 3 "Quyết định đã chốt", mục 4 "Việc chưa làm, cần kiểm tra", mục 5 "Đề xuất") và docs/ui-rules.md nếu đụng tới giao diện. Chạy git pull nếu làm trên máy. Sau đó tóm tắt cho tôi trạng thái hiện tại và đề xuất 3 việc nên làm tiếp, rồi chờ tôi chọn.

Việc hôm nay (nếu tôi đã ghi): <ghi việc cần làm>.

Quy tắc: làm theo mục "Commit và push" trong CLAUDE.md (phiên cloud: nhánh claude/..., PR, lint + validate + build sạch thì tự merge squash). Mọi thay đổi dữ liệu phải qua npm run validate và npm run build; npm run lint phải sạch; dịch câu mới thì npm run audit:vi không được có câu vi phạm. Không tự bắt đầu chứng chỉ khác. Sau mỗi phần, báo ngắn: đã làm gì, commit hoặc PR nào, đã merge chưa, có gì cần tôi quyết định. Khi xong việc, cập nhật docs/HANDOFF.md.
```
