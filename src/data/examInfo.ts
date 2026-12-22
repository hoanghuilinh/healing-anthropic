import type { CertCode } from "@/lib/types.ts";

/**
 * Thông tin chính thức về kỳ thi, lấy từ exam guide của Anthropic (tóm tắt và link ở docs/exam-guide-ccao-f.md).
 * Không tự thêm số liệu: mọi dòng ở đây phải có trong exam guide. Exam guide đổi thì sửa file này cùng
 * src/data/certs.ts (domain) và src/lib/exam.ts (cấu hình Thi thử).
 */
export interface ExamInfo {
  guide: { version: string; effective: string; url: string; checked: string };
  /** Bản trước, để người học biết điều gì vừa đổi. */
  previous?: { version: string; effective: string; url: string; changes: string[] };
  facts: { label: string; value: string }[];
  scoring: string[];
  /** Câu hỏi đo gì và không đo gì. */
  itemStyle: string[];
  registration: string[];
  policies: { title: string; items: string[] }[];
  /** App mô phỏng kỳ thi tới đâu, chỗ nào khác đề thật. */
  simulation: string[];
}

export const EXAM_INFO: Partial<Record<CertCode, ExamInfo>> = {
  "CCAO-F": {
    guide: {
      version: "1.1",
      effective: "7/12/2026",
      url: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946609/Claude_Certified_Associate_-_Foundations_Exam_Guide_Updated_Dec_7.pdf",
      checked: "6/12/2026",
    },
    previous: {
      version: "1.0",
      effective: "7/2026",
      url: "https://everpath-course-content.s3-accelerate.amazonaws.com/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1783542847/Claude+Certified+Associate+%E2%80%93+Foundations+Exam+Guide.pdf",
      changes: [
        "Số câu từ 60 lên 70 (60 câu tính điểm, 10 câu không tính điểm); thời gian vẫn 120 phút.",
        "Từ 7 domain còn 6: bỏ Troubleshooting and Optimization; chẩn đoán prompt chuyển vào domain 1, cấu hình kém đi theo thời gian chuyển vào domain 5.",
        "Câu hỏi ghi rõ là dạng tình huống (scenario-based); mỗi domain có các kỹ năng mô tả chi tiết hơn.",
        "Bốn năng lực AI Fluency (Delegation, Description, Discernment, Diligence) nằm dưới mục tiêu của mọi domain.",
      ],
    },
    facts: [
      { label: "Mã thi", value: "CCAO-F" },
      { label: "Số câu", value: "70 câu, trong đó 60 câu tính điểm và 10 câu không tính điểm (không đánh dấu, không ảnh hưởng điểm)" },
      { label: "Dạng câu", value: "Trắc nghiệm theo tình huống; mỗi câu ghi rõ số đáp án cần chọn" },
      { label: "Thời gian", value: "120 phút" },
      { label: "Điểm đạt", value: "720 điểm quy đổi trên thang 100–1.000" },
      { label: "Hình thức", value: "Có giám thị, thi online (OnVUE) hoặc tại trung tâm Pearson" },
      { label: "Điều kiện", value: "Không có; khuyến nghị đã dùng Claude thường xuyên trong công việc" },
      { label: "Lệ phí", value: "99 USD (giá lúc thanh toán đã trừ ưu đãi theo hạng đối tác)" },
      { label: "Hiệu lực", value: "12 tháng kể từ ngày cấp" },
    ],
    scoring: [
      "Bài thi so với một chuẩn cố định (criterion-referenced), không so với thí sinh khác.",
      "Mốc 720 do hội đồng chuyên gia đặt theo năng lực của thí sinh vừa đủ chuẩn. Exam guide không công bố cách quy đổi từ số câu đúng sang điểm, nên không có tỷ lệ phần trăm chính thức tương ứng với 720.",
      "Kết quả gồm đạt / không đạt, điểm quy đổi, và phần trăm câu đúng theo từng domain. Phần trăm theo domain chỉ để tham khảo, không dùng để quyết định đạt.",
      "10 câu không tính điểm trộn lẫn với câu tính điểm và không được đánh dấu, nên hãy dành thời gian cho mọi câu.",
    ],
    itemStyle: [
      "Câu hỏi đo khả năng phán đoán trong tình huống công việc thực tế.",
      "Không đòi nhớ số liệu công bố như giá, kích thước context window hay rate limit.",
      "Bốn năng lực AI Fluency (Delegation, Description, Discernment, Diligence) có mặt trong mọi domain.",
    ],
    registration: [
      "Vào trang chứng chỉ trên Anthropic Partner Academy, đọc exam guide, điều khoản và chính sách thi.",
      "Bấm Register, xác nhận hồ sơ thi, rồi chuyển sang Pearson.",
      "Ở Pearson chọn thi online hoặc tại trung tâm, chọn ngày giờ và thanh toán.",
      "Thi online đổi lịch hoặc huỷ được đến 1 giờ trước giờ thi, thi tại trung tâm đến 48 giờ trước; muộn hơn thì mất lệ phí. Huỷ thì được hoàn tiền tự động trong 7–10 ngày làm việc.",
    ],
    policies: [
      {
        title: "Ngày thi",
        items: [
          "Mang giấy tờ tuỳ thân có ảnh do nhà nước cấp, còn hạn, tên trùng khớp tên đăng ký. Tên tự sửa được một lần trong hồ sơ thi ở Partner Academy.",
          "Không ghi chú, sách, điện thoại, màn hình phụ, đồng hồ thông minh, kính thông minh, tai nghe. Giấy nháp, nếu có, do giám thị cấp.",
          "Thi online phải luôn trong khung hình webcam; không trao đổi với ai; không chụp, chép nội dung đề.",
          "Trước khi thi phải chấp nhận thoả thuận bảo mật (NDA); không chấp nhận thì phiên thi kết thúc, không hoàn tiền.",
          "Không đến hoặc đến muộn quá giờ cho phép thì mất lệ phí và phải đăng ký lại.",
        ],
      },
      {
        title: "Thi lại",
        items: [
          "Chờ 14 ngày sau lần trượt thứ nhất, 30 ngày sau lần thứ hai, 90 ngày sau lần thứ ba.",
          "Tối đa 4 lần trong 12 tháng, tính riêng từng bài thi; mỗi lần thi trả lệ phí.",
        ],
      },
      {
        title: "Gia hạn",
        items: [
          "Chứng chỉ có hiệu lực 12 tháng.",
          "Gia hạn đúng hạn bằng một bài đánh giá miễn phí, không giám thị, trên Partner Academy. Để hết hạn thì phải thi lại toàn bộ với lệ phí đầy đủ.",
        ],
      },
      {
        title: "Hỗ trợ",
        items: [
          "certifications-support@anthropic.com: đăng nhập, hồ sơ thi, ưu đãi đối tác, bài thi không hiện trong tài khoản Pearson.",
          "Pearson: sự cố ngày thi, lịch thi, huỷ, hoàn tiền, điều chỉnh hỗ trợ đặc biệt, kết quả. Khiếu nại trong 14 ngày.",
        ],
      },
    ],
    simulation: [
      "Mọi bài Thi thử giống đề thật: 70 câu, 120 phút, chỉ tiếng Anh, không popup thuật ngữ, 10 câu không tính điểm chọn ngẫu nhiên và chỉ lộ ra sau khi nộp.",
      "Đề ngẫu nhiên chia câu theo tỷ lệ 6 domain chính thức; đề gốc (Maarek 1–6, Kane 1–3) giữ đúng các câu của đề. Việc xếp từng câu vào domain là của app (exam guide không gắn câu nào vào domain).",
      "Điểm quy đổi trong app là ước tính: 70% số câu tính điểm được quy về mốc 720. Đề thật không công bố cách quy đổi.",
      "Ngân hàng câu có 46 câu sắp xếp thứ tự (trong các đề Maarek); exam guide chỉ nói trắc nghiệm theo tình huống, nên Đề ngẫu nhiên bỏ dạng này, còn đề gốc giữ nguyên để điểm so được với đề trên Udemy.",
      "Câu hỏi trong app là câu luyện tập, không phải câu của đề thật (nội dung đề thật được bảo mật theo NDA).",
    ],
  },
  "CCDV-F": {
    guide: {
      version: "1.1",
      effective: "7/12/2026",
      url: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946771/Claude_Certified_Developer_-_Foundations_Exam_Guide_Updated_Dec_7.pdf",
      checked: "16/12/2026",
    },
    previous: {
      version: "1.0",
      effective: "7/2026",
      url: "https://everpath-course-content.s3-accelerate.amazonaws.com/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1783542875/Claude+Certified+Developer+%E2%80%93+Foundations+Exam+Guide.pdf",
      changes: [
        "Số câu từ 53 lên 70 (60 câu tính điểm, 10 câu không tính điểm); thời gian vẫn 120 phút, lệ phí vẫn 125 USD.",
        "Dạng câu từ \"multiple-choice and multiple-response\" thành trắc nghiệm theo tình huống (scenario-based); mỗi câu vẫn ghi rõ số đáp án cần chọn.",
        "Vẫn 8 domain nhưng tỷ lệ đổi nhiều: Applications and Integration từ 33,1% còn 20%, Claude Code từ 3,1% lên 8%, Eval, Testing, and Debugging từ 2,6% lên 10%, Agents and Workflows từ 14,7% lên 17%, Prompt and Context Engineering từ 11% lên 15%, Model Selection and Optimization từ 16,8% còn 12%.",
        "Kỹ năng viết lại: từ 25 kỹ năng có tỷ lệ riêng thành 24 kỹ năng mô tả theo tình huống (đọc trace, error output, usage data), không ghi tỷ lệ từng kỹ năng; bỏ các kỹ năng nền riêng như Understanding Requirements, Systems Life Cycle, Software Engineering Foundations, Technical Fundamentals.",
        "Đổi lịch, huỷ: bản 1.0 cho tới 24 giờ trước giờ thi; bản 1.1 cho thi online tới 1 giờ trước, thi tại trung tâm tới 48 giờ trước.",
      ],
    },
    facts: [
      { label: "Mã thi", value: "CCDV-F" },
      { label: "Số câu", value: "70 câu, trong đó 60 câu tính điểm và 10 câu không tính điểm (không đánh dấu, không ảnh hưởng điểm)" },
      { label: "Dạng câu", value: "Trắc nghiệm theo tình huống; mỗi câu ghi rõ số đáp án cần chọn" },
      { label: "Thời gian", value: "120 phút" },
      { label: "Điểm đạt", value: "720 điểm quy đổi trên thang 100–1.000" },
      { label: "Hình thức", value: "Có giám thị, thi online (OnVUE) hoặc tại trung tâm Pearson" },
      { label: "Điều kiện", value: "Không có; ứng viên điển hình có 1 đến 5 năm làm kỹ sư phần mềm và ít nhất 6 tháng làm thực tế với Claude" },
      { label: "Lệ phí", value: "125 USD (giá lúc thanh toán đã trừ ưu đãi đối tác nếu có)" },
      { label: "Hiệu lực", value: "12 tháng kể từ ngày cấp" },
    ],
    scoring: [
      "Bài thi so với một chuẩn cố định (criterion-referenced), không so với thí sinh khác.",
      "Mốc 720 do hội đồng chuyên gia đặt theo năng lực của thí sinh vừa đủ chuẩn. Exam guide không công bố cách quy đổi từ số câu đúng sang điểm, nên không có tỷ lệ phần trăm chính thức tương ứng với 720.",
      "Kết quả gồm đạt / không đạt, điểm quy đổi, và phần trăm câu đúng theo từng domain. Phần trăm theo domain chỉ để tham khảo, không dùng để quyết định đạt.",
      "10 câu không tính điểm trộn lẫn với câu tính điểm và không được đánh dấu, nên hãy dành thời gian cho mọi câu.",
    ],
    itemStyle: [
      "Câu hỏi theo tình huống của lập trình viên: tích hợp Claude qua Messages API và SDK, xây agent bằng Claude Agent SDK, dùng Claude Code, xây tool và MCP server.",
      "Nhiều kỹ năng yêu cầu đọc trace, error output, dữ liệu usage hay file cấu hình để tìm nguyên nhân rồi chọn cách sửa đúng gốc, không chỉ chữa triệu chứng.",
      "Câu hỏi mẫu chính thức đi vào chi tiết kỹ thuật như sự kiện streaming và stop reason, vị trí cache breakpoint, mô tả tool và cấu trúc lỗi trả về.",
    ],
    registration: [
      "Vào trang chứng chỉ trên Anthropic Partner Academy, đọc exam guide, điều khoản và chính sách thi.",
      "Bấm Register, xác nhận hồ sơ thi, rồi chuyển sang Pearson.",
      "Ở Pearson chọn thi online hoặc tại trung tâm, chọn ngày giờ và thanh toán.",
      "Thi online đổi lịch hoặc huỷ được đến 1 giờ trước giờ thi, thi tại trung tâm đến 48 giờ trước; muộn hơn thì mất lệ phí. Huỷ thì được hoàn tiền tự động trong 7–10 ngày làm việc.",
    ],
    policies: [
      {
        title: "Ngày thi",
        items: [
          "Mang giấy tờ tuỳ thân có ảnh do nhà nước cấp, còn hạn, tên trùng khớp tên đăng ký. Tên tự sửa được một lần trong hồ sơ thi ở Partner Academy.",
          "Không ghi chú, sách, điện thoại, màn hình phụ, đồng hồ thông minh, kính thông minh, tai nghe. Giấy nháp, nếu có, do giám thị cấp.",
          "Thi online phải luôn trong khung hình webcam; không trao đổi với ai; không chụp, chép nội dung đề.",
          "Trước khi thi phải chấp nhận thoả thuận bảo mật (NDA); không chấp nhận thì phiên thi kết thúc, không hoàn tiền.",
          "Không đến hoặc đến muộn quá giờ cho phép thì mất lệ phí và phải đăng ký lại.",
        ],
      },
      {
        title: "Thi lại",
        items: [
          "Chờ 14 ngày sau lần trượt thứ nhất, 30 ngày sau lần thứ hai, 90 ngày sau lần thứ ba.",
          "Tối đa 4 lần trong 12 tháng, tính riêng từng bài thi; mỗi lần thi trả lệ phí.",
        ],
      },
      {
        title: "Gia hạn",
        items: [
          "Chứng chỉ có hiệu lực 12 tháng.",
          "Gia hạn đúng hạn bằng một bài đánh giá miễn phí, không giám thị, trên Partner Academy. Để hết hạn thì phải thi lại toàn bộ với lệ phí đầy đủ.",
          "Nội dung thi thay đổi nhiều thì Anthropic có thể yêu cầu thi lại toàn bộ thay cho bài gia hạn.",
        ],
      },
      {
        title: "Hỗ trợ",
        items: [
          "certifications-support@anthropic.com: đăng nhập, hồ sơ thi, ưu đãi đối tác, bài thi không hiện trong tài khoản Pearson.",
          "Pearson: sự cố ngày thi, lịch thi, huỷ, hoàn tiền, điều chỉnh hỗ trợ đặc biệt, kết quả. Khiếu nại trong 14 ngày.",
        ],
      },
    ],
    simulation: [
      "Đề đầy đủ của Thi thử giống đề thật: 70 câu, 120 phút, 10 câu không tính điểm chọn ngẫu nhiên và chỉ lộ ra sau khi nộp (cùng định dạng với CCAO-F).",
      "Câu được chia theo tỷ lệ 8 domain chính thức. Việc xếp từng câu vào domain là của app (exam guide không gắn câu nào vào domain).",
      "Điểm quy đổi trong app là ước tính: 70% số câu tính điểm được quy về mốc 720. Đề thật không công bố cách quy đổi.",
      "Câu hỏi trong app là câu luyện tập, không phải câu của đề thật (nội dung đề thật được bảo mật theo NDA).",
    ],
  },
  "CCDV-P": {
    guide: {
      version: "1.0",
      effective: "11/2026",
      url: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794947325/Claude_Certified_Developer-Professional_Exam_Guide.pdf",
      checked: "16/12/2026",
    },
    facts: [
      { label: "Mã thi", value: "CCDV-P" },
      { label: "Số câu", value: "70 câu, trong đó 60 câu tính điểm và 10 câu không tính điểm (không đánh dấu, không ảnh hưởng điểm)" },
      { label: "Dạng câu", value: "Trắc nghiệm một đáp án và nhiều đáp án theo tình huống; mỗi câu ghi rõ số đáp án cần chọn" },
      { label: "Thời gian", value: "120 phút" },
      { label: "Điểm đạt", value: "720 điểm quy đổi trên thang 100–1.000" },
      { label: "Hình thức", value: "Có giám thị, thi online (OnVUE) hoặc tại trung tâm Pearson" },
      { label: "Điều kiện", value: "Không có; khuyến nghị (không bắt buộc) có chứng chỉ CCDV-F, phạm vi CCDV-F được coi là kiến thức đã có" },
      { label: "Lệ phí", value: "175 USD (giá lúc thanh toán đã trừ ưu đãi đối tác nếu có)" },
      { label: "Hiệu lực", value: "12 tháng kể từ ngày cấp" },
    ],
    scoring: [
      "Bài thi so với một chuẩn cố định (criterion-referenced), không so với thí sinh khác.",
      "Mốc 720 do hội đồng chuyên gia đặt theo năng lực của thí sinh vừa đủ chuẩn. Exam guide không công bố cách quy đổi từ số câu đúng sang điểm, nên không có tỷ lệ phần trăm chính thức tương ứng với 720.",
      "Kết quả gồm đạt / không đạt, điểm quy đổi, và phần trăm câu đúng theo từng domain. Phần trăm theo domain chỉ để tham khảo, không dùng để quyết định đạt.",
      "10 câu không tính điểm trộn lẫn với câu tính điểm và không được đánh dấu, nên hãy dành thời gian cho mọi câu.",
    ],
    itemStyle: [
      "Câu hỏi theo tình huống vận hành hệ Claude trong production: độ tin cậy, chất lượng, chi phí, an toàn, điều phối đội coding agent.",
      "Nhiều kỹ năng yêu cầu đọc trace, dữ liệu usage và chi phí, tín hiệu giám sát, kết quả đánh giá để tìm nguyên nhân rồi chọn cách xử lý đúng loại lỗi.",
      "Có câu chọn nhiều đáp án; mỗi câu ghi rõ số đáp án cần chọn.",
      "Phạm vi của CCDV-F được coi là kiến thức nền; domain bảo mật dựa trên OWASP Top 10 for LLM Applications và NIST AI Risk Management Framework.",
    ],
    registration: [
      "Vào trang chứng chỉ trên Anthropic Partner Academy, đọc exam guide, điều khoản và chính sách thi.",
      "Bấm Register, xác nhận hồ sơ thi, rồi chuyển sang Pearson.",
      "Ở Pearson chọn thi online hoặc tại trung tâm, chọn ngày giờ và thanh toán.",
      "Thi online đổi lịch hoặc huỷ được đến 1 giờ trước giờ thi, thi tại trung tâm đến 48 giờ trước; muộn hơn thì mất lệ phí. Huỷ thì được hoàn tiền tự động trong 7–10 ngày làm việc.",
    ],
    policies: [
      {
        title: "Ngày thi",
        items: [
          "Mang giấy tờ tuỳ thân có ảnh do nhà nước cấp, còn hạn, tên trùng khớp tên đăng ký. Tên tự sửa được một lần trong hồ sơ thi ở Partner Academy.",
          "Không ghi chú, sách, điện thoại, màn hình phụ, đồng hồ thông minh, kính thông minh, tai nghe. Giấy nháp, nếu có, do giám thị cấp.",
          "Thi online phải luôn trong khung hình webcam; không trao đổi với ai; không chụp, chép nội dung đề.",
          "Trước khi thi phải chấp nhận thoả thuận bảo mật (NDA); không chấp nhận thì phiên thi kết thúc, không hoàn tiền.",
          "Không đến hoặc đến muộn quá giờ cho phép thì mất lệ phí và phải đăng ký lại.",
        ],
      },
      {
        title: "Thi lại",
        items: [
          "Chờ 14 ngày sau lần trượt thứ nhất, 30 ngày sau lần thứ hai, 90 ngày sau lần thứ ba.",
          "Tối đa 4 lần trong 12 tháng, tính riêng từng bài thi; mỗi lần thi trả lệ phí.",
        ],
      },
      {
        title: "Gia hạn",
        items: [
          "Chứng chỉ có hiệu lực 12 tháng.",
          "Gia hạn đúng hạn bằng một bài đánh giá miễn phí, không giám thị, trên Partner Academy. Để hết hạn thì phải thi lại toàn bộ với lệ phí đầy đủ.",
          "Nội dung thi thay đổi nhiều thì Anthropic có thể yêu cầu thi lại toàn bộ thay cho bài gia hạn.",
        ],
      },
      {
        title: "Hỗ trợ",
        items: [
          "certifications-support@anthropic.com: đăng nhập, hồ sơ thi, ưu đãi đối tác, bài thi không hiện trong tài khoản Pearson.",
          "Pearson: sự cố ngày thi, lịch thi, huỷ, hoàn tiền, điều chỉnh hỗ trợ đặc biệt, kết quả. Khiếu nại trong 14 ngày.",
        ],
      },
    ],
    simulation: [
      "Đề đầy đủ của Thi thử giống đề thật: 70 câu, 120 phút, 10 câu không tính điểm chọn ngẫu nhiên và chỉ lộ ra sau khi nộp (cùng định dạng với CCAO-F).",
      "Câu được chia theo tỷ lệ 8 domain chính thức. Việc xếp từng câu vào domain là của app (exam guide không gắn câu nào vào domain).",
      "Đề thật có cả câu chọn nhiều đáp án; tỷ lệ câu một đáp án và nhiều đáp án trong app là của app, exam guide không công bố.",
      "Điểm quy đổi trong app là ước tính: 70% số câu tính điểm được quy về mốc 720. Đề thật không công bố cách quy đổi.",
      "Câu hỏi trong app là câu luyện tập, không phải câu của đề thật (nội dung đề thật được bảo mật theo NDA).",
    ],
  },
  "CCAR-F": {
    guide: {
      version: "1.2",
      effective: "12/2026",
      url: "https://cc.sj-cdn.net/instructor/34hhd92iyp94a0gtbr15cy5jk/public/1796944047/Claude+Certified+Architect+-+Foundations+Exam+Guide+%28v1.2%29.pdf",
      checked: "16/12/2026",
    },
    previous: {
      version: "1.0",
      effective: "7/2026",
      url: "https://everpath-course-content.s3-accelerate.amazonaws.com/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1783542750/Claude+Certified+Architect+%E2%80%93+Foundations+Exam+Guide.pdf",
      changes: [
        "Số câu, cấu trúc 4 trên 6 tình huống, thời gian, 5 domain và tỷ lệ domain giữ nguyên.",
        "Dạng câu từ \"multiple-choice and multiple-response\" (mỗi câu ghi số đáp án cần chọn) thành \"scenario-based multiple-choice\".",
        "Bản 1.1 (11/2026) cập nhật đăng ký, giấy tờ, hỗ trợ: đổi lịch, huỷ từ 24 giờ trước giờ thi thành 1 giờ trước (thi online) hoặc 48 giờ trước (thi tại trung tâm); tên tự sửa được một lần trong hồ sơ thi.",
        "Bản 1.2 thêm vào domain 3: permission rule trong settings và hook của Claude Code (chọn giữa CLAUDE.md, permission rule và hook), các cờ --max-turns, --max-budget-usd, --system-prompt, --append-system-prompt và file REVIEW.md trong CI/CD.",
        "Bản 1.2 thêm vào domain 5: sliding window cho lịch sử hội thoại và kết quả truy xuất, phần context mà định nghĩa tool chiếm.",
      ],
    },
    facts: [
      { label: "Mã thi", value: "CCAR-F" },
      { label: "Số câu", value: "60 câu (exam guide không nhắc câu không tính điểm)" },
      { label: "Dạng câu", value: "Trắc nghiệm theo tình huống" },
      { label: "Cấu trúc đề", value: "4 tình huống chọn ngẫu nhiên từ bộ 6 tình huống, mỗi tình huống là bối cảnh cho một nhóm câu" },
      { label: "Thời gian", value: "120 phút" },
      { label: "Điểm đạt", value: "720 điểm quy đổi trên thang 100–1.000" },
      { label: "Hình thức", value: "Có giám thị, thi online (OnVUE) hoặc tại trung tâm Pearson VUE" },
      { label: "Kinh nghiệm", value: "Exam guide không ghi điều kiện; ứng viên điển hình có từ 6 tháng xây dựng thực tế với Claude API, Agent SDK, Claude Code và MCP" },
      { label: "Lệ phí", value: "125 USD (giá lúc thanh toán đã trừ ưu đãi đối tác nếu có)" },
      { label: "Hiệu lực", value: "12 tháng kể từ ngày cấp" },
    ],
    scoring: [
      "Bài thi so với một chuẩn cố định (criterion-referenced), không so với thí sinh khác.",
      "Mốc 720 do hội đồng chuyên gia đặt theo năng lực của thí sinh vừa đủ chuẩn. Thang điểm quy đổi giúp cân bằng điểm giữa các đề có độ khó hơi khác nhau.",
      "Exam guide không công bố cách quy đổi từ số câu đúng sang điểm, nên không có tỷ lệ phần trăm chính thức tương ứng với 720.",
      "Kết quả gồm đạt / không đạt, điểm quy đổi, và phần trăm câu đúng theo từng domain. Phần trăm theo domain chỉ để tham khảo, không dùng để quyết định đạt.",
    ],
    itemStyle: [
      "Câu hỏi bám tình huống thực tế từ khách hàng; đề chọn 4 trong 6 tình huống: Customer Support Resolution Agent, Code Generation with Claude Code, Multi-Agent Research System, Developer Productivity with Claude, Claude Code for Continuous Integration, Structured Data Extraction.",
      "Đo phán đoán thực tế về kiến trúc, cấu hình và đánh đổi khi triển khai production với Claude Code, Claude Agent SDK, Claude API và MCP, không chỉ kiến thức khái niệm.",
      "Ngoài phạm vi thi (theo phụ lục): fine-tuning, billing và quản lý tài khoản, host MCP server, computer use, vision, streaming API, rate limit và tính giá, OAuth và xoay vòng API key, cấu hình cloud cụ thể, chi tiết triển khai prompt caching, thuật toán đếm token.",
    ],
    registration: [
      "Vào trang chứng chỉ trên Anthropic Partner Academy, đọc exam guide, điều khoản và chính sách thi.",
      "Bấm Register, xác nhận hồ sơ thi, rồi chuyển sang Pearson.",
      "Ở Pearson chọn thi online hoặc tại trung tâm, chọn ngày giờ và thanh toán.",
      "Thi online đổi lịch hoặc huỷ được đến 1 giờ trước giờ thi, thi tại trung tâm đến 48 giờ trước; muộn hơn thì mất lệ phí. Huỷ thì được hoàn tiền tự động trong 7–10 ngày làm việc.",
    ],
    policies: [
      {
        title: "Ngày thi",
        items: [
          "Mang giấy tờ tuỳ thân có ảnh do nhà nước cấp, còn hạn, tên trùng khớp tên đăng ký. Tên tự sửa được một lần trong hồ sơ thi ở Partner Academy.",
          "Không ghi chú, sách, điện thoại, màn hình phụ, đồng hồ thông minh, kính thông minh, tai nghe. Giấy nháp, nếu có, do giám thị cấp.",
          "Thi online phải luôn trong khung hình webcam; không trao đổi với ai; không chụp, chép nội dung đề.",
          "Trước khi thi phải chấp nhận thoả thuận bảo mật (NDA); không chấp nhận thì phiên thi kết thúc, không hoàn tiền.",
          "Không đến hoặc đến muộn quá giờ cho phép thì mất lệ phí và phải đăng ký lại.",
        ],
      },
      {
        title: "Thi lại",
        items: [
          "Chờ 14 ngày sau lần trượt thứ nhất, 30 ngày sau lần thứ hai, 90 ngày sau lần thứ ba.",
          "Tối đa 4 lần trong 12 tháng, tính riêng từng bài thi; mỗi lần thi trả lệ phí.",
        ],
      },
      {
        title: "Gia hạn",
        items: [
          "Chứng chỉ có hiệu lực 12 tháng.",
          "Gia hạn đúng hạn bằng một bài đánh giá miễn phí, không giám thị, trên Partner Academy. Để hết hạn thì phải thi lại toàn bộ với lệ phí đầy đủ.",
          "Nội dung thi thay đổi nhiều thì Anthropic có thể yêu cầu thi lại toàn bộ thay cho bài gia hạn.",
        ],
      },
      {
        title: "Hỗ trợ",
        items: [
          "certifications-support@anthropic.com: đăng nhập, hồ sơ thi, ưu đãi đối tác, bài thi không hiện trong tài khoản Pearson.",
          "Pearson: sự cố ngày thi, lịch thi, huỷ, hoàn tiền, điều chỉnh hỗ trợ đặc biệt, kết quả. Khiếu nại trong 14 ngày.",
        ],
      },
    ],
    simulation: [
      "Đề thật CCAR-F khác CCAO-F: 60 câu trong 120 phút và exam guide không nhắc câu không tính điểm. Đề đầy đủ của Thi thử cho chứng chỉ này phải là 60 câu, 120 phút, không có câu không tính điểm (cấu hình 70 câu, 10 câu không tính điểm của CCAO-F không áp dụng).",
      "Đề thật gom câu theo 4 tình huống chọn từ 6; app chia câu theo tỷ lệ 5 domain chính thức nên chỉ xấp xỉ cách ra đề. Exam guide không nói mỗi tình huống có bao nhiêu câu.",
      "Việc xếp từng câu vào domain và task statement là của app (exam guide không gắn câu nào vào domain).",
      "Điểm quy đổi trong app là ước tính: 70% số câu đúng được quy về mốc 720. Đề thật không công bố cách quy đổi.",
      "Câu hỏi trong app là câu luyện tập, không phải câu của đề thật (nội dung đề thật được bảo mật theo NDA).",
    ],
  },
  "CCAR-P": {
    guide: {
      version: "1.1",
      effective: "7/12/2026",
      url: "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946420/Claude_Certified_Architect_-_Professional_Exam_Guide_Updated_Dec_7.pdf",
      checked: "16/12/2026",
    },
    previous: {
      version: "1.0",
      effective: "7/2026",
      url: "https://everpath-course-content.s3-accelerate.amazonaws.com/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1783542810/Claude+Certified+Architect+%E2%80%93+Professional+Exam+Guide.pdf",
      changes: [
        "Số câu từ 63 lên 70 (60 câu tính điểm, 10 câu không tính điểm); thời gian vẫn 120 phút, lệ phí vẫn 175 USD.",
        "Dạng câu từ \"multiple-choice and multiple-response\" thành trắc nghiệm theo tình huống (scenario-based); mỗi câu vẫn ghi rõ số đáp án cần chọn.",
        "Vẫn 7 domain nhưng tỷ lệ đổi: Stakeholder Communication and Lifecycle Management từ 14% còn 7%; Solution Design and Architecture từ 17% lên 18%, Integration từ 19% lên 21%, Evaluation, Testing, and Optimization từ 16% lên 17%, Governance, Safety, and Risk Management từ 14% lên 16%, Developer Productivity and Operational Enablement từ 7% lên 8%.",
        "Mục tiêu dạng gạch đầu dòng được viết lại thành 39 kỹ năng có mô tả theo tình huống; thêm chọn deployment surface và agent runtime (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry, Claude Managed Agents), idempotency cho tool có tác dụng phụ, migration phiên bản model, đóng gói workflow Claude Code, trách nhiệm với code do AI sinh.",
        "Đổi lịch, huỷ: bản 1.0 cho tới 24 giờ trước giờ thi; bản 1.1 cho thi online tới 1 giờ trước, thi tại trung tâm tới 48 giờ trước.",
      ],
    },
    facts: [
      { label: "Mã thi", value: "CCAR-P" },
      { label: "Số câu", value: "70 câu, trong đó 60 câu tính điểm và 10 câu không tính điểm (không đánh dấu, không ảnh hưởng điểm)" },
      { label: "Dạng câu", value: "Trắc nghiệm theo tình huống; mỗi câu ghi rõ số đáp án cần chọn" },
      { label: "Thời gian", value: "120 phút" },
      { label: "Điểm đạt", value: "720 điểm quy đổi trên thang 100–1.000" },
      { label: "Hình thức", value: "Có giám thị, thi online (OnVUE) hoặc tại trung tâm Pearson" },
      { label: "Điều kiện", value: "Không có; khuyến nghị (không bắt buộc) có chứng chỉ CCAR-F, phạm vi CCAR-F được coi là kiến thức đã có" },
      { label: "Lệ phí", value: "175 USD (giá lúc thanh toán đã trừ ưu đãi đối tác nếu có)" },
      { label: "Hiệu lực", value: "12 tháng kể từ ngày cấp" },
    ],
    scoring: [
      "Bài thi so với một chuẩn cố định (criterion-referenced), không so với thí sinh khác.",
      "Mốc 720 do hội đồng chuyên gia đặt theo năng lực của thí sinh vừa đủ chuẩn. Exam guide không công bố cách quy đổi từ số câu đúng sang điểm, nên không có tỷ lệ phần trăm chính thức tương ứng với 720.",
      "Kết quả gồm đạt / không đạt, điểm quy đổi, và phần trăm câu đúng theo từng domain. Phần trăm theo domain chỉ để tham khảo, không dùng để quyết định đạt.",
      "10 câu không tính điểm trộn lẫn với câu tính điểm và không được đánh dấu, nên hãy dành thời gian cho mọi câu.",
    ],
    itemStyle: [
      "Câu hỏi theo tình huống của kiến trúc sư sở hữu trọn vòng đời giải pháp Claude: thiết kế, tích hợp, đánh giá, quản trị rủi ro, làm việc với các bên liên quan.",
      "Đề đưa ra artifact do người khác làm (sơ đồ kiến trúc, file cấu hình, log, trace, kết quả đánh giá, code) và yêu cầu suy luận từ đó.",
      "Nhiều câu yêu cầu tìm ràng buộc quyết định và nêu đánh đổi phải chấp nhận, ví dụ giữa nền tảng triển khai (Anthropic API, Amazon Bedrock, Google Vertex AI, Microsoft Foundry) và tính năng, runtime.",
      "Phạm vi của CCAR-F được coi là kiến thức nền.",
    ],
    registration: [
      "Vào trang chứng chỉ trên Anthropic Partner Academy, đọc exam guide, điều khoản và chính sách thi.",
      "Bấm Register, xác nhận hồ sơ thi, rồi chuyển sang Pearson.",
      "Ở Pearson chọn thi online hoặc tại trung tâm, chọn ngày giờ và thanh toán.",
      "Thi online đổi lịch hoặc huỷ được đến 1 giờ trước giờ thi, thi tại trung tâm đến 48 giờ trước; muộn hơn thì mất lệ phí. Huỷ thì được hoàn tiền tự động trong 7–10 ngày làm việc.",
    ],
    policies: [
      {
        title: "Ngày thi",
        items: [
          "Mang giấy tờ tuỳ thân có ảnh do nhà nước cấp, còn hạn, tên trùng khớp tên đăng ký. Tên tự sửa được một lần trong hồ sơ thi ở Partner Academy.",
          "Không ghi chú, sách, điện thoại, màn hình phụ, đồng hồ thông minh, kính thông minh, tai nghe. Giấy nháp, nếu có, do giám thị cấp.",
          "Thi online phải luôn trong khung hình webcam; không trao đổi với ai; không chụp, chép nội dung đề.",
          "Trước khi thi phải chấp nhận thoả thuận bảo mật (NDA); không chấp nhận thì phiên thi kết thúc, không hoàn tiền.",
          "Không đến hoặc đến muộn quá giờ cho phép thì mất lệ phí và phải đăng ký lại.",
        ],
      },
      {
        title: "Thi lại",
        items: [
          "Chờ 14 ngày sau lần trượt thứ nhất, 30 ngày sau lần thứ hai, 90 ngày sau lần thứ ba.",
          "Tối đa 4 lần trong 12 tháng, tính riêng từng bài thi; mỗi lần thi trả lệ phí.",
        ],
      },
      {
        title: "Gia hạn",
        items: [
          "Chứng chỉ có hiệu lực 12 tháng.",
          "Gia hạn đúng hạn bằng một bài đánh giá miễn phí, không giám thị, trên Partner Academy. Để hết hạn thì phải thi lại toàn bộ với lệ phí đầy đủ.",
          "Nội dung thi thay đổi nhiều thì Anthropic có thể yêu cầu thi lại toàn bộ thay cho bài gia hạn.",
        ],
      },
      {
        title: "Hỗ trợ",
        items: [
          "certifications-support@anthropic.com: đăng nhập, hồ sơ thi, ưu đãi đối tác, bài thi không hiện trong tài khoản Pearson.",
          "Pearson: sự cố ngày thi, lịch thi, huỷ, hoàn tiền, điều chỉnh hỗ trợ đặc biệt, kết quả. Khiếu nại trong 14 ngày.",
        ],
      },
    ],
    simulation: [
      "Đề đầy đủ của Thi thử giống đề thật: 70 câu, 120 phút, 10 câu không tính điểm chọn ngẫu nhiên và chỉ lộ ra sau khi nộp (cùng định dạng với CCAO-F).",
      "Câu được chia theo tỷ lệ 7 domain chính thức. Việc xếp từng câu vào domain là của app (exam guide không gắn câu nào vào domain).",
      "Điểm quy đổi trong app là ước tính: 70% số câu tính điểm được quy về mốc 720. Đề thật không công bố cách quy đổi.",
      "Câu hỏi trong app là câu luyện tập, không phải câu của đề thật (nội dung đề thật được bảo mật theo NDA).",
    ],
  },
};
