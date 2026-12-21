# Lấy bộ đề mới từ Udemy

Bối cảnh (21/12/2026): các bộ đề hiện có đã cũ. Linh đã mua 5 khoá luyện thi Claude của 2 tác giả trên Udemy và cho phép đưa bộ đề mới lên repo công khai như bộ cũ. Ưu tiên CCAO-F trước.

Hai khoá CCAO-F:

- https://www.udemy.com/course/claude-certified-associate-foundations-practice-exam-pack/
- https://www.udemy.com/course/practice-exams-claude-certified-associate-foundations-ccao-f/

Udemy chặn truy cập từ máy chủ cloud (Cloudflare), nên phải lấy đề từ trình duyệt đã đăng nhập trên máy của Linh (Brave).

## Cách lấy

1. Mở www.udemy.com trong trình duyệt, đăng nhập tài khoản đã mua khoá.
2. Mở DevTools, tab Console, dán toàn bộ `scripts/udemy/udemy-harvest.js` rồi Enter (Brave có thể yêu cầu gõ `allow pasting` trước).
3. Script (bản 4) tìm mọi khoá đã mua có chữ "Claude" (CCAO-F trước), gọi API `api-2.0` của Udemy bằng phiên đăng nhập sẵn có, và tải về mỗi khoá một file `udemy-<slug>.json`.
4. Console in số câu của từng Practice Test. Dòng "câu KHÔNG có đáp án" nghĩa là Udemy chưa trả đáp án cho đề đó (có thể phải làm bài một lần rồi chạy lại).

Script chỉ đọc dữ liệu, không gửi đi đâu ngoài udemy.com. Không cần và không được dán token hay mật khẩu vào chat hay commit.

## Cấu trúc file tải về

```
{ harvestedAt, course: { id, title, url, visible_instructors, last_update_date },
  tests: [ { quiz: { id, title, num_assessments, ... },
             questions: [ { id, assessment_type, prompt: { question, answers[], feedbacks[], explanation, relatedLectureIds },
                            correct_response: ["a", ...], section, question_plain } ] } ] }
```

`assessment_type` là `multiple-choice` (chọn 1) hoặc `multi-select` (chọn nhiều). `prompt.question`, `answers`, `feedbacks` và `explanation` là HTML. `correct_response` là chữ cái a, b, c... theo thứ tự `answers`.

## Việc tiếp theo

1. Lưu file gốc vào `data/source/udemy/` (backup, không sửa tay) và cập nhật `data/source/README.md`.
2. CCAO-F: so với bộ cũ `data/source/ccao-f-810.json` để tách câu mới, câu đã sửa, câu bị bỏ. Gửi Linh bảng so sánh và chờ duyệt trước khi thay bộ đề trên web.
3. Làm giàu theo `docs/ENRICHMENT.md`, theo lô, mỗi lô một PR. CCAO-F: theo `docs/CCAO-F-UDEMY-PLAN.md`.

## Trạng thái

- 2026-12-21: đã lấy 2 khoá CCAO-F (630 câu, 9 đề), lưu ở `data/source/udemy/` (xem `data/source/README.md`). Cùng ngày lấy lại khoá Practice Exams bằng script bản 6 (đủ 420 câu khác nhau, bù 18 câu thiếu ở đề 5 và 6). Đã lấy CCAR-P và CCDV-F của Abhishek Singh (mỗi khoá 420 câu, 6 đề). Đã lấy CCAR-F (360 câu, 6 đề), CCAR-P (210 câu, 3 đề) và CCDV-F (210 câu, 3 đề) của Frank Kane. Khoá CCDV-P của Abhishek Singh chưa mua, bỏ qua. Khoá CCAR-F của Abhishek Singh chưa mua, bỏ qua. Các khoá CCAR, CCDV khác đang lấy dần. Danh sách khoá và trạng thái: artifact "Theo dõi lấy đề Udemy" (https://claude.ai/artifact/9CDVwSY6ZqriUAs5uHs4e3).
- 2026-12-21: Linh chốt web CCAO-F chỉ còn 630 câu Udemy (đánh số lại `ccao-f-0001…0630`, reset tiến độ). Giai đoạn 1 (nền móng) xong: `data/source/ccao-f-udemy.json` (`npm run udemy:build-ccao-f`), script nháp `npm run enrich:prepare-udemy`, validator hỗ trợ `src/data/questions/ccao-f/udemy/`, nháp lô 1. Kế hoạch và bảng lô: `docs/CCAO-F-UDEMY-PLAN.md`.
