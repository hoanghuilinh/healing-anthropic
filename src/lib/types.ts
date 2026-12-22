/**
 * Schema câu hỏi. Mỗi chứng chỉ có một file JSON trong src/data/questions/<cert>.json
 * chứa một mảng Question.
 *
 * Quy tắc nội dung: chỉ đưa vào repo câu hỏi TỰ VIẾT. Câu tham khảo từ nguồn khác
 * chỉ dùng để rút ra domain, khái niệm, kiểu bẫy; không chép nguyên văn.
 */

export type CertCode = "CCAO-F" | "CCDV-F" | "CCDV-P" | "CCAR-F" | "CCAR-P";

/** Mã bộ đề, khai báo trong src/data/questionSets.ts. */
export type QuestionSetId = "core";

type ExamSetKey = `maarek-${number}` | `kane-${number}`;
/**
 * Bộ đề con theo đề gốc Udemy (src/data/examSets.json, tạo bằng `npm run udemy:exam-sets`).
 * CCAO-F giữ mã ngắn "maarek-1"; chứng chỉ khác có tiền tố, ví dụ "ccdv-f-maarek-1". Mỗi câu thuộc nhiều nhất một bộ đề con.
 */
export type ExamSetId = ExamSetKey | `${string}-${ExamSetKey}`;

/** Giá trị bộ lọc bộ đề: một bộ đề, một bộ đề con hoặc tất cả. */
export type QuestionSetFilter = QuestionSetId | ExamSetId | "all";

export type OptionKey = "A" | "B" | "C" | "D" | "E" | "F";

/** Chuỗi song ngữ: tiếng Anh là bản gốc, tiếng Việt là bản dịch. */
export interface Bilingual {
  en: string;
  vi: string;
}

export interface Option extends Bilingual {
  key: OptionKey;
  /** Vì sao đúng / vì sao sai, 1–2 câu, viết sẵn (tiếng Việt). */
  why: string;
}

/**
 * Cặp từ khoá tín hiệu: cụm trong đề (stem) nối với cụm trong đáp án đúng (option).
 * Cả hai phải xuất hiện nguyên văn (không phân biệt hoa thường) trong bản tiếng Anh.
 */
export interface KeywordPair {
  stem: string;
  option: string;
}

export interface Question {
  /**
   * Duy nhất trong toàn bộ dữ liệu (xem docs/NUMBERING.md):
   * "<cert>-<số gốc 4 chữ số>": CCAO-F bộ Udemy "ccao-f-0001" … "ccao-f-0630",
   * chứng chỉ khác theo Bộ đề chính ("ccdv-f-0001" … "ccdv-f-1128").
   * Id bộ CCAO-F cũ ("ccao-f-001…810", "ccao-f-ai-…", "ccao-f-x-…") đã bỏ, không dùng lại.
   */
  id: string;
  /** Nguồn câu hỏi: "team" (câu sưu tầm từ bộ đề luyện thi, giữ số gốc). Giá trị "ai", "extra" của bộ CCAO-F cũ đã bỏ. */
  source: "team";
  /** Bộ đề (xem src/data/questionSets.ts). Bỏ trống: core. */
  set?: QuestionSetId;
  /** Thông tin bản gốc. */
  original?: {
    /**
     * Số thứ tự gốc (CCAO-F bộ Udemy 1–630 theo data/source/ccao-f-udemy.json;
     * chứng chỉ khác: n trong data/source/<mã>-nxskillup.json).
     */
    n: number;
    /** CCAO-F bộ Udemy: vị trí câu trên Udemy (khoá, đề, vị trí, id). Có trường này thì validator so với data/source/ccao-f-udemy.json. */
    udemy?: { course: "maarek" | "kane"; test: number; pos: number; id: number };
    /** CCAO-F bộ Udemy: số câu tương ứng trong bộ cũ ccao-f-810.json (câu identical, revised), chỉ để tra cứu. */
    oldN?: number;
    /** Giải thích gốc tiếng Anh (CCAO-F chữ thuần; nguồn NxSkillUp dạng Markdown), đã sửa lỗi hiển thị nếu có. Bắt buộc với câu team. */
    explanationEn?: string;
    /** Ghi chú các chỗ đã sửa so với dữ liệu thô. */
    notes?: string[];
  };
  cert: CertCode;
  /** Mã domain, khớp với một domain khai báo trong src/data/certs.ts. */
  domain: string;
  /**
   * Mã kỹ năng chính thức (DomainSkill.id) trong domain của câu. Do app phân loại (exam guide không gắn
   * câu nào vào kỹ năng), cách gắn ghi ở docs/exam-guide-ccao-f.md. Bắt buộc với chứng chỉ có khai báo kỹ năng.
   */
  skill?: string;
  type: "single" | "multi";
  stem: Bilingual;
  /**
   * Chỉ dùng cho câu sắp xếp thứ tự: các bước (đánh số 1..n theo thứ tự hiển thị).
   * Khi có steps, mỗi đáp án là một thứ tự, ví dụ "3, 1, 4, 2" (en và vi giống nhau).
   */
  steps?: Bilingual[];
  options: Option[];
  /** Các key đúng. single: đúng 1 phần tử; multi: từ 2 phần tử trở lên. */
  answer: OptionKey[];
  keywords: KeywordPair[];
  /** Mẹo nhớ dạng "Đề có X thì chọn Y". */
  tip: string;
  /** Đề hỏi gì: diễn giải ngắn yêu cầu của câu hỏi. */
  asks: string;
  /** Slug bài học để ôn lại, ví dụ "prompt-engineering/few-shot". Rỗng khi chứng chỉ chưa có bài học. */
  lessonRef: string;
  /** Kiểu bẫy của các đáp án sai, khớp với TRAP_TAGS. */
  trapTags: TrapTag[];
  /** Tài liệu chính thức của Anthropic để đọc thêm. */
  sources?: { title: string; url: string }[];
}

/**
 * Phần nhẹ của một câu hỏi, gửi kèm trang để lọc, đếm, chọn đề và chấm điểm.
 * Nội dung đầy đủ tải khi cần qua src/lib/questionLoader.ts (tệp tĩnh /data/q/<id>).
 */
export type QuestionMeta = Pick<Question, "id" | "source" | "set" | "domain" | "skill" | "type" | "answer" | "lessonRef" | "trapTags"> & {
  /** Đầu đề bài tiếng Anh, rút gọn, để hiện trong danh sách. */
  preview: string;
  /** Câu sắp xếp thứ tự (có steps); chỉ ghi khi đúng, để Đề ngẫu nhiên của Thi thử loại ra. */
  ordering?: true;
};

export const TRAP_TAGS = {
  "absolute-wording": "Từ tuyệt đối (always, never, only)",
  "plausible-but-unrelated": "Nghe hợp lý nhưng không giải quyết đúng vấn đề",
  "wrong-layer": "Sửa sai tầng (đổi model/tham số thay vì sửa prompt, hoặc ngược lại)",
  "overengineering": "Giải pháp quá phức tạp so với yêu cầu",
  "partial-fix": "Chỉ giải quyết một phần vấn đề",
  "misread-constraint": "Bỏ qua ràng buộc trong đề (chi phí, độ trễ, bảo mật...)",
  "outdated-practice": "Cách làm cũ hoặc không còn khuyến nghị",
  "ai-self-check": "Để Claude tự xác nhận thay vì đối chiếu nguồn gốc",
  "remove-human-review": "Bỏ bước con người kiểm tra ở việc có hệ quả lớn",
  "excessive-review": "Kiểm tra thủ công quá mức với việc rủi ro thấp, dễ sửa",
  "wrong-feature": "Chọn sai tính năng (Project, Skill, Research, connector...)",
  "model-mismatch": "Model quá mạnh hoặc quá yếu so với công việc",
  "change-everything": "Sửa nhiều thứ cùng lúc thay vì một thay đổi có mục tiêu",
  "skip-governance": "Bỏ qua chính sách hoặc quy trình phê duyệt của tổ chức",
  // Thêm 2026-12-16 cho câu lập trình viên (CCDV, CCAR).
  "prompt-not-enforcement": "Dựa vào chỉ dẫn trong prompt ở chỗ cần cơ chế tất định (tool_choice, hook, kiểm tra trong code)",
  "after-the-fact": "Phát hiện hoặc báo lỗi sau khi sự việc đã xảy ra thay vì chặn trước",
  "api-misconception": "Hiểu sai cơ chế của API hay tham số (strict, cache, max_tokens, header...)",
  "batch-for-realtime": "Dùng xử lý theo lô hoặc bất đồng bộ cho luồng cần phản hồi ngay",
  "duplicate-source": "Chép cấu hình hoặc quy tắc thành nhiều bản thay vì giữ một nguồn",
  "retry-permanent-error": "Coi lỗi cố định (400, sai tham số, sai schema) là lỗi tạm thời rồi gửi lại với backoff",
  "wrong-scope": "Đặt cấu hình sai phạm vi (file cá nhân, ~/.claude) thay vì file dùng chung của dự án, hoặc ngược lại",
  "scope-leak": "Chia sẻ tài nguyên vượt phạm vi khách hàng hay người dùng (workspace, file, cache dùng chung)",
  "unverified-judge": "Tin tín hiệu chưa kiểm chứng: LLM judge chưa hiệu chỉnh theo nhãn người, điểm tự chấm hay độ dài văn bản",
  "ignore-stop-reason": "Bỏ qua stop reason hay sự kiện kết thúc (coi max_tokens, pause_turn là đã xong; vỡ khi gặp sự kiện stream lạ)",
  "fail-open": "Lớp kiểm tra cho đi tiếp khi chính nó lỗi hay hết giờ thay vì chặn lại",
  "positional-match": "Ghép kết quả theo vị trí hay thứ tự (content[0], dòng thứ n) thay vì theo ID",
  "assumed-shared-state": "Tưởng trạng thái tự được giữ hay chia sẻ (API nhớ lượt trước, subagent tự nhận context của agent cha)",
  "wrong-cost-metric": "Đo chi phí theo token hay theo request thay vì theo chi phí để hoàn tất việc",
  "identity-from-model": "Lấy danh tính hay quyền từ giá trị model điền vào thay vì từ lớp xác thực",
  "secret-in-context": "Đưa credential vào prompt, context hay chỗ model đọc được",
  "untrusted-in-instructions": "Đặt nội dung không tin cậy vào chỗ dành cho chỉ dẫn (system prompt) thay vì tách thành dữ liệu",
  "overfit-eval": "Đánh giá trên chính dữ liệu đã dùng để chỉnh, chỉ chạy một lần, hoặc code viết cứng để qua test",
  "blocklist-filter": "Chặn bằng danh sách mẫu hay tên lệnh (dễ lách) thay vì cách ly ở tầng thực thi (sandbox, quyền)",
  "wrong-runtime": "Nhầm nơi chạy hay transport (stdio với máy chủ từ xa, phiên local với cloud, hệ cũ chạy song song mãi)",
  "network-not-identity": "Dùng tường lửa hay danh sách IP thay cho xác thực; credential gắn với một người thay vì service account",
  "cache-prefix-break": "Đổi phần đầu prompt hay tham số (system, tools, tool_choice) làm mất cache của toàn bộ phần sau",
  "context-not-supplied": "Dùng chỉ dẫn trong prompt để bù cho dữ liệu mà ứng dụng chưa đưa vào request",
  "fabricate-on-failure": "Khi tool hay bước trước lỗi thì trả rỗng hay dữ liệu đoán thay vì báo lỗi rõ ràng",
  "oversized-tool-result": "Trả nguyên khối dữ liệu lớn từ tool vào context thay vì lọc, tóm tắt hay phân trang",
  "wrong-eval-metric": "Chọn chỉ số đánh giá không khớp mục tiêu (pass@k khi cần pass^k, chấm theo lời agent tự báo thay vì trạng thái cuối)",
  "limit-scope-misread": "Hiểu sai phạm vi của giới hạn: rate limit, mức trần chi tiêu tính cho cả tổ chức chứ không riêng workspace hay key",
  "hook-misfit": "Chọn sai sự kiện hay matcher của hook (PostToolUse khi cần chặn trước, Stop với SubagentStop, matcher không khớp tên tool, hook async tưởng chặn được)",
  "permission-mode-misread": "Hiểu sai cơ chế quyền: allowedTools, disallowedTools, allowed-tools, chế độ dontAsk hay acceptEdits làm gì và không làm gì",
  "non-effective-field": "Tưởng một trường hay thiết lập có tác dụng mà thật ra không (ghi chú không được đọc, settings đổi giữa phiên, description mới là tín hiệu định tuyến, tầng ưu tiên thấp không ghi đè tầng cao)",
  "simulated-mechanism": "Mô phỏng một cơ chế thay vì dùng cơ chế thật (chia nhỏ văn bản đã xong để giả streaming, chờ client tự làm việc mà API không hỗ trợ)",
  "self-selected-sample": "Đo chất lượng trên mẫu tự chọn (phản hồi người dùng tự gửi, ca nổi bật) thay vì mẫu ngẫu nhiên hay theo nhóm",
  "harness-truncation": "Đổ lỗi cho model hay tool trong khi chính harness đã cắt, đổi hay tính sai những gì model nhận được",
  "floating-version": "Dùng alias hay bản mới nhất ở chỗ cần ghim phiên bản (model, agent, schema, judge)",
  "aggregate-hides-cohort": "Nhìn chỉ số gộp (tổng, trung bình, số đếm) nên không thấy nhóm nhỏ hay nhóm hiếm đang lỗi; cần tỷ lệ theo từng nhóm",
  "summary-loses-state": "Dựa vào compaction hay bản tóm tắt để giữ dữ kiện quan trọng thay vì lưu ra bản ghi lâu dài",
  "non-idempotent-retry": "Thử lại hay chạy lại thao tác có tác dụng phụ (gửi thư, ghi có, tạo bản ghi) mà không có idempotency key, nên tác dụng phụ bị lặp",
  "shared-writer": "Để nhiều agent hay tiến trình song song cùng ghi một file, một bản ghi hay cùng làm một hành động ra ngoài mà không có khoá hay người ghi duy nhất",
  "rigid-workflow": "Ép chuỗi bước hay kịch bản cố định ở chỗ việc mở, cần để model tự chọn bước tiếp theo theo những gì vừa phát hiện",
  "emotion-as-signal": "Định tuyến, chuyển cấp hay phân loại theo cảm xúc, giọng điệu hay từ khoá bề mặt thay vì ý định và yêu cầu thật của người dùng",
  // Thêm 2026-12-17 khi dọn trap tag CCAR-F.
  "conflict-suppressed": "Gộp, lấy trung bình hay tự chọn một giá trị khi các nguồn mâu thuẫn, làm mất chỗ bất đồng thay vì giữ cả hai kèm nguồn và đánh dấu",
  "empty-as-error": "Coi kết quả rỗng hợp lệ (không có bản ghi khớp) là lỗi: gắn isError, thử lại hay nới truy vấn thay vì trả rỗng kèm báo thành công",
  "required-field-forces-fabrication": "Schema bắt buộc trường hay enum đóng không có lối thoát (null, other) nên ép model bịa giá trị hay chọn nhãn gần nhất khi nguồn không có",
  "stale-resumed-context": "Tin kết quả tool cũ trong phiên resume, fork hay bản compact như thể còn đúng, trong khi file hay dữ liệu đã đổi từ lúc đọc",
  "detached-provenance": "Tách nguồn khỏi khẳng định (danh mục cuối bài, tên nguồn trong văn tự do) hay gắn nguồn ngược sau khi viết thay vì giữ ánh xạ khẳng định với nguồn",
  "sequential-independent-work": "Chạy tuần tự hay nối chuỗi các việc độc lập (subagent gọi nhau, xong việc này mới tới việc kia) thay vì giao song song",
  "name-shadowing": "Không lường mục trùng tên ở phạm vi ưu tiên cao hơn (skill cá nhân, server local) che hẳn mục của nhóm thay vì chạy song song hay gộp",
  // Thêm 2026-12-17 khi dọn trap tag CCAR-P.
  "blunt-removal": "Tắt hẳn, gỡ bỏ hay xoá sạch cả một tính năng, tool, quyền hay dữ liệu để tránh rủi ro hay đạt ràng buộc, làm mất luôn khả năng mà việc cần thay vì giới hạn có mục tiêu",
  "silence-as-consent": "Coi im lặng, không phản hồi hay hết hạn chờ là đồng ý (người duyệt không phản đối trong N ngày, người dùng không phàn nàn, không có đánh giá xấu)",
  "unguarded-path": "Đặt kiểm soát ở chỗ việc gây hại không đi qua: sàng lọc sai nguồn input, duyệt bản nháp hay kế hoạch thay vì hành động thật, để ngỏ đường dự phòng hay credential thứ hai, hạn mức tính theo từng lần nên bị chia nhỏ",
  "shared-credential": "Dùng một credential, token hay service account chung có quyền rộng cho mọi người dùng hay agent (kể cả khi đã cất vào vault và xoay vòng) thay vì danh tính ủy quyền theo người dùng và quyền tối thiểu",
  "raw-sensitive-logs": "Ghi hay giữ log, trace, telemetry nguyên văn (prompt, payload, định danh, secret) chưa che, vô thời hạn hay rộng hơn nhu cầu, làm dữ liệu nhạy cảm lan sang tầng log",
  "paper-control": "Dựa vào đào tạo, lời nhắc, điều khoản, thông báo quyền riêng tư hay xác nhận của nhà cung cấp thay cho biện pháp kiểm soát kỹ thuật có thực thi",
  "unfounded-commitment": "Hứa mốc thời gian, SLA, con số hay tính năng với các bên liên quan khi chưa có số đo hay căn cứ (ước tính ban đầu, case study nơi khác, SLA chép từ bên khác)",
  "emphasis-over-clarity": "Nhấn mạnh bằng chữ in hoa, CRITICAL, IMPORTANT hay lời lẽ mạnh hơn thay vì làm rõ chỉ dẫn, nêu lý do hay cách xử lý ca biên; model hiện tại còn dễ áp quá tay",
  "streaming-as-speedup": "Dùng streaming để giảm thời gian chờ khi nút thắt nằm ở chỗ khác (thinking, tra cứu tuần tự, cần kết quả hoàn chỉnh) hay khi chỉ số phải đạt là tổng thời gian",
  "burden-on-user": "Dồn việc kiểm chứng, sửa lỗi hay nhắc lại sang người dùng hay người bị ảnh hưởng (lời miễn trừ, bắt lặp lại, tự kiểm tra nội dung) thay vì xử lý trong hệ thống",
  "post-hoc-selection": "Chọn chỉ số chính sau khi đã thấy kết quả, hay chỉ công bố kết quả tốt và giấu ca thất bại, làm phương án được ưa thích trông tốt hơn thực tế",
  "tool-overload": "Nạp cả danh mục tool vào mọi request hay giao một agent mọi tool, rồi bù bằng cache, model lớn hơn hay mô tả ngắn hơn thay vì chỉ đưa tool mà việc cần",
  "compliance-mismatch": "Dùng biện pháp trả lời một câu hỏi tuân thủ khác: ZDR (lưu bao lâu), workspace hay mã hoá (ai truy cập), nơi lưu trữ cho yêu cầu về nơi xử lý, BAA hay phạm vi tính năng",
} as const;

/**
 * Tên ngắn của kiểu bẫy, hiện trên nhãn (Badge), biểu đồ và câu gợi ý. TRAP_TAGS giữ mô tả đầy đủ, hiện kèm bên dưới
 * hoặc khi rê chuột. Kiểu bẫy có mô tả ngắn (tới 60 ký tự) thì dùng luôn mô tả, không cần tên ngắn.
 */
export const TRAP_SHORT: Partial<Record<keyof typeof TRAP_TAGS, string>> = {
  "wrong-layer": "Sửa sai tầng",
  "prompt-not-enforcement": "Dùng prompt thay cơ chế tất định",
  "after-the-fact": "Phát hiện sau thay vì chặn trước",
  "api-misconception": "Hiểu sai cơ chế API hay tham số",
  "batch-for-realtime": "Xử lý theo lô cho việc cần phản hồi ngay",
  "duplicate-source": "Chép thành nhiều bản thay vì một nguồn",
  "retry-permanent-error": "Thử lại lỗi cố định",
  "wrong-scope": "Đặt cấu hình sai phạm vi",
  "scope-leak": "Chia sẻ tài nguyên vượt phạm vi",
  "unverified-judge": "Tin tín hiệu chưa kiểm chứng",
  "ignore-stop-reason": "Bỏ qua stop reason",
  "fail-open": "Lỗi thì cho đi tiếp (fail-open)",
  "positional-match": "Ghép kết quả theo vị trí thay vì ID",
  "assumed-shared-state": "Tưởng trạng thái tự được giữ",
  "wrong-cost-metric": "Đo chi phí sai thước đo",
  "identity-from-model": "Lấy danh tính từ model",
  "untrusted-in-instructions": "Nội dung không tin cậy trong chỉ dẫn",
  "overfit-eval": "Đánh giá khớp quá mức (overfit)",
  "blocklist-filter": "Chặn bằng danh sách dễ lách",
  "wrong-runtime": "Nhầm nơi chạy hay transport",
  "network-not-identity": "Dùng mạng thay cho xác thực",
  "cache-prefix-break": "Làm vỡ cache phần đầu prompt",
  "context-not-supplied": "Dùng prompt bù dữ liệu thiếu",
  "fabricate-on-failure": "Bịa hay trả rỗng khi lỗi",
  "oversized-tool-result": "Đổ nguyên khối kết quả tool vào context",
  "wrong-eval-metric": "Chỉ số đánh giá lệch mục tiêu",
  "limit-scope-misread": "Hiểu sai phạm vi giới hạn",
  "hook-misfit": "Chọn sai sự kiện hay matcher của hook",
  "permission-mode-misread": "Hiểu sai cơ chế quyền",
  "non-effective-field": "Tưởng thiết lập có tác dụng",
  "simulated-mechanism": "Mô phỏng thay vì dùng cơ chế thật",
  "self-selected-sample": "Đo trên mẫu tự chọn",
  "harness-truncation": "Đổ lỗi cho model khi harness làm hỏng",
  "floating-version": "Không ghim phiên bản",
  "aggregate-hides-cohort": "Chỉ số gộp che nhóm đang lỗi",
  "summary-loses-state": "Dựa vào tóm tắt để giữ dữ kiện",
  "non-idempotent-retry": "Thử lại gây lặp tác dụng phụ",
  "shared-writer": "Nhiều bên cùng ghi một chỗ",
  "rigid-workflow": "Ép quy trình cố định cho việc mở",
  "emotion-as-signal": "Định tuyến theo cảm xúc bề mặt",
  "conflict-suppressed": "Xoá mất chỗ các nguồn mâu thuẫn",
  "empty-as-error": "Coi kết quả rỗng là lỗi",
  "required-field-forces-fabrication": "Schema bắt buộc ép model bịa",
  "stale-resumed-context": "Tin kết quả cũ sau khi resume",
  "detached-provenance": "Tách nguồn khỏi khẳng định",
  "sequential-independent-work": "Làm tuần tự việc độc lập",
  "name-shadowing": "Mục trùng tên che mục khác",
  "blunt-removal": "Gỡ bỏ cả khối thay vì giới hạn có mục tiêu",
  "silence-as-consent": "Coi im lặng là đồng ý",
  "unguarded-path": "Kiểm soát đặt sai chỗ",
  "shared-credential": "Dùng credential chung quyền rộng",
  "raw-sensitive-logs": "Log dữ liệu nhạy cảm nguyên văn",
  "paper-control": "Kiểm soát trên giấy",
  "unfounded-commitment": "Hứa khi chưa có căn cứ",
  "emphasis-over-clarity": "Nhấn mạnh thay vì làm rõ",
  "streaming-as-speedup": "Tưởng streaming làm nhanh hơn",
  "burden-on-user": "Dồn việc sang người dùng",
  "post-hoc-selection": "Chọn chỉ số sau khi thấy kết quả",
  "tool-overload": "Nạp quá nhiều tool",
  "compliance-mismatch": "Biện pháp lệch yêu cầu tuân thủ",
};

/** Tên hiển thị của một kiểu bẫy: tên ngắn nếu có, không thì mô tả đầy đủ. */
export function trapName(tag: keyof typeof TRAP_TAGS): string {
  return TRAP_SHORT[tag] ?? TRAP_TAGS[tag];
}

export type TrapTag = keyof typeof TRAP_TAGS;

export interface Domain {
  id: string;
  name: Bilingual;
  /**
   * Tỷ lệ của domain trong đề thật (phần trăm, theo exam guide chính thức). Thi thử chia câu theo
   * tỷ lệ này; thiếu thì chia theo số câu của domain trong bộ đề.
   */
  weight?: number;
  /** Kỹ năng chính thức của domain (exam guide), tên tiếng Anh giữ nguyên, kèm diễn giải tiếng Việt. */
  skills?: DomainSkill[];
}

export interface DomainSkill {
  /** Mã kỹ năng, gắn vào câu hỏi (trường skill) và bài học (trường skills). Không đổi khi đã dùng. */
  id: string;
  en: string;
  vi: string;
  /** Diễn giải ngắn bằng tiếng Việt, bám sát mô tả trong exam guide. */
  desc: string;
}

export interface Cert {
  code: CertCode;
  name: string;
  /** Cấp độ để hiển thị badge. */
  level: "Associate" | "Developer" | "Architect";
  tier: "Foundations" | "Professional";
  /** "soon": hiện trong danh sách nhưng chưa mở luyện tập. */
  status: "active" | "soon";
  /** Domain tạm thời, sẽ chỉnh khi có tài liệu chính thức. */
  domains: Domain[];
}
