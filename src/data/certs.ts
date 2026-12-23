import type { Cert, CertCode } from "@/lib/types.ts";

// Cả 5 chứng chỉ đều mở (2026-12-22). Chứng chỉ đầu danh sách (CCAO-F) là mặc định của trang chủ "/".
// Domain CCAO-F theo exam guide chính thức v1.1 (hiệu lực 7/12/2026), xem docs/exam-guide-ccao-f.md.
// weight là tỷ lệ câu tính điểm của domain trong đề thật. Domain của 4 chứng chỉ còn lại theo exam guide của từng chứng chỉ (docs/exam-guide-<mã>.md).
export const CERTS: Cert[] = [
  {
    code: "CCAO-F",
    name: "Claude Certified Associate – Foundations",
    level: "Associate",
    tier: "Foundations",
    status: "active",
    domains: [
      {
        id: "task-prompting",
        name: { en: "Task Definition and Prompting", vi: "Định nghĩa nhiệm vụ và viết prompt" },
        weight: 15,
        skills: [
          { id: "prompt-construction", en: "Prompt Construction", vi: "Dựng prompt", desc: "Đưa mục tiêu, người đọc, ràng buộc và tài liệu nguồn vào prompt (vai trò, bối cảnh, nhiệm vụ, định dạng, những gì Claude không tự biết) để câu trả lời đầu tiên đã dùng được." },
          { id: "task-decomposition", en: "Task Decomposition and Sequencing", vi: "Chia nhỏ và sắp thứ tự nhiệm vụ", desc: "Tách việc lớn thành nhiều bước: prompt theo giai đoạn, câu hỏi tiếp, quy trình trong Project, chiến lược khác nhau theo loại việc, điểm kiểm tra giữa các bước." },
          { id: "prompt-diagnosis", en: "Prompt Diagnosis and Iteration", vi: "Chẩn đoán và sửa prompt", desc: "Tìm nguyên nhân output kém ở phần mô tả (thiếu bối cảnh, chỉ dẫn mơ hồ, thiếu ràng buộc, sai chiến lược) và quyết định sửa tiếp, làm lại hay đổi cách." },
        ],
      },
      {
        id: "output-quality",
        name: { en: "Output Evaluation and Quality Control", vi: "Đánh giá output và kiểm soát chất lượng" },
        weight: 20,
        skills: [
          { id: "fitness-for-purpose", en: "Output Evaluation and Fitness for Purpose", vi: "Đánh giá output so với mục đích", desc: "So output với yêu cầu, tài liệu nguồn, chuẩn nghề nghiệp: chính xác, đầy đủ, đúng trọng tâm; xếp vào loại dùng được, cần sửa, hay cần người sửa." },
          { id: "hallucination-verification", en: "Hallucination Detection and Verification", vi: "Phát hiện hallucination và kiểm chứng", desc: "Nhận ra trích dẫn bịa, chi tiết cụ thể nói chắc nhưng không có cơ sở, mâu thuẫn, thiên lệch; kiểm tra nguồn, trích dẫn, xác nhận độc lập trước khi dùng." },
          { id: "review-depth", en: "Review Depth and Escalation", vi: "Mức độ rà soát và chuyển cấp", desc: "Đánh giá rủi ro và trách nhiệm theo mục đích dùng: hậu quả nếu sai, bản nháp nội bộ khác bản gửi ra ngoài, phần nào phải kiểm, sửa hoặc chuyển người xem." },
          { id: "output-adaptation", en: "Output Adaptation and Format Selection", vi: "Điều chỉnh output và chọn định dạng", desc: "Biên tập, chuyển thể và chọn định dạng cho người đọc hoặc kênh: trả lời trong chat, artifact, dữ liệu có cấu trúc, kết quả code execution cho phép tính cần chính xác, tài liệu do Skill tạo." },
        ],
      },
      {
        id: "capability-selection",
        name: { en: "Capability, Model, and Context Selection", vi: "Chọn tính năng, model và context" },
        weight: 15,
        skills: [
          { id: "capability-selection", en: "Capability Selection", vi: "Chọn tính năng", desc: "Phân tích công việc và chọn tổ hợp phù hợp giữa chat, Project, Artifact, Research, code execution, Skill, connector và memory." },
          { id: "model-effort", en: "Model and Effort Selection", vi: "Chọn model và mức effort", desc: "So các tầng model và mức effort với yêu cầu chất lượng, tốc độ, chi phí; biết khi nào lựa chọn nhanh, rẻ hơn mới là đúng và giải thích được vì sao." },
          { id: "context-memory", en: "Context and Memory Management", vi: "Quản lý context và memory", desc: "Với việc dài hoặc nhiều phiên: khi nào bắt đầu lại, tóm tắt, lưu vào Project hay dựa vào memory; giữ memory sạch bằng xem lại, sửa, xoá và incognito chat." },
        ],
      },
      {
        id: "workflow-design",
        name: { en: "Workflow Design and Integration", vi: "Thiết kế và tích hợp quy trình" },
        weight: 18,
        skills: [
          { id: "end-to-end-workflows", en: "End-to-End Deliverable Workflows", vi: "Quy trình làm sản phẩm trọn vẹn", desc: "Dùng Claude suốt vòng đời một sản phẩm nghiên cứu, phân tích hay kế hoạch: phân tích yêu cầu, nghiên cứu có trích nguồn, phân tích dữ liệu bằng code execution, tổng hợp thành kế hoạch hành động." },
          { id: "delegation-redesign", en: "Delegation and Workflow Redesign", vi: "Phân việc và thiết kế lại quy trình", desc: "Xét từng bước theo tiêu chí Delegation (có đảo ngược được không, mức độ hệ trọng, cần phán đoán hay sự đồng cảm của người, trách nhiệm) để giao cho AI làm, người giữ, hay người duyệt; nhận ra giao quá tay." },
          { id: "repeatable-workflows", en: "Repeatable Workflow Design", vi: "Thiết kế quy trình lặp lại", desc: "Biến việc lặp lại đang làm tay thành quy trình với Project, Skill, connector, bước code execution; nhất quán giữa các lần và giữa người dùng; bàn giao được cho đồng nghiệp." },
          { id: "capability-communication", en: "Capability Communication", vi: "Truyền đạt năng lực của Claude", desc: "Giải thích cho người ít biết về AI: Claude làm được gì và không chắc làm được gì cho việc đề xuất, con người vẫn giám sát phần nào, kết quả thực tế mong đợi; không nói quá cũng không nói giảm." },
        ],
      },
      {
        id: "config-knowledge",
        name: { en: "Configuration and Knowledge Management", vi: "Cấu hình và quản lý tri thức" },
        weight: 15,
        skills: [
          { id: "project-configuration", en: "Project Configuration", vi: "Cấu hình Project", desc: "Thiết lập Project cho một việc lặp lại: instructions, knowledge, Skill, memory theo Project; chọn đúng giữa instruction, knowledge và Skill cho từng yêu cầu; tách riêng các mảng việc không liên quan." },
          { id: "connector-knowledge", en: "Connector and Knowledge Management", vi: "Quản lý connector và knowledge", desc: "Kết nối nguồn như Google Drive, Gmail; cân nhắc tải tệp lên hay dùng connector; chọn lọc tệp tải lên; giữ knowledge mới, đúng việc, không nhiễu." },
          { id: "persistent-instructions", en: "Persistent-Instruction Design", vi: "Thiết kế chỉ dẫn cố định", desc: "Viết Project instructions và các chỉ dẫn cố định khác cho hành vi nhất quán; chia việc giữa chỉ dẫn cố định và prompt từng lần; lường trước tình huống để output đồng đều." },
          { id: "config-lifecycle", en: "Configuration Lifecycle and Degradation", vi: "Vòng đời cấu hình và chất lượng giảm sút", desc: "Khi cấu hình đang chạy tốt bỗng kém đi: xét instructions, độ mới của knowledge, phiên bản Skill, memory tích luỹ để tìm đúng lớp gây lỗi và khôi phục." },
        ],
      },
      {
        id: "responsible-governance",
        name: { en: "Responsible Use, Data Protection, and Governance", vi: "Sử dụng có trách nhiệm, bảo vệ dữ liệu và quản trị" },
        weight: 17,
        skills: [
          { id: "use-case-appropriateness", en: "Use-Case Appropriateness", vi: "Đánh giá mức phù hợp của use case", desc: "Xét việc có hợp với Claude không, giới hạn của việc giao cho AI, mức tin cậy với Skill và connector bên thứ ba, Usage Policy của Anthropic; xếp vào phù hợp, phù hợp nếu có biện pháp bảo vệ, hoặc không phù hợp, kèm lý do." },
          { id: "data-protection", en: "Data Protection in Practice", vi: "Bảo vệ dữ liệu trong thực tế", desc: "Làm việc với thông tin nhạy cảm, bảo mật, chịu quy định: phân loại, che hoặc ẩn danh, cân nhắc trước khi tải lên để phân tích bằng code execution, dùng memory và incognito theo chính sách tổ chức." },
          { id: "policy-diligence", en: "Policy, Ethics, and Diligence", vi: "Chính sách, đạo đức và Diligence", desc: "So cách dùng thực tế với chính sách AI của tổ chức: lỗ hổng tuân thủ, rủi ro đạo đức (thiên lệch, thiếu minh bạch), sơ suất Diligence; phân biệt thiếu chính sách với thiếu đào tạo và chọn cách khắc phục." },
        ],
      },
    ],
  },
  {
    code: "CCDV-F",
    name: "Claude Certified Developer – Foundations",
    level: "Developer",
    tier: "Foundations",
    status: "active",
    domains: [
      {
        id: "agents-workflows",
        name: { en: "Agents and Workflows", vi: "Agent và workflow" },
        weight: 17,
        skills: [
          { id: "architecture-runtime", en: "Architecture and Runtime Selection", vi: "Chọn kiến trúc và môi trường chạy", desc: "Xét workflow hay kiến trúc agentic hợp với yêu cầu nghiệp vụ, mức chịu lỗi và ràng buộc audit; chọn cách chia orchestrator và subagent, chọn môi trường chạy: harness tự host hay agent runtime được quản lý, có sandbox." },
          { id: "agent-sdk-hooks", en: "Agent SDK Construction and Hooks", vi: "Dựng agent bằng Agent SDK và hook", desc: "Viết và sửa định nghĩa agent của Claude Agent SDK, vòng lặp agent và harness tự viết, cấu hình hook để các hành động bắt buộc chạy một cách tất định, không phụ thuộc vào quyết định của model." },
          { id: "agent-pattern-diagnosis", en: "Agent Pattern Diagnosis", vi: "Chẩn đoán mẫu thiết kế agent", desc: "Đọc trace hoặc mô tả agent chạy sai để tìm mẫu thiết kế bị thiếu hay dùng sai (điều kiện dừng vòng tool use, cô lập subagent, memory, quản lý context window) và chọn mẫu sửa đúng hành vi." },
        ],
      },
      {
        id: "apps-integration",
        name: { en: "Applications and Integration", vi: "Ứng dụng và tích hợp" },
        weight: 20,
        skills: [
          { id: "messages-api", en: "Messages API Mechanics", vi: "Cơ chế Messages API", desc: "Dùng đúng Messages API trong code và request: cấu trúc message, tool use, streaming, vision, thinking, prompt caching, structured output, stop reason; chọn giữa xử lý realtime và batch." },
          { id: "app-boundary", en: "Application Boundary and Surface Behavior", vi: "Ranh giới ứng dụng và hành vi theo nền tảng", desc: "Đánh giá thiết kế ứng dụng: Claude hiểu chỉ dẫn thế nào trên từng nền tảng, nội dung nào đi qua ranh giới ứng dụng, quyết định về schema và session có đáp ứng yêu cầu không." },
          { id: "config-sdlc", en: "Configuration and SDLC Integration", vi: "Cấu hình và tích hợp vào SDLC", desc: "Xác định cấu hình đúng từ các file cấu hình và bối cảnh SDLC (CLAUDE.md, settings.json, ghim phiên bản model, version prompt, phụ thuộc plugin, CI) và đánh giá một thay đổi cấu hình ảnh hưởng từng môi trường ra sao." },
          { id: "integration-resilience", en: "Integration Resilience", vi: "Độ bền của tích hợp", desc: "Đọc code tích hợp lỗi và error output để tìm lỗi và sửa theo đúng ngữ nghĩa lỗi của API: xử lý sai sự kiện streaming và sự kiện kết thúc, retry và fallback không phân biệt các loại lỗi (rate limit, overloaded, invalid request, timeout), nạp nhiều định dạng qua Files API bị lỗi." },
        ],
      },
      {
        id: "claude-code",
        name: { en: "Claude Code", vi: "Claude Code" },
        weight: 8,
        skills: [
          { id: "claude-code-operation", en: "Claude Code Operation", vi: "Vận hành Claude Code", desc: "Dùng đúng Claude Code trên CLI, desktop, IDE, web và mobile: quản lý session, thứ bậc và độ ưu tiên của CLAUDE.md, settings.json, permission mode, chế độ headless và streaming, lệnh có sẵn." },
          { id: "claude-code-extension", en: "Claude Code Customization and Extension", vi: "Tuỳ biến và mở rộng Claude Code", desc: "Xét một quy trình lặp lại của nhóm để chọn cách mở rộng phù hợp (Skill, plugin, Rules file, hook, subagent, slash command), rồi viết và đóng gói phần mở rộng đó để phân phối." },
        ],
      },
      {
        id: "eval-debugging",
        name: { en: "Eval, Testing, and Debugging", vi: "Đánh giá, kiểm thử và gỡ lỗi" },
        weight: 10,
        skills: [
          { id: "evaluation-design", en: "Evaluation Design", vi: "Thiết kế đánh giá", desc: "Dựng bài đánh giá đo đúng mục tiêu chất lượng: LLM-as-judge hiệu chỉnh theo dữ liệu người gán nhãn, golden set, regression test, kiểm tra hành vi, và chọn chỉ số có cơ sở." },
          { id: "failure-mode-diagnosis", en: "Failure-Mode Diagnosis", vi: "Chẩn đoán kiểu lỗi", desc: "Đọc trace hoặc bản tái hiện để xác định kiểu lỗi (hallucination, từ chối, làm thiếu việc, mất context, lệch định dạng, output không nhất quán), tách lỗi do tầng tích hợp hay do output của model, và chọn cách khắc phục đúng nguyên nhân." },
        ],
      },
      {
        id: "model-optimization",
        name: { en: "Model Selection and Optimization", vi: "Chọn model và tối ưu" },
        weight: 12,
        skills: [
          { id: "generation-mechanics", en: "Generation Mechanics and Model Options", vi: "Cơ chế sinh và tuỳ chọn model", desc: "Dựa vào hiểu biết về token, context window, sampling và tính không tất định, cùng các tuỳ chọn như adaptive thinking và effort level để dự đoán, giải thích và điều khiển một hành vi quan sát được." },
          { id: "model-tier-release", en: "Model Tier Selection and Release Planning", vi: "Chọn tầng model và lên kế hoạch khi đổi phiên bản", desc: "So các tầng model theo chất lượng, độ trễ, chi phí với yêu cầu và ràng buộc bắt buộc, giải thích lựa chọn, và chuẩn bị cho thay đổi hành vi giữa các bản model bằng regression evaluation." },
          { id: "cost-optimization", en: "Cost Diagnosis and Optimization", vi: "Chẩn đoán và tối ưu chi phí", desc: "Đọc dữ liệu usage hoặc chi phí để tìm khoản tốn nhất, chọn cách tối ưu đúng chỗ (prompt caching với breakpoint đơn, nhiều lớp, cuộn và vị trí checkpoint; batch processing; token budget) và ước lượng mức tiết kiệm." },
        ],
      },
      {
        id: "prompt-context",
        name: { en: "Prompt and Context Engineering", vi: "Prompt và context engineering" },
        weight: 15,
        skills: [
          { id: "long-session-context", en: "Context Management for Long-Running Sessions", vi: "Quản lý context cho phiên dài", desc: "Phân tích context phình to hoặc trôi lệch trong phiên hay agent chạy lâu và chọn cách khôi phục hành vi mong muốn: compaction, cắt bớt tool output, cô lập bằng subagent, hoặc tiêu chí để mở phiên mới." },
          { id: "prompt-revision", en: "Prompt Revision", vi: "Sửa prompt", desc: "Sửa prompt để lấp khoảng cách giữa output mong muốn và thực tế mà regression evaluation phát hiện: chỉ dẫn rõ, đặt ở system hay user, ví dụ zero-, single- hay multi-shot, ràng buộc output, làm sạch input; giữ cho lỗi không quay lại." },
          { id: "structured-output", en: "Structured Output and Defensive Parsing", vi: "Structured output và parse phòng thủ", desc: "Dùng structured output với kiểm tra schema chặt, kiểm tra response và parse phòng thủ cho trường hợp trả về văn bản tự do, để code phía sau không vỡ vì output sai dạng hay bất ngờ." },
          { id: "grounding-citation", en: "Grounding and Source Citation", vi: "Bám tài liệu và trích nguồn", desc: "Dựng request để câu trả lời bám tài liệu được cung cấp, trích nguồn và trả 'not found' khi tài liệu không có câu trả lời; quyết định đưa toàn bộ tài liệu vào context hay chỉ truy xuất đoạn liên quan theo kích thước kho, chi phí, độ mới." },
        ],
      },
      {
        id: "security-safety",
        name: { en: "Security and Safety", vi: "Bảo mật và an toàn" },
        weight: 8,
        skills: [
          { id: "injection-defense", en: "Prompt Injection and Jailbreak Defense", vi: "Phòng prompt injection và jailbreak", desc: "Phân tích mức phơi nhiễm prompt injection và jailbreak của agent xử lý nội dung không tin cậy, chọn các lớp giảm thiểu chặn rò rỉ dữ liệu và hành động ngoài ý muốn mà không làm hỏng chức năng của agent." },
          { id: "deterministic-guardrails", en: "Deterministic Guardrails and Least Privilege", vi: "Guardrail tất định và quyền tối thiểu", desc: "Xếp lớp guardrail, áp dụng least privilege và dùng hook làm cơ chế ép buộc tất định để hành động phá huỷ không thể chạy, kể cả khi bị chỉ dẫn đối nghịch." },
          { id: "credential-handling", en: "API Key and Credential Handling", vi: "Xử lý API key và thông tin xác thực", desc: "Quản lý API key và credential của Anthropic đúng cách ở môi trường phát triển và production: proxy phía server thay vì nhúng ở client, key theo workspace so với admin key, tách môi trường, xoay vòng key, giám sát truy cập, không để key lộ ngoài phạm vi." },
        ],
      },
      {
        id: "tools-mcp",
        name: { en: "Tools and MCP", vi: "Tool và MCP" },
        weight: 10,
        skills: [
          { id: "tool-design", en: "Tool Design and Response Shaping", vi: "Thiết kế tool và định hình kết quả", desc: "Làm một tool cho nhu cầu tích hợp: function schema, mô tả giúp model gọi đúng, rút gọn kết quả trả về cho vừa đủ và dùng được, xử lý lỗi, chọn phía thực thi, mẫu phê duyệt, và ghép bộ tool cho hiệu năng tốt." },
          { id: "mcp-server", en: "MCP Server Development and Integration", vi: "Xây dựng và tích hợp MCP server", desc: "Xây, triển khai và tích hợp MCP server vào ứng dụng và workflow Claude: resources, tools, prompts, chọn transport (stdio hay HTTP) và xác thực." },
          { id: "capability-mechanism", en: "Capability Mechanism Selection", vi: "Chọn cơ chế mở rộng năng lực", desc: "So built-in tool, custom tool, Skill và MCP server cho một use case dựa trên năng lực phải nằm ở đâu, ai bảo trì, Claude phát hiện và gọi nó thế nào, và giải thích lựa chọn." },
        ],
      },
    ],
  },
  {
    code: "CCDV-P",
    name: "Claude Certified Developer – Professional",
    level: "Developer",
    tier: "Professional",
    status: "active",
    domains: [
      {
        id: "agent-architecture",
        name: { en: "Advanced Agent Architecture and Orchestration", vi: "Kiến trúc và điều phối agent nâng cao" },
        weight: 17,
        skills: [
          { id: "multi-agent-orchestration", en: "Multi-Agent Orchestration", vi: "Điều phối nhiều agent", desc: "Đánh giá mẫu điều phối cho hệ nhiều agent trong production và lỗi giữa các agent: phân cấp supervisor/worker, gửi subagent song song, ranh giới giao việc và cô lập context, giao tiếp giữa agent, luồng human-in-the-loop và phê duyệt." },
          { id: "durable-execution", en: "Durable Execution and State Management", vi: "Thực thi bền vững và quản lý trạng thái", desc: "Áp dụng lưu session, checkpoint, khả năng chạy tiếp và kiến trúc memory cho agent chạy lâu, để agent sống sót qua gián đoạn, khởi động lại và đổi phiên bản model." },
          { id: "architecture-at-scale", en: "Architecture Selection at Scale", vi: "Chọn kiến trúc ở quy mô lớn", desc: "Dựa trên dữ liệu chi phí, độ tin cậy, chất lượng trong production để quyết định chuyển hệ đang chạy giữa mẫu workflow và agentic, và chọn harness, framework, chuẩn mẫu dùng lại mà nhóm nên theo." },
          { id: "context-memory-architecture", en: "Context and Memory Architecture", vi: "Kiến trúc context và memory", desc: "Đánh giá chính sách context cho agent chạy lâu sắp chạm giới hạn context hoặc trần chi phí: compaction và context editing, memory lâu dài, đổi chỉ dẫn giữa hội thoại mà không phá cache, kỹ thuật tool use giữ danh mục tool lớn ngoài context window." },
        ],
      },
      {
        id: "production-integration",
        name: { en: "Production Integration, Reliability, and Knowledge Grounding", vi: "Tích hợp production, độ tin cậy và bám tri thức" },
        weight: 20,
        skills: [
          { id: "reliability-engineering", en: "Reliability Engineering for Claude Services", vi: "Kỹ thuật độ tin cậy cho dịch vụ Claude", desc: "Đánh giá và áp dụng mẫu chống lỗi: thiết kế retry và backoff, circuit breaker, giảm cấp có kiểm soát, fallback chéo model, vùng, nền tảng; phân biệt rate limit với từ chối vì an toàn và với dừng do context window, có tính tới độ tương đương tính năng giữa các nền tảng." },
          { id: "scale-throughput", en: "Scale and Throughput Management", vi: "Quản lý quy mô và thông lượng", desc: "Phân tích chiến lược rate limit, hàng đợi và backpressure, pipeline batch, quota và cô lập multi-tenant, hoạch định năng lực cho tải lớn; xác định ràng buộc chính là rate limit, thông lượng token hay kinh tế của batch." },
          { id: "mcp-change-management", en: "Production MCP and Change Management", vi: "MCP trong production và quản lý thay đổi", desc: "Vận hành MCP server và quản lý thay đổi khi đổi model hay prompt: MCP từ xa và xác thực, version tool và schema, kiểm thử migration trước thay đổi hành vi, đồng bộ cấu hình theo nền tảng, kiến trúc gateway/routing, version prompt, rollout dần kèm rollback." },
          { id: "retrieval-grounding", en: "Retrieval and Knowledge Grounding at Scale", vi: "Truy xuất và bám tri thức ở quy mô lớn", desc: "Đánh giá kiến trúc truy xuất: agentic search so với RAG, chiến lược chunking và embedding, hybrid search, reranking; thiết kế trích nguồn, nói rõ khi không chắc, tín hiệu độ tin cậy; chẩn đoán lỗi chất lượng truy xuất theo từng bước." },
        ],
      },
      {
        id: "observability",
        name: { en: "Observability and Production Monitoring", vi: "Quan sát hệ thống và giám sát production" },
        weight: 12,
        skills: [
          { id: "telemetry-instrumentation", en: "Telemetry and Instrumentation", vi: "Telemetry và gắn đo", desc: "Gắn đo cho hệ Claude trong production với yêu cầu gỡ lỗi và quyền riêng tư: distributed trace cho vòng agent và tool call, chỉ số token và chi phí, chẩn đoán cache, truy vết grounding và suy luận, log có cấu trúc, cấu hình ghi nội dung dưới ràng buộc như zero-data-retention." },
          { id: "monitoring-alerting", en: "Production Monitoring and Alerting", vi: "Giám sát và cảnh báo production", desc: "Từ tín hiệu production định nghĩa SLI và SLO, thiết kế cảnh báo và dashboard (gồm token và chi phí), phát hiện chất lượng trôi, hồi quy hành vi, dùng bất thường, kể cả trôi sau khi cập nhật model." },
          { id: "trace-analysis", en: "Trace Analysis at Scale", vi: "Phân tích trace ở quy mô lớn", desc: "Phân tích lượng trace lớn bằng lấy mẫu, gộp nhóm và phân tích nhóm lỗi (failure cohort) để tìm và đo vấn đề hệ thống không thấy được trong từng trace riêng." },
        ],
      },
      {
        id: "debugging-incidents",
        name: { en: "Advanced Debugging and Incident Response", vi: "Gỡ lỗi nâng cao và ứng phó sự cố" },
        weight: 10,
        skills: [
          { id: "complex-failure-diagnosis", en: "Complex Failure Diagnosis", vi: "Chẩn đoán lỗi phức tạp", desc: "Phân tích bằng chứng từ lỗi production phức tạp (nhiều lượt, nhiều agent, không tất định) để khoanh nguồn lỗi giữa output của model, agent harness, tool và dữ liệu; coi model từ chối là một loại lỗi, gồm cả lỗi grounding khi truy xuất." },
          { id: "incident-response", en: "Incident Response and Learning Loops", vi: "Ứng phó sự cố và vòng học hỏi", desc: "Đánh giá cách ứng phó khi hệ LLM sập hay chất lượng giảm: phân loại, giảm thiểu, rollback, truyền thông; biến sự cố thành regression evaluation, độ phủ giám sát và kết luận postmortem." },
        ],
      },
      {
        id: "evaluation-engineering",
        name: { en: "Evaluation Engineering and Quality Assurance", vi: "Kỹ thuật đánh giá và đảm bảo chất lượng" },
        weight: 12,
        skills: [
          { id: "evaluation-system-design", en: "Evaluation System Design", vi: "Thiết kế hệ thống đánh giá", desc: "Thiết kế đánh giá offline: golden set, regression suite, kiểm tra hành vi, cổng đánh giá trong CI/CD, chỉ số precision truy xuất và groundedness, tiêu chí phát hành cho thay đổi prompt, model, agent; giữ bộ đánh giá còn giá trị trước nhiễm dữ liệu, bão hoà và lỗ hổng độ phủ." },
          { id: "llm-as-judge", en: "LLM-as-Judge Engineering", vi: "Kỹ thuật LLM-as-judge", desc: "Đo chất lượng bộ chấm LLM-as-judge so với dữ liệu người gán nhãn: hiệu chỉnh, thiết kế rubric, thiên lệch và hiệu ứng vị trí, độ nhất quán giữa người chấm, judge trôi giữa các phiên bản model." },
          { id: "online-quality", en: "Online Quality Measurement", vi: "Đo chất lượng trực tuyến", desc: "Đo chất lượng trên traffic thật: lấy mẫu traffic, A/B test, vòng phản hồi, chọn chỉ số hợp với loại việc (trích xuất, sinh nội dung, agentic, có bám truy xuất)." },
        ],
      },
      {
        id: "cost-latency",
        name: { en: "Cost and Latency Optimization at Scale", vi: "Tối ưu chi phí và độ trễ ở quy mô lớn" },
        weight: 8,
        skills: [
          { id: "cost-architecture", en: "Cost Architecture at Scale", vi: "Kiến trúc chi phí ở quy mô lớn", desc: "Đánh giá chiến lược tối ưu cho cả hệ từ dữ liệu usage và chi phí: mô hình và dự báo chi phí, routing và cascade giữa các model Claude, chiến lược và chẩn đoán cache, kinh tế batch so với realtime, ép ngân sách theo tenant." },
          { id: "latency-engineering", en: "Latency Engineering", vi: "Kỹ thuật độ trễ", desc: "Phân tích độ trễ so với mục tiêu, phân biệt time-to-first-token với tổng độ trễ, áp dụng streaming, chạy tool song song, cache checkpoint và chỉnh effort level." },
        ],
      },
      {
        id: "guardrails-security",
        name: { en: "Runtime Guardrails and Production Security", vi: "Guardrail lúc chạy và bảo mật production" },
        weight: 11,
        skills: [
          { id: "runtime-guardrails", en: "Runtime Guardrail Systems", vi: "Hệ thống guardrail lúc chạy", desc: "Đánh giá kiến trúc guardrail nhiều lớp theo hồ sơ rủi ro của agent: lọc input/output, che PII, ép chính sách bằng hook, chặn hành động phá huỷ, sandbox cho tool và web mà không lộ hệ production, cổng phê duyệt, xử lý từ chối và fallback an toàn, ép tất định cho hành động không đảo ngược, cân false-positive và false-negative." },
          { id: "threat-defense", en: "Threat Defense and Adversarial Testing for Agentic Systems", vi: "Phòng thủ và kiểm thử đối nghịch cho hệ agentic", desc: "Phân tích bề mặt tấn công của agent dùng tool xử lý nội dung không tin cậy: prompt injection, đầu độc tool và memory, đường rò dữ liệu, điều kiện tự chủ không an toàn, tổ hợp rủi ro cao (dữ liệu riêng, input không tin cậy, giao tiếp ra ngoài); áp dụng phòng thủ nhiều lớp, red-team, cấu hình MCP an toàn, dựa trên OWASP Top 10 for LLM Applications và NIST AI RMF." },
          { id: "identity-secrets-audit", en: "Identity, Secrets, and Audit at Scale", vi: "Danh tính, bí mật và audit ở quy mô lớn", desc: "Áp dụng quản lý danh tính và bí mật cho triển khai doanh nghiệp: danh tính agent, workload identity federation thay cho API key tĩnh, quản lý credential và secret, phân quyền tool tối thiểu, audit log các hành động liên quan bảo mật." },
        ],
      },
      {
        id: "agent-fleet",
        name: { en: "Agent Fleet Operations for Software Delivery", vi: "Vận hành đội agent cho phát triển phần mềm" },
        weight: 10,
        skills: [
          { id: "parallel-agents", en: "Parallel Agent Orchestration for Engineering Work", vi: "Điều phối agent song song cho việc kỹ thuật", desc: "Đánh giá mẫu chia việc song song cho việc kỹ thuật lớn: nhiều agent trên worktree riêng, chia nhỏ việc, chiến lược merge và xử lý xung đột; chẩn đoán lỗi cấp đội agent từ telemetry." },
          { id: "ai-code-review", en: "Verification and AI Code Review Operations", vi: "Vận hành kiểm chứng và AI code review", desc: "Phân tích khâu kiểm chứng khi tốc độ sinh code vượt tốc độ review: đưa AI code review vào ở shadow mode, hiệu chỉnh so với review của người trước khi dùng làm cổng merge, thiết kế giám sát của con người." },
          { id: "unattended-agents", en: "Unattended and Event-Driven Agent Operations", vi: "Vận hành agent tự chạy và theo sự kiện", desc: "Áp dụng mẫu chạy không người trông cho việc kỹ thuật theo mục tiêu hoặc lịch: agent chạy tới mục tiêu, theo lịch, hay phản ứng theo sự kiện như xử lý đầu tiên sự cố CI/CD, kèm checkpoint, thông báo và chuyển cấp." },
          { id: "org-agent-config", en: "Organization-Wide Coding Agent Configuration", vi: "Cấu hình coding agent toàn tổ chức", desc: "Áp dụng cấu hình doanh nghiệp khi tổ chức dùng coding agent: managed settings và chính sách, allowlist MCP, telemetry, gateway routing, quản trị với ngưỡng chất lượng và an toàn khi chia sẻ prompt, Skill, MCP server giữa các nhóm." },
        ],
      },
    ],
  },
  {
    code: "CCAR-F",
    name: "Claude Certified Architect – Foundations",
    level: "Architect",
    tier: "Foundations",
    status: "active",
    domains: [
      {
        id: "agentic-architecture",
        name: { en: "Agentic Architecture & Orchestration", vi: "Kiến trúc agentic và điều phối" },
        weight: 27,
        skills: [
          { id: "agentic-loops", en: "Design and implement agentic loops for autonomous task execution", vi: "Thiết kế và cài đặt agentic loop", desc: "Vòng lặp gửi request, xem stop_reason (\"tool_use\" thì chạy tool và gửi kết quả, \"end_turn\" thì dừng), thêm tool result vào lịch sử; tránh dừng vòng lặp bằng cách đọc chữ của model, giới hạn số vòng tuỳ tiện hay kiểm tra có text." },
          { id: "multi-agent-orchestration", en: "Orchestrate multi-agent systems with coordinator-subagent patterns", vi: "Điều phối hệ nhiều agent theo mẫu coordinator-subagent", desc: "Kiến trúc hub-and-spoke: coordinator chia việc, chọn subagent theo độ phức tạp, gom kết quả, mọi giao tiếp đi qua coordinator; chia phạm vi để không trùng, tránh chia quá hẹp làm sót nội dung, lặp lại khi bản tổng hợp còn thiếu." },
          { id: "subagent-context", en: "Configure subagent invocation, context passing, and spawning", vi: "Cấu hình gọi subagent, truyền context và tạo subagent", desc: "Tạo subagent bằng Task tool (allowedTools phải có \"Task\"), cấu hình AgentDefinition; subagent không tự thừa hưởng context nên phải đưa đủ kết quả trước vào prompt, tách nội dung với metadata để giữ nguồn, gọi song song nhiều Task trong một lượt." },
          { id: "workflow-enforcement", en: "Implement multi-step workflows with enforcement and handoff patterns", vi: "Workflow nhiều bước có ép buộc và bàn giao", desc: "Khi cần tuân thủ chắc chắn (ví dụ xác minh danh tính trước thao tác tài chính) thì dùng điều kiện tiên quyết bằng code chặn tool phía sau, không chỉ dựa vào prompt; tách yêu cầu nhiều vấn đề; bàn giao cho người kèm tóm tắt có cấu trúc." },
          { id: "agent-sdk-hooks", en: "Apply Agent SDK hooks for tool call interception and data normalization", vi: "Dùng hook của Agent SDK để chặn tool call và chuẩn hoá dữ liệu", desc: "Hook PostToolUse chuẩn hoá dữ liệu khác định dạng từ các MCP tool trước khi model xử lý; hook chặn tool call vi phạm chính sách (ví dụ hoàn tiền vượt ngưỡng) và chuyển sang luồng khác; chọn hook khi quy tắc nghiệp vụ phải được bảo đảm." },
          { id: "task-decomposition", en: "Design task decomposition strategies for complex workflows", vi: "Chiến lược chia nhỏ nhiệm vụ phức tạp", desc: "Chọn prompt chaining cố định cho việc dự đoán được (review từng file rồi một lượt tích hợp chéo file) hay chia động theo phát hiện cho việc mở (lập bản đồ cấu trúc, tìm chỗ tác động lớn, lập kế hoạch ưu tiên và điều chỉnh dần)." },
          { id: "session-management", en: "Manage session state, resumption, and forking", vi: "Quản lý trạng thái session, resume và fork", desc: "Dùng --resume với tên session để làm tiếp, fork_session để tách nhánh thử hướng khác từ cùng phân tích; báo cho session biết file nào đã đổi; khi tool result đã cũ thì mở session mới kèm bản tóm tắt có cấu trúc thay vì resume." },
        ],
      },
      {
        id: "tool-design-mcp",
        name: { en: "Tool Design & MCP Integration", vi: "Thiết kế tool và tích hợp MCP" },
        weight: 18,
        skills: [
          { id: "tool-interfaces", en: "Design effective tool interfaces with clear descriptions and boundaries", vi: "Thiết kế giao diện tool với mô tả và ranh giới rõ", desc: "Mô tả tool là cơ chế chính để model chọn tool: ghi định dạng input, ví dụ, trường hợp biên, khi nào dùng thay tool tương tự; đổi tên và tách tool chung chung để hết chồng chéo; rà system prompt có từ khoá làm lệch việc chọn tool." },
          { id: "mcp-error-responses", en: "Implement structured error responses for MCP tools", vi: "Trả lỗi có cấu trúc cho MCP tool", desc: "Dùng cờ isError, phân loại lỗi (tạm thời, kiểm tra input, nghiệp vụ, quyền), trả errorCategory, isRetryable và mô tả dễ hiểu; subagent tự xử lý lỗi tạm thời, chỉ đẩy lên lỗi không tự giải quyết được; phân biệt lỗi truy cập với kết quả rỗng hợp lệ." },
          { id: "tool-distribution", en: "Distribute tools appropriately across agents and configure tool choice", vi: "Phân bổ tool cho agent và cấu hình tool_choice", desc: "Quá nhiều tool làm chọn tool kém; mỗi agent chỉ có tool đúng vai trò, thêm tool chéo vai trò có giới hạn cho nhu cầu thường gặp; dùng tool_choice \"auto\", \"any\" hoặc ép một tool cụ thể đúng lúc." },
          { id: "mcp-integration", en: "Integrate MCP servers into Claude Code and agent workflows", vi: "Tích hợp MCP server vào Claude Code và workflow agent", desc: "MCP server dùng chung cho nhóm đặt ở .mcp.json của project (mở rộng biến môi trường cho token), server cá nhân ở ~/.claude.json; viết mô tả MCP tool đủ rõ để agent không bỏ qua; ưu tiên MCP server cộng đồng cho tích hợp chuẩn; dùng MCP resource để lộ danh mục nội dung." },
          { id: "built-in-tools", en: "Select and apply built-in tools (Read, Write, Edit, Bash, Grep, Glob) effectively", vi: "Chọn và dùng đúng built-in tool (Read, Write, Edit, Bash, Grep, Glob)", desc: "Grep tìm nội dung, Glob tìm file theo mẫu tên, Edit sửa theo đoạn văn bản duy nhất, Read rồi Write khi Edit không tìm được đoạn duy nhất; hiểu codebase dần dần bằng Grep tìm điểm vào rồi Read lần theo import." },
        ],
      },
      {
        id: "claude-code-config",
        name: { en: "Claude Code Configuration & Workflows", vi: "Cấu hình và workflow Claude Code" },
        weight: 20,
        skills: [
          { id: "claude-md-hierarchy", en: "Configure CLAUDE.md files with appropriate hierarchy, scoping, and modular organization", vi: "Cấu hình CLAUDE.md theo thứ bậc, phạm vi và chia module", desc: "Thứ bậc user, project, thư mục (file của user không chia sẻ qua git); @import và .claude/rules/ để chia nhỏ; dùng /memory kiểm tra file nào được nạp; chọn giữa CLAUDE.md, permission rule trong settings và hook tuỳ yêu cầu là sở thích, điều cấm hay việc phải chạy mọi lần." },
          { id: "slash-commands-skills", en: "Create and configure custom slash commands and skills", vi: "Tạo và cấu hình slash command và skill", desc: "Command dùng chung ở .claude/commands/, cá nhân ở ~/.claude/commands/; skill ở .claude/skills/ với frontmatter context: fork (chạy tách riêng), allowed-tools, argument-hint; chọn skill cho việc gọi khi cần, CLAUDE.md cho chuẩn luôn nạp." },
          { id: "path-specific-rules", en: "Apply path-specific rules for conditional convention loading", vi: "Rule theo đường dẫn để nạp quy ước có điều kiện", desc: "File .claude/rules/ có frontmatter paths chứa glob pattern chỉ nạp khi sửa file khớp, giảm context thừa; hợp hơn CLAUDE.md theo thư mục khi quy ước áp cho file rải khắp codebase (ví dụ **/*.test.tsx)." },
          { id: "plan-mode", en: "Determine when to use plan mode vs direct execution", vi: "Chọn plan mode hay thực thi trực tiếp", desc: "Plan mode cho thay đổi lớn, nhiều file, nhiều hướng đúng, quyết định kiến trúc; thực thi trực tiếp cho sửa nhỏ phạm vi rõ; kết hợp lập kế hoạch rồi thực thi; dùng Explore subagent để tách phần khám phá dài dòng khỏi context chính." },
          { id: "iterative-refinement", en: "Apply iterative refinement techniques for progressive improvement", vi: "Lặp để cải tiến dần", desc: "Đưa 2 đến 3 ví dụ input/output cụ thể khi mô tả bằng lời bị hiểu không nhất quán, viết test trước rồi lặp bằng test lỗi, dùng interview pattern để Claude hỏi trước khi làm; gom các lỗi liên quan nhau vào một tin nhắn, lỗi độc lập thì sửa lần lượt." },
          { id: "ci-cd-integration", en: "Integrate Claude Code into CI/CD pipelines", vi: "Tích hợp Claude Code vào CI/CD", desc: "Chạy không tương tác bằng -p, structured output bằng --output-format json và --json-schema, giới hạn bằng --max-turns và --max-budget-usd, đổi hoặc nối system prompt; dùng CLAUDE.md và REVIEW.md làm chỉ dẫn; review bằng instance độc lập, chỉ báo lỗi mới khi chạy lại." },
        ],
      },
      {
        id: "prompt-structured-output",
        name: { en: "Prompt Engineering & Structured Output", vi: "Prompt engineering và structured output" },
        weight: 20,
        skills: [
          { id: "explicit-criteria", en: "Design prompts with explicit criteria to improve precision and reduce false positives", vi: "Prompt có tiêu chí rõ để tăng độ chính xác, giảm false positive", desc: "Tiêu chí cụ thể theo loại (báo gì, bỏ qua gì) hiệu quả hơn lời chung như \"be conservative\"; tạm tắt loại cảnh báo có nhiều false positive để giữ lòng tin; định nghĩa mức nghiêm trọng kèm ví dụ code." },
          { id: "few-shot", en: "Apply few-shot prompting to improve output consistency and quality", vi: "Dùng few-shot để output nhất quán và tốt hơn", desc: "2 đến 4 ví dụ nhắm vào trường hợp mơ hồ, có giải thích vì sao chọn hướng này; ví dụ minh hoạ định dạng output mong muốn, phân biệt mẫu code chấp nhận được với lỗi thật, xử lý tài liệu nhiều cấu trúc để giảm hallucination khi trích xuất." },
          { id: "structured-output", en: "Enforce structured output using tool use and JSON schemas", vi: "Ép structured output bằng tool use và JSON schema", desc: "Tool use với JSON schema bỏ được lỗi cú pháp nhưng không chặn lỗi ngữ nghĩa; chọn tool_choice phù hợp; trường không chắc có trong tài liệu để nullable để model không bịa; dùng enum \"unclear\", \"other\" kèm trường chi tiết; thêm quy tắc chuẩn hoá định dạng." },
          { id: "validation-retry", en: "Implement validation, retry, and feedback loops for extraction quality", vi: "Kiểm tra, retry và vòng phản hồi cho chất lượng trích xuất", desc: "Retry kèm lỗi kiểm tra cụ thể (tài liệu gốc, bản trích lỗi, lỗi) để model tự sửa; biết retry vô ích khi thông tin không có trong tài liệu; thêm trường detected_pattern để phân tích false positive; đối chiếu calculated_total với stated_total, cờ conflict_detected." },
          { id: "batch-processing", en: "Design efficient batch processing strategies", vi: "Thiết kế xử lý batch hiệu quả", desc: "Message Batches API tiết kiệm 50%, xử lý tới 24 giờ, không cam kết độ trễ, không hỗ trợ gọi tool nhiều lượt; hợp việc không chặn (báo cáo qua đêm), không hợp việc chặn (kiểm tra trước merge); ghép kết quả bằng custom_id, chỉ gửi lại phần lỗi, thử prompt trên mẫu trước." },
          { id: "multi-pass-review", en: "Design multi-instance and multi-pass review architectures", vi: "Kiến trúc review nhiều instance, nhiều lượt", desc: "Model khó tự phát hiện lỗi của chính nó trong cùng session, nên dùng instance độc lập không có context sinh code để review; tách review lớn thành lượt từng file và lượt tích hợp chéo file; cho model tự báo độ tin cậy từng phát hiện để định tuyến review." },
        ],
      },
      {
        id: "context-reliability",
        name: { en: "Context Management & Reliability", vi: "Quản lý context và độ tin cậy" },
        weight: 15,
        skills: [
          { id: "context-preservation", en: "Manage conversation context to preserve critical information across long interactions", vi: "Giữ thông tin quan trọng trong hội thoại dài", desc: "Tóm tắt dần làm mất số liệu, ngày, kỳ vọng của khách; hiệu ứng lost in the middle; tool result chiếm nhiều token; giữ khối \"case facts\" riêng ngoài phần tóm tắt, cắt tool output còn trường cần, đặt tóm tắt ở đầu input, sliding window, chú ý context của định nghĩa tool." },
          { id: "escalation", en: "Design effective escalation and ambiguity resolution patterns", vi: "Chuyển cấp và xử lý tình huống mơ hồ", desc: "Chuyển cho người khi khách yêu cầu rõ, khi chính sách không nói tới hoặc mơ hồ, khi không tiến triển được; không dựa vào cảm xúc của khách hay độ tin cậy model tự báo; khi tìm ra nhiều khách trùng thì hỏi thêm định danh thay vì đoán." },
          { id: "error-propagation", en: "Implement error propagation strategies across multi-agent systems", vi: "Lan truyền lỗi trong hệ nhiều agent", desc: "Trả ngữ cảnh lỗi có cấu trúc (loại lỗi, đã thử gì, kết quả một phần, hướng thay thế) để coordinator quyết định; phân biệt lỗi truy cập với kết quả rỗng; không nuốt lỗi, không dừng cả workflow vì một lỗi; báo cáo cuối ghi rõ phần thiếu nguồn." },
          { id: "codebase-exploration", en: "Manage context effectively in large codebase exploration", vi: "Quản lý context khi khám phá codebase lớn", desc: "Phiên dài làm câu trả lời kém nhất quán; dùng subagent cho câu hỏi cụ thể, file scratchpad ghi phát hiện chính, tóm tắt trước khi sang giai đoạn sau, manifest trạng thái để chạy lại sau sự cố, /compact khi context đầy." },
          { id: "human-review-calibration", en: "Design human review workflows and confidence calibration", vi: "Quy trình người review và hiệu chỉnh độ tin cậy", desc: "Độ chính xác tổng có thể che lỗi ở từng loại tài liệu hay trường; đo theo từng nhóm trước khi giảm review, lấy mẫu ngẫu nhiên phân tầng các bản trích có độ tin cậy cao, hiệu chỉnh ngưỡng bằng tập kiểm tra có nhãn, ưu tiên người review cho ca độ tin cậy thấp hoặc nguồn mâu thuẫn." },
          { id: "provenance-uncertainty", en: "Preserve information provenance and handle uncertainty in multi-source synthesis", vi: "Giữ nguồn gốc thông tin và xử lý không chắc chắn khi tổng hợp nhiều nguồn", desc: "Yêu cầu subagent trả ánh xạ nhận định và nguồn để giữ qua bước tổng hợp; số liệu mâu thuẫn thì ghi cả hai kèm nguồn; ghi ngày xuất bản để không nhầm khác thời điểm với mâu thuẫn; tách kết luận chắc chắn với kết luận còn tranh cãi; trình bày từng loại nội dung đúng dạng." },
        ],
      },
    ],
  },
  {
    code: "CCAR-P",
    name: "Claude Certified Architect – Professional",
    level: "Architect",
    tier: "Professional",
    status: "active",
    domains: [
      {
        id: "solution-design",
        name: { en: "Solution Design and Architecture", vi: "Thiết kế giải pháp và kiến trúc" },
        weight: 18,
        skills: [
          { id: "human-ai-delegation", en: "Task Delegation Between Claude and Humans", vi: "Phân việc giữa Claude và con người", desc: "Xác định phần nào của quy trình nghiệp vụ giao cho Claude, phần nào người giữ, phần nào làm cùng, và lý giải từng quyết định theo khả năng đảo ngược, mức hệ trọng và trách nhiệm." },
          { id: "end-to-end-architecture", en: "End-to-End Architecture Evaluation", vi: "Đánh giá kiến trúc đầu cuối", desc: "Xét kiến trúc đầu cuối (input, xử lý, output, phản hồi) có đáp ứng yêu cầu về khả năng mở rộng, bảo trì, kiểm soát truy cập không, và chỉ ra thành phần hỏng trước tiên dưới tải hoặc điều kiện tin cậy cho trước." },
          { id: "pattern-selection", en: "Architectural Pattern Selection", vi: "Chọn mẫu kiến trúc", desc: "Chọn giữa workflow, agentic, augmented LLM và kiến trúc dựa trên Skill theo ràng buộc về dùng lại, quản trị, hồ sơ rủi ro, và lý giải ranh giới giao việc mà mẫu đó tạo ra." },
          { id: "orchestrator-decomposition", en: "Orchestrator and Subagent Decomposition", vi: "Chia orchestrator và subagent", desc: "Đánh giá cách chia orchestrator/subagent cho việc nhiều bước theo yêu cầu quan sát và khôi phục lỗi, chỉ ra chỗ ranh giới việc, luồng điều khiển hay bước tổng hợp kết quả sẽ hỏng." },
          { id: "value-based-decisions", en: "Value-Based Architectural Decisions", vi: "Quyết định kiến trúc theo giá trị", desc: "Chọn phương án đem lại kết quả kinh doanh đo được lớn nhất dưới trần chi phí hay SLA, cân các đề xuất tính năng theo trụ cột giá trị như hiệu quả, chuyển đổi, năng suất, chi phí giải pháp, SLA hiệu năng." },
          { id: "deployment-surface-runtime", en: "Deployment Surface and Agent Runtime Selection", vi: "Chọn nền tảng triển khai và agent runtime", desc: "Chọn nền tảng (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) và agent runtime (Messages API loop, Agent SDK tự host hoặc Claude Code headless, Claude Managed Agents) theo lưu trú dữ liệu, tuân thủ, model có sẵn, ai vận hành; nêu đánh đổi về độ trễ, tính năng, hosting, session state, sandbox, quyền giữ dữ liệu." },
        ],
      },
      {
        id: "models-prompting-context",
        name: { en: "Claude Models, Prompting, and Context Engineering", vi: "Model Claude, prompt và context engineering" },
        weight: 13,
        skills: [
          { id: "model-tier", en: "Model Tier Selection", vi: "Chọn tầng model", desc: "Chọn tầng model Claude đáp ứng mọi ràng buộc bắt buộc về độ trễ, chi phí, chất lượng cho một hồ sơ tải cho trước, và chỉ ra vì sao từng phương án bị loại không đạt." },
          { id: "system-prompt-revision", en: "System Prompt Diagnosis and Revision", vi: "Chẩn đoán và sửa system prompt", desc: "Tìm chỗ thiếu cụ thể trong system prompt gây output kém hoặc không nhất quán, chọn bản sửa giới hạn phạm vi, định dạng, hành vi mà không bó chặt những biến thể hợp lệ." },
          { id: "prompting-technique", en: "Prompting Technique Selection", vi: "Chọn kỹ thuật prompt", desc: "Chọn kỹ thuật (zero-shot, few-shot, suy luận qua prompt hay native thinking, structured output) xử lý đúng kiểu lỗi quan sát được, hợp độ phức tạp của việc, không tốn token thừa." },
          { id: "token-economics", en: "Context Composition and Token Economics", vi: "Thành phần context và kinh tế token", desc: "Phân tích thành phần context và hành vi cache so với ngân sách token và số lần gọi, để tìm chỗ giảm token mà không mất thông tin cần cho việc." },
          { id: "cache-packaging", en: "Cache Breakpoints and Reusable Packaging", vi: "Cache breakpoint và đóng gói dùng lại", desc: "Đặt cache breakpoint và đóng gói theo module hoặc Skill cho chuỗi prompt lặp lại, để nội dung ổn định đứng trước nội dung thay đổi và dùng lại được nhiều nhất theo cách gọi cho trước." },
          { id: "effort-context-lifecycle", en: "Reasoning Effort and Context Lifecycle", vi: "Mức effort suy luận và vòng đời context", desc: "Phân bổ mức effort suy luận và chọn chiến lược vòng đời context (context editing, memory tool, compaction) để agent chạy lâu giữ hiệu quả suốt độ dài phiên, trong giới hạn độ trễ và độ chính xác." },
        ],
      },
      {
        id: "integration",
        name: { en: "Integration", vi: "Tích hợp" },
        weight: 21,
        skills: [
          { id: "least-privilege-tools", en: "Least-Privilege Tool Configuration", vi: "Cấu hình tool theo quyền tối thiểu", desc: "Đánh giá cấu hình tool của agent hay subagent theo nguyên tắc quyền tối thiểu và dấu chân nhỏ nhất, quyết định kết nối tool nào cần bỏ, thu hẹp hay thay bằng cách truy cập tiết kiệm context hơn." },
          { id: "auth-posture", en: "Authentication and Authorization Posture", vi: "Tư thế xác thực và phân quyền", desc: "Phân tích xác thực và phân quyền của thiết kế tích hợp để tìm rủi ro lộ credential và leo thang đặc quyền, nêu biện pháp cho từng rủi ro." },
          { id: "binding-constraint", en: "Relieving the Binding Performance Constraint", vi: "Gỡ ràng buộc hiệu năng chính", desc: "Với hệ mà ràng buộc chính là độ chính xác hoặc độ trễ, so các thay đổi cấu hình (độ sâu truy xuất, tầng model, cache, cách gọi) và chọn thay đổi gỡ được ràng buộc đó mà ít tốn nhất cho yếu tố kia." },
          { id: "monitoring-gaps", en: "Instrumentation and Monitoring Gaps", vi: "Lỗ hổng đo đạc và giám sát", desc: "Với một lỗi đã lọt qua không ai phát hiện trong kiến trúc agentic quy mô lớn, tìm chỗ thiếu đo đạc và chọn chiến lược giám sát lẽ ra đã phát hiện được." },
          { id: "retrieval-architecture", en: "Retrieval Architecture Selection", vi: "Chọn kiến trúc truy xuất", desc: "Chọn giữa RAG dựng sẵn, agentic search bằng tool, hay đưa cả kho vào context theo đặc điểm kho, kiểu truy vấn, giới hạn độ trễ và chi phí; nếu chọn đánh chỉ mục thì nêu cấu hình contextual retrieval và fallback cho chất lượng tốt nhất." },
          { id: "connection-mechanism", en: "Connection Mechanism Selection", vi: "Chọn cơ chế kết nối", desc: "So MCP, gọi API/CLI trực tiếp và chuyển giao giữa agent theo ràng buộc về độ trễ, bảo mật, trạng thái, và chọn cơ chế kết nối phù hợp." },
          { id: "progressive-discovery", en: "Progressive Discovery vs. Monolithic Context Loading", vi: "Khám phá dần hay nạp toàn bộ context", desc: "So khám phá dần (progressive discovery) với nạp hết mọi thứ vào context từ đầu theo nhu cầu context và mức chịu độ trễ của việc, chọn chiến lược có kinh tế context phù hợp." },
          { id: "reliability-controls", en: "Production Reliability Controls", vi: "Cơ chế độ tin cậy trong production", desc: "Đọc trace lỗi hoặc dữ liệu thông lượng để tìm kiểu lỗi và chọn cơ chế xử lý (xử lý rate limit, retry và backoff, idempotency cho tool có tác dụng phụ, fallback routing) mà không gây tác dụng lặp." },
        ],
      },
      {
        id: "evaluation-optimization",
        name: { en: "Evaluation, Testing, and Optimization", vi: "Đánh giá, kiểm thử và tối ưu" },
        weight: 17,
        skills: [
          { id: "eval-coverage-gaps", en: "Evaluation Coverage Gaps", vi: "Lỗ hổng độ phủ của bộ đánh giá", desc: "Sau khi lỗi lọt ra production, xét bộ đánh giá hiện có để tìm chiều chỉ số (độ chính xác, groundedness, độ trễ, chi phí, an toàn, bảo mật) hay đối tượng chấm bị thiếu, và nêu chỉ số lẽ ra đã bắt được trước khi phát hành." },
          { id: "business-derived-evals", en: "Deriving Evaluations from Business Processes", vi: "Rút bài đánh giá từ quy trình nghiệp vụ", desc: "Xác định phần nào của quy trình nghiệp vụ là bài đánh giá hợp lệ cho quyết định cần hỗ trợ (đổi model, đổi prompt, cổng phát hành), rút tiêu chí thành công từ kết quả kinh doanh, chọn tổ hợp phương pháp kiểm thử phủ phân bố thực tế." },
          { id: "llm-judge-bias", en: "LLM-as-Judge Design and Bias", vi: "Thiết kế LLM-as-judge và thiên lệch", desc: "Khi kết quả LLM-as-judge hoặc chấm theo rubric lệch với người chấm, xác định thiên lệch gây ra (vị trí, độ dài, tự ưu tiên, judge trôi) và chọn cách sửa đúng." },
          { id: "experimental-design", en: "Experimental Design for Configuration Comparison", vi: "Thiết kế thí nghiệm so cấu hình", desc: "Thiết kế thí nghiệm so hai cấu hình prompt hoặc model trong giới hạn mẫu và chi phí, cho kết quả diễn giải được, gồm số lần chạy mỗi ca cần thiết để tách tác động của cấu hình khỏi dao động giữa các lần chạy." },
          { id: "root-cause-isolation", en: "Root-Cause Isolation from Logs and Traces", vi: "Khoanh nguyên nhân gốc từ log và trace", desc: "Từ log hoặc trace, xác định nguyên nhân gốc giữa lỗi prompt, lỗi truy xuất, hallucination, lỗi tool hay subagent, chọn sai model, và nêu cách khắc phục." },
          { id: "cost-latency-optimization", en: "Cost and Latency Optimization", vi: "Tối ưu chi phí và độ trễ", desc: "Phân tích telemetry chi phí và độ trễ, gồm tỷ lệ cache hit, để tìm chỗ tốn nhất và nêu cách tối ưu mà không xuống dưới ngưỡng chất lượng cho trước." },
          { id: "model-migration", en: "Model Version Migration", vi: "Chuyển phiên bản model", desc: "Từ lịch ngừng hỗ trợ model và kết quả regression của phiên bản mới, đánh giá mức sẵn sàng chuyển và chọn cách xử lý (ghim phiên bản, chỉnh lại prompt, đặt lại mốc đánh giá, hoãn) để kiểm soát thay đổi hành vi trong thời hạn." },
        ],
      },
      {
        id: "governance-risk",
        name: { en: "Governance, Safety, and Risk Management", vi: "Quản trị, an toàn và quản lý rủi ro" },
        weight: 16,
        skills: [
          { id: "guardrail-placement", en: "Guardrail Placement", vi: "Đặt guardrail", desc: "Xét vị trí guardrail trong thiết kế so với một đường lạm dụng cụ thể và chọn biện pháp chặn được đường đó mà không làm hỏng use case hợp lệ đã nêu." },
          { id: "injection-controls", en: "Prompt Injection Surface and Controls", vi: "Bề mặt prompt injection và biện pháp", desc: "Phân tích bề mặt injection khi context của model có tài liệu truy xuất, tool result, phản hồi từ MCP server hay Skill bên thứ ba, và nêu biện pháp để nội dung không tin cậy không bị coi là chỉ dẫn." },
          { id: "risk-ranking", en: "Risk Assessment and Ranking", vi: "Đánh giá và xếp hạng rủi ro", desc: "Phân tích một triển khai theo các nhóm rủi ro (bề mặt tấn công, kiểu lỗi, cạn token và quota, rủi ro phụ thuộc và chuỗi cung ứng) và xếp theo mức phơi nhiễm." },
          { id: "hitl-checkpoints", en: "Human-in-the-Loop Checkpoints", vi: "Điểm kiểm tra có người", desc: "Xác định điểm người phải duyệt trong workflow agentic có hành động không đảo ngược hay hệ trọng, đặt cổng dừng đúng chỗ mà không làm tắc các nhánh rủi ro chấp nhận được." },
          { id: "compliance-controls", en: "Architectural Controls for Compliance Obligations", vi: "Biện pháp kiến trúc cho nghĩa vụ tuân thủ", desc: "So các biện pháp (lưu trú dữ liệu và nền tảng triển khai, cấu hình lưu giữ và zero-data-retention, phát hiện và che PII, audit log, cô lập tenant) với một nghĩa vụ tuân thủ, chọn bộ biện pháp chứng minh được nghĩa vụ đó." },
          { id: "bias-mitigation", en: "Bias Source Identification and Mitigation", vi: "Tìm nguồn thiên lệch và giảm thiểu", desc: "Khi output hay dữ liệu cho kết quả chênh lệch giữa các nhóm, đánh giá bằng chứng và chọn cách giảm thiểu đúng nguồn, phân biệt thiên lệch dữ liệu với thiên lệch do cách đặt prompt và do thiết kế đánh giá." },
        ],
      },
      {
        id: "stakeholder-lifecycle",
        name: { en: "Stakeholder Communication and Lifecycle Management", vi: "Giao tiếp với các bên liên quan và quản lý vòng đời" },
        weight: 7,
        skills: [
          { id: "unsupportable-commitments", en: "Unsupportable Commitments in Requirements and SLAs", vi: "Cam kết không đáp ứng được trong yêu cầu và SLA", desc: "Tìm trong ghi chú khảo sát hay bản nháp SLA một cam kết mà kiến trúc Claude đề xuất không đáp ứng được, và nêu việc làm rõ yêu cầu hoặc thay đổi kiến trúc để giải quyết." },
          { id: "decision-records", en: "Architecture Decision Records", vi: "Architecture Decision Record (ADR)", desc: "Xét bản nháp ADR bỏ sót một ràng buộc của bên liên quan, chọn bản sửa nêu rõ đánh đổi và rủi ro còn lại mà không nói quá chắc chắn về hành vi của model." },
          { id: "handoff-completeness", en: "Operational Handoff Completeness", vi: "Độ đầy đủ của gói bàn giao vận hành", desc: "Tìm giả định, phụ thuộc hay phần runbook còn thiếu trong gói bàn giao có thể chặn nhóm nhận hệ Claude khi đưa vào vận hành, và nêu tài liệu cần bổ sung." },
        ],
      },
      {
        id: "developer-productivity",
        name: { en: "Developer Productivity and Operational Enablement", vi: "Năng suất lập trình viên và hỗ trợ vận hành" },
        weight: 8,
        skills: [
          { id: "workflow-distribution", en: "Packaging and Distributing Claude Code Workflows", vi: "Đóng gói và phân phối workflow Claude Code", desc: "Đưa workflow Claude Code đã chạy tốt ở một nhóm ra toàn tổ chức: nội dung plugin (skill, hook, subagent, command, cấu hình MCP), marketplace, managed settings; quyết định kiểm soát nào áp tập trung, phần nào để nhóm tự quyết, để workflow vẫn an toàn khi chạy không người trông." },
          { id: "sdk-claude-code-config", en: "Agent SDK and Claude Code Configuration", vi: "Cấu hình Agent SDK và Claude Code", desc: "Cấu hình Claude Agent SDK hoặc Claude Code (permission mode như default, acceptEdits, plan, auto, dontAsk, bypassPermissions; hook; định nghĩa subagent; chạy headless hoặc trong CI) cho workflow của nhóm trong giới hạn an toàn và tự động hoá đã nêu." },
          { id: "ai-code-accountability", en: "Accountability for AI-Generated Code", vi: "Trách nhiệm với code do AI sinh", desc: "Phân tích quy trình review và trách nhiệm của nhóm dùng AI để lập trình, chỉ ra biện pháp giữ được quyền sở hữu và trách nhiệm của con người với code do AI sinh." },
        ],
      },
    ],
  },
];

export function getCert(code: string): Cert | undefined {
  return CERTS.find((c) => c.code.toLowerCase() === code.toLowerCase());
}

export function certSlug(code: CertCode): string {
  return code.toLowerCase();
}
