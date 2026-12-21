# CLAUDE.md: hướng dẫn cho Claude Code

Đọc file này trước khi làm. Sau đó đọc `docs/HANDOFF.md` (trạng thái và việc tiếp theo). Ghi chú riêng về Next.js nằm trong `AGENTS.md` (do `next dev` tự sinh): phiên bản Next.js này mới, đọc tài liệu trong `node_modules/next/dist/docs/` trước khi dùng API lạ.

## Dự án

Website miễn phí giúp người Việt luyện thi các chứng chỉ Claude của Anthropic (không chính thức, không liên kết với Anthropic). Đang làm **CCAO-F** (Claude Certified Associate – Foundations); 4 chứng chỉ khác (CCDV-F, CCDV-P, CCAR-F, CCAR-P) để "Sắp có".

- Web: https://anthropic-cert-prep.vercel.app/ (Vercel tự deploy mỗi khi push lên `main`). Biến môi trường trên Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (công khai, xem `.env.example`).
- Repo: https://github.com/hoanghuilinh/healing-anthropic (tên cũ anthropic-cert-prep, đổi ngày 2026-12-16; công khai: dự án cộng đồng; private một thời gian ngày 2026-12-16 rồi Linh mở lại công khai cùng ngày; web mở cho mọi người, không cần đăng nhập).

## Người dùng

Người dùng là người Việt (Linh). **Luôn trả lời bằng tiếng Việt**, giọng tự nhiên, giữ thuật ngữ tiếng Anh (Project, Skill, prompt, connector...). Tóm tắt ngắn sau mỗi lượt: đã làm gì, commit nào, đã push chưa, có gì cần người dùng quyết định.

Linh dùng trình duyệt **Brave**, không dùng Google Chrome: hướng dẫn thao tác trên trình duyệt (DevTools, Console, lưu trang, tiện ích) viết cho Brave; không giả định có Claude in Chrome.

Linh làm chính trên **phiên Claude Code cloud** (từ 2026-12-13, để mọi máy thấy cùng một hội thoại); việc đi theo nhánh `claude/...` và PR vào `main` như mục "Commit và push". Khi sửa trực tiếp trên máy (máy công ty, máy nhà): `git pull` trước khi làm, commit và push khi xong từng phần.

## Stack

**Mọi thay đổi UI phải tuân theo `docs/ui-rules.md`** (shadcn/ui preset `b1HXwyDE8`, Tailwind, chỉ token màu, có chế độ tối). Icon của dự án này là **Lucide**: Linh đã duyệt ngoại lệ này, dự án không dùng bộ [HL] Icons.

Quy tắc UI dưới đây được nạp tự động vào mọi phiên (import), coi như đã đọc; vẫn đọc lại file khi sửa UI để chắc có bản mới nhất:

@docs/ui-rules.md

Next.js 16 (App Router, Turbopack) + React 19 + TypeScript, Tailwind CSS v4 + shadcn/ui (preset `b1HXwyDE8`, component ở `src/components/ui/`, token ở `src/app/globals.css`), tiến độ học lưu ở localStorage (`src/lib/kv.ts`); đăng nhập bằng Google thì đồng bộ giữa các máy qua Supabase (`src/lib/sync.ts`, gộp dữ liệu ở `src/lib/syncMerge.ts`, bảng ở `supabase/progress.sql`). Không có server riêng. Node 22.6+ (validator chạy file `.ts` bằng `--experimental-strip-types`).

```bash
npm install
npm run dev              # http://localhost:3000
npm run validate         # kiểm tra câu hỏi, bài học (chạy tự động trong build)
npm run build
npm run lint             # eslint, phải sạch; đọc localStorage qua hook trong src/lib/storage.ts
npm run enrich:prepare -- 21 45   # tạo nháp một lô câu team
npm run enrich:prepare -- --cert ccdv-f 1 25   # nháp lô Bộ đề chính của chứng chỉ khác
npm run udemy:build-ccao-f        # tạo data/source/ccao-f-udemy.json (630 câu CCAO-F bộ Udemy)
npm run enrich:prepare-udemy -- --lot 1   # nháp lô CCAO-F bộ Udemy (docs/CCAO-F-UDEMY-PLAN.md)
npm run enrich:progress           # cập nhật docs/ENRICHMENT-PROGRESS.md
npm run audit:vi                  # đo bản tiếng Việt có làm lộ đáp án qua độ dài không
```

## Cấu trúc

- `src/app/`: các trang. `/practice`, `/exam`, `/review` (ôn câu sai), `/flashcards`, `/lessons`, `/glossary`, `/stats`, mỗi trang theo `[cert]`.
- `src/components/`: khung trang `AppShell` (thanh trên, chế độ tập trung) và `AppSidebar` (điều hướng khai báo ở `src/lib/nav.ts`), `Dashboard` (Trang chủ), `QuestionCard` (một câu, giải thích, từ khoá), `Practice`, `Exam`, `Review`, `Flashcards`, `Glossary`, `Stats`, `LessonRead`, `RichText` (tooltip thuật ngữ, gạch chân từ khoá), `DueCount` (huy hiệu).
- `src/lib/`: `types.ts` (schema `Question`, `TRAP_TAGS`), `kv.ts` (localStorage + chuyển đổi dữ liệu cũ), `storage.ts`, `review.ts` (lặp lại ngắt quãng 1/3/7 ngày cho Ôn câu sai; Flashcard chỉ lật thẻ, không có lịch ôn), `exam.ts`, `stats.ts`, `questionLoader.ts` (tải nội dung câu khi cần từ `/data/q/<id>`; các trang chỉ nhận danh mục nhẹ `QUESTION_META`, xem mục "Lưu ý kích thước" trong `docs/ENRICHMENT.md`).
- `src/data/certs.ts`: chứng chỉ và 6 domain chính thức CCAO-F (exam guide v1.1) kèm 21 kỹ năng.
- `src/data/questionSets.ts`: các bộ đề (Bộ đề chính, Claude biên soạn, Bộ đề sưu tầm...), bộ lọc ở Luyện tập, Thi thử, Ôn câu sai và Thống kê (`SetPicker`, lựa chọn dùng chung; lịch sử thi ghi lại bộ đề). Thêm bộ mới: khai báo ở đây, thêm id vào `QuestionSetId`, gắn `set` cho từng câu. Bộ đề con của Bộ đề chính theo đề gốc NxSkillUp (Maarek 1–6, Kane 1–6, Purcell 1, và "Đề cũ" gồm 211 câu không thuộc đề nào hiện có; một câu có thể ở nhiều bộ con) đọc từ `src/data/examSets.json`, tạo bằng `node scripts/nxskillup/match-exams.mjs` (báo cáo `docs/nxskillup-match.md`).
- `src/data/questions/ccao-f/team/`: câu của team (giữ số gốc), theo lô `0001-0020.json`…, liệt kê trong `team/index.ts`.
- `src/data/questions/ccao-f/ai/`: câu Claude tự viết, mỗi domain một file.
- `src/data/questions/ccao-f/extra/`: bộ đề sưu tầm (118 câu, `ccao-f-x-001`…), đã làm giàu đủ (dịch, giải thích, domain, từ khoá, mẹo nhớ, "đề hỏi gì", bẫy).
- `src/data/glossary.ts`: 67 thuật ngữ (5 thuật ngữ có cờ `extended`, nhãn "Ngoài trọng tâm thi"). `src/data/lessons/`: 34 bài học (+ `depth/`).
- **CCAO-F đang chuyển sang bộ Udemy** (630 câu, id `ccao-f-0001…0630`, bộ cũ team/ai/extra sẽ bị xoá): kế hoạch và bảng lô ở `docs/CCAO-F-UDEMY-PLAN.md`, nguồn `data/source/ccao-f-udemy.json`.
- `data/source/ccao-f-810.json`: 810 câu gốc của team (dữ liệu thô, xem `data/source/README.md`).
- `data/source/ccao-f-extra-118.json`: 118 câu gốc của bộ sưu tầm (dữ liệu thô).
- `data/source/nxskillup-exams.json`: đề bài 13 đề CCAO-F trên NxSkillUp, lấy bằng `scripts/nxskillup/capture-console.js` (xem `data/source/README.md`).
- `data/drafts/`: nháp lô đang làm giàu (không vào app).
- `scripts/validate-questions.ts`, `scripts/enrich/`, `scripts/audit-vi-length.mjs`, `scripts/nxskillup/` (lấy đề NxSkillUp, so khớp với 810 câu).
- `docs/`: `HANDOFF.md`, `exam-guide-ccao-f.md` (thông tin chính thức về kỳ thi), `NUMBERING.md`, `ENRICHMENT.md`, `ENRICHMENT-PROGRESS.md`, `ccao-f-analysis.md`.

## Schema câu hỏi (rút gọn, xem `src/lib/types.ts`)

`id`, `source` ("team" | "ai"), `original` (chỉ câu team: `n`, `explanationEn`, `notes`), `cert`, `domain`, `type` ("single" | "multi"), `stem {en, vi}`, `steps?` (câu sắp xếp thứ tự), `options [{key, en, vi, why}]` (4–6 đáp án), `answer`, `keywords [{stem, option}]`, `tip`, `asks`, `lessonRef`, `trapTags`, `sources?`.

## Đánh số (chi tiết: `docs/NUMBERING.md`)

- Câu team: `ccao-f-001` … `ccao-f-810` đúng số gốc; câu team thêm sau từ `ccao-f-811`.
- 4 chứng chỉ còn lại: Bộ đề chính (NxSkillUp, `source: "team"`) id 4 chữ số đúng số gốc, ví dụ `ccdv-f-0001` … `ccdv-f-1128`, ở `src/data/questions/<mã>/team/`.
- Câu tự viết: `ccao-f-ai-001` … `ccao-f-ai-654` (300 câu ban đầu, 354 câu viết thêm theo exam guide v1.1); câu mới tiếp từ `ccao-f-ai-655`.
- Câu sưu tầm: `ccao-f-x-001` … `ccao-f-x-118`, giữ số gốc trong bộ.
- Không đánh số lại, không dùng lại số.

## Chuẩn chất lượng

- **Thông tin về kỳ thi phải đúng thực tế.** Số câu, thời gian, điểm đạt, domain, chính sách thi chỉ lấy từ exam guide chính thức (tóm tắt và link ở `docs/exam-guide-ccao-f.md`). Không tự đặt số; chưa có nguồn chính thức thì ghi rõ trên giao diện là giả định. Exam guide đổi thì cập nhật `docs/exam-guide-ccao-f.md`, `src/data/certs.ts`, `src/data/examInfo.ts`, `src/lib/exam.ts` cùng lúc.

- Câu team: giữ nguyên nghĩa, đáp án và chữ tiếng Anh gốc; chỉ sửa lỗi hiển thị rõ ràng và ghi vào `original.notes`. Quy trình và chuẩn từng trường: `docs/ENRICHMENT.md`.
- Câu tự viết: viết mới hoàn toàn, có bản dịch, từ khoá tín hiệu, giải thích cho mọi đáp án, mẹo nhớ, link tài liệu chính thức; chia đều đáp án đúng A/B/C/D; đáp án đúng chỉ dài nhất ở 15–20% câu chọn 1 và không dài hơn 1,1 lần trung bình đáp án sai; câu chọn 2 có 5 lựa chọn, cặp đáp án đúng chia đều (đo lại theo cuối `docs/ccao-f-analysis.md`); ưu tiên domain còn ít câu so với tỷ lệ chính thức trong `docs/exam-guide-ccao-f.md`.
- Bài học: đọc 3–5 phút, có đủ các phần đào sâu (validator kiểm tra).
- Mọi thay đổi dữ liệu phải qua `npm run validate` và `npm run build` trước khi commit.

## Commit và push

- Làm trên `main`, commit nhỏ theo từng phần (mỗi lô câu hỏi một commit), push ngay sau khi build sạch.
- Phiên cloud làm trên nhánh `claude/...` rồi mở PR: **Linh đã cho phép tự merge PR, không cần hỏi.** Khi lint, validate, audit:vi, build sạch trên máy (trên đúng commit đã push) thì tự merge (squash), rồi báo lại. Không chờ Vercel: `vercel.json` tắt deploy preview cho nhánh `claude/*` vì gói miễn phí giới hạn số lần deploy mỗi ngày (hết lượt ngày 2026-12-16); chỉ `main` deploy. Linh duyệt cách này ngày 2026-12-16. Repo đã bật "Automatically delete head branches" nên nhánh tự xoá sau khi merge; phiên cloud không xoá được nhánh trên GitHub (proxy chặn), không cần thử. Workflow `.github/workflows/cleanup-branches.yml` chạy mỗi lần có commit vào `main`, dọn nhánh `claude/...` đã merge hoặc đóng PR, và nhánh chưa có PR mà cũ hơn 7 ngày. Linh chỉ cần duyệt nội dung, không cần duyệt việc merge.
  - Mỗi lệnh `gh api` chạy riêng một lần gọi, không ghép bằng `&&` với lệnh khác: quy tắc quyền chỉ khớp lệnh đơn, lệnh ghép bị hệ thống tự kiểm duyệt chặn.
  - Chuyển PR nháp sang sẵn sàng: `gh api -X POST repos/hoanghuilinh/healing-anthropic/pulls/<số>/ccr/ready_for_review --jq .draft`. Merge: `gh api -X PUT repos/hoanghuilinh/healing-anthropic/pulls/<số>/merge -f merge_method=squash ...`. Cả hai đã được cho phép trong `.claude/settings.json`.
  - Không push thẳng vào `main` khi có quy tắc nhánh của phiên; đi qua PR rồi merge như trên. Thiếu quyền cho một lệnh cần thiết thì thêm quy tắc hẹp vào `.claude/settings.json` (đúng repo, đúng lệnh) trong cùng PR.
- Không commit file bí mật (token, khoá API): repo công khai, ai cũng đọc được.
- Sau khi push, Vercel tự deploy; kiểm tra nhanh trên https://anthropic-cert-prep.vercel.app/ nếu thay đổi giao diện.
