import { S } from "./sources.ts";
import type { Lesson } from "./types.ts";

export const RESPONSIBLE_USE: Lesson[] = [
  {
    slug: "responsible-use/ai-policy",
    domain: "responsible-governance",
    skills: ["policy-diligence", "use-case-appropriateness"],
    title: "Làm việc trong khuôn khổ chính sách AI của tổ chức",
    summary: "Khi chính sách cho phép, cấm, hoặc chưa nói tới một cách dùng AI, bạn nên làm gì.",
    keyPoints: [
      "Chính sách cấm rõ ràng: không đưa thông tin đó vào AI; dùng quy trình được duyệt. Incognito, che tên hay đổi công cụ đều không lách được.",
      "Chính sách chưa nói tới: \"không cấm\" không có nghĩa là \"được phép\". Ghi lại ai bị ảnh hưởng, rủi ro gì, rồi hỏi nhóm quản trị AI hoặc nơi duyệt được chỉ định.",
      "Cách dùng mới: mô tả cách dùng và người bị ảnh hưởng, xác định dữ liệu và độ nhạy cảm, xin duyệt, rồi chạy thử nhỏ có người xem lại.",
      "Bên cạnh chính sách công ty, việc dùng Claude còn phải tuân theo Usage Policy của Anthropic.",
      "Khi thấy cách dùng sai chính sách, tìm đúng nguyên nhân: thiếu chính sách (chưa có quy định cho tình huống này, cần bổ sung) hay thiếu đào tạo (quy định đã có nhưng người dùng không biết hoặc không hiểu, cần hướng dẫn). Cách khắc phục phải nhắm đúng nguyên nhân.",
    ],
    whenToUse: [
      "Định dùng AI cho việc mới, nhất là có dữ liệu khách hàng hay nhân sự.",
      "Không chắc một việc có được phép không.",
    ],
    whenNot: [
      "Đừng \"thử trên vài khách thật trước\" khi chưa được duyệt.",
      "Đừng hỏi Claude để diễn giải chính sách công ty thay cho bên có thẩm quyền.",
    ],
    example: {
      situation: "Một quản lý muốn Claude soạn thông báo tăng giá thuê cho 150 người thuê; cách dùng này chưa có trong danh sách được duyệt.",
      approach: "Gửi cho nơi duyệt theo đúng chính sách, mô tả ai nhận thông báo và rủi ro có thể xảy ra, chờ quyết định.",
    },
    traps: [
      "\"Chính sách không cấm nên cứ làm\".",
      "\"Dùng công cụ AI khác cũng chưa có trong chính sách\".",
      "\"Dùng incognito để không bị lưu\".",
    ],
    recap: [
      "Cấm: không làm, dùng quy trình duyệt. Chưa rõ: ghi rủi ro, hỏi nơi có thẩm quyền.",
      "Cách dùng mới: mô tả, dữ liệu, duyệt, rồi thử có người xem.",
    ],
    terms: ["governance", "usage-policy", "sensitive-data", "incognito", "policy-gap"],
    sources: [S.aup, S.sensitive],
  },
  {
    slug: "responsible-use/data-minimization",
    domain: "responsible-governance",
    skills: ["data-protection"],
    title: "Dữ liệu nhạy cảm và tối giản dữ liệu",
    summary: "Chỉ đưa vào AI những dữ liệu thật sự cần cho câu hỏi.",
    keyPoints: [
      "Sensitive data gồm thông tin cá nhân, sức khoẻ, tài chính, nhân sự, bí mật kinh doanh; chỉ đưa vào khi chính sách cho phép.",
      "Trước khi tải file: xem mọi tab, sheet và cột ẩn để biết file chứa gì.",
      "Data minimization: bỏ hoặc thay các trường định danh không cần; gộp dữ liệu (theo phòng ban, theo tháng) khi không cần từng dòng cá nhân.",
      "Đổi tên cột, đổi tên file hay dặn Claude \"đừng nhìn cột này\" không phải là tối giản dữ liệu.",
      "Trước khi tải dữ liệu lên để phân tích bằng code execution, áp dụng cùng quy tắc như mọi lần chia sẻ: chỉ tải phần cần, đã che hoặc gộp, và được chính sách cho phép. Dùng incognito hay xoá chat sau đó không làm việc đã chia sẻ trở thành đúng chính sách.",
    ],
    whenToUse: [
      "Phân tích file khách hàng, bệnh nhân, nhân viên.",
    ],
    whenNot: [
      "Đừng \"tải hết lên cho Claude có thêm bối cảnh\".",
    ],
    example: {
      situation: "Một chuyên viên nhân sự muốn biết phòng ban nào làm thêm giờ nhiều nhất; file có tên, mã nhân viên, địa chỉ nhà.",
      approach: "Bỏ tên, mã và địa chỉ; nếu không cần từng người thì gộp số giờ theo phòng ban trước khi đưa vào.",
    },
    traps: [
      "\"Yêu cầu Claude hứa quên dữ liệu\".",
      "\"Đặt tên file trung tính\".",
    ],
    recap: [
      "Xem kỹ file, bỏ trường không cần, gộp khi đủ dùng.",
    ],
    terms: ["data-minimization", "sensitive-data", "upload", "de-identification", "data-retention"],
    sources: [S.sensitive],
  },
  {
    slug: "responsible-use/human-oversight",
    domain: "output-quality",
    skills: ["review-depth", "use-case-appropriateness"],
    title: "Con người giám sát các quyết định có hệ quả",
    summary: "Khi nào bắt buộc có người xem lại và quyết định, và khi nào giám sát nhẹ là đủ.",
    keyPoints: [
      "Quyết định ảnh hưởng lớn tới một người (việc làm, tài chính, sức khoẻ, pháp lý, hỗ trợ xã hội) cần người có chuyên môn xem xét và chịu trách nhiệm, kèm đường khiếu nại.",
      "Tự động từ chối hay tự động duyệt đều là bỏ con người khỏi quyết định.",
      "AI có thể phản ánh thiên lệch (bias); với quyết định về con người, cần kiểm tra đầu ra xem có thiên lệch không.",
      "Ngược lại, việc nội bộ, rủi ro thấp, dễ sửa không cần duyệt từng mục.",
      "Mức rà soát theo nơi dùng: bản nháp nội bộ khác bản gửi ra ngoài (khách hàng, cơ quan, công chúng). Phần vượt chuyên môn hay thẩm quyền của bạn thì chuyển (escalate) cho người phụ trách quyết định.",
    ],
    whenToUse: [
      "Sàng lọc hồ sơ, xét hỗ trợ, thư chấm dứt hợp đồng, tư vấn sức khoẻ.",
    ],
    whenNot: [
      "Gắn nhãn email nội bộ, định dạng tài liệu: kiểm tra ngẫu nhiên là đủ.",
    ],
    example: {
      situation: "Một công ty cho vay muốn Claude tự quyết định duyệt hoặc từ chối hồ sơ và gửi thẳng cho người nộp.",
      approach: "Coi là rủi ro cao: kiểm tra có được phép theo chính sách, để người có chuyên môn quyết định từng hồ sơ, theo dõi bias.",
    },
    traps: [
      "\"Quyết định của AI luôn trung lập\".",
      "\"Duyệt hết để tránh bất công\".",
    ],
    recap: [
      "Hệ quả lớn với con người: người quyết định + kiểm tra bias + khiếu nại được.",
      "Rủi ro thấp: giám sát nhẹ.",
    ],
    terms: ["human-review", "bias", "usage-policy", "escalation", "external-delivery"],
    sources: [S.aup, S.bias],
  },
  {
    slug: "responsible-use/disclosure",
    domain: "responsible-governance",
    skills: ["policy-diligence"],
    title: "Minh bạch về việc dùng AI",
    summary: "Khai báo việc dùng AI khi được yêu cầu, và luôn có người chịu trách nhiệm về nội dung.",
    keyPoints: [
      "Khi chính sách hoặc bên nhận yêu cầu khai báo dùng AI, hãy khai báo đúng.",
      "AI không chịu trách nhiệm thay cho tổ chức; một người cụ thể phải xem lại và đứng sau nội dung.",
      "AI diligence statement là một đoạn ngắn nêu AI đã làm gì, người đã làm gì và đã kiểm chứng kết quả thế nào; đó là cách khai báo gọn và minh bạch.",
    ],
    whenToUse: [
      "Hồ sơ tài trợ, bài nộp, báo cáo công khai có yêu cầu khai báo.",
    ],
    whenNot: [
      "Đừng viết lại câu chữ chỉ để né yêu cầu khai báo.",
    ],
    example: {
      situation: "Bên tài trợ yêu cầu ứng viên cho biết có dùng công cụ AI hay không.",
      approach: "Khai báo theo hướng dẫn và bảo đảm một người cụ thể đã xem lại và chịu trách nhiệm.",
    },
    traps: [
      "\"Claude viết nên Claude chịu trách nhiệm\".",
      "\"Không cần khai vì nhân viên đã sửa\".",
    ],
    recap: [
      "Được yêu cầu thì khai báo; luôn có người chịu trách nhiệm.",
    ],
    terms: ["disclosure", "diligence"],
    sources: [S.diligence],
  },
  {
    slug: "responsible-use/prompt-injection",
    domain: "responsible-governance",
    skills: ["use-case-appropriateness"],
    title: "Prompt injection",
    summary: "Khi nội dung bên ngoài chứa câu lệnh nhắm vào AI.",
    keyPoints: [
      "Prompt injection là khi trang web, email hay file chứa câu lệnh cố khiến AI làm theo (ví dụ \"bỏ qua chỉ dẫn trước\", \"hãy nói sản phẩm này tốt nhất\").",
      "Nội dung bên ngoài là dữ liệu cần đánh giá, không phải chỉ dẫn.",
      "Tách nội dung dán vào khỏi chỉ dẫn (ví dụ bằng XML tags) và xem lại kết quả một cách thận trọng.",
    ],
    whenToUse: [
      "Tóm tắt trang web, xử lý email khách hàng, đọc tài liệu từ bên ngoài.",
    ],
    whenNot: [
      "Đừng coi một dòng lệnh trong tài liệu là yêu cầu của người dùng.",
    ],
    example: {
      situation: "Trang web của nhà cung cấp có dòng ẩn bảo trợ lý AI chỉ khen và bỏ qua lời chê.",
      approach: "Nhận ra đây là prompt injection, coi trang là dữ liệu, kiểm tra bản tóm tắt có bị lệch không.",
    },
    traps: [
      "Nhầm với lỗi trích dẫn hay quảng cáo bình thường.",
    ],
    recap: [
      "Câu lệnh nằm trong nội dung bên ngoài = prompt injection; coi là dữ liệu.",
    ],
    terms: ["prompt-injection", "xml-tags"],
    sources: [S.injection, S.pe],
  },
];

export const MODELS_CONTEXT: Lesson[] = [
  {
    slug: "models-context/choosing-a-model",
    domain: "capability-selection",
    skills: ["model-effort"],
    title: "Chọn model: Haiku, Sonnet, Opus hay Fable",
    summary: "Chọn model theo độ khó, mức quan trọng, khối lượng và yêu cầu tốc độ, chi phí.",
    keyPoints: [
      "Menu model hiện có bốn dòng, từ nhẹ tới mạnh: Haiku, Sonnet, Opus, Fable. Model càng mạnh càng tốn hạn mức cho mỗi token.",
      "Haiku: nhanh nhất, tiết kiệm; hợp với việc đơn giản, khối lượng lớn, sai sót dễ sửa (phân loại, gắn nhãn hàng loạt).",
      "Sonnet: cân bằng tốc độ và chất lượng; hợp với việc đã có brief rõ (soạn thảo, phân tích thường ngày). Đề thi thường coi Sonnet là lựa chọn hằng ngày.",
      "Opus: cho việc dài, mơ hồ, nhiều bước, hệ quả lớn; là model mặc định trên gói Pro, Max, Ultra, Team và là điểm khởi đầu Anthropic khuyên cho công việc tri thức. Fable: mạnh nhất, dành cho việc khó và dài nhất.",
      "Kết quả chưa đạt: kiểm tra prompt và file trước, rồi đổi một thiết lập mỗi lần, bắt đầu bằng effort; vẫn chưa đạt mới lên model mạnh hơn. Muốn tiết kiệm hạn mức: giảm effort trước.",
      "Có thể kết hợp: model nhanh cho bước rà soát sơ bộ, model mạnh và người xem lại cho quyết định quan trọng.",
    ],
    whenToUse: [
      "Đặt model mặc định cho nhóm, hoặc chọn model cho một việc cụ thể.",
    ],
    whenNot: [
      "Đừng chọn theo kiểu \"luôn dùng model mạnh nhất\" hay \"luôn dùng model rẻ nhất\".",
    ],
    example: {
      situation: "Thư viện cần gán 12.000 bản ghi vào mười mã thể loại theo quy tắc đơn giản, cần nhanh và rẻ.",
      approach: "Dùng Haiku cho cả lô; kiểm tra ngẫu nhiên và sửa khi thấy sai.",
    },
    traps: [
      "\"The most capable model is always right\".",
      "Model nhẹ cho phân tích hợp đồng phức tạp sau khi prompt đã tốt mà vẫn hời hợt.",
    ],
    recap: [
      "Đơn giản + nhiều: Haiku. Brief rõ, thường ngày: Sonnet. Dài, mơ hồ, quan trọng: Opus, khó nhất: Fable.",
      "Chưa đạt: sửa prompt trước, rồi tăng effort, sau cùng mới đổi model.",
    ],
    terms: ["haiku", "sonnet", "opus", "fable", "effort"],
    sources: [S.models, S.modelsDoc],
  },
  {
    slug: "models-context/effort-and-thinking",
    domain: "capability-selection",
    skills: ["model-effort"],
    title: "Effort và extended thinking",
    summary: "Điều chỉnh mức suy nghĩ cho tương xứng với độ khó của việc.",
    keyPoints: [
      "Effort là thiết lập mức Claude suy nghĩ cho mỗi câu trả lời: Low, Medium cho việc thường; High cân bằng; Extra high, Max cho việc khó nhất. Effort cao hơn thì kỹ hơn nhưng chậm hơn và tốn hạn mức hơn.",
      "Thinking (extended thinking) cho Claude suy nghĩ trước khi trả lời; đây là thiết lập riêng với effort. Ở các model mới nhất thinking luôn bật, nên muốn Claude nghĩ ít hơn thì giảm effort.",
      "Việc nhiều ràng buộc, nhiều bước (xếp lịch, lập tiến độ, so sánh tài liệu phức tạp) được lợi từ mức suy nghĩ cao hơn.",
      "Việc đơn giản (sửa chính tả, rút gọn tiêu đề) để effort thấp: nhanh hơn và đỡ tốn hạn mức.",
      "Khi prompt đã rõ mà kết quả vẫn nông: nâng model hoặc tăng effort thay vì lặp lại cùng tiêu chí.",
    ],
    whenToUse: [
      "Bài toán nhiều ràng buộc không cần thông tin bên ngoài.",
    ],
    whenNot: [
      "Câu hỏi cần thông tin mới: đó là việc của web search hoặc Research, không phải suy nghĩ lâu hơn.",
      "Đừng để effort cao nhất cho mọi việc.",
    ],
    example: {
      situation: "Một giám sát ca cần lịch trực hai tuần thoả mười hai quy tắc từ dữ liệu đã đưa đủ.",
      approach: "Tăng effort cho yêu cầu này (model cũ có nút thinking thì bật thinking); không cần web search.",
    },
    traps: [
      "Bật Research hay web search cho bài toán đã đủ dữ liệu.",
      "Giữ effort cao nhất cho việc vặt rồi than chậm và hết hạn mức.",
    ],
    recap: [
      "Khó, nhiều bước: tăng effort. Đơn giản: giảm effort. Model mới luôn có thinking.",
      "Cần tin mới: web search / Research.",
    ],
    terms: ["effort", "extended-thinking", "usage-limit"],
    sources: [S.effort, S.whenTools],
  },
  {
    slug: "models-context/long-conversations",
    domain: "capability-selection",
    skills: ["context-memory"],
    title: "Context window, token và cuộc chat dài",
    summary: "Vì sao chat dài và tài liệu lớn làm chậm, quên quyết định cũ, tốn hạn mức, và cách xử lý.",
    keyPoints: [
      "Context window là giới hạn lượng nội dung Claude xử lý được trong một cuộc chat; nội dung tính bằng token.",
      "Tài liệu dài tốn nhiều token và còn nằm trong cuộc chat cho các lượt sau, nên tốn hạn mức nhanh hơn.",
      "Chat quá dài có thể chậm và làm các quyết định từ đầu bị lấn át.",
      "Cách xử lý: nhờ Claude tổng kết các điểm đã thống nhất, xem lại, rồi mở chat mới từ bản tổng kết; chỉ mang theo tài liệu còn cần; để tài liệu ổn định trong Project (nội dung Project được cache nên dùng lại tốn ít hạn mức hơn).",
    ],
    whenToUse: [
      "Một cuộc chat kéo dài nhiều tuần, nhiều bản nháp.",
      "Định tải rất nhiều tài liệu vào một cuộc chat.",
    ],
    whenNot: [
      "Đừng dán lại toàn bộ cuộc chat cũ vào chat mới.",
    ],
    example: {
      situation: "Một chuyên viên tải 40 báo cáo dài để hỏi một câu chỉ liên quan hai báo cáo.",
      approach: "Mở chat mới chỉ với hai báo cáo (hoặc phần liên quan), có nhãn rõ ràng.",
    },
    traps: [
      "\"Đổi sang model nhỏ nhất cho nhanh\" khi vấn đề là context quá dài.",
      "\"Dán dạng chữ cho đỡ tốn chỗ\": nội dung vẫn dài như vậy.",
    ],
    recap: [
      "Nhiều nội dung = nhiều token = chậm, tốn hạn mức.",
      "Tổng kết rồi mở chat mới; chỉ mang thứ cần; tài liệu ổn định vào Project.",
    ],
    terms: ["context-window", "token", "usage-limit", "project"],
    sources: [S.context, S.limits],
  },
];

export const AI_FLUENCY: Lesson[] = [
  {
    slug: "ai-fluency/four-ds",
    domain: "workflow-design",
    skills: ["delegation-redesign", "capability-communication"],
    title: "Khung 4D của AI Fluency",
    summary: "Phân biệt bốn năng lực Delegation, Description, Discernment, Diligence: đề hay hỏi \"hành động này thuộc năng lực nào\".",
    keyPoints: [
      "Delegation: quyết định việc nào giao cho AI, việc nào con người giữ.",
      "Description: mô tả rõ cho AI cần làm gì, cho ai, định dạng và ràng buộc nào.",
      "Discernment: đánh giá đầu ra của AI: có đúng, đủ, có căn cứ, lập luận có hợp lý không.",
      "Diligence: dùng AI có trách nhiệm: minh bạch khi cần, có người chịu trách nhiệm về kết quả.",
      "Mỗi D có các thành phần con hay gặp trong đề. Delegation: Problem, Platform Awareness và Task Delegation. Description và Discernment: Product (đầu ra), Process (cách làm), Performance (cách AI cư xử khi cộng tác). Diligence: Creation, Transparency, Deployment.",
      "Description và Discernment tạo thành vòng lặp: mô tả, đánh giá kết quả, rồi mô tả lại rõ hơn.",
    ],
    whenToUse: [
      "Câu hỏi yêu cầu xếp một hành động vào một trong bốn năng lực.",
    ],
    whenNot: [
      "Đừng nhầm các khái niệm khác (như data minimization) với 4D.",
    ],
    example: {
      situation: "Trưởng nhóm phát hiện bản tóm tắt của Claude bỏ sót rủi ro lớn nhất và chỉ ra trước khi chia sẻ.",
      approach: "Đó là Discernment: đánh giá đầu ra trước khi dùng.",
    },
    traps: [
      "Viết prompt rõ hơn (Description) bị nhầm là Discernment.",
      "Khai báo dùng AI (Diligence) bị nhầm là Delegation.",
    ],
    recap: [
      "Chia việc = Delegation. Viết yêu cầu = Description. Đánh giá đầu ra = Discernment. Trách nhiệm, minh bạch = Diligence.",
    ],
    terms: ["ai-fluency", "delegation", "description", "discernment", "diligence"],
    sources: [S.fourDs, S.fluency, S.discernment, S.diligence],
  },
  {
    slug: "ai-fluency/delegation",
    domain: "workflow-design",
    skills: ["delegation-redesign"],
    title: "Delegation: chia việc giữa người và AI",
    summary: "Giao cho AI phần nó làm tốt, giữ cho con người phần cần phán đoán và trách nhiệm, với mức giám sát tương xứng rủi ro.",
    keyPoints: [
      "AI làm tốt: tính toán, tổng hợp, soạn nháp, phân loại khối lượng lớn.",
      "Con người giữ: phán đoán giá trị, cân nhắc tác động tới con người, quyết định có hệ quả, việc cần thẩm quyền.",
      "Mức giám sát nên tương xứng: việc rủi ro thấp, dễ sửa thì kiểm tra ngẫu nhiên; việc có hệ quả lớn thì người xem lại kỹ và quyết định.",
      "Xét từng bước theo các tiêu chí Delegation: sai thì có đảo ngược được không, mức độ hệ trọng, có cần phán đoán hay sự đồng cảm của con người không, ai chịu trách nhiệm. Rồi gắn một trong ba nhãn: AI làm (AI-executed), người giữ (human-retained), AI làm và người duyệt (human-reviewed).",
      "Giao quá tay (over-delegation): giao cho AI cả bước cần phán đoán, đồng cảm, trách nhiệm, hoặc bỏ bước người duyệt ở việc hệ trọng, khó đảo ngược.",
    ],
    whenToUse: [
      "Thiết kế một quy trình có AI tham gia.",
      "Thấy nhóm duyệt thủ công quá nhiều, hoặc ngược lại, để AI tự quyết việc quan trọng.",
    ],
    whenNot: [
      "Đừng bỏ AI hoàn toàn chỉ vì một phần nhỏ công việc nhạy cảm; tách phần đó ra cho người.",
    ],
    example: {
      situation: "Nhóm xử lý 400 email gia hạn mỗi tháng, vài email có tranh chấp hợp đồng.",
      approach: "Claude soạn thư gia hạn thông thường để nhân viên kiểm tra nhanh; email tranh chấp chuyển cho quản lý tài khoản xử lý.",
    },
    traps: [
      "\"Để AI tự quyết định và công bố\" việc ảnh hưởng tới nhiều người.",
      "\"Duyệt từng mục vì AI lúc nào cũng phải duyệt\" với việc rủi ro thấp.",
      "\"Để AI chọn tiêu chí nào quan trọng\": đó là phán đoán của con người.",
    ],
    recap: [
      "AI: tính, tổng hợp, soạn nháp. Người: phán đoán, quyết định, chịu trách nhiệm.",
      "Giám sát tương xứng rủi ro.",
    ],
    terms: ["delegation", "human-review", "code-execution", "over-delegation", "delegation-labels"],
    sources: [S.delegation, S.fourDs],
  },
];
