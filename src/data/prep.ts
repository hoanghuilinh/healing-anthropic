/**
 * Việc thực hành trên Claude, theo mục 6 "How to Prepare" của exam guide CCAO-F v1.1
 * ("Use Claude regularly in your own work..." và "Practice the Associate competencies...").
 * Exam guide của 4 chứng chỉ còn lại không có danh sách này: việc thực hành tự soạn theo kỹ năng của đề.
 * App không thấy được việc người học làm trên Claude, nên người học tự đánh dấu (khoá `prep:<MÃ>`).
 */
export interface PrepTask {
  /** Mã ổn định, lưu trong danh sách đã làm. Không đổi khi đã dùng. */
  id: string;
  /** Việc cần làm trên Claude. */
  text: string;
  /** Bài học liên quan. */
  lesson: string;
  /** Nhóm trong exam guide. */
  group: "use" | "practice";
}

export const PREP_TASKS: Record<string, PrepTask[]> = {
  "CCAO-F": [
    { id: "project", group: "use", text: "Cấu hình một Project cho một việc lặp lại của bạn, có instructions và tài liệu knowledge.", lesson: "projects-skills/project-instructions" },
    { id: "skill", group: "use", text: "Thêm một Skill cho việc lặp lại đó và thử xem Claude có dùng nó đúng lúc không.", lesson: "projects-skills/skills" },
    { id: "connector", group: "use", text: "Kết nối một nguồn dữ liệu công việc (ví dụ Google Drive) qua connector.", lesson: "features/connectors" },
    { id: "memory", group: "use", text: "Mở phần memory, xem lại, sửa và xoá ít nhất một mục.", lesson: "projects-skills/memory-and-incognito" },
    { id: "diagnose", group: "practice", text: "Lấy một output chung chung hoặc lệch ý, tìm nguyên nhân trong prompt rồi sửa.", lesson: "prompting/iterative-refinement" },
    { id: "verify", group: "practice", text: "Chạy Research cho một câu hỏi công việc, mở và kiểm từng trích dẫn trước khi dùng.", lesson: "reliability/verify-against-source" },
    { id: "choose", group: "practice", text: "Với một việc thật, chọn giữa Project, Skill, Research và phân tích bằng code execution, kèm lý do.", lesson: "features/code-execution-and-files" },
    { id: "delegate", group: "practice", text: "Chia một quy trình thành bước Claude làm và bước người phải giữ.", lesson: "ai-fluency/delegation" },
    { id: "dataset", group: "practice", text: "Chuẩn bị một tập dữ liệu nhạy cảm theo chính sách tổ chức (bỏ cột thừa, ẩn danh) trước khi phân tích.", lesson: "responsible-use/data-minimization" },
  ],
  "CCDV-F": [
    { id: "tool-loop", group: "practice", text: "Viết một vòng lặp tool use nhỏ bằng Messages API: lặp khi stop_reason là tool_use, trả tool_result, rồi thử đặt max_tokens rất thấp để xem response bị cắt ra sao.", lesson: "apps-integration/messages-api" },
    { id: "deny-env", group: "practice", text: "Trong một repo thử nghiệm có file .env giả, chỉ cấm đọc bằng CLAUDE.md, rồi thêm quy tắc Read(./.env) vào permissions.deny và so sánh hai cách.", lesson: "claude-code/claude-code-operation" },
    { id: "hook-pr", group: "practice", text: "Viết một hook PreToolUse trong Claude Code chặn lệnh gh pr create khi test chưa đạt, rồi thử cả trường hợp test đỏ và test xanh.", lesson: "claude-code/claude-code-extension" },
    { id: "cache-usage", group: "practice", text: "Gửi hai request liên tiếp có cùng system prompt dài kèm cache_control, đọc cache_creation_input_tokens và cache_read_input_tokens, sau đó đổi một chữ ở phần đầu và gửi lại.", lesson: "model-optimization/cost-optimization" },
    { id: "hook-chan-lenh", group: "practice", text: "Trong Claude Code, viết một hook PreToolUse chặn sửa file trong một thư mục, rồi thử sửa file đó bằng Edit và bằng Bash để thấy khoảng trống của matcher.", lesson: "security-safety/deterministic-guardrails" },
    { id: "json-va-stop-reason", group: "practice", text: "Gọi Claude API với output_config.format để trích ba trường từ một email, đọc stop_reason trước khi parse, rồi thử email thiếu một trường xem model điền gì.", lesson: "prompt-context/structured-output" },
    { id: "mcp-stdio-nho", group: "practice", text: "Viết một MCP server stdio có một tool, kết nối vào Claude Code và chuyển mọi dòng log sang stderr.", lesson: "tools-mcp/mcp-server" },
    { id: "trich-nguon", group: "practice", text: "Gửi một tài liệu của bạn qua Claude API với citations bật, hỏi một câu có đáp án và một câu không có để xem Claude có nói không tìm thấy không.", lesson: "prompt-context/grounding-citation" },
  ],
  "CCDV-P": [
    { id: "subagent-brief", group: "practice", text: "Trong Claude Code, tạo hai subagent rà cùng một repo với brief có mục tiêu, phạm vi, định dạng output, rồi so với khi chỉ giao một câu chung chung.", lesson: "agent-architecture/multi-agent-orchestration" },
    { id: "error-branches", group: "practice", text: "Viết một hàm gọi Claude API rẽ nhánh riêng cho 429, 529, 413 và stop_reason refusal, rồi dùng response giả để thử từng nhánh.", lesson: "production-integration/reliability-engineering" },
    { id: "citations-search", group: "practice", text: "Gửi ba đoạn tài liệu của bạn dưới dạng search result block có bật citations, rồi kiểm từng trích dẫn có trỏ đúng đoạn không.", lesson: "production-integration/retrieval-grounding" },
    { id: "usage-log", group: "practice", text: "Gọi Claude API 20 lần cho hai tính năng khác nhau, ghi usage kèm nhãn tính năng ra file CSV và tính chi phí từng tính năng, gồm cả cache read và cache write.", lesson: "observability/telemetry-instrumentation" },
    { id: "judge-kappa", group: "practice", text: "Tự gán nhãn đạt hoặc trượt cho 30 câu trả lời, cho Claude chấm cùng bộ đó qua Claude API, rồi tính Cohen's kappa và số ca trượt mà judge bắt được.", lesson: "evaluation-engineering/llm-as-judge" },
    { id: "cache-prefix", group: "practice", text: "Gửi hai request Claude API có chung chỉ dẫn dài, thử đặt tên khách ở đầu rồi ở sau cache breakpoint, và so các trường cache trong usage.", lesson: "cost-latency/cost-architecture" },
    { id: "pretooluse-block", group: "practice", text: "Viết một PreToolUse hook trong Claude Code chặn lệnh git push --force, thử kích hoạt nó và ghi lại mỗi lần chặn vào file log.", lesson: "guardrails-security/runtime-guardrails" },
    { id: "two-worktrees", group: "practice", text: "Mở hai session Claude Code trên hai worktree của cùng một repository, giao hai việc không chung file, rồi merge lần lượt và chạy lại test.", lesson: "agent-fleet/parallel-agents" },
  ],
  "CCAR-F": [
    { id: "loop-api", group: "practice", text: "Viết một vòng lặp ngắn trên Claude API với hai tool giả, rẽ nhánh theo stop_reason và in ra từng bước cho tới end_turn.", lesson: "agentic-architecture/agentic-loops" },
    { id: "hook-chan", group: "practice", text: "Trong Claude Code, tạo hook PreToolUse chặn sửa một thư mục thử nghiệm, rồi nhờ Claude sửa file trong đó để xem lời từ chối.", lesson: "agentic-architecture/agent-sdk-hooks" },
    { id: "rule-paths", group: "practice", text: "Tạo một file trong .claude/rules/ có paths cho file test, rồi dùng /context để xem rule có mặt trước và sau khi Claude đọc một file test.", lesson: "claude-code-config/path-specific-rules" },
    { id: "ci-schema", group: "practice", text: "Chạy claude -p với --output-format json và --json-schema trên một diff nhỏ, rồi so trường result với structured_output.", lesson: "claude-code-config/ci-cd-integration" },
    { id: "nullable-extract", group: "practice", text: "Dùng Claude API tạo một tool trích xuất có strict: true, chạy trên ba hoá đơn trong đó một tờ thiếu mã số thuế, so kết quả khi trường đó bắt buộc và khi nullable.", lesson: "prompt-structured-output/structured-output" },
    { id: "retry-loop", group: "practice", text: "Viết một script kiểm tra tổng các dòng hàng so với tổng phụ, khi lệch thì retry một lần kèm tài liệu gốc, bản lỗi và lỗi cụ thể.", lesson: "prompt-structured-output/validation-retry" },
    { id: "fresh-review", group: "practice", text: "Trong Claude Code, cho một subagent với context mới review diff bạn vừa viết, rồi so với kết quả khi chính session đó tự review.", lesson: "prompt-structured-output/multi-pass-review" },
    { id: "mini-batch", group: "practice", text: "Gửi 10 request qua Message Batches API với custom_id là tên file, cố ý để một request lỗi, rồi chỉ gửi lại request đó.", lesson: "prompt-structured-output/batch-processing" },
  ],
  "CCAR-P": [
    { id: "cache-order", group: "practice", text: "Gọi Claude API năm lần với một tài liệu dài, lần lượt để timestamp ở đầu rồi ở cuối prompt, và so số token đọc từ cache trong phần usage.", lesson: "models-prompting-context/cache-packaging" },
    { id: "subagent-brief", group: "practice", text: "Trong Claude Code, tạo một subagent chỉ có tool đọc, giao cùng một việc bằng lời giao sơ sài rồi lời giao đủ quy tắc, và so hai kết quả.", lesson: "solution-design/orchestrator-decomposition" },
    { id: "tool-trim", group: "practice", text: "Nối một MCP server vào Claude Code, giới hạn chỉ còn hai tool cần dùng, rồi so mức chiếm context trước và sau.", lesson: "integration/least-privilege-tools" },
    { id: "tier-eval", group: "practice", text: "Chạy 20 câu có đáp án qua hai tầng model trên Claude API, ghi độ chính xác, độ trễ và chi phí, rồi viết một câu nêu ràng buộc quyết định.", lesson: "models-prompting-context/model-tier" },
    { id: "judge-swap", group: "practice", text: "Cho Claude so 10 cặp câu trả lời theo cả hai thứ tự và đếm số cặp bị đổi kết luận để thấy thiên lệch vị trí.", lesson: "evaluation-optimization/llm-judge-bias" },
    { id: "injection-test", group: "practice", text: "Viết 3 tài liệu có chỉ dẫn ẩn, đưa cho Claude tóm tắt dưới dạng tool result và ghi lại lần nào chỉ dẫn bị làm theo.", lesson: "governance-risk/injection-controls" },
    { id: "deny-merge", group: "practice", text: "Trong một repository thử, thêm deny rule cho git push vào settings của Claude Code, chạy ở chế độ dontAsk và xem lệnh nào bị từ chối.", lesson: "developer-productivity/sdk-claude-code-config" },
  ],
};

export const PREP_GROUPS: { id: PrepTask["group"]; title: string }[] = [
  { id: "use", title: "Dùng Claude trong công việc của bạn" },
  { id: "practice", title: "Luyện các năng lực trong đề" },
];

/** Mức tự đánh giá một kỹ năng (mục 6: "self-assess against each objective"). */
export type SelfLevel = "weak" | "ok" | "strong";

export const SELF_LEVELS: { value: SelfLevel; label: string; hint: string }[] = [
  { value: "weak", label: "Chưa vững", hint: "Chưa tự tin xử lý tình huống của kỹ năng này" },
  { value: "ok", label: "Tạm", hint: "Làm được phần lớn, đôi khi còn phân vân" },
  { value: "strong", label: "Vững", hint: "Giải thích được vì sao chọn cách làm đó" },
];

export const prepKey = (code: string) => `prep:${code}`;
export const selfKey = (code: string) => `selfcheck:${code}`;
