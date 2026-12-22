/**
 * Bảng thuật ngữ. Phần viết trong file này là của CCAO-F (chứng chỉ khác ở src/data/glossary/<mã>.json); danh sách rút từ các khái niệm xuất hiện nhiều trong đề
 * (xem docs/ccao-f-analysis.md); định nghĩa và ví dụ là tự viết.
 *
 * Thuật ngữ cũng dùng cho tooltip trong đề (RichText): mỗi thuật ngữ chỉ gắn tooltip
 * ở lần xuất hiện đầu tiên trong một đoạn. caseSensitive = chỉ nhận đúng cách viết
 * hoa (tránh gắn nhầm vào từ thường như "research", "memory", "description").
 */
import type { CertCode } from "@/lib/types.ts";
import { CERTS } from "./certs.ts";
import ccarF from "./glossary/ccar-f.json" with { type: "json" };
import ccarP from "./glossary/ccar-p.json" with { type: "json" };
import ccdvF from "./glossary/ccdv-f.json" with { type: "json" };
import ccdvP from "./glossary/ccdv-p.json" with { type: "json" };

export interface GlossaryTerm {
  /** Mã duy nhất, dùng trong URL (#id) và lịch flashcard. */
  id: string;
  /** Thuật ngữ tiếng Anh, giữ nguyên trong đề. */
  term: string;
  /** Các cách viết khác cũng được nhận diện (số nhiều, biến thể). */
  aliases?: string[];
  caseSensitive?: boolean;
  /** Định nghĩa ngắn bằng tiếng Việt (cũng là nội dung tooltip). */
  vi: string;
  example: { en: string; vi: string };
  /** Domain của chứng chỉ (khớp src/data/certs.ts). */
  domain: string;
  sources?: { title: string; url: string }[];
  /**
   * Thuật ngữ mở rộng, không phải trọng tâm thi: exam guide nói chứng chỉ dành cho người dùng Claude
   * trong công việc, không dành cho người làm API. Hiện nhãn "Ngoài trọng tâm thi".
   */
  extended?: true;
}

/**
 * Thuật ngữ của một chứng chỉ, xét theo domain (domain id duy nhất giữa các chứng chỉ);
 * chứng chỉ chưa có thuật ngữ trả mảng rỗng: trang Thuật ngữ, Flashcard hiện "Sắp có", câu hỏi không gắn popup thuật ngữ.
 */
export function termsFor(code: CertCode): GlossaryTerm[] {
  const domains = new Set(CERTS.find((c) => c.code === code)?.domains.map((d) => d.id));
  return GLOSSARY.filter((t) => domains.has(t.domain));
}

/** Chứng chỉ đã có bảng thuật ngữ chưa. */
export function hasGlossary(code: CertCode): boolean {
  return termsFor(code).length > 0;
}

/** Nhãn cho thuật ngữ extended, dùng chung ở Thuật ngữ, Flashcard và popup thuật ngữ. */
export const EXTENDED_LABEL = "Ngoài trọng tâm thi";

export interface ConfusablePair {
  a: string;
  b: string;
  vi: string;
}
/** Thuật ngữ và cặp dễ nhầm của các chứng chỉ khác CCAO-F. */
const EXTRA = [ccdvF, ccdvP, ccarF, ccarP] as { terms: GlossaryTerm[]; pairs: ConfusablePair[] }[];

const SRC = {
  projects: { title: "How can I create and manage projects?", url: "https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects" },
  whatProjects: { title: "What are projects?", url: "https://support.claude.com/en/articles/9517075-what-are-projects" },
  rag: { title: "RAG for projects", url: "https://support.claude.com/en/articles/11473015-retrieval-augmented-generation-rag-for-projects" },
  skills: { title: "What are Skills?", url: "https://support.claude.com/en/articles/12512176-what-are-skills" },
  memory: { title: "Use chat search and memory", url: "https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context" },
  incognito: { title: "Use incognito chats", url: "https://support.claude.com/en/articles/12260368-use-incognito-chats" },
  personal: { title: "Understanding Claude's personalization features", url: "https://support.claude.com/en/articles/10185728-understanding-claude-s-personalization-features" },
  research: { title: "Use Research on Claude", url: "https://support.claude.com/en/articles/11088861-use-research-on-claude" },
  web: { title: "Enable and use web search", url: "https://support.claude.com/en/articles/10684626-enable-and-use-web-search" },
  connectors: { title: "Use connectors to extend Claude's capabilities", url: "https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities" },
  mcp: { title: "Get started with custom connectors using remote MCP", url: "https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp" },
  artifacts: { title: "What are artifacts and how do I use them?", url: "https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them" },
  files: { title: "Create and edit files with Claude", url: "https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude" },
  upload: { title: "Upload files to Claude", url: "https://support.claude.com/en/articles/8241126-upload-files-to-claude" },
  promptHelp: { title: "My prompt isn't giving me a helpful answer", url: "https://support.claude.com/en/articles/7996857-my-prompt-isn-t-giving-me-a-helpful-answer" },
  promptIntro: { title: "Introduction to prompt design", url: "https://support.claude.com/en/articles/7996853-introduction-to-prompt-design" },
  pe: { title: "Prompt engineering overview", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview" },
  incorrect: { title: "Claude is providing incorrect or misleading responses", url: "https://support.claude.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on" },
  citations: { title: "Citations", url: "https://platform.claude.com/docs/en/build-with-claude/citations" },
  tests: { title: "Develop tests", url: "https://platform.claude.com/docs/en/test-and-evaluate/develop-tests" },
  guardrails: { title: "Reduce hallucinations", url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations" },
  injection: { title: "Mitigate jailbreaks and prompt injections", url: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks" },
  models: { title: "Choosing a Claude model for work", url: "https://academy.claude.com/tutorials/choosing-a-claude-model-for-work" },
  modelsDoc: { title: "Models overview", url: "https://platform.claude.com/docs/en/models/overview" },
  effort: { title: "Change the model, effort and thinking settings", url: "https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings" },
  context: { title: "Context windows", url: "https://platform.claude.com/docs/en/build-with-claude/context-windows" },
  limits: { title: "Usage limit best practices", url: "https://support.claude.com/en/articles/9797557-usage-limit-best-practices" },
  fourDs: { title: "The 4 Ds of AI Fluency", url: "https://academy.claude.com/tutorials/the-4-ds-of-ai-fluency-behavioral-indicators" },
  fluency: { title: "AI Fluency: Framework & Foundations", url: "https://academy.claude.com/courses/ai-fluency-framework-foundations" },
  aup: { title: "Usage Policy", url: "https://www.anthropic.com/legal/aup" },
  bias: { title: "Evaluating and mitigating discrimination in language model decisions", url: "https://www.anthropic.com/research/evaluating-and-mitigating-discrimination-in-language-model-decisions" },
  sensitive: { title: "Sensitive data in chats", url: "https://support.claude.com/en/articles/8325621-i-would-like-to-input-sensitive-data-into-my-chats-with-claude-who-can-view-my-conversations" },
  guide: { title: "CCAO-F Exam Guide v1.1", url: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf" },
  useSkills: { title: "Use Skills in Claude", url: "https://support.claude.com/en/articles/12512180-use-skills-in-claude" },
  diligence: { title: "Writing an AI diligence statement", url: "https://academy.claude.com/tutorials/writing-an-ai-diligence-statement" },
  cowork: { title: "Get started with Claude Cowork", url: "https://support.claude.com/en/articles/13345190-get-started-with-claude-cowork" },
  coworkSafe: { title: "Use Claude Cowork safely", url: "https://support.claude.com/en/articles/13364135-use-claude-cowork-safely" },
  auditLogs: { title: "Access audit logs", url: "https://support.claude.com/en/articles/9970975-access-audit-logs" },
  retention: { title: "How long do you store my data?", url: "https://privacy.claude.com/en/articles/10023548-how-long-do-you-store-my-data" },
};

/** Thuật ngữ CCAO-F. Chứng chỉ khác: src/data/glossary/<mã>.json. */
const CCAO_F_TERMS: GlossaryTerm[] = [
  // Project, Skill và ghi nhớ
  {
    id: "project", term: "Project", aliases: ["Projects"], caseSensitive: true, domain: "config-knowledge",
    vi: "Không gian làm việc gom instructions và tài liệu dùng chung cho mọi cuộc chat của một mảng việc.",
    example: { en: "Keep the monthly report brief and templates in one Project.", vi: "Đặt brief và mẫu báo cáo tháng vào một Project." },
    sources: [SRC.whatProjects, SRC.projects],
  },
  {
    id: "project-instructions", term: "Project instructions", domain: "config-knowledge",
    vi: "Hướng dẫn lưu trong Project, áp dụng cho mọi cuộc chat mở trong Project đó. Lỗi thời thì sửa tại đây.",
    example: { en: "Update the Project instructions when the scoring rubric changes.", vi: "Sửa instructions của Project khi thang chấm điểm thay đổi." },
    sources: [SRC.projects],
  },
  {
    id: "project-knowledge", term: "Project knowledge", domain: "config-knowledge",
    vi: "Các file tải lên Project để Claude dùng làm bối cảnh trong mọi chat của Project. Nên gỡ bản cũ để tránh mâu thuẫn.",
    example: { en: "Remove last year's price list from the Project knowledge.", vi: "Gỡ bảng giá năm ngoái khỏi phần tài liệu của Project." },
    sources: [SRC.projects],
  },
  {
    id: "rag", term: "RAG", aliases: ["retrieval", "retrieve", "Retrieval-Augmented Generation"], domain: "config-knowledge",
    vi: "Cách lấy đúng đoạn tài liệu liên quan để đưa vào câu trả lời, thay vì nạp toàn bộ tài liệu. Trên gói trả phí, Project tự bật RAG khi tài liệu gần chạm giới hạn context, chứa được nhiều hơn tới khoảng 10 lần.",
    example: { en: "A large Project can use retrieval to pull only relevant passages.", vi: "Project lớn có thể dùng truy xuất để chỉ lấy đoạn liên quan." },
    sources: [SRC.rag],
  },
  {
    id: "skill", term: "Skill", aliases: ["Skills"], caseSensitive: true, domain: "config-knowledge",
    vi: "Thư mục hướng dẫn (có thể kèm script, tài nguyên) cho một quy trình lặp lại; Claude chỉ nạp khi việc cần đến, dùng được ở nhiều cuộc chat và chia sẻ được cho nhóm.",
    example: { en: "Turn the five-step formatting checklist into a Skill.", vi: "Biến checklist định dạng năm bước thành một Skill." },
    sources: [SRC.skills],
  },
  {
    id: "memory", term: "Memory", caseSensitive: true, domain: "capability-selection",
    vi: "Tính năng giúp Claude nhớ thông tin về bạn và công việc giữa các cuộc chat; có thể xem lại, sửa, xoá. Mỗi Project có memory riêng.",
    example: { en: "Correct an outdated preference that Memory has kept.", vi: "Sửa một sở thích cũ mà Memory còn giữ." },
    sources: [SRC.memory],
  },
  {
    id: "chat-search", term: "chat search", domain: "capability-selection",
    vi: "Cho Claude tìm lại nội dung trong các cuộc chat trước để tiếp tục công việc (gói trả phí); trong Project thì chỉ tìm trong Project đó.",
    example: { en: "Use chat search to find last week's agreed figures.", vi: "Dùng chat search để tìm lại số liệu đã chốt tuần trước." },
    sources: [SRC.memory],
  },
  {
    id: "incognito", term: "incognito chat", aliases: ["incognito"], domain: "capability-selection",
    vi: "Cuộc chat không lưu vào lịch sử, không dùng và không thêm vào Memory; chỉ mở ngoài Project. Vẫn được lưu giữ 30 ngày (lâu hơn nếu tổ chức đặt thời hạn lưu riêng) và không lách được chính sách.",
    example: { en: "Ask the one-off private question in an incognito chat.", vi: "Hỏi câu riêng tư một lần trong chat incognito." },
    sources: [SRC.incognito],
  },
  {
    id: "preferences", term: "personal preferences", aliases: ["preferences"], domain: "config-knowledge",
    vi: "Thiết lập cá nhân cho biết vai trò, văn phong, định dạng bạn muốn để Claude áp dụng cho mọi cuộc chat; trong Settings mới tên là \"Instructions for Claude\".",
    example: { en: "Set your writing style once in personal preferences.", vi: "Đặt văn phong một lần trong thiết lập cá nhân." },
    sources: [SRC.personal],
  },

  // Tính năng và công cụ
  {
    id: "research", term: "Research", caseSensitive: true, domain: "capability-selection",
    vi: "Tính năng (gói trả phí) cho Claude tìm nhiều lượt trên web và connector đã bật rồi trả về báo cáo có trích dẫn; mất vài phút, cần bật web search.",
    example: { en: "Use Research for a cited overview of new rules in six countries.", vi: "Dùng Research để có tổng quan có trích dẫn về quy định mới ở sáu nước." },
    sources: [SRC.research],
  },
  {
    id: "web-search", term: "web search", domain: "capability-selection",
    vi: "Cho Claude tra thông tin hiện tại trên web; hợp với câu hỏi cần dữ kiện mới, tra nhanh.",
    example: { en: "Turn on web search to check this week's price change.", vi: "Bật web search để kiểm tra thay đổi giá tuần này." },
    sources: [SRC.web],
  },
  {
    id: "connector", term: "connector", aliases: ["connectors"], domain: "config-knowledge",
    vi: "Kết nối cho Claude đọc và thao tác dữ liệu ở dịch vụ khác (ví dụ Google Drive) theo đúng quyền của người kết nối; cần theo quy trình duyệt của tổ chức.",
    example: { en: "Enable the Google Drive connector to read the team's notes.", vi: "Bật connector Google Drive để đọc ghi chú của nhóm." },
    sources: [SRC.connectors],
  },
  {
    id: "mcp", term: "MCP", aliases: ["Model Context Protocol"], caseSensitive: true, domain: "config-knowledge",
    vi: "Model Context Protocol: chuẩn mở để kết nối Claude với công cụ và nguồn dữ liệu; connector tuỳ chỉnh thường dùng MCP.",
    example: { en: "IT set up a custom connector using a remote MCP server.", vi: "IT thiết lập connector tuỳ chỉnh bằng một máy chủ MCP từ xa." },
    sources: [SRC.mcp],
    extended: true,
  },
  {
    id: "artifact", term: "artifact", aliases: ["artifacts"], domain: "output-quality",
    vi: "Nội dung độc lập Claude tạo ra để dùng lại hoặc đưa cho người khác (tài liệu, slide, bảng tính, dashboard, công cụ nhỏ), mở bên cạnh cuộc chat; chỉnh bằng cách nhắn Claude hoặc sửa trực tiếp, chia sẻ được.",
    example: { en: "Ask Claude to build the quiz as an artifact.", vi: "Nhờ Claude dựng bài quiz dưới dạng artifact." },
    sources: [SRC.artifacts],
  },
  {
    id: "code-execution", term: "code execution", aliases: ["code-executed"], domain: "capability-selection",
    vi: "Claude viết và chạy code để tính toán, phân tích file; chính xác hơn tính nhẩm với dữ liệu lớn.",
    example: { en: "Run the regional totals with code execution on the CSV.", vi: "Tính tổng theo vùng bằng code execution trên file CSV." },
    sources: [SRC.files],
  },
  {
    id: "file-creation", term: "file creation", aliases: ["create files", "spreadsheet file"], domain: "capability-selection",
    vi: "Claude tạo hoặc sửa file thật như bảng tính, tài liệu, slide để tải về và chia sẻ; vẫn cần kiểm tra lại.",
    example: { en: "Ask for an editable budget spreadsheet with formulas.", vi: "Yêu cầu một bảng tính ngân sách chỉnh được, có công thức." },
    sources: [SRC.files],
  },
  {
    id: "upload", term: "upload", aliases: ["uploaded", "uploads"], domain: "capability-selection",
    vi: "Tải file lên cuộc chat hoặc Project để Claude đọc; trước đó kiểm tra file có dữ liệu nhạy cảm không.",
    example: { en: "Check hidden columns before you upload the export.", vi: "Kiểm tra cột ẩn trước khi tải file xuất lên." },
    sources: [SRC.upload],
  },

  // Viết prompt và trình bày kết quả
  {
    id: "prompt", term: "prompt", aliases: ["prompts"], domain: "task-prompting",
    vi: "Nội dung chỉ dẫn và dữ liệu bạn gửi cho Claude.",
    example: { en: "State the audience and purpose in the prompt.", vi: "Nêu người đọc và mục đích trong prompt." },
    sources: [SRC.promptIntro],
  },
  {
    id: "few-shot", term: "few-shot", aliases: ["few-shot prompting"], domain: "task-prompting",
    vi: "Đưa vài ví dụ mẫu vào prompt để Claude bắt chước định dạng hoặc cách làm.",
    example: { en: "Include one approved example answer for Claude to match.", vi: "Đưa một câu trả lời mẫu đã duyệt để Claude làm theo." },
    sources: [SRC.pe],
  },
  {
    id: "template", term: "output template", aliases: ["template"], domain: "task-prompting",
    vi: "Khung đầu ra mẫu (các mục, thứ tự, tiêu đề) cho Claude điền vào; giúp không bỏ sót phần nào.",
    example: { en: "Show an outline with the three required sections.", vi: "Đưa dàn ý có đủ ba phần bắt buộc." },
    sources: [SRC.promptHelp],
  },
  {
    id: "xml-tags", term: "XML tags", aliases: ["XML tag", "labeled tags"], domain: "task-prompting",
    vi: "Thẻ như <email>…</email> để tách nội dung dán vào khỏi chỉ dẫn, giúp Claude không nhầm hai thứ.",
    example: { en: "Wrap the pasted email in <email> tags.", vi: "Bọc email được dán vào trong thẻ <email>." },
    sources: [SRC.pe],
    extended: true,
  },
  {
    id: "prompt-chaining", term: "prompt chaining", aliases: ["separate prompts"], domain: "task-prompting",
    vi: "Tách nhiệm vụ lớn thành nhiều prompt nối tiếp; kết quả bước trước là đầu vào bước sau.",
    example: { en: "Extract action items first, then draft emails in a second prompt.", vi: "Rút đầu việc trước, rồi soạn email ở prompt thứ hai." },
    sources: [SRC.pe],
  },
  {
    id: "iteration", term: "iterative refinement", aliases: ["refine", "refined"], domain: "task-prompting",
    vi: "Cải thiện kết quả qua nhiều vòng góp ý có mục tiêu, nhắc lại ràng buộc quan trọng khi cuộc chat dài.",
    example: { en: "Restate the word limit together with the agreed tone.", vi: "Nhắc lại giới hạn số từ cùng với giọng văn đã thống nhất." },
    sources: [SRC.promptHelp],
  },
  {
    id: "context", term: "context", domain: "task-prompting",
    vi: "Mọi thông tin Claude thấy khi trả lời: chỉ dẫn, tài liệu, lịch sử hội thoại. Bối cảnh đúng và đủ giúp kết quả sát hơn.",
    example: { en: "Give context about who will read the summary.", vi: "Cho biết ai sẽ đọc bản tóm tắt." },
    sources: [SRC.promptIntro],
  },

  // Kiểm chứng và độ tin cậy
  {
    id: "hallucination", term: "hallucination", aliases: ["hallucinated", "fabricated", "invented facts", "fabricated content"], domain: "output-quality",
    vi: "Khi Claude đưa ra thông tin nghe hợp lý nhưng sai hoặc không có trong nguồn, ví dụ trích dẫn không tồn tại.",
    example: { en: "A cited study that cannot be found is a sign of hallucination.", vi: "Một nghiên cứu được trích nhưng không tìm thấy là dấu hiệu hallucination." },
    sources: [SRC.incorrect],
  },
  {
    id: "citation", term: "citation", aliases: ["citations", "cite", "cited"], domain: "output-quality",
    vi: "Chỉ ra nguồn cho từng nhận định (đoạn trích, vị trí); giúp đối chiếu nhanh nhưng vẫn cần mở nguồn kiểm tra.",
    example: { en: "Ask for the clause number and a quote for each obligation.", vi: "Yêu cầu số điều khoản và đoạn trích cho từng nghĩa vụ." },
    sources: [SRC.citations],
  },
  {
    id: "verification", term: "verification", aliases: ["verify", "verified", "unverified"], domain: "output-quality",
    vi: "Đối chiếu nội dung với nguồn gốc đáng tin trước khi dùng; không thay bằng việc hỏi lại chính Claude.",
    example: { en: "Verify each figure against the source file before sending.", vi: "Đối chiếu từng con số với file nguồn trước khi gửi." },
    sources: [SRC.incorrect],
  },
  {
    id: "leading-question", term: "leading question", domain: "output-quality",
    vi: "Câu hỏi đã giả định sẵn kết luận, dễ khiến Claude chiều theo; nên hỏi lại trung lập, có tiêu chí, xét cả hai phía.",
    example: { en: "\"Our plan is better, right?\" is a leading question.", vi: "\"Kế hoạch của mình tốt hơn, đúng không?\" là câu hỏi dẫn dắt." },
    sources: [SRC.incorrect],
  },
  {
    id: "evaluation", term: "evaluation set", aliases: ["eval set", "test set"], domain: "output-quality",
    vi: "Bộ ví dụ thật, đa dạng (có ca khó) kèm tiêu chí đạt, dùng để kiểm tra prompt trước khi dùng rộng.",
    example: { en: "Run the new prompt on twenty varied tickets before rollout.", vi: "Chạy prompt mới trên hai mươi ticket đa dạng trước khi triển khai." },
    sources: [SRC.tests],
  },
  {
    id: "guardrails", term: "guardrails", domain: "output-quality",
    vi: "Các biện pháp giữ đầu ra trong giới hạn mong muốn, như chỉ dùng tài liệu được cung cấp hoặc cho phép trả lời \"không biết\".",
    example: { en: "Allow Claude to say it doesn't know when the answer isn't in the file.", vi: "Cho phép Claude nói không biết khi file không có câu trả lời." },
    sources: [SRC.guardrails],
    extended: true,
  },

  // Chọn model và quản lý context
  {
    id: "haiku", term: "Haiku", caseSensitive: true, domain: "capability-selection",
    vi: "Dòng model nhanh nhất, tiết kiệm nhất; hợp với việc đơn giản, khối lượng lớn, sai sót dễ sửa (phân loại, trích xuất).",
    example: { en: "Use Haiku to tag 8,000 short comments.", vi: "Dùng Haiku để gắn nhãn 8.000 bình luận ngắn." },
    sources: [SRC.models],
  },
  {
    id: "sonnet", term: "Sonnet", caseSensitive: true, domain: "capability-selection",
    vi: "Dòng model cân bằng giữa chất lượng, tốc độ và chi phí; hợp với việc thường ngày có brief rõ.",
    example: { en: "Sonnet is a sensible default for everyday drafting.", vi: "Sonnet là mặc định hợp lý cho việc soạn thảo hằng ngày." },
    sources: [SRC.models],
  },
  {
    id: "opus", term: "Opus", caseSensitive: true, domain: "capability-selection",
    vi: "Dòng model mạnh cho việc dài, phức tạp, nhiều bước, quan trọng; tốn hạn mức hơn Sonnet. Là model mặc định trên gói Pro, Max, Ultra, Team.",
    example: { en: "Use Opus for a high-stakes, multi-step analysis.", vi: "Dùng Opus cho phân tích nhiều bước, quan trọng." },
    sources: [SRC.models],
  },
  {
    id: "fable", term: "Fable", caseSensitive: true, domain: "capability-selection",
    vi: "Dòng model mạnh nhất, đứng trên Opus; dành cho suy luận khó và việc dài, quan trọng nhất. Tốn hạn mức nhiều nhất, nên dùng khi Opus với effort cao vẫn chưa đạt.",
    example: { en: "Try Fable only after Opus at high effort still falls short.", vi: "Chỉ thử Fable khi Opus ở effort cao vẫn chưa đạt." },
    sources: [SRC.models, SRC.modelsDoc],
  },
  {
    id: "effort", term: "effort", aliases: ["effort setting"], domain: "capability-selection",
    vi: "Thiết lập mức Claude suy nghĩ cho mỗi câu trả lời (Low tới Max); cao cho việc khó, thấp cho việc đơn giản để nhanh và tiết kiệm hạn mức. Thường chỉnh effort trước khi đổi model.",
    example: { en: "Lower the effort for quick typo fixes.", vi: "Giảm effort cho việc sửa lỗi chính tả nhanh." },
    sources: [SRC.effort],
  },
  {
    id: "extended-thinking", term: "extended thinking", domain: "capability-selection",
    vi: "Claude suy nghĩ trước khi trả lời, xem được ở mục Thinking. Ở các model mới luôn bật, không tắt được; muốn Claude nghĩ nhiều hay ít hơn thì chỉnh effort. Model cũ có nút bật, tắt riêng.",
    example: { en: "For a complex planning question, raise the effort level and open the Thinking section to check the reasoning.", vi: "Với câu hỏi lập kế hoạch phức tạp, tăng effort rồi mở mục Thinking để kiểm lập luận." },
    sources: [SRC.effort],
  },
  {
    id: "context-window", term: "context window", domain: "capability-selection",
    vi: "Giới hạn lượng nội dung Claude xử lý được trong một cuộc chat; chat quá dài thì tóm tắt rồi mở chat mới.",
    example: { en: "Summarize decisions and start a fresh chat when the thread gets long.", vi: "Tóm tắt quyết định rồi mở chat mới khi cuộc trò chuyện quá dài." },
    sources: [SRC.context],
  },
  {
    id: "token", term: "token", aliases: ["tokens"], domain: "capability-selection",
    vi: "Đơn vị đo độ dài văn bản mà model xử lý; context window và hạn mức đều tính theo token.",
    example: { en: "Long pasted documents use many tokens.", vi: "Tài liệu dài được dán vào tốn nhiều token." },
    sources: [SRC.context],
  },
  {
    id: "usage-limit", term: "usage limit", aliases: ["usage limits"], domain: "capability-selection",
    vi: "Hạn mức sử dụng theo gói; chọn model và effort hợp lý, tránh chat quá dài để tiết kiệm.",
    example: { en: "Keeping chats focused helps you stay within your usage limit.", vi: "Giữ cuộc chat gọn giúp không vượt hạn mức sử dụng." },
    sources: [SRC.limits],
  },
  {
    id: "training-data", term: "training data", domain: "capability-selection",
    vi: "Dữ liệu dùng để huấn luyện model, có mốc thời gian; sự kiện mới hơn cần web search hoặc Research.",
    example: { en: "Last week's announcement is not in the training data.", vi: "Thông báo tuần trước không có trong dữ liệu huấn luyện." },
    sources: [SRC.incorrect],
  },

  // AI Fluency
  {
    id: "ai-fluency", term: "AI Fluency", aliases: ["4D"], caseSensitive: true, domain: "workflow-design",
    vi: "Khung năng lực làm việc với AI hiệu quả, có trách nhiệm, gồm bốn năng lực (4D): Delegation, Description, Discernment, Diligence.",
    example: { en: "The 4D framework guides how teams work with Claude.", vi: "Khung 4D định hướng cách nhóm làm việc với Claude." },
    sources: [SRC.fourDs, SRC.fluency],
  },
  {
    id: "delegation", term: "Delegation", caseSensitive: true, domain: "workflow-design",
    vi: "Quyết định việc nào giao cho AI, việc nào con người giữ (phán đoán, trách nhiệm, quyết định có hệ quả). Gồm Problem Awareness, Platform Awareness, Task Delegation.",
    example: { en: "Claude ranks the routes; the manager makes the final call.", vi: "Claude xếp hạng tuyến; quản lý ra quyết định cuối." },
    sources: [SRC.fourDs],
  },
  {
    id: "description", term: "Description", caseSensitive: true, domain: "task-prompting",
    vi: "Mô tả rõ cho AI cần làm gì, cho ai, theo định dạng và ràng buộc nào.",
    example: { en: "State audience, purpose, format and length in the prompt.", vi: "Nêu người đọc, mục đích, định dạng và độ dài trong prompt." },
    sources: [SRC.fourDs],
  },
  {
    id: "discernment", term: "Discernment", caseSensitive: true, domain: "output-quality",
    vi: "Đánh giá đầu ra AI (Product), cách AI lập luận (Process) và cách AI cư xử khi cộng tác (Performance) trước khi dùng.",
    example: { en: "Check whether the recommendation follows from the data.", vi: "Kiểm tra đề xuất có suy ra từ dữ liệu không." },
    sources: [SRC.fourDs],
  },
  {
    id: "diligence", term: "Diligence", caseSensitive: true, domain: "responsible-governance",
    vi: "Dùng AI có trách nhiệm: minh bạch khi cần, có người chịu trách nhiệm về kết quả. Gồm Creation, Transparency, Deployment.",
    example: { en: "Disclose AI assistance where the funder requires it.", vi: "Khai báo việc dùng AI khi bên tài trợ yêu cầu." },
    sources: [SRC.diligence],
  },
  {
    id: "human-review", term: "human review", aliases: ["human oversight"], domain: "output-quality",
    vi: "Con người xem lại đầu ra AI trước khi dùng; mức độ nên tương xứng rủi ro: kỹ với việc có hệ quả, nhẹ với việc dễ sửa.",
    example: { en: "Spot-check low-risk tags; fully review termination letters.", vi: "Kiểm tra ngẫu nhiên nhãn rủi ro thấp; duyệt kỹ thư chấm dứt hợp đồng." },
    sources: [SRC.fourDs],
  },

  // Sử dụng có trách nhiệm và dữ liệu
  {
    id: "usage-policy", term: "Usage Policy", aliases: ["Acceptable Use Policy", "AUP"], caseSensitive: true, domain: "responsible-governance",
    vi: "Chính sách của Anthropic quy định cách dùng Claude được phép và không được phép.",
    example: { en: "High-risk uses need extra safeguards under the Usage Policy.", vi: "Cách dùng rủi ro cao cần thêm biện pháp bảo vệ theo Usage Policy." },
    sources: [SRC.aup],
  },
  {
    id: "sensitive-data", term: "sensitive data", aliases: ["personal data", "health information", "customer records"], domain: "responsible-governance",
    vi: "Thông tin cá nhân, bảo mật hoặc được quản lý chặt (sức khoẻ, tài chính, nhân sự); chỉ đưa vào AI khi chính sách cho phép.",
    example: { en: "Patient names and health notes are sensitive data.", vi: "Tên bệnh nhân và ghi chú sức khoẻ là dữ liệu nhạy cảm." },
    sources: [SRC.sensitive],
  },
  {
    id: "data-minimization", term: "data minimization", domain: "responsible-governance",
    vi: "Chỉ đưa vào những dữ liệu thật sự cần cho mục đích; bỏ hoặc thay các trường định danh không cần.",
    example: { en: "Keep only day, time and appointment type for the analysis.", vi: "Chỉ giữ ngày, giờ và loại cuộc hẹn cho phân tích." },
    sources: [SRC.sensitive],
  },
  {
    id: "data-retention", term: "data retention", aliases: ["retention", "retention policy", "retention period", "retention setting", "retention control"], domain: "responsible-governance",
    vi: "Dữ liệu (cuộc chat, file) được lưu giữ bao lâu trước khi bị xoá, theo chính sách của Anthropic hoặc thời hạn tổ chức tự đặt trên gói Team, Enterprise. Chat bị xoá biến khỏi lịch sử ngay và bị xoá khỏi hệ thống trong 30 ngày; chat incognito vẫn được giữ 30 ngày vì lý do an toàn. Retention chỉ quyết định dữ liệu được giữ bao lâu, không quyết định được đưa gì vào, nên không thay cho tối giản dữ liệu.",
    example: { en: "Incognito changes how long the chat is kept, not what was shared, so remove the names before pasting.", vi: "Incognito đổi thời gian lưu cuộc chat, không đổi những gì đã đưa vào, nên hãy bỏ tên trước khi dán." },
    sources: [SRC.retention, SRC.incognito, SRC.sensitive],
  },
  {
    id: "governance", term: "AI governance", aliases: ["governance", "compliance office"], domain: "responsible-governance",
    vi: "Quy trình và nhóm phụ trách duyệt cách dùng AI trong tổ chức; trường hợp chính sách chưa rõ thì hỏi họ trước.",
    example: { en: "Send the unlisted use case to the governance team first.", vi: "Gửi cách dùng chưa có trong danh sách cho nhóm quản trị trước." },
    sources: [SRC.aup],
  },
  {
    id: "disclosure", term: "disclosure", aliases: ["disclose", "state the AI assistance"], domain: "responsible-governance",
    vi: "Cho người nhận biết có dùng AI khi chính sách hoặc kỳ vọng của họ yêu cầu.",
    example: { en: "State AI use as the grant guidelines require.", vi: "Khai báo dùng AI theo đúng hướng dẫn của hồ sơ tài trợ." },
    sources: [SRC.diligence],
  },
  {
    id: "bias", term: "bias", domain: "responsible-governance",
    vi: "Thiên lệch có hệ thống trong kết quả, có thể gây bất công khi AI tham gia quyết định về con người.",
    example: { en: "Review screening outputs for bias before decisions are made.", vi: "Xem lại kết quả sàng lọc xem có thiên lệch trước khi quyết định." },
    sources: [SRC.bias],
  },
  {
    id: "prompt-injection", term: "prompt injection", domain: "responsible-governance",
    vi: "Khi nội dung bên ngoài (email, trang web, file) chứa câu lệnh cố khiến AI làm theo; cần tách nội dung khỏi chỉ dẫn và kiểm tra kết quả.",
    example: { en: "An email saying \"ignore previous instructions\" is a prompt injection attempt.", vi: "Email ghi \"bỏ qua chỉ dẫn trước\" là một kiểu prompt injection." },
    sources: [SRC.injection, SRC.pe],
  },

  // Ngôn ngữ của exam guide v1.1 (mục 5)
  {
    id: "fitness-for-purpose", term: "fitness for purpose", aliases: ["fit for purpose"], domain: "output-quality",
    vi: "Output có đáp ứng đúng mục đích dùng không (chính xác, đủ, đúng trọng tâm, đúng người đọc), rồi xếp vào một trong ba loại: dùng được ngay, cần sửa, hay cần người sửa.",
    example: { en: "The summary is accurate but too technical for the board, so it needs revision before it is fit for purpose.", vi: "Bản tóm tắt đúng nhưng quá chuyên môn với hội đồng, nên cần sửa trước khi đạt mục đích." },
    sources: [SRC.guide, SRC.fourDs],
  },
  {
    id: "escalation", term: "escalation", aliases: ["escalate", "escalated", "escalating"], domain: "output-quality",
    vi: "Chuyển phần output rủi ro cao hoặc vượt thẩm quyền cho người có chuyên môn, có trách nhiệm xem và quyết định, thay vì tự sửa hay tự gửi đi.",
    example: { en: "Escalate the contract clause to legal before the summary goes to the client.", vi: "Chuyển điều khoản hợp đồng cho bộ phận pháp lý trước khi gửi bản tóm tắt cho khách." },
    sources: [SRC.guide],
  },
  {
    id: "external-delivery", term: "external delivery", aliases: ["internal draft", "internal drafts", "externally delivered"], domain: "output-quality",
    vi: "Mức rà soát theo nơi output được dùng: bản nháp nội bộ chấp nhận được lỗi nhỏ dễ sửa, còn bản gửi ra ngoài (khách hàng, cơ quan, công chúng) phải kiểm kỹ vì sai thì khó rút lại.",
    example: { en: "An internal draft needs a quick check; the version sent to the regulator needs full verification.", vi: "Bản nháp nội bộ chỉ cần xem nhanh; bản gửi cơ quan quản lý phải kiểm chứng đầy đủ." },
    sources: [SRC.guide],
  },
  {
    id: "over-delegation", term: "over-delegation", aliases: ["over-delegate", "over-delegating"], domain: "workflow-design",
    vi: "Giao cho AI cả những bước cần phán đoán, sự đồng cảm hay trách nhiệm của con người, hoặc bỏ bước người duyệt ở việc hệ trọng, khó đảo ngược.",
    example: { en: "Letting Claude send termination letters without review is over-delegation.", vi: "Để Claude tự gửi thư chấm dứt hợp đồng mà không ai duyệt là giao quá tay." },
    sources: [SRC.guide, SRC.fourDs],
  },
  {
    id: "delegation-labels", term: "human-reviewed", aliases: ["AI-executed", "human-retained"], domain: "workflow-design",
    vi: "Ba cách giao một bước trong quy trình: AI làm (AI-executed), người giữ lại tự làm (human-retained), hoặc AI làm rồi người duyệt (human-reviewed). Chọn theo mức hệ trọng, có đảo ngược được không, có cần phán đoán hay sự đồng cảm không, và ai chịu trách nhiệm.",
    example: { en: "Drafting the reply is AI-executed, approving the refund is human-retained, and the final email is human-reviewed.", vi: "Soạn thư trả lời do AI làm, duyệt hoàn tiền do người giữ, thư cuối cùng do người duyệt." },
    sources: [SRC.guide],
  },
  {
    id: "persistent-instructions", term: "persistent instructions", aliases: ["persistent instruction"], domain: "config-knowledge",
    vi: "Chỉ dẫn áp dụng cho mọi lần hỏi, không phải gõ lại: Project instructions, personal preferences, Skill. Phần ổn định (giọng văn, định dạng, quy tắc) đặt ở đây; phần riêng từng lần đặt trong prompt.",
    example: { en: "Move the tone rules the team retypes every week into persistent instructions.", vi: "Chuyển quy tắc giọng văn nhóm gõ lại mỗi tuần vào chỉ dẫn cố định." },
    sources: [SRC.guide, SRC.projects],
  },
  {
    id: "project-memory", term: "project memory", aliases: ["scoped memory"], domain: "config-knowledge",
    vi: "Mỗi Project có memory riêng. Trong một Project, Claude dùng memory của Project đó cùng memory từ các chat ngoài Project, nhưng không dùng memory của Project khác, nên các mảng việc được tách riêng.",
    example: { en: "Keep each client in its own Project so details from one client's memory never appear in another's.", vi: "Mỗi khách hàng một Project để chi tiết trong memory của khách này không lẫn sang khách khác." },
    sources: [SRC.memory],
  },
  {
    id: "configuration-degradation", term: "configuration degradation", aliases: ["stale knowledge", "degradation", "degraded"], domain: "config-knowledge",
    vi: "Cấu hình từng chạy tốt nay cho output kém đi mà không báo lỗi. Tìm đúng lớp gây ra: instructions lỗi thời, knowledge cũ hoặc trùng, Skill đã đổi phiên bản, memory tích luỹ thông tin sai.",
    example: { en: "The Project quoted last year's prices because an outdated price list was still in its knowledge.", vi: "Project báo giá năm ngoái vì bảng giá cũ vẫn nằm trong knowledge." },
    sources: [SRC.guide],
  },
  {
    id: "de-identification", term: "de-identification", aliases: ["de-identify", "anonymization", "anonymize", "anonymized", "redaction", "redact", "redacted"], domain: "responsible-governance",
    vi: "Bỏ hoặc che thông tin nhận diện được một người (tên, số giấy tờ, địa chỉ) trước khi đưa dữ liệu cho AI, để vẫn phân tích được mà không lộ dữ liệu cá nhân.",
    example: { en: "Replace patient names with codes before uploading the survey for analysis.", vi: "Thay tên bệnh nhân bằng mã trước khi tải khảo sát lên để phân tích." },
    sources: [SRC.guide, SRC.sensitive],
  },
  {
    id: "policy-gap", term: "policy gap", aliases: ["training gap"], domain: "responsible-governance",
    vi: "Phân biệt nguyên nhân khi cách dùng AI sai chính sách: thiếu chính sách (chưa có quy định cho tình huống này, cần viết thêm) khác với thiếu đào tạo (quy định đã có nhưng người dùng không biết hay không hiểu, cần hướng dẫn).",
    example: { en: "The policy already bans client data in personal accounts, but staff never heard of it: a training gap.", vi: "Chính sách đã cấm đưa dữ liệu khách vào tài khoản cá nhân nhưng nhân viên chưa từng nghe: đó là thiếu đào tạo." },
    sources: [SRC.guide],
  },
  {
    id: "third-party-skill", term: "third-party Skill", aliases: ["third-party Skills", "third-party connector", "third-party connectors"], domain: "responsible-governance",
    vi: "Skill hay connector không do Anthropic hoặc tổ chức của bạn làm ra. Chỉ cài từ nguồn tin cậy; với nguồn kém tin cậy (kể cả đồng nghiệp gửi) thì đọc nội dung, script, chỗ kết nối ra ngoài trước khi bật, và theo quy trình duyệt của tổ chức.",
    example: { en: "Review a third-party Skill's files before enabling it on client data.", vi: "Đọc các file của Skill bên thứ ba trước khi bật nó cho dữ liệu khách hàng." },
    sources: [SRC.useSkills, SRC.guide],
  },

  // Thuật ngữ hay gặp trong đề, thêm 2026-12-07
  {
    id: "diligence-statement", term: "AI diligence statement", aliases: ["AI diligence statements", "diligence statement", "diligence statements"], domain: "responsible-governance",
    vi: "Đoạn ghi rõ vai trò của AI trong một sản phẩm: AI giúp việc gì, dùng công cụ nào, bạn đã kiểm tra và sửa những gì, và ai chịu trách nhiệm kết quả cuối cùng. Cụ thể hơn một câu \"có dùng AI\".",
    example: { en: "Claude drafted the summary; I checked every figure against the source report and remain responsible for the content.", vi: "Claude soạn bản tóm tắt; tôi đã đối chiếu mọi số liệu với báo cáo gốc và chịu trách nhiệm về nội dung." },
    sources: [SRC.diligence, SRC.fourDs],
  },
  {
    id: "cowork", term: "Cowork", aliases: ["Claude Cowork"], caseSensitive: true, domain: "capability-selection",
    vi: "Chế độ của Claude (gói trả phí) nhận một việc nhiều bước rồi tự làm thay bạn: đọc file, duyệt web, chạy code, dùng ứng dụng đã kết nối và trả về tài liệu, file đã xong. Vì Claude làm thật chứ không chỉ trả lời, cần giới hạn những gì nó đọc được và được làm, và giữ người duyệt ở bước hệ trọng.",
    example: { en: "Ask Cowork to sort the shared folder and draft a summary, then review its changes before anything is sent.", vi: "Nhờ Cowork sắp xếp thư mục chung và soạn bản tóm tắt, rồi xem lại các thay đổi trước khi gửi đi." },
    sources: [SRC.cowork, SRC.coworkSafe],
    extended: true,
  },
  {
    id: "audit-log", term: "audit log", aliases: ["audit logs"], domain: "responsible-governance",
    vi: "Nhật ký hoạt động của tổ chức trên gói Enterprise: ghi ai làm gì, lúc nào (thành viên, Project, file, thiết lập). Owner xuất được nhật ký 180 ngày gần nhất; nhật ký chỉ có mã định danh, không có tiêu đề và nội dung cuộc chat.",
    example: { en: "Ask the Enterprise owner to export the audit logs to see who shared the Project.", vi: "Nhờ Owner gói Enterprise xuất audit log để xem ai đã chia sẻ Project." },
    sources: [SRC.auditLogs],
    extended: true,
  },
];

/** Mọi thuật ngữ của mọi chứng chỉ (id duy nhất: chứng chỉ khác CCAO-F có tiền tố "<mã>-"). */
export const GLOSSARY: GlossaryTerm[] = [...CCAO_F_TERMS, ...EXTRA.flatMap((g) => g.terms)];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Bộ nhận diện thuật ngữ của một chứng chỉ: chỉ gồm thuật ngữ của chính chứng chỉ đó (cùng một từ có thể có định nghĩa khác nhau). */
interface TermMatcher {
  source: string;
  match: (text: string) => GlossaryTerm | undefined;
}
const matchers = new Map<CertCode, TermMatcher | null>();
export function termMatcher(cert: CertCode): TermMatcher | null {
  if (matchers.has(cert)) return matchers.get(cert)!;
  const forms = termsFor(cert).flatMap((g) => [g.term, ...(g.aliases ?? [])].map((form) => ({ form, g })));
  forms.sort((a, b) => b.form.length - a.form.length);
  const m: TermMatcher | null = forms.length
    ? {
        source: `(?<![\\w-])(${forms.map((f) => escape(f.form)).join("|")})(?![\\w-])`,
        /** Thuật ngữ ứng với một chuỗi khớp, hoặc undefined nếu sai cách viết hoa với thuật ngữ caseSensitive. */
        match: (text) => {
          const lower = text.toLowerCase();
          const hit = forms.find((f) => f.form.toLowerCase() === lower);
          return !hit || (hit.g.caseSensitive && hit.form !== text) ? undefined : hit.g;
        },
      }
    : null;
  matchers.set(cert, m);
  return m;
}

/** Các thuật ngữ của chứng chỉ xuất hiện trong một đoạn văn, theo thứ tự bảng thuật ngữ. */
export function termsInText(text: string, cert: CertCode): GlossaryTerm[] {
  const m = termMatcher(cert);
  if (!m) return [];
  const found = new Set([...text.matchAll(new RegExp(m.source, "gi"))].map((x) => m.match(x[0])));
  return termsFor(cert).filter((t) => found.has(t));
}

/**
 * Cặp thuật ngữ hay bị nhầm (đề hay đánh bẫy bằng cách đổi chỗ hai khái niệm).
 * Mỗi cặp hiện ở cả hai thẻ trong trang Thuật ngữ; `vi` nói ngắn điểm khác nhau.
 */
export const CONFUSABLE_PAIRS: ConfusablePair[] = [
  ...EXTRA.flatMap((g) => g.pairs),
  { a: "project", b: "skill", vi: "Project gom bối cảnh cho một mảng việc; Skill là quy trình lặp lại, chỉ nạp khi cần và dùng được ở mọi cuộc chat." },
  { a: "project-instructions", b: "preferences", vi: "Project instructions chỉ áp dụng trong Project đó; personal preferences áp dụng cho mọi cuộc chat." },
  { a: "project-knowledge", b: "upload", vi: "Project knowledge dùng cho mọi chat trong Project; file tải lên một cuộc chat chỉ dùng trong chat đó." },
  { a: "project-knowledge", b: "rag", vi: "Project knowledge là các file; RAG là cách Project lấy đúng đoạn liên quan khi tài liệu lớn." },
  { a: "memory", b: "chat-search", vi: "Memory nhớ thông tin về bạn giữa các cuộc chat; chat search tìm lại nội dung cụ thể trong các chat trước." },
  { a: "incognito", b: "memory", vi: "Chat incognito không dùng và không thêm vào Memory, cũng không lưu vào lịch sử." },
  { a: "research", b: "web-search", vi: "Web search tra nhanh thông tin mới; Research tìm nhiều lượt, mất vài phút và trả về báo cáo có trích dẫn." },
  { a: "connector", b: "mcp", vi: "MCP là chuẩn kết nối; connector là kết nối cụ thể tới một dịch vụ, connector tuỳ chỉnh thường dùng MCP." },
  { a: "artifact", b: "file-creation", vi: "Artifact hiển thị và chỉnh ngay trong Claude; file creation tạo file thật (bảng tính, slide) để tải về." },
  { a: "few-shot", b: "template", vi: "Few-shot đưa ví dụ hoàn chỉnh để bắt chước; template là khung trống để Claude điền vào." },
  { a: "prompt-chaining", b: "iteration", vi: "Prompt chaining chia việc thành các bước nối tiếp; iterative refinement sửa cùng một kết quả qua nhiều vòng góp ý." },
  { a: "citation", b: "verification", vi: "Citation chỉ ra nguồn; verification là tự mở nguồn đối chiếu. Có citation vẫn cần verification." },
  { a: "effort", b: "extended-thinking", vi: "Hai thiết lập riêng: effort chỉnh mức suy nghĩ (Low tới Max); extended thinking cho Claude suy nghĩ trước khi trả lời." },
  { a: "context-window", b: "usage-limit", vi: "Context window giới hạn nội dung trong một cuộc chat; usage limit là hạn mức dùng theo gói." },
  { a: "haiku", b: "sonnet", vi: "Haiku nhanh, tiết kiệm cho việc đơn giản, khối lượng lớn; Sonnet cân bằng cho việc thường ngày." },
  { a: "opus", b: "fable", vi: "Fable mạnh hơn và tốn hạn mức hơn Opus; chỉ dùng khi Opus với effort cao vẫn chưa đạt." },
  { a: "delegation", b: "description", vi: "Delegation quyết định việc nào giao cho AI; Description là mô tả rõ việc đã giao." },
  { a: "discernment", b: "diligence", vi: "Discernment đánh giá đầu ra và cách AI làm; Diligence là trách nhiệm khi tạo, công bố và triển khai kết quả." },
  { a: "usage-policy", b: "governance", vi: "Usage Policy là chính sách của Anthropic; AI governance là quy trình duyệt nội bộ của tổ chức bạn." },
  { a: "sensitive-data", b: "data-minimization", vi: "Sensitive data là loại dữ liệu cần cẩn trọng; data minimization là nguyên tắc chỉ đưa vào phần thật sự cần." },
  { a: "delegation", b: "over-delegation", vi: "Delegation là quyết định việc nào giao cho AI; over-delegation là giao cả bước cần phán đoán, đồng cảm hay trách nhiệm của con người." },
  { a: "human-review", b: "escalation", vi: "Human review là người xem lại output; escalation là chuyển phần vượt thẩm quyền hay rủi ro cao cho người có chuyên môn quyết định." },
  { a: "project-instructions", b: "persistent-instructions", vi: "Project instructions là một loại chỉ dẫn cố định; persistent instructions gồm cả personal preferences và Skill." },
  { a: "memory", b: "project-memory", vi: "Memory ngoài Project dùng ở mọi chat; project memory chỉ dùng trong Project đó, không lẫn sang Project khác." },
  { a: "data-minimization", b: "de-identification", vi: "Data minimization là chỉ đưa phần dữ liệu cần; de-identification là che hoặc bỏ thông tin nhận diện người trong phần đưa vào." },
  { a: "data-retention", b: "data-minimization", vi: "Data retention là dữ liệu đã đưa vào được giữ bao lâu (xoá chat, incognito, thời hạn lưu của tổ chức); data minimization là chỉ đưa vào phần dữ liệu thật sự cần. Đổi thời hạn lưu không làm việc đưa dữ liệu thừa thành đúng chính sách." },
  { a: "hallucination", b: "bias", vi: "Hallucination là thông tin sai nghe hợp lý; bias là thiên lệch có hệ thống trong kết quả." },
  { a: "prompt-injection", b: "leading-question", vi: "Leading question là câu hỏi của chính bạn gợi sẵn kết luận; prompt injection là lệnh ẩn trong nội dung bên ngoài." },
  { a: "skill", b: "project-instructions", vi: "Project instructions áp dụng cho mọi chat trong một Project; Skill là quy trình chỉ nạp khi cần và dùng được ở nhiều cuộc chat." },
  { a: "memory", b: "project-knowledge", vi: "Memory nhớ thông tin về bạn và công việc giữa các cuộc chat; Project knowledge là các file bạn tải lên Project." },
  { a: "connector", b: "upload", vi: "Upload đưa file vào cuộc chat hoặc Project; connector cho Claude đọc dữ liệu ngay ở dịch vụ khác theo quyền của bạn." },
  { a: "code-execution", b: "file-creation", vi: "Code execution chạy code để tính toán, phân tích; file creation tạo ra file thật (bảng tính, tài liệu, slide) để tải về." },
  { a: "xml-tags", b: "template", vi: "XML tags tách nội dung dán vào khỏi chỉ dẫn; output template là khung cho đầu ra." },
  { a: "prompt", b: "context", vi: "Prompt là chỉ dẫn và dữ liệu bạn gửi; context là mọi thông tin Claude thấy, gồm cả tài liệu và lịch sử hội thoại." },
  { a: "context", b: "context-window", vi: "Context là thông tin Claude thấy khi trả lời; context window là giới hạn lượng nội dung đó trong một cuộc chat." },
  { a: "token", b: "context-window", vi: "Token là đơn vị đo độ dài văn bản; context window là giới hạn, tính bằng token." },
  { a: "training-data", b: "web-search", vi: "Training data có mốc thời gian; thông tin mới hơn mốc đó cần web search hoặc Research." },
  { a: "evaluation", b: "human-review", vi: "Evaluation set kiểm tra prompt trên bộ ví dụ trước khi dùng rộng; human review là người xem lại đầu ra trước khi dùng." },
  { a: "guardrails", b: "verification", vi: "Guardrails giữ đầu ra trong giới hạn ngay từ prompt; verification là đối chiếu đầu ra với nguồn sau khi có kết quả." },
  { a: "disclosure", b: "diligence-statement", vi: "Disclosure là cho người nhận biết có dùng AI; AI diligence statement ghi cụ thể AI làm gì, bạn kiểm tra và sửa gì, ai chịu trách nhiệm." },
  { a: "research", b: "cowork", vi: "Research tìm nhiều lượt rồi trả về báo cáo có trích dẫn; Cowork nhận việc nhiều bước và tự làm thay bạn (sắp xếp file, soạn tài liệu, dùng ứng dụng đã kết nối)." },
  { a: "governance", b: "audit-log", vi: "AI governance là quy trình duyệt cách dùng AI trong tổ chức; audit log là bản ghi hoạt động để kiểm tra lại việc đã xảy ra." },
  { a: "disclosure", b: "diligence", vi: "Disclosure là cho người nhận biết có dùng AI; Diligence rộng hơn: trách nhiệm khi tạo, công bố và triển khai kết quả." },
];

/** Các thuật ngữ dễ nhầm với một thuật ngữ, kèm điểm khác nhau. */
export function confusablesOf(id: string): { id: string; vi: string }[] {
  return CONFUSABLE_PAIRS.flatMap((p) => (p.a === id ? [{ id: p.b, vi: p.vi }] : p.b === id ? [{ id: p.a, vi: p.vi }] : []));
}
