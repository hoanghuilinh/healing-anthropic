# Kế hoạch chuyển CCAO-F sang bộ đề Udemy (630 câu)

Quyết định của Linh ngày 2026-12-21:

- Web CCAO-F chỉ còn **630 câu từ 2 khoá Udemy**: Stephane Maarek (6 đề × 70) và Frank Kane (3 đề × 70). Lý do: bộ Udemy là bộ chuẩn và mới nhất (exam guide v1.1).
- Nội dung gốc lấy 100% từ Udemy: đề, đáp án (đúng thứ tự Udemy), đáp án đúng, giải thích, link, domain. Chỉ thêm phần làm giàu tiếng Việt (dịch, `why`, từ khoá, mẹo nhớ, "đề hỏi gì", bài học, kiểu bẫy, kỹ năng).
- **Đánh số lại** 1..630, id 4 chữ số `ccao-f-0001` … `ccao-f-0630` (xem `docs/NUMBERING.md`). Web chỉ có Linh dùng nên được reset tiến độ học: id cũ 3 chữ số (`ccao-f-001`…) không trùng id mới, tiến độ cũ tự bị bỏ qua.
- Ở giai đoạn 3 **xoá khỏi app** toàn bộ bộ cũ: `src/data/questions/ccao-f/team/` (810 câu, trong đó 451 câu không có trong Udemy), `ai/` (654 câu), `extra/` (118 câu). Id cũ (`ccao-f-001…810`, `ccao-f-ai-…`, `ccao-f-x-…`) không dùng lại.

So khớp với bộ cũ: `docs/udemy-ccao-f-compare.md` (177 câu giống hệt, 182 câu đã sửa, 0 câu đổi đáp án đúng, 271 câu mới).

## Dữ liệu và công cụ

| Việc | Lệnh / file |
|---|---|
| Dữ liệu thô Udemy | `data/source/udemy/*.json` (không sửa tay) |
| So khớp với bộ 810 | `npm run udemy:match-ccao-f` ghi `data/source/udemy/ccao-f-match.json` |
| File nguồn 630 câu | `npm run udemy:build-ccao-f` ghi `data/source/ccao-f-udemy.json` (cấu trúc ở `data/source/README.md`) |
| Tạo nháp một lô | `npm run enrich:prepare-udemy -- 1 25` hoặc `npm run enrich:prepare-udemy -- --lot 1`, ghi `data/drafts/ccao-f-udemy/0001-0025.json` |
| Chỗ đặt câu đã làm giàu | `src/data/questions/ccao-f/udemy/0001-0025.json`…, liệt kê trong `ccao-f/udemy/index.ts`, nạp vào app ở `src/data/questions/index.ts` |
| Bộ đề con (Maarek 1–6, Kane 1–3) | `npm run udemy:exam-sets-ccao-f` ghi `src/data/examSets.json` |
| Kiểm | `npm run validate`: câu có `original.udemy` được so với `ccao-f-udemy.json`; mặc định chặn mọi câu CCAO-F ngoài bộ Udemy và đòi đủ 630 câu |

Nháp điền sẵn theo trạng thái của câu (`status` trong file nguồn):

- **identical** (177 câu): lấy hết phần làm giàu của câu cũ (`original.oldN`), đáp án ghép theo nội dung sang thứ tự Udemy. Không có TODO, trừ `skill` khi domain Udemy khác domain cũ (42 câu identical, 88 câu tính cả revised): chọn lại kỹ năng của domain mới.
- **revised** (182 câu): như trên, nhưng ghi `TODO (bản cũ: ...)` ở chỗ chữ tiếng Anh đổi: `stem.vi` khi đề đổi (4 câu), `options[i].vi` và `why` khi đáp án đó đổi chữ (346 đáp án), cặp `keywords` không còn nguyên văn (56 câu). Phần còn lại (`tip`, `asks`, `lessonRef`, `trapTags`) giữ của câu cũ: đọc lại khi đáp án đúng đổi chữ nhiều (ví dụ câu cũ 108, 710, 779).
- **new** (271 câu): TODO đầy đủ như `npm run enrich:prepare`. Câu Kane: `original.explanationEn` gồm giải thích chung và giải thích riêng từng đáp án ("Option A: ...").

Chuẩn từng trường: `docs/ENRICHMENT.md`. `source` của câu giữ `"team"` (không thêm giá trị mới để khỏi sửa bộ lọc, thứ tự hiển thị, Thống kê); bộ đề con Maarek 1–6 và Kane 1–3 sẽ tính lại từ `original.udemy` ở giai đoạn 3.

## Ba giai đoạn

1. **Nền móng** (PR "CCAO-F Udemy: nền móng", 2026-12-21, xong): file nguồn `ccao-f-udemy.json`, script nháp, validator hỗ trợ thư mục `udemy/`, kế hoạch này, nháp lô 1 (câu identical, revised) và lô 18 (câu Kane mới) để thử script. Không đổi gì trên web.
2. **Làm giàu theo lô** (26 lô, PR #181–#206, 2026-12-21, xong): mỗi lô 25 câu một PR; nháp ở `data/drafts/ccao-f-udemy/`, xong thì lưu sẵn ở `src/data/questions/ccao-f/udemy/` (validator kiểm) nhưng chưa hiển thị nếu giai đoạn 3 chưa làm. Ưu tiên lô có nhiều câu identical/revised (làm nhanh) hoặc làm theo thứ tự, tuỳ Linh.
3. **Chuyển hẳn** (PR "CCAO-F Udemy: chuyển web sang bộ Udemy", 2026-12-21, xong): nạp `ccao-f/udemy/` vào `src/data/questions/index.ts`; xoá `team/`, `ai/`, `extra/` của CCAO-F; thay bộ đề con trong `src/data/questionSets.ts`, `src/data/examSets.json` bằng Maarek 1–6, Kane 1–3 theo `original.udemy` (bỏ "Claude biên soạn", "Bộ đề sưu tầm", Purcell, "Đề cũ"); bật `CCAO_F_UDEMY_ONLY` mặc định trong validator (tắt bằng `CCAO_F_UDEMY_ONLY=0`), validator đòi đủ 630 câu; dọn `lessonRef`, bài học, thuật ngữ trỏ tới câu cũ (nếu có); reset tiến độ (`SCHEMA_VERSION` 3 trong `src/lib/kv.ts` và `pruneRetired` trong `src/lib/syncMerge.ts`: bỏ lịch sử trả lời, Ôn câu sai, vị trí Luyện tập, bài thi dở theo id cũ và lịch sử thi CCAO-F trước 2026-12-21 05:30 UTC, cả trên máy lẫn bản đồng bộ Supabase); cập nhật `CLAUDE.md`, `docs/HANDOFF.md`, `docs/NUMBERING.md`, `docs/ENRICHMENT-PROGRESS.md`.

## Bảng lô (25 câu một lô, theo n)

Lô `k` gồm câu `25k-24` … `25k`. Cột identical / revised / mới là số câu theo `status`.

| Lô | Câu | Vị trí trên Udemy | identical | revised | mới | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | 0001–0025 | Maarek đề 1 câu 1 tới đề 1 câu 25 | 16 | 9 | 0 | Xong (PR #181) |
| 2 | 0026–0050 | Maarek đề 1 câu 26 tới đề 1 câu 50 | 10 | 15 | 0 | Xong (PR #182) |
| 3 | 0051–0075 | Maarek đề 1 câu 51 tới đề 2 câu 5 | 9 | 6 | 10 | Xong (PR #183) |
| 4 | 0076–0100 | Maarek đề 2 câu 6 tới đề 2 câu 30 | 15 | 10 | 0 | Xong (PR #184) |
| 5 | 0101–0125 | Maarek đề 2 câu 31 tới đề 2 câu 55 | 12 | 13 | 0 | Xong (PR #185) |
| 6 | 0126–0150 | Maarek đề 2 câu 56 tới đề 3 câu 10 | 5 | 10 | 10 | Xong (PR #188) |
| 7 | 0151–0175 | Maarek đề 3 câu 11 tới đề 3 câu 35 | 14 | 11 | 0 | Xong (PR #187) |
| 8 | 0176–0200 | Maarek đề 3 câu 36 tới đề 3 câu 60 | 9 | 16 | 0 | Xong (PR #189) |
| 9 | 0201–0225 | Maarek đề 3 câu 61 tới đề 4 câu 15 | 10 | 5 | 10 | Xong (PR #190) |
| 10 | 0226–0250 | Maarek đề 4 câu 16 tới đề 4 câu 40 | 10 | 15 | 0 | Xong (PR #192) |
| 11 | 0251–0275 | Maarek đề 4 câu 41 tới đề 4 câu 65 | 10 | 9 | 6 | Xong (PR #191) |
| 12 | 0276–0300 | Maarek đề 4 câu 66 tới đề 5 câu 20 | 9 | 11 | 5 | Xong (PR #195) |
| 13 | 0301–0325 | Maarek đề 5 câu 21 tới đề 5 câu 45 | 11 | 14 | 0 | Xong (PR #194) |
| 14 | 0326–0350 | Maarek đề 5 câu 46 tới đề 5 câu 70 | 7 | 8 | 10 | Xong (PR #197) |
| 15 | 0351–0375 | Maarek đề 6 câu 1 tới đề 6 câu 25 | 15 | 10 | 0 | Xong (PR #196) |
| 16 | 0376–0400 | Maarek đề 6 câu 26 tới đề 6 câu 50 | 12 | 13 | 0 | Xong (PR #198) |
| 17 | 0401–0425 | Maarek đề 6 câu 51 tới Kane đề 1 câu 5 | 3 | 7 | 15 | Xong (PR #199) |
| 18 | 0426–0450 | Kane đề 1 câu 6 tới đề 1 câu 30 | 0 | 0 | 25 | Xong (PR #186) |
| 19 | 0451–0475 | Kane đề 1 câu 31 tới đề 1 câu 55 | 0 | 0 | 25 | Xong (PR #193) |
| 20 | 0476–0500 | Kane đề 1 câu 56 tới đề 2 câu 10 | 0 | 0 | 25 | Xong (PR #201) |
| 21 | 0501–0525 | Kane đề 2 câu 11 tới đề 2 câu 35 | 0 | 0 | 25 | Xong (PR #202) |
| 22 | 0526–0550 | Kane đề 2 câu 36 tới đề 2 câu 60 | 0 | 0 | 25 | Xong (PR #200) |
| 23 | 0551–0575 | Kane đề 2 câu 61 tới đề 3 câu 15 | 0 | 0 | 25 | Xong (PR #203) |
| 24 | 0576–0600 | Kane đề 3 câu 16 tới đề 3 câu 40 | 0 | 0 | 25 | Xong (PR #205) |
| 25 | 0601–0625 | Kane đề 3 câu 41 tới đề 3 câu 65 | 0 | 0 | 25 | Xong (PR #206) |
| 26 | 0626–0630 | Kane đề 3 câu 66 tới đề 3 câu 70 | 0 | 0 | 5 | Xong (PR #204) |
| **Cộng** | **630** | | **177** | **182** | **271** | |

Một lô xong: chạy `npm run validate` (sạch), `npm run audit:vi`, `npm run build`, rồi cập nhật cột Trạng thái. Lưu ý: `npm run enrich:prepare-udemy` điền sẵn câu identical/revised từ `ccao-f/team/` cũ, thư mục này đã xoá ở giai đoạn 3 nên script chỉ còn dùng được khi lấy lại `team/` từ lịch sử git.
