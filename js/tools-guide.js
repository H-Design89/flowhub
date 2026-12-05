(function () {
  const GUIDE_DATA = [
    {
      id: "mindmap",
      category: "analyze",
      categoryLabel: "Sơ đồ & Phân tích",
      icon: "🧠",
      name: "Sơ đồ tư duy (Mindmap)",
      tagline: "Hệ thống hóa ý tưởng, cấu trúc vấn đề và động não trực quan theo dạng cây phân nhánh.",
      whenToUse: "Khi bắt đầu một dự án mới, cần phác thảo nhanh toàn cảnh vấn đề, ghi chú cuộc họp, lập dàn ý kế hoạch hoặc brainstorming cùng nhóm.",
      advantages: [
        "Nhìn thấy bức tranh tổng thể và mối liên kết giữa các nhánh trên cùng một màn hình.",
        "Kích thích tư duy sáng tạo, dễ mở rộng ý tưởng mà không bị gò bó theo kiểu liệt kê tuyến tính.",
        "Thao tác cực nhanh bằng bàn phím, giúp bắt kịp tốc độ suy nghĩ."
      ],
      howToUse: [
        "Nhấp đúp hoặc chọn vào ô trung tâm (chủ đề chính) để gõ tên vấn đề/dự án.",
        "Nhấn phím [Tab] để tạo nhánh con đào sâu chi tiết từ ô đang chọn.",
        "Nhấn phím [Enter] để tạo nhánh ngang cùng cấp; nhấn [Delete] để xóa nhánh thừa.",
        "Dùng con lăn chuột để phóng to/thu nhỏ và kéo nền canvas để di chuyển góc nhìn."
      ],
      exampleTitle: "Ví dụ thực hành: Lập kế hoạch tăng doanh số quý tới",
      exampleSteps: [
        "Ô trung tâm: \"Tăng doanh số Q3 (+25%)\".",
        "Nhấn [Tab] tạo 4 nhánh chính: (1) Sản phẩm, (2) Kênh bán hàng, (3) Marketing, (4) Chăm sóc khách hàng.",
        "Chọn nhánh \"Kênh bán hàng\" → nhấn [Tab] tạo nhánh con: \"Mở rộng đại lý tỉnh\", \"Tối ưu giỏ hàng Website\", \"Bán chéo qua Zalo OA\".",
        "Chọn nhánh \"Chăm sóc khách hàng\" → nhấn [Tab] thêm: \"Gọi lại khách cũ sau 30 ngày\", \"Chương trình khách hàng thân thiết\"."
      ]
    },
    {
      id: "fishbone",
      category: "analyze",
      categoryLabel: "Sơ đồ & Phân tích",
      icon: "🐟",
      name: "Biểu đồ Xương cá (Ishikawa)",
      tagline: "Phân loại có hệ thống mọi nguyên nhân có thể gây ra một sự cố/vấn đề theo khung 6M hoặc 4P.",
      whenToUse: "Khi sự cố xảy ra lặp lại nhiều lần và có nhiều yếu tố nghi ngờ (con người, máy móc, quy trình, vật tư...), cần phân tích đa chiều để không bỏ sót nguyên nhân.",
      advantages: [
        "Chia nhóm nguyên nhân rõ ràng (6M: Con người, Máy móc, Vật liệu, Phương pháp, Đo lường, Môi trường; hoặc 4P cho kinh doanh/dịch vụ).",
        "Tránh tình trạng đổ lỗi cảm tính cho một yếu tố duy nhất.",
        "Cho phép đánh dấu trực tiếp nguyên nhân gốc rễ (🎯) để chuyển sang bước xử lý."
      ],
      howToUse: [
        "Chọn khung phân tích phù hợp (6M cho sản xuất/vận hành hoặc 4P cho kinh doanh/dịch vụ).",
        "Nhấp vào đầu cá (bên phải) để nhập đúng vấn đề/hệ quả đang gặp phải.",
        "Bấm nút [+] ở từng nhánh xương lớn để thêm các nguyên nhân nghi ngờ.",
        "Bấm trực tiếp vào chữ để chỉnh sửa, và bấm biểu tượng 🎯 để đánh dấu những nguyên nhân gốc rễ quan trọng nhất."
      ],
      exampleTitle: "Ví dụ thực hành: Tỷ lệ giao hàng trễ tăng lên 18%",
      exampleSteps: [
        "Đầu cá (Vấn đề): \"Tỷ lệ giao hàng trễ > 18% trong tháng\".",
        "Nhánh Con người (Man): \"Nhân viên kho mới chưa thuộc vị trí hàng\" · \"Thiếu người đóng gói giờ cao điểm\".",
        "Nhánh Phương pháp (Method): \"Chưa phân luồng đơn hỏa tốc riêng\" (bấm 🎯 đánh dấu gốc rễ).",
        "Nhánh Máy móc / Công cụ (Machine): \"Máy in vận đơn hay kẹt giấy\" · \"Phần mềm đồng bộ tồn kho chậm 15 phút\" (bấm 🎯).",
        "Nhánh Vật liệu (Material): \"Thường xuyên hết thùng carton size M đột xuất\"."
      ]
    },
    {
      id: "five-whys",
      category: "analyze",
      categoryLabel: "Sơ đồ & Phân tích",
      icon: "🔍",
      name: "5 Whys (5 Tại sao)",
      tagline: "Kỹ thuật đặt câu hỏi 'Tại sao?' liên tiếp 5 lần để bóc tách triệu chứng và tìm ra nguyên nhân gốc rễ.",
      whenToUse: "Sau khi đã khoanh vùng được các điểm nghi ngờ từ Biểu đồ Xương cá, hoặc khi cần truy vết nhanh nguyên nhân sâu xa của một sự cố cụ thể.",
      advantages: [
        "Đơn giản, dễ áp dụng ngay trong cuộc họp mà không cần công cụ thống kê phức tạp.",
        "Ngăn việc chỉ xử lý 'phần ngọn' (chữa cháy tạm thời), giúp giải quyết triệt để để lỗi không tái diễn.",
        "Tạo chuỗi logic nhân-quả rõ ràng, dễ thuyết phục các bên liên quan."
      ],
      howToUse: [
        "Tạo một chuỗi 5 Whys mới và nhập Vấn đề / Hiện tượng ban đầu (hoặc lấy từ nguyên nhân gốc ở Xương cá).",
        "Trả lời câu hỏi Why #1 dựa trên dữ liệu thực tế (tránh suy đoán).",
        "Lấy câu trả lời của Why #1 làm đầu vào để hỏi tiếp Why #2, lặp lại đến Why #5 cho tới khi chạm tới lỗi quy trình/hệ thống.",
        "Ghi chốt Nguyên nhân gốc rễ và Hành động khắc phục ở cuối chuỗi."
      ],
      exampleTitle: "Ví dụ thực hành: Máy đóng gói dừng đột ngột giữa ca",
      exampleSteps: [
        "Vấn đề: Máy đóng gói tự động dừng hoạt động giữa ca sáng.",
        "Why #1: Tại sao máy dừng? → Vì cầu chì bị cháy do quá tải dòng điện.",
        "Why #2: Tại sao quá tải dòng điện? → Vì ổ trục băng tải bị kẹt, tạo ma sát lớn.",
        "Why #3: Tại sao ổ trục bị kẹt? → Vì thiếu dầu bôi trơn trong thời gian dài.",
        "Why #4: Tại sao thiếu dầu bôi trơn? → Vì bơm dầu bị nghẹt cặn bẩn.",
        "Why #5 (Gốc rễ): Tại sao bơm dầu bị nghẹt? → Vì chưa có lưới lọc đầu vào và không có lịch vệ sinh định kỳ trong checklist bảo trì. ⇒ Hành động: Lắp lưới lọc + thêm mục vệ sinh bơm vào lịch bảo trì hàng tháng."
      ]
    },
    {
      id: "priority-matrix",
      category: "plan",
      categoryLabel: "Kế hoạch & Hành động",
      icon: "⚖️",
      name: "Ma trận Ưu tiên (Impact - Effort)",
      tagline: "Sắp xếp các giải pháp/đầu việc theo 2 trục Tác động (Impact) và Công sức (Effort) để chọn đúng việc cần làm trước.",
      whenToUse: "Khi bạn có quá nhiều ý tưởng cải tiến hoặc nhiều đầu việc cùng lúc nhưng nguồn lực, thời gian và ngân sách có hạn.",
      advantages: [
        "Nhận diện ngay nhóm 'Thắng nhanh (Quick Wins)' — ít tốn công nhưng hiệu quả cao.",
        "Loại bỏ hoặc trì hoãn những việc tốn nhiều công sức nhưng giá trị mang lại thấp.",
        "Giúp đội ngũ đồng thuận về thứ tự ưu tiên một cách khách quan thay vì tranh cãi cảm tính."
      ],
      howToUse: [
        "Liệt kê tất cả giải pháp/đầu việc từ bước phân tích nguyên nhân.",
        "Chấm điểm Tác động (Impact: 1–10) và Công sức/Chi phí (Effort: 1–10) cho từng mục.",
        "Quan sát vị trí tự động phân vào 4 góc phần tư: Làm ngay (Quick Wins), Dự án lớn (Major Projects), Làm khi rảnh (Fill-ins), Cân nhắc bỏ (Thankless Tasks).",
        "Ưu tiên đưa nhóm Quick Wins và các dự án trọng tâm sang tab Chu trình PDCA để triển khai."
      ],
      exampleTitle: "Ví dụ thực hành: Chọn giải pháp giảm tỷ lệ giao hàng trễ",
      exampleSteps: [
        "Giải pháp A: \"Tạo khay riêng cho đơn hỏa tốc tại bàn đóng gói\" → Impact: 9, Effort: 2 ⇒ Góc Quick Wins (Làm ngay trong tuần này).",
        "Giải pháp B: \"Bổ sung bảng cảnh báo tồn kho thùng carton\" → Impact: 7, Effort: 3 ⇒ Góc Quick Wins (Làm ngay).",
        "Giải pháp C: \"Đầu tư hệ thống băng chuyền chia hàng tự động\" → Impact: 9, Effort: 9 ⇒ Góc Dự án lớn (Lập kế hoạch theo quý).",
        "Giải pháp D: \"Thiết kế lại mẫu tem nhãn hộp cho đẹp hơn\" → Impact: 2, Effort: 6 ⇒ Cân nhắc bỏ / để sau."
      ]
    },
    {
      id: "pdca",
      category: "plan",
      categoryLabel: "Kế hoạch & Hành động",
      icon: "🔄",
      name: "Chu trình PDCA & Bảng hành động 5W1H",
      tagline: "Biến giải pháp thành kế hoạch hành động cụ thể, theo dõi tiến độ, kiểm chứng kết quả và chuẩn hóa cải tiến.",
      whenToUse: "Khi chuyển từ giai đoạn phân tích sang triển khai thực tế và cần đảm bảo hành động có người chịu trách nhiệm, có hạn chót và đo lường được hiệu quả.",
      advantages: [
        "Khép kín vòng lặp cải tiến liên tục: Plan (Lập kế hoạch) → Do (Thực hiện) → Check (Kiểm tra) → Act (Chuẩn hóa).",
        "Bảng 5W1H (What, Why, Who, Where, When, How) xóa bỏ tình trạng 'cha chung không ai khóc'.",
        "Theo dõi % hoàn thành trực quan và liên kết trực tiếp sang Báo cáo A3."
      ],
      howToUse: [
        "Plan: Ghi rõ mục tiêu cải tiến (chỉ số hiện tại → chỉ số kỳ vọng) và phạm vi áp dụng.",
        "Do (5W1H): Thêm từng đầu việc kèm Người phụ trách (Who), Hạn hoàn thành (When), Cách làm (How) và cập nhật % tiến độ.",
        "Check: Sau khi thực hiện, ghi nhận số liệu thực tế đạt được so với mục tiêu ban đầu.",
        "Act: Nếu đạt mục tiêu → viết quy trình chuẩn (SOP) để duy trì; nếu chưa đạt → quay lại vòng PDCA mới."
      ],
      exampleTitle: "Ví dụ thực hành: Giảm tỷ lệ giao hàng trễ từ 18% xuống dưới 5%",
      exampleSteps: [
        "Plan: Giảm tỷ lệ đơn giao trễ từ 18% xuống < 5% trong vòng 30 ngày.",
        "Do (5W1H): Việc 1 — \"Thiết lập khu vực phân loại đơn hỏa tốc\" | Ai: Anh Minh (Trưởng kho) | Hạn: 10/05 | Tiến độ: 100%.",
        "Do (5W1H): Việc 2 — \"Đồng bộ tồn kho tự động mỗi 2 phút\" | Ai: Chị Lan (IT) | Hạn: 15/05 | Tiến độ: 80%.",
        "Check: Sau 2 tuần áp dụng, tỷ lệ giao trễ giảm từ 18% xuống còn 4.2% (Đạt mục tiêu).",
        "Act: Ban hành hướng dẫn SOP-KHO-04 về quy trình xử lý đơn hỏa tốc và đào tạo cho toàn bộ nhân viên mới."
      ]
    },
    {
      id: "swot",
      category: "strategy",
      categoryLabel: "Góc nhìn & Tổng hợp",
      icon: "🧭",
      name: "Phân tích SWOT",
      tagline: "Đánh giá toàn diện nội lực (Điểm mạnh, Điểm yếu) và bối cảnh bên ngoài (Cơ hội, Thách thức) để định hướng chiến lược.",
      whenToUse: "Khi xây dựng chiến lược kinh doanh, ra mắt sản phẩm mới, đánh giá dự án đầu tư hoặc định vị lại năng lực của phòng ban/doanh nghiệp.",
      advantages: [
        "Tách bạch rõ yếu tố bên trong (kiểm soát được) và yếu tố bên ngoài (cần thích ứng).",
        "Tạo nền tảng để kết hợp chiến lược SO (tận dụng mạnh đón cơ hội), WO (khắc phục yếu), ST (dùng mạnh né rủi ro), WT (phòng thủ).",
        "Cấu trúc 4 ô trực quan, dễ trình bày cho ban lãnh đạo."
      ],
      howToUse: [
        "Điền lần lượt các ý ngắn gọn, có dẫn chứng vào 4 ô: Điểm mạnh (S), Điểm yếu (W), Cơ hội (O), Thách thức (T).",
        "Ưu tiên những yếu tố thực sự tác động đến mục tiêu dự án thay vì liệt kê quá chung chung.",
        "Đối chiếu chéo giữa 4 ô để rút ra các chiến lược hành động phù hợp và đưa sang Ma trận Ưu tiên."
      ],
      exampleTitle: "Ví dụ thực hành: Ra mắt dịch vụ giao hàng trong ngày",
      exampleSteps: [
        "Strengths (Điểm mạnh): Đội xe nội bộ sẵn có 15 xe · Kho đặt gần trung tâm thành phố.",
        "Weaknesses (Điểm yếu): Chưa có app theo dõi hành trình cho khách · Nhân sự điều phối còn mỏng.",
        "Opportunities (Cơ hội): Nhu cầu mua sắm nhận hàng nhanh tăng mạnh (+40%/năm) · Đối thủ đang tăng phí ship.",
        "Threats (Thách thức): Giá nhiên liệu biến động · Kẹt xe khung giờ cao điểm buổi chiều.",
        "Chiến lược rút ra: Dùng kho trung tâm + đội xe sẵn có (S) chạy thí điểm khu vực nội thành bán kính 5km để đón nhu cầu (O), đồng thời dùng Zalo gửi link cập nhật trạng thái để bù điểm yếu chưa có app (W)."
      ]
    },
    {
      id: "six-hats",
      category: "strategy",
      categoryLabel: "Góc nhìn & Tổng hợp",
      icon: "🎩",
      name: "6 Chiếc mũ tư duy (Six Thinking Hats)",
      tagline: "Nhìn nhận một quyết định hoặc ý tưởng dưới 6 lăng kính độc lập để cuộc họp hiệu quả, giảm xung đột cá nhân.",
      whenToUse: "Khi họp nhóm ra quyết định quan trọng, đánh giá một ý tưởng mới gây nhiều tranh cãi, hoặc khi nhóm bị bế tắc vì ai cũng bảo vệ quan điểm riêng.",
      advantages: [
        "Tách cảm xúc khỏi dữ liệu và tách phê bình khỏi sáng tạo, giúp mọi người cùng nhìn về một hướng tại mỗi thời điểm.",
        "Khuyến khích người ít nói đóng góp ý kiến khách quan theo vai trò của từng chiếc mũ.",
        "Rút ngắn thời gian họp và giảm thiểu điểm mù rủi ro trước khi triển khai."
      ],
      howToUse: [
        "Mũ Trắng (Dữ liệu): Chỉ ghi các con số, sự thật khách quan đã biết và thông tin còn thiếu.",
        "Mũ Đỏ (Cảm xúc): Ghi nhanh cảm nhận, trực giác, lo ngại ban đầu (không cần giải thích dài).",
        "Mũ Đen (Rủi ro): Chỉ ra điểm yếu, nguy cơ thất bại, rào cản kỹ thuật hoặc tài chính.",
        "Mũ Vàng (Lợi ích): Nêu giá trị tích cực, cơ hội và lý do ý tưởng này có thể thành công.",
        "Mũ Xanh Lá (Sáng tạo): Đề xuất phương án thay thế, cách khắc phục rủi ro của Mũ Đen.",
        "Mũ Xanh Dương (Điều phối): Tổng kết kết luận cuối cùng và bước tiếp theo."
      ],
      exampleTitle: "Ví dụ thực hành: Đánh giá đề xuất áp dụng làm việc Hybrid (3 ngày tại công ty, 2 ngày tại nhà)",
      exampleSteps: [
        "🤍 Mũ Trắng: 72% nhân viên khảo sát ủng hộ; chi phí điện/văn phòng giảm ước tính 15%.",
        "❤️ Mũ Đỏ: Nhân viên phấn khởi, nhưng quản lý cấp trung lo khó kiểm soát tiến độ.",
        "🖤 Mũ Đen: Nguy cơ giảm sự gắn kết đội nhóm; một số bộ phận vận hành khó làm từ xa.",
        "💛 Mũ Vàng: Tiết kiệm 1.5 giờ đi lại/ngày, dễ thu hút nhân sự giỏi, tăng sự hài lòng.",
        "💚 Mũ Xanh Lá: Thí điểm 2 tháng cho khối văn phòng; quy định thứ 3 & thứ 5 cả nhóm cùng lên công ty họp trực tiếp.",
        "💙 Mũ Xanh Dương: Chốt thí điểm 60 ngày, đo KPI đầu ra thay vì giờ chấm công, đánh giá lại vào cuối tháng thứ 2."
      ]
    },
    {
      id: "a3-report",
      category: "strategy",
      categoryLabel: "Góc nhìn & Tổng hợp",
      icon: "📋",
      name: "Báo cáo A3 Toyota",
      tagline: "Cô đọng toàn bộ câu chuyện giải quyết vấn đề — từ bối cảnh, phân tích gốc rễ đến kế hoạch và kết quả — trên đúng 1 trang A3.",
      whenToUse: "Khi cần báo cáo dự án cải tiến cho cấp trên, trình bày giải pháp trong cuộc họp quản trị, hoặc lưu trữ bài học kinh nghiệm chuẩn mực.",
      advantages: [
        "Ép người viết tư duy súc tích, logic theo mạch 7 bước chuẩn Toyota (từ trái sang phải).",
        "Lãnh đạo chỉ cần nhìn 1 trang duy nhất là nắm trọn vấn đề, nguyên nhân và kế hoạch hành động.",
        "Trên Flow Hub có nút đồng bộ tự động dữ liệu từ Xương cá & PDCA, tiết kiệm thời gian nhập lại."
      ],
      howToUse: [
        "Hoàn thiện các bước phân tích ở Xương cá, 5 Whys và PDCA trước.",
        "Chuyển sang tab Báo cáo A3 và bấm nút [🔄 Tự động lấy dữ liệu từ Xương cá & PDCA].",
        "Bổ sung/trau chuốt lại phần Bối cảnh, Hiện trạng, Mục tiêu và Bài học chuẩn hóa.",
        "Bấm [🖨️ In A3 / PDF] để xuất file báo cáo đẹp mắt gửi họp hoặc lưu trữ."
      ],
      exampleTitle: "Ví dụ thực hành: Cấu trúc 1 trang Báo cáo A3 chuẩn",
      exampleSteps: [
        "1. Bối cảnh: Doanh số tăng 30% trong quý 2 nhưng tỷ lệ giao trễ tăng vọt lên 18%, gây nhiều khiếu nại.",
        "2. Hiện trạng: Trung bình 180/1.000 đơn giao chậm > 24h, tập trung chủ yếu ở nhóm đơn hỏa tốc.",
        "3. Mục tiêu: Đưa tỷ lệ giao trễ về dưới 5% trước ngày 30/05.",
        "4. Phân tích gốc rễ: Lấy tự động từ Xương cá & 5 Whys (thiếu luồng đơn hỏa tốc + đồng bộ tồn kho chậm).",
        "5. Đối sách & Kế hoạch: Lấy tự động từ bảng 5W1H của PDCA.",
        "6. Kiểm chứng & Chuẩn hóa: Ghi nhận kết quả thực tế (4.2%) và mã quy trình SOP mới ban hành."
      ]
    }
  ];

  const WORKFLOW_STEPS = [
    { tool: "mindmap", icon: "🧠", label: "1. Mindmap", desc: "Phác thảo toàn cảnh" },
    { tool: "fishbone", icon: "🐟", label: "2. Xương cá", desc: "Liệt kê nguyên nhân" },
    { tool: "five-whys", icon: "🔍", label: "3. 5 Whys", desc: "Đào sâu gốc rễ" },
    { tool: "priority-matrix", icon: "⚖️", label: "4. Ưu tiên", desc: "Chọn việc làm ngay" },
    { tool: "pdca", icon: "🔄", label: "5. PDCA", desc: "Triển khai & đo lường" },
    { tool: "a3-report", icon: "📋", label: "6. Báo cáo A3", desc: "Tổng hợp 1 trang" }
  ];

  let activeFilter = "all";

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderGuideView(container) {
    const filtered = activeFilter === "all"
      ? GUIDE_DATA
      : GUIDE_DATA.filter(item => item.category === activeFilter);

    container.innerHTML = `
      <div class="guide-wrapper">
        <!-- HERO + RECOMMENDED WORKFLOW -->
        <div class="card guide-hero">
          <div class="guide-hero-top">
            <div>
              <div class="guide-kicker">CẨM NANG THỰC HÀNH FLOW HUB</div>
              <h3 class="guide-hero-title">Chọn đúng sơ đồ — Giải quyết vấn đề nhanh và có hệ thống</h3>
              <p class="guide-hero-desc">
                Mỗi công cụ trong Flow Hub đảm nhận một mắt xích khác nhau. Bạn có thể dùng độc lập từng sơ đồ hoặc kết hợp theo lộ trình 6 bước chuẩn dưới đây (bấm vào từng bước để mở nhanh công cụ):
              </p>
            </div>
          </div>

          <div class="guide-flow-chain">
            ${WORKFLOW_STEPS.map((step, idx) => `
              <button class="guide-flow-node" data-launch-tool="${step.tool}" title="Mở ${esc(step.label)}">
                <span class="guide-flow-icon">${step.icon}</span>
                <span class="guide-flow-label">${esc(step.label)}</span>
                <span class="guide-flow-desc">${esc(step.desc)}</span>
              </button>
              ${idx < WORKFLOW_STEPS.length - 1 ? `<span class="guide-flow-arrow">→</span>` : ""}
            `).join("")}
          </div>

          <div class="guide-extra-note">
            <span>💡 <strong>Mẹo kết hợp:</strong> Dùng thêm <strong>SWOT (🧭)</strong> khi cần phân tích bối cảnh chiến lược và <strong>6 Chiếc mũ tư duy (🎩)</strong> khi họp nhóm cần đánh giá đa chiều trước khi chốt giải pháp.</span>
          </div>
        </div>

        <!-- FILTER & QUICK JUMP BAR -->
        <div class="guide-toolbar no-print">
          <div class="guide-filter-pills">
            <button class="guide-pill ${activeFilter === "all" ? "active" : ""}" data-guide-filter="all">Tất cả (${GUIDE_DATA.length})</button>
            <button class="guide-pill ${activeFilter === "analyze" ? "active" : ""}" data-guide-filter="analyze">Sơ đồ & Phân tích (3)</button>
            <button class="guide-pill ${activeFilter === "plan" ? "active" : ""}" data-guide-filter="plan">Kế hoạch & Hành động (2)</button>
            <button class="guide-pill ${activeFilter === "strategy" ? "active" : ""}" data-guide-filter="strategy">Góc nhìn & Tổng hợp (3)</button>
          </div>
          <div class="guide-jump-links">
            ${filtered.map(item => `
              <button class="guide-jump-chip" data-jump-id="guide-card-${item.id}">
                <span>${item.icon}</span>
                <span>${esc(item.name.split(" (")[0])}</span>
              </button>
            `).join("")}
          </div>
        </div>

        <!-- TOOL GUIDE CARDS -->
        <div class="guide-cards-list">
          ${filtered.map((item, index) => `
            <article class="card guide-card" id="guide-card-${item.id}">
              <div class="guide-card-header">
                <div class="guide-card-title-wrap">
                  <div class="guide-card-icon">${item.icon}</div>
                  <div>
                    <div class="guide-card-meta">
                      <span class="guide-cat-badge">${esc(item.categoryLabel)}</span>
                      <span class="guide-index-label">Công cụ #${index + 1}</span>
                    </div>
                    <h4 class="guide-card-title">${esc(item.name)}</h4>
                    <p class="guide-card-tagline">${esc(item.tagline)}</p>
                  </div>
                </div>
                <button class="btn btn-primary btn-sm no-print" data-launch-tool="${item.id}">
                  Thực hành ngay →
                </button>
              </div>

              <div class="guide-when-box">
                <strong>⏱️ Khi nào nên dùng:</strong> ${esc(item.whenToUse)}
              </div>

              <div class="guide-grid-2">
                <div class="guide-panel">
                  <div class="guide-panel-title">✅ Ưu điểm nổi bật</div>
                  <ul class="guide-bullet-list">
                    ${item.advantages.map(adv => `<li>${esc(adv)}</li>`).join("")}
                  </ul>
                </div>

                <div class="guide-panel">
                  <div class="guide-panel-title">🛠️ Cách sử dụng trên Flow Hub</div>
                  <ol class="guide-step-list">
                    ${item.howToUse.map(st => `<li>${esc(st)}</li>`).join("")}
                  </ol>
                </div>
              </div>

              <div class="guide-example-box">
                <div class="guide-example-header">
                  <span class="guide-example-badge">VÍ DỤ THỰC HÀNH</span>
                  <strong>${esc(item.exampleTitle)}</strong>
                </div>
                <div class="guide-example-steps">
                  ${item.exampleSteps.map((step, sIdx) => `
                    <div class="guide-example-row">
                      <span class="guide-example-num">${sIdx + 1}</span>
                      <span>${esc(step)}</span>
                    </div>
                  `).join("")}
                </div>
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    `;

    // Bind filter buttons
    container.querySelectorAll("[data-guide-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-guide-filter") || "all";
        renderGuideView(container);
      });
    });

    // Bind quick jump chips
    container.querySelectorAll("[data-jump-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-jump-id");
        const targetEl = container.querySelector(`#${targetId}`);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    // Bind "Thực hành ngay" & workflow chain launchers
    container.querySelectorAll("[data-launch-tool]").forEach(btn => {
      btn.addEventListener("click", () => {
        const toolId = btn.getAttribute("data-launch-tool");
        if (toolId && window.FlowApp) {
          window.FlowApp.switchTool(toolId);
        }
      });
    });
  }

  window.FlowToolsGuide = {
    renderGuideView
  };
})();
