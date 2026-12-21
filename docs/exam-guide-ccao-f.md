# Exam guide CCAO-F: thông tin chính thức

**Nguồn duy nhất cho mọi thông tin về kỳ thi trong app.** Mọi con số về đề thi (số câu, thời gian, điểm, domain, chính sách) phải lấy từ exam guide chính thức của Anthropic và ghi vào đây trước khi đưa lên giao diện. Không tự đặt số, không lấy từ trang bên thứ ba. Nếu chưa có nguồn chính thức thì ghi rõ trên giao diện là "giả định".

## Nguồn

| Bản | Hiệu lực | Link (Anthropic Partner Academy, host Skilljar) |
|---|---|---|
| **1.1** (đang dùng) | 7/12/2026 | https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf |
| 1.0 | 7/2026 | https://everpath-course-content.s3-accelerate.amazonaws.com/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1783542847/Claude+Certified+Associate+%E2%80%93+Foundations+Exam+Guide.pdf |

Trang đăng ký: Anthropic Partner Academy, trang chứng chỉ (https://anthropic-partners.skilljar.com/page/partner-certifications). Đọc lại ngày 2026-12-06. Guide ghi "subject to change without notice": khi Anthropic ra bản mới, cập nhật file này, `src/data/certs.ts`, `src/data/examInfo.ts`, `src/lib/exam.ts`.

## Định dạng đề (v1.1, mục 4)

| Mục | Giá trị |
|---|---|
| Mã thi | CCAO-F |
| Số câu | 70, trong đó 60 câu tính điểm và 10 câu không tính điểm. Câu không tính điểm không được đánh dấu và không ảnh hưởng điểm. |
| Dạng câu | Câu trắc nghiệm theo tình huống (scenario-based multiple-choice); mỗi câu ghi rõ số đáp án cần chọn |
| Thời gian | 120 phút |
| Hình thức | Có giám thị: thi online (OnVUE) hoặc tại trung tâm Pearson |
| Điều kiện | Không có. Khuyến nghị có kinh nghiệm dùng Claude thường xuyên trong công việc. |
| Điểm đạt | Điểm quy đổi 720 trên thang 100–1.000 |
| Lệ phí | 99 USD (giá lúc thanh toán đã trừ ưu đãi theo hạng đối tác) |
| Hiệu lực | 12 tháng kể từ ngày cấp |
| Kết quả | Đạt / không đạt kèm điểm quy đổi, và % đúng theo từng domain (chỉ để tham khảo, không dùng để quyết định đạt) |

Chấm điểm (mục 8): criterion-referenced, so với chuẩn cố định chứ không so với thí sinh khác. Mốc 720 do hội đồng chuyên gia đặt (standard-setting). Guide không công bố cách quy đổi từ số câu đúng sang điểm, nên **không có tỷ lệ % chính thức tương ứng 720**. Câu không tính điểm: "Allow time for every item."

Mục 5 ghi rõ: câu hỏi đo khả năng phán đoán trong tình huống công việc, **không đòi nhớ số liệu công bố** như giá, kích thước context window hay rate limit.

## Domain (v1.1, mục 5)

| # | Domain | Tỷ lệ | id trong app |
|---|---|---|---|
| 1 | Task Definition and Prompting | 15% | `task-prompting` |
| 2 | Output Evaluation and Quality Control | 20% | `output-quality` |
| 3 | Capability, Model, and Context Selection | 15% | `capability-selection` |
| 4 | Workflow Design and Integration | 18% | `workflow-design` |
| 5 | Configuration and Knowledge Management | 15% | `config-knowledge` |
| 6 | Responsible Use, Data Protection, and Governance | 17% | `responsible-governance` |

Tỷ lệ là phần câu **tính điểm** lấy từ mỗi domain (xấp xỉ). 21 kỹ năng của 6 domain (tên tiếng Anh giữ nguyên, diễn giải tiếng Việt) khai báo ở `src/data/certs.ts`. Bốn năng lực AI Fluency (Delegation, Description, Discernment, Diligence) "nằm dưới mục tiêu của mọi domain" (mục 6), không còn là domain riêng.

So với v1.0 (7/2026): v1.0 có 60 câu, 7 domain (Prompting and Task Execution 14%, Output Evaluation and Validation 21%, Product and Model Selection 12%, Workflow Integration and Solution Design 16%, Configuration and Knowledge Management 12%, Governance, Risk, and Responsible Use 15%, Troubleshooting and Optimization 10%). Bản 1.1 bỏ domain Troubleshooting and Optimization (nội dung chẩn đoán prompt chuyển vào domain 1, chất lượng cấu hình giảm sút chuyển vào domain 5).

## Đăng ký, chính sách (v1.1, mục 9–14)

- Đăng ký qua Anthropic Partner Academy, rồi sang Pearson để chọn thi online hay tại trung tâm, chọn ngày và thanh toán.
- Đổi lịch, huỷ: thi online đến 1 giờ trước giờ thi, thi tại trung tâm đến 48 giờ trước; muộn hơn mất lệ phí. Huỷ thì hoàn tiền tự động trong 7–10 ngày làm việc.
- Giấy tờ: giấy tờ tuỳ thân có ảnh do nhà nước cấp, còn hạn, tên trùng khớp tên đăng ký. Tên tự sửa được một lần trong hồ sơ thi ở Partner Academy.
- Thi lại: chờ 14 ngày sau lần trượt thứ nhất, 30 ngày sau lần thứ hai, 90 ngày sau lần thứ ba; tối đa 4 lần trong 12 tháng (tính riêng từng bài thi); mỗi lần thi trả lệ phí.
- Không đến hoặc đến muộn quá giờ cho phép: mất lệ phí, phải đăng ký lại.
- Phòng thi: không ghi chú, sách, điện thoại, màn hình phụ, đồng hồ thông minh, kính thông minh, tai nghe; giấy nháp nếu có do giám thị cấp. Thi online phải luôn trong khung hình webcam. Không trao đổi với người khác, không chụp hay chép nội dung đề.
- Trước khi thi phải chấp nhận thoả thuận bảo mật (NDA): nội dung đề là tài sản của Anthropic. Không chấp nhận thì phiên thi kết thúc, không hoàn tiền.
- Gia hạn: chứng chỉ có hiệu lực 12 tháng; gia hạn đúng hạn bằng một bài đánh giá miễn phí, không giám thị, trên Partner Academy. Để hết hạn thì phải thi lại toàn bộ với lệ phí đầy đủ.
- Hỗ trợ: certifications-support@anthropic.com (đăng nhập, hồ sơ, ưu đãi đối tác); Pearson (ngày thi, lịch, hoàn tiền, kết quả). Khiếu nại trong 14 ngày.

## Cách app chuyển 1228 câu sang 6 domain (2026-12-06)

Trước đây app dùng 7 domain tự đặt (ước lượng từ bộ 810 câu của team, xem `docs/ccao-f-analysis.md`). Ngày 2026-12-06 chuyển sang 6 domain chính thức:

1. Mỗi bài học ứng với một domain theo kỹ năng chính thức gần nhất, và câu hỏi theo domain của bài học (`lessonRef`): các bài viết prompt sang `task-prompting`; kiểm chứng, hallucination, kiểm thử output, câu hỏi dẫn dắt, artifact, mức giám sát của con người sang `output-quality`; chọn model, effort, chat dài, memory và incognito, Research, code execution sang `capability-selection`; Delegation, 4D, mẫu dùng chung sang `workflow-design`; Project, instructions, Skill, connector sang `config-knowledge`; chính sách AI, dữ liệu, minh bạch, prompt injection sang `responsible-governance`.
2. Ba nhóm câu có nội dung trộn được xếp theo từng câu: bài 4D (Description sang domain 1, Discernment sang 2, Delegation sang 4, Diligence sang 6, truyền đạt cho stakeholder sang 4), bài giám sát của con người (đánh giá use case có phù hợp không sang 6, mức rà soát sang 2), câu memory hoặc connector liên quan dữ liệu nhạy cảm, quyền truy cập sang 6. Sau đó rà tay khoảng 110 câu này.
3. Kết quả: domain 1: 232 câu, domain 2: 265, domain 3: 231, domain 4: 140, domain 5: 189, domain 6: 171. Thi thử chia câu theo tỷ lệ chính thức (15/20/15/18/15/17), không theo số câu sẵn có.

Phân loại này vẫn là của app (exam guide không gắn câu nào vào domain), nên có thể còn câu nằm ở ranh giới hai domain. Gặp câu xếp chưa hợp lý thì sửa trường `domain` của câu đó.

Chưa khớp hoàn toàn với đề thật:

- Bộ Udemy có 46 câu sắp xếp thứ tự (đáp án dạng "2, 4, 1, 5, 3"), đều ở các đề Maarek (7–8 câu mỗi đề). Exam guide v1.1 chỉ nói "scenario-based multiple-choice", không nhắc dạng sắp xếp. Vẫn giữ để luyện. Chế độ "Như thi thật" luôn bỏ các câu này; Đề đầy đủ theo tỷ lệ domain (bộ đề "Tất cả" hoặc "Bộ đề chính") cũng bỏ; Đề đầy đủ của một đề gốc (Maarek 1, Kane 2...) làm đúng các câu của đề đó, kể cả câu sắp xếp.

## Gắn kỹ năng cho câu hỏi và bài học (2026-12-06)

Exam guide v1.1 có 21 kỹ năng (domain 1: 3, domain 2: 4, domain 3: 3, domain 4: 4, domain 5: 4, domain 6: 3), mã kỹ năng (`id`) khai báo ở `src/data/certs.ts`. Mỗi câu có trường `skill` (một kỹ năng thuộc đúng domain của câu), mỗi bài học có `skills` (kỹ năng chính đứng đầu). Validator bắt buộc cả hai.

Cách gắn lần đầu: kỹ năng mặc định theo cặp bài học (`lessonRef`) và domain của câu (ví dụ bài iterative-refinement thành Prompt Diagnosis and Iteration, bài connectors trong domain 5 thành Connector and Knowledge Management); với các bài có nội dung trộn (Delegation, 4D, Project, Skill, instructions, chính sách AI, giám sát của con người) thì xét từ khoá trong đề (ví dụ "used to", "outdated", "last year's" sang Configuration Lifecycle and Degradation; "third-party", "Usage Policy" sang Use-Case Appropriateness; trình bày cho lãnh đạo hay người ít biết về AI sang Capability Communication), và 4 câu gắn tay vào End-to-End Deliverable Workflows. Đây vẫn là phân loại của app; gặp câu gắn chưa hợp lý thì sửa trường `skill` của câu đó.

Số câu theo kỹ năng sau lần gắn đầu (ít câu là chỗ cần viết thêm): End-to-End Deliverable Workflows 4, Capability Communication 4, Configuration Lifecycle and Degradation 15, Review Depth and Escalation 23, Connector and Knowledge Management 33, Use-Case Appropriateness 35, Output Adaptation and Format Selection 35; các kỹ năng còn lại từ 40 câu trở lên.

Sau khi viết thêm câu `ccao-f-ai-301…654` (1582 câu): mọi kỹ năng trong 21 kỹ năng có ít nhất 50 câu. Tỷ lệ domain của cả ngân hàng lệch tỷ lệ chính thức không quá 0,5 điểm.
