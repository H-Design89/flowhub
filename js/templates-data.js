window.FLOW_TEMPLATES = {
  fishbonePresets: {
    "6M": [
      { id: "man", name: "Man (Con người)", icon: "👷", color: "#6366f1" },
      { id: "machine", name: "Machine (Máy móc / Thiết bị)", icon: "⚙️", color: "#06b6d4" },
      { id: "material", name: "Material (Nguyên vật liệu)", icon: "📦", color: "#f59e0b" },
      { id: "method", name: "Method (Phương pháp / Quy trình)", icon: "📋", color: "#10b981" },
      { id: "measurement", name: "Measurement (Đo lường / Kiểm tra)", icon: "📏", color: "#a855f7" },
      { id: "milieu", name: "Milieu (Môi trường làm việc)", icon: "🌡️", color: "#ec4899" }
    ],
    "4P": [
      { id: "product", name: "Product (Sản phẩm / Giải pháp)", icon: "💎", color: "#6366f1" },
      { id: "price", name: "Price (Giá cả / Chính sách giá)", icon: "💰", color: "#f59e0b" },
      { id: "place", name: "Place (Kênh phân phối / Điểm chạm)", icon: "🏪", color: "#10b981" },
      { id: "promotion", name: "Promotion (Truyền thông / Tiếp thị)", icon: "📣", color: "#ec4899" }
    ],
    "4S": [
      { id: "surroundings", name: "Surroundings (Bối cảnh / Môi trường)", icon: "🏢", color: "#06b6d4" },
      { id: "suppliers", name: "Suppliers (Nhà cung cấp / Đối tác)", icon: "🤝", color: "#f59e0b" },
      { id: "systems", name: "Systems (Hệ thống / Công nghệ)", icon: "💻", color: "#6366f1" },
      { id: "skills", name: "Skills (Kỹ năng / Năng lực)", icon: "🎯", color: "#10b981" }
    ]
  },

  projects: [
    {
      id: "proj-mfg-quality",
      name: "🏭 Giảm tỷ lệ lỗi bề mặt sản phẩm từ 4.8% xuống < 1.2%",
      domain: "Sản xuất & Quản lý Chất lượng (Lean / Kaizen)",
      owner: "Ban Cải tiến Chất lượng (QA/Production)",
      createdAt: "2026-11-05",
      updatedAt: "2026-11-05",
      problemStatement: "Tỷ lệ phế phẩm công đoạn sơn phủ bề mặt tăng vọt lên 4.8% trong Quý 3 (vượt ngưỡng cho phép 1.2%), gây chậm tiến độ giao hàng và phát sinh chi phí làm lại 180 triệu VNĐ/tháng.",
      flowLinks: [
        {
          id: "link-1",
          fromTool: "Biểu đồ Xương Cá (6M)",
          toTool: "5 Whys & PDCA",
          content: "Đầu phun số 3 bị mòn lệch chuẩn nhưng chưa có lịch bảo trì phòng ngừa",
          timestamp: "09:15"
        },
        {
          id: "link-2",
          fromTool: "5 Whys",
          toTool: "PDCA (5W1H)",
          content: "Thiết lập chuẩn kiểm tra độ nhớt sơn tự động mỗi đầu ca",
          timestamp: "09:25"
        }
      ],
      fishbone: {
        effect: "Tỷ lệ lỗi bề mặt sơn đạt 4.8% (Mục tiêu < 1.2%)",
        framework: "6M",
        categories: [
          {
            id: "man",
            name: "Man (Con người)",
            icon: "👷",
            color: "#6366f1",
            causes: [
              {
                id: "c-man-1",
                text: "Kỹ thuật viên ca đêm mới tuyển chưa nắm vững thông số áp suất",
                impact: "high",
                isRoot: false,
                subCauses: ["Thiếu bảng hướng dẫn trực quan (One-Point Lesson) tại máy", "Thời gian kèm cặp thực tế chỉ có 2 ngày"]
              },
              {
                id: "c-man-2",
                text: "Thao tác vệ sinh súng phun giữa các mẻ chưa đồng nhất",
                impact: "medium",
                isRoot: false,
                subCauses: ["Không có checklist ký nhận giao ca"]
              }
            ]
          },
          {
            id: "machine",
            name: "Machine (Máy móc / Thiết bị)",
            icon: "⚙️",
            color: "#06b6d4",
            causes: [
              {
                id: "c-mac-1",
                text: "Đầu phun buồng sơn số 3 bị mòn lệch chuẩn sau 1.200 giờ chạy",
                impact: "high",
                isRoot: true,
                subCauses: ["Chưa áp dụng bảo trì dự đoán (Preventive Maintenance)", "Không có đồng hồ cảnh báo chênh áp đầu phun"]
              },
              {
                id: "c-mac-2",
                text: "Bộ lọc khí nén bị đọng hơi ẩm vào ngày mưa",
                impact: "medium",
                isRoot: false,
                subCauses: ["Van xả nước tự động bị kẹt cặn"]
              }
            ]
          },
          {
            id: "material",
            name: "Material (Nguyên vật liệu)",
            icon: "📦",
            color: "#f59e0b",
            causes: [
              {
                id: "c-mat-1",
                text: "Độ nhớt lô sơn mới biến động theo nhiệt độ kho chứa",
                impact: "high",
                isRoot: true,
                subCauses: ["Kho tạm chưa kiểm soát nhiệt độ ổn định 25°C", "Pha dung môi theo kinh nghiệm thay vì cốc đo chuẩn"]
              }
            ]
          },
          {
            id: "method",
            name: "Method (Phương pháp / Quy trình)",
            icon: "📋",
            color: "#10b981",
            causes: [
              {
                id: "c-met-1",
                text: "SOP pha sơn chưa quy định thời gian khuấy ổn định tối thiểu",
                impact: "medium",
                isRoot: true,
                subCauses: ["Tài liệu SOP từ năm 2023 chưa cập nhật cho dòng sơn mới"]
              }
            ]
          },
          {
            id: "measurement",
            name: "Measurement (Đo lường / Kiểm tra)",
            icon: "📏",
            color: "#a855f7",
            causes: [
              {
                id: "c-mea-1",
                text: "Kiểm tra ngoại quan cuối chuyền phát hiện lỗi quá muộn",
                impact: "medium",
                isRoot: false,
                subCauses: ["Ánh sáng bàn KCS chỉ đạt 450 Lux (chuẩn cần 800 Lux)"]
              }
            ]
          },
          {
            id: "milieu",
            name: "Milieu (Môi trường làm việc)",
            icon: "🌡️",
            color: "#ec4899",
            causes: [
              {
                id: "c-mil-1",
                text: "Độ ẩm phòng sơn vượt 78% vào ca đêm gây hiện tượng mờ bề mặt",
                impact: "high",
                isRoot: false,
                subCauses: ["Hệ thống hút ẩm chưa tự động kích hoạt theo cảm biến"]
              }
            ]
          }
        ]
      },
      fiveWhys: [
        {
          id: "why-chain-1",
          title: "Nhánh 1: Lỗi hạt sần & dày mỏng không đều ở buồng sơn số 3",
          symptom: "Bề mặt sản phẩm ở chuyền số 3 bị nổi hạt và độ dày màng sơn lệch ±35%.",
          whys: [
            "Tại sao màng sơn lệch ±35%? → Vì tia phun từ súng tự động số 3 bị xòe lệch góc.",
            "Tại sao tia phun bị xòe lệch góc? → Vì lỗ béc phun bằng hợp kim đã bị mòn rộng sau 1.200 giờ hoạt động.",
            "Tại sao béc phun mòn nhưng không được thay kịp thời? → Vì chỉ thay khi phát hiện hàng lỗi, chưa có lịch thay định kỳ theo số giờ máy chạy.",
            "Tại sao chưa có lịch thay định kỳ theo giờ máy? → Vì danh mục Bảo trì phòng ngừa (PM) chỉ theo dõi motor chính, bỏ sót linh kiện tiêu hao.",
            "Tại sao danh mục PM bỏ sót linh kiện tiêu hao? → Vì khi nghiệm thu máy mới chưa thiết lập ma trận tuổi thọ linh kiện chuẩn (Standard Part Matrix)."
          ],
          rootCause: "Thiếu chuẩn quản lý tuổi thọ linh kiện tiêu hao (béc phun) trong quy trình Bảo trì phòng ngừa (TPM/PM).",
          countermeasure: "Thiết lập bộ đếm giờ tự động trên PLC cảnh báo thay béc phun ở mốc 800 giờ & bổ sung vào checklist PM tuần."
        },
        {
          id: "why-chain-2",
          title: "Nhánh 2: Hiện tượng chảy sơn (Sagging) đầu mỗi ca sản xuất",
          symptom: "30 sản phẩm đầu tiên mỗi ca thường bị chảy sơn ở góc cạnh.",
          whys: [
            "Tại sao 30 sản phẩm đầu ca bị chảy sơn? → Vì độ nhớt hỗn hợp sơn lúc bắt đầu phun quá loãng (14 giây thay vì chuẩn 18±1 giây).",
            "Tại sao độ nhớt sơn quá loãng? → Vì công nhân châm thêm dung môi theo cảm tính khi thấy sơn đặc buổi sáng.",
            "Tại sao công nhân pha theo cảm tính? → Vì tại khu vực pha chế chỉ có 1 cốc đo Ford Cup số 4 bị hỏng vạch chia và chưa có bảng quy đổi theo nhiệt độ môi trường.",
            "Tại sao chưa có bảng quy đổi và dụng cụ đo chuẩn? → Vì quy trình chuẩn (SOP) chỉ ghi tỷ lệ pha cố định mà không tính đến biến thiên nhiệt độ 18°C - 34°C."
          ],
          rootCause: "SOP pha chế thiếu bảng hiệu chỉnh tỷ lệ dung môi theo nhiệt độ thực tế và thiếu kiểm soát dụng cụ đo độ nhớt đầu ca.",
          countermeasure: "Trang bị nhớt kế điện tử + Bảng tra cứu nhiệt độ-độ nhớt dán ngay tại bồn pha + Bắt buộc ghi thông số vào thẻ Batch Card trước khi bấm máy."
        }
      ],
      pdca: {
        plan: {
          objective: "Giảm tỷ lệ lỗi bề mặt sơn từ 4.8% xuống dưới 1.0% trong vòng 6 tuần; tiết kiệm 150 triệu VNĐ/tháng chi phí phế phẩm.",
          targetDate: "2026-12-20",
          owner: "Nguyễn Minh Huy (Trưởng nhóm Cải tiến)",
          kpiBaseline: "4.8% lỗi bề mặt (Năng suất đạt chuẩn lần đầu FPY = 95.2%)",
          kpiTarget: "≤ 1.0% lỗi bề mặt (Năng suất đạt chuẩn lần đầu FPY ≥ 99.0%)"
        },
        doActions: [
          {
            id: "act-1",
            what: "Lập trình bộ đếm giờ PLC cảnh báo thay béc phun tại mốc 800h & thay mới loạt béc buồng số 3",
            why: "Loại bỏ nguyên nhân gốc tia phun lệch góc do mòn linh kiện",
            who: "Trần Quốc Bảo (Bảo trì)",
            where: "Chuyền sơn tự động #3",
            when: "2026-11-12",
            how: "Cài đặt counter trên màn hình HMI + dự trữ tồn kho tối thiểu 6 béc chuẩn",
            status: "done",
            progress: 100
          },
          {
            id: "act-2",
            what: "Ban hành Bảng tra nhiệt độ - độ nhớt & trang bị cốc đo Ford Cup chuẩn + nhiệt ẩm kế tự ghi",
            why: "Kiểm soát độ nhớt sơn ổn định ở 18 ± 0.5 giây trước mọi mẻ phun",
            who: "Lê Thu Hà (Kỹ thuật công nghệ)",
            where: "Phòng pha chế sơn",
            when: "2026-11-18",
            how: "Thử nghiệm 3 mức nhiệt độ (20°C, 26°C, 32°C), in bảng nhựa chống hóa chất treo tại bồn",
            status: "in_progress",
            progress: 75
          },
          {
            id: "act-3",
            what: "Đào tạo One-Point Lesson (OPL) 15 phút cho toàn bộ KTV 3 ca & nâng cấp đèn KCS lên 900 Lux",
            why: "Đảm bảo 100% nhân sự tuân thủ thao tác mới và phát hiện lỗi tức thì",
            who: "Phạm Văn Hùng (QA)",
            where: "Xưởng hoàn thiện",
            when: "2026-11-25",
            how: "Huấn luyện trực tiếp trên chuyền + kiểm tra thực hành 5 bước đầu ca",
            status: "in_progress",
            progress: 50
          },
          {
            id: "act-4",
            what: "Tích hợp rơ-le tự động bật máy hút ẩm công nghiệp khi độ ẩm phòng sơn > 68%",
            why: "Ngăn ngừa lỗi mờ màng sơn vào ca đêm và ngày mưa",
            who: "Đặng Hoàng Nam (Cơ điện)",
            where: "Buồng sơn kín",
            when: "2026-12-02",
            how: "Đấu nối cảm biến ẩm RS485 vào tủ điều khiển trung tâm",
            status: "todo",
            progress: 15
          }
        ],
        check: {
          summary: "Sau 3 tuần triển khai 2 hạng mục đầu tiên (thay béc phun theo giờ PLC & chuẩn hóa đo độ nhớt đầu ca), tỷ lệ lỗi trung bình đã giảm từ 4.8% xuống còn 1.35%.",
          metrics: [
            { id: "m-1", name: "Tỷ lệ lỗi bề mặt tổng thể (%)", before: 4.8, after: 1.35, target: 1.0, unit: "%" },
            { id: "m-2", name: "Lỗi hạt sần & lệch độ dày (%)", before: 2.6, after: 0.4, target: 0.4, unit: "%" },
            { id: "m-3", name: "Lỗi chảy sơn đầu ca (%)", before: 1.5, after: 0.35, target: 0.3, unit: "%" },
            { id: "m-4", name: "Chi phí làm lại hàng tháng (Triệu VNĐ)", before: 180, after: 48, target: 35, unit: "Tr" }
          ]
        },
        act: {
          standardization: "Cập nhật chính thức vào tiêu chuẩn SOP-PNT-04 (Phiên bản 3.0) và Danh mục Bảo trì tự quản (AM Checklist).",
          expansion: "Nhân rộng mô hình kiểm soát béc phun & độ nhớt tự động sang Chuyền sơn số 1 và Chuyền sơn tĩnh điện từ tháng 12/2026.",
          nextCycle: "Khởi động vòng PDCA tiếp theo: Tối ưu hóa lượng sơn tiêu hao trên mỗi đơn vị sản phẩm (-12%).",
          lessons: [
            "Quản lý linh kiện tiêu hao theo giờ chạy thực tế hiệu quả hơn gấp 4 lần so với kiểm tra cảm quan.",
            "Bảng hướng dẫn trực quan 1 trang (OPL) có hình ảnh đúng/sai giúp công nhân ca đêm áp dụng ngay không cần đọc tài liệu dài."
          ]
        }
      },
      priorityMatrix: {
        mode: "impact-effort",
        items: [
          { id: "pm-1", text: "Cài đặt cảnh báo giờ thay béc phun trên PLC & thay béc buồng #3", impact: 9, effort: 3, category: "quick-win" },
          { id: "pm-2", text: "Chuẩn hóa cốc đo độ nhớt & bảng tra nhiệt độ tại phòng pha sơn", impact: 9, effort: 2, category: "quick-win" },
          { id: "pm-3", text: "Tự động hóa hệ thống kiểm soát độ ẩm buồng sơn theo cảm biến", impact: 8, effort: 7, category: "major" },
          { id: "pm-4", text: "Nâng cấp hệ thống đèn LED bàn kiểm tra KCS lên 900 Lux", impact: 6, effort: 3, category: "fill-in" },
          { id: "pm-5", text: "Đầu tư robot phun sơn thế hệ mới thay toàn bộ chuyền cũ", impact: 9, effort: 10, category: "thankless" }
        ]
      },
      swot: {
        strengths: [
          "Đội ngũ kỹ thuật bảo trì nắm vững lập trình PLC nội bộ, không phụ thuộc hãng ngoài.",
          "Hệ thống dữ liệu KCS đã ghi nhận chi tiết mã lỗi theo từng khung giờ.",
          "Ban Giám đốc ủng hộ ngân sách cải tiến nhanh (Kaizen dưới 50 triệu duyệt trong 24h)."
        ],
        weaknesses: [
          "Tài liệu SOP hiện tại nhiều chữ, thiếu hình ảnh trực quan cho công nhân mới.",
          "Kho bảo quản nguyên liệu sơn chưa có điều hòa nhiệt độ tự động.",
          "Tỷ lệ biến động nhân sự ca đêm còn cao (15%/quý)."
        ],
        opportunities: [
          "Khách hàng Nhật Bản sẵn sàng tăng 35% sản lượng đặt hàng nếu tỷ lệ lỗi < 1%.",
          "Nhà cung cấp sơn hỗ trợ miễn phí thiết bị đo độ nhớt điện tử và đào tạo kỹ thuật.",
          "Áp dụng IoT chi phí thấp để giám sát nhiệt ẩm toàn nhà máy."
        ],
        threats: [
          "Mùa mưa kéo dài làm độ ẩm không khí luôn trên 80%.",
          "Giá nguyên vật liệu sơn tăng 8% khiến chi phí phế phẩm càng ảnh hưởng nặng tới biên lợi nhuận.",
          "Đối thủ cạnh tranh vừa đạt chứng nhận chất lượng IATF 16949."
        ],
        tows: {
          so: [
            "Tận dụng đội ngũ PLC nội bộ + hỗ trợ kỹ thuật từ nhà cung cấp sơn để chuẩn hóa tự động khâu pha chế & phun sơn, đón đơn hàng tăng 35% từ khách Nhật."
          ],
          wo: [
            "Nhờ chuyên gia nhà cung cấp sơn phối hợp thiết kế bộ tài liệu OPL bằng hình ảnh trực quan để đào tạo nhanh công nhân ca đêm."
          ],
          st: [
            "Dùng năng lực tự động hóa PLC nội bộ để lắp cảm biến & điều khiển máy hút ẩm tự động, triệt tiêu rủi ro thời tiết mùa mưa."
          ],
          wt: [
            "Thiết lập chốt kiểm soát chất lượng đầu ca nghiêm ngặt để tránh phát sinh phế phẩm hàng loạt khi nguyên liệu tăng giá."
          ]
        }
      },
      mindmap: {
        layout: "radial",
        root: {
          id: "mm-root",
          text: "Chiến dịch Zero Defect - Sơn Bề Mặt",
          color: "#6366f1",
          children: [
            {
              id: "mm-1",
              text: "1. Chuẩn hóa Thiết bị (TPM)",
              color: "#06b6d4",
              children: [
                { id: "mm-1-1", text: "Bộ đếm 800h thay béc phun", children: [] },
                { id: "mm-1-2", text: "Van xả nước khí nén tự động", children: [] },
                { id: "mm-1-3", text: "Cảm biến độ ẩm liên động máy hút ẩm", children: [] }
              ]
            },
            {
              id: "mm-2",
              text: "2. Kiểm soát Nguyên liệu",
              color: "#f59e0b",
              children: [
                { id: "mm-2-1", text: "Bảng tra Nhiệt độ - Độ nhớt", children: [] },
                { id: "mm-2-2", text: "Cốc đo Ford Cup #4 chuẩn", children: [] },
                { id: "mm-2-3", text: "Khuấy ổn định tối thiểu 10 phút", children: [] }
              ]
            },
            {
              id: "mm-3",
              text: "3. Nâng cao Kỹ năng (People)",
              color: "#10b981",
              children: [
                { id: "mm-3-1", text: "Tài liệu OPL 1 trang bằng hình ảnh", children: [] },
                { id: "mm-3-2", text: "Checklist giao ca 5 phút", children: [] }
              ]
            },
            {
              id: "mm-4",
              text: "4. Đo lường & Phản hồi nhanh",
              color: "#ec4899",
              children: [
                { id: "mm-4-1", text: "Đèn kiểm tra 900 Lux", children: [] },
                { id: "mm-4-2", text: "Cảnh báo Andon khi có 3 lỗi liên tiếp", children: [] }
              ]
            }
          ]
        }
      },
      sixHats: {
        topic: "Đánh giá phương án tự động hóa kiểm soát buồng sơn & chuẩn hóa thao tác đầu ca",
        hats: {
          white: [
            "Tỷ lệ lỗi hiện tại là 4.8% (buồng số 3 chiếm 62% tổng số lỗi).",
            "Chi phí làm lại trung bình 180 triệu VNĐ/tháng; ngân sách cải tiến đề xuất là 32 triệu VNĐ.",
            "Thời gian hoàn vốn (ROI) ước tính chỉ khoảng 6 ngày sản xuất."
          ],
          red: [
            "Công nhân ca đêm ban đầu lo ngại thủ tục đo độ nhớt làm mất thêm thời gian chuẩn bị.",
            "Tổ trưởng sản xuất rất hào hứng vì không còn bị áp lực giải trình hàng lỗi mỗi sáng."
          ],
          black: [
            "Nếu bảng tra độ nhớt quá phức tạp, công nhân có thể điền số đối phó vào phiếu.",
            "Cảm biến độ ẩm trong môi trường hơi dung môi sơn có thể bị bám bẩn sai lệch sau 3 tháng."
          ],
          yellow: [
            "Giảm ngay 70-80% lỗi bề mặt chỉ với các cải tiến chi phí thấp (Low-cost Automation).",
            "Tạo tiền đề vững chắc để vượt qua kỳ đánh giá audit của khách hàng Nhật Bản vào tháng tới."
          ],
          green: [
            "Dán mã màu trực tiếp lên thước đo nhiệt độ (Xanh/Vàng/Đỏ) tương ứng với cốc đong dung môi đã định lượng sẵn để công nhân không cần tính toán!",
            "Thiết kế nắp chắn bụi thông minh đóng mở tự động cho cảm biến độ ẩm."
          ],
          blue: [
            "Ưu tiên số 1: Triển khai ngay bộ cốc đong dung môi theo mã màu + Thay béc phun theo bộ đếm PLC trong tuần này.",
            "Theo dõi dữ liệu lỗi theo ca lúc 8h30 sáng hàng ngày tại bảng quản lý trực quan."
          ]
        }
      },
      a3Report: {
        background: "Trong Quý 3/2026, tỷ lệ lỗi bề mặt tại xưởng sơn tăng từ 1.4% lên 4.8%, làm phát sinh 180 triệu VNĐ/tháng chi phí sửa hàng và ảnh hưởng uy tín giao hàng cho đối tác chiến lược.",
        currentCondition: "• Chuyền sơn #3 chiếm 62% tổng lỗi (chủ yếu là lỗi hạt sần và lệch độ dày màng sơn).\n• 30 sản phẩm đầu mỗi ca chiếm 31% tổng lỗi (chủ yếu là chảy sơn góc cạnh).\n• Chưa có tiêu chuẩn thay béc phun theo giờ máy chạy và chưa hiệu chỉnh độ nhớt theo nhiệt độ.",
        goal: "• Giảm tỷ lệ lỗi bề mặt từ 4.8% xuống ≤ 1.0% trước ngày 20/12/2026.\n• Nâng tỷ lệ đạt chuẩn ngay lần đầu (FPY) từ 95.2% lên ≥ 99.0%.\n• Tiết kiệm tối thiểu 145 triệu VNĐ/tháng.",
        rootCauseSummary: "1. [Machine] Thiếu lịch thay thế định kỳ béc phun theo giờ hoạt động trên hệ thống PM (béc chạy 1.200h vượt ngưỡng chuẩn 800h).\n2. [Method/Material] SOP pha chế không có bảng hiệu chỉnh dung môi theo nhiệt độ thực tế; công nhân pha theo cảm tính đầu ca.\n3. [Milieu] Độ ẩm ca đêm vượt 78% nhưng máy hút ẩm chưa tự động kích hoạt.",
        countermeasures: "1. Lập trình bộ đếm 800h trên PLC cảnh báo thay béc phun tự động (Hoàn thành 100%).\n2. Thiết kế Bảng tra nhiệt độ - độ nhớt + Cốc đong dung môi theo mã màu + Đo Ford Cup đầu ca (Đạt 75%).\n3. Đào tạo OPL 1 trang bằng hình ảnh cho 3 ca & nâng sáng bàn KCS lên 900 Lux (Đạt 50%).\n4. Đấu nối cảm biến độ ẩm tự động kích hoạt hệ thống hút ẩm khi > 68% (Đang triển khai).",
        checkResults: "Sau 3 tuần áp dụng đối sách 1 & 2: Tỷ lệ lỗi toàn xưởng giảm mạnh từ 4.8% xuống 1.35% (-72% lượng phế phẩm). Chi phí làm lại giảm từ 180 triệu xuống 48 triệu VNĐ/tháng.",
        followUp: "• Chuẩn hóa vào SOP-PNT-04 rev3.0 và lịch Bảo trì tự quản (AM).\n• Nhân rộng sang Chuyền sơn #1 và Chuyền sơn tĩnh điện trong tháng 12/2026."
      }
    },
    {
      id: "proj-biz-growth",
      name: "🚀 Tối ưu tỷ lệ chuyển đổi khách hàng B2B từ 3.2% lên 8.5%",
      domain: "Kinh doanh, Marketing & Chăm sóc Khách hàng",
      owner: "Khối Tăng trưởng (Sales & Marketing)",
      createdAt: "2026-11-05",
      updatedAt: "2026-11-05",
      problemStatement: "Lượng khách hàng tiềm năng (Leads) tăng 40% nhưng tỷ lệ chốt hợp đồng (Conversion Rate) giảm từ 6.0% xuống 3.2%, thời gian phản hồi báo giá mất trung bình 28 giờ.",
      flowLinks: [],
      fishbone: {
        effect: "Tỷ lệ chuyển đổi Lead B2B giảm còn 3.2%",
        framework: "4P",
        categories: [
          {
            id: "product",
            name: "Product (Sản phẩm / Giải pháp)",
            icon: "💎",
            color: "#6366f1",
            causes: [
              {
                id: "c-p1",
                text: "Bản Demo dùng thử chưa cá nhân hóa theo ngành nghề của khách",
                impact: "high",
                isRoot: true,
                subCauses: ["Chỉ có 1 kịch bản demo chung cho mọi lĩnh vực"]
              }
            ]
          },
          {
            id: "price",
            name: "Price (Giá cả / Chính sách giá)",
            icon: "💰",
            color: "#f59e0b",
            causes: [
              {
                id: "c-p2",
                text: "Bảng giá gói Doanh nghiệp phức tạp, thời gian duyệt chiết khấu lâu (28 giờ)",
                impact: "high",
                isRoot: true,
                subCauses: ["Sales phải chờ duyệt qua 3 cấp quản lý mới gửi được báo giá"]
              }
            ]
          },
          {
            id: "place",
            name: "Place (Kênh phân phối / Điểm chạm)",
            icon: "🏪",
            color: "#10b981",
            causes: [
              {
                id: "c-p3",
                text: "Khách để lại thông tin ngoài giờ hành chính bị phản hồi trễ sang chiều hôm sau",
                impact: "medium",
                isRoot: false,
                subCauses: ["Chưa tự động phân bổ Lead trên CRM kèm thông báo tức thời"]
              }
            ]
          },
          {
            id: "promotion",
            name: "Promotion (Truyền thông / Tiếp thị)",
            icon: "📣",
            color: "#ec4899",
            causes: [
              {
                id: "c-p4",
                text: "Chiến dịch quảng cáo thu hút nhiều sinh viên/cá nhân thay vì quản lý doanh nghiệp",
                impact: "high",
                isRoot: true,
                subCauses: ["Form đăng ký thiếu câu hỏi sàng lọc quy mô công ty"]
              }
            ]
          }
        ]
      },
      fiveWhys: [
        {
          id: "why-biz-1",
          title: "Nhánh 1: Thời gian gửi báo giá cho khách mất tới 28 giờ",
          symptom: "Khách hàng B2B sau buổi tư vấn phải chờ trung bình 28 giờ mới nhận được báo giá chính thức.",
          whys: [
            "Tại sao mất 28 giờ mới gửi được báo giá? → Vì chuyên viên Sales phải chờ Giám đốc Kinh doanh phê duyệt mức chiết khấu.",
            "Tại sao mọi báo giá đều phải chờ Giám đốc phê duyệt? → Vì chưa có khung phân quyền chiết khấu tự động theo quy mô hợp đồng.",
            "Tại sao chưa có khung phân quyền chiết khấu? → Vì bảng tính giá hiện làm thủ công trên file Excel rời rạc, sợ Sales tính sai biên lợi nhuận."
          ],
          rootCause: "Thiếu công cụ tạo báo giá tự động (CPQ) tích hợp sẵn khung chiết khấu phân quyền.",
          countermeasure: "Xây dựng mẫu Báo giá tự động 5 phút trên CRM với khung chiết khấu chuẩn dưới 15% Sales được chủ động gửi ngay."
        }
      ],
      pdca: {
        plan: {
          objective: "Nâng tỷ lệ chuyển đổi Lead B2B từ 3.2% lên 8.5% và rút ngắn thời gian gửi báo giá xuống dưới 30 phút.",
          targetDate: "2026-12-30",
          owner: "Trần Thanh Tùng (Giám đốc Tăng trưởng)",
          kpiBaseline: "Tỷ lệ chốt 3.2% | Thời gian phản hồi báo giá: 28 giờ",
          kpiTarget: "Tỷ lệ chốt ≥ 8.5% | Thời gian phản hồi báo giá: < 0.5 giờ"
        },
        doActions: [
          {
            id: "act-b1",
            what: "Thiết lập bộ 4 kịch bản Demo chuyên biệt theo ngành (Sản xuất, Bán lẻ, Dịch vụ, Công nghệ)",
            why: "Tăng tính thuyết phục ngay trong 15 phút đầu buổi hẹn",
            who: "Nhóm Giải pháp (Pre-sales)",
            where: "Hệ thống Demo Cloud",
            when: "2026-11-20",
            how: "Chuẩn bị sẵn dữ liệu mẫu thực tế cho từng ngành",
            status: "done",
            progress: 100
          },
          {
            id: "act-b2",
            what: "Áp dụng trình tạo báo giá nhanh (Instant Quote) & phân quyền chiết khấu ≤ 15% cho Sales",
            why: "Giảm thời gian chờ báo giá từ 28 giờ xuống 15 phút",
            who: "Bộ phận Vận hành Sales (RevOps)",
            where: "CRM",
            when: "2026-11-25",
            how: "Tích hợp biểu mẫu tự động khóa biên lợi nhuận tối thiểu",
            status: "in_progress",
            progress: 80
          }
        ],
        check: {
          summary: "Thử nghiệm tại Nhóm Sales 1 trong 2 tuần: Thời gian gửi báo giá giảm còn 18 phút, tỷ lệ chuyển đổi tăng lên 7.4%.",
          metrics: [
            { id: "mb-1", name: "Tỷ lệ chuyển đổi Lead sang Hợp đồng (%)", before: 3.2, after: 7.4, target: 8.5, unit: "%" },
            { id: "mb-2", name: "Thời gian trung bình gửi báo giá (Giờ)", before: 28, after: 0.3, target: 0.5, unit: "h" }
          ]
        },
        act: {
          standardization: "Áp dụng quy chuẩn SLA 15 phút phản hồi Lead và mẫu báo giá tự động cho toàn bộ 4 đội Sales.",
          expansion: "Tích hợp thêm chuỗi chăm sóc tự động qua Zalo/Email kèm Case Study cùng ngành.",
          nextCycle: "Tối ưu tỷ lệ gia hạn hợp đồng năm thứ 2 (Retention Rate > 92%).",
          lessons: ["Tốc độ phản hồi trong 15 phút đầu tiên sau khi khách quan tâm quyết định 60% khả năng chốt đơn."]
        }
      },
      priorityMatrix: {
        mode: "eisenhower",
        items: [
          { id: "pmb-1", text: "Phân quyền khung chiết khấu ≤ 15% & mẫu báo giá 5 phút", impact: 9, effort: 2, category: "quick-win" },
          { id: "pmb-2", text: "Thêm câu hỏi sàng lọc quy mô doanh nghiệp trên Form đăng ký", impact: 8, effort: 2, category: "quick-win" },
          { id: "pmb-3", text: "Xây dựng 4 bộ Demo chuyên sâu theo ngành dọc", impact: 9, effort: 6, category: "major" }
        ]
      },
      swot: {
        strengths: ["Sản phẩm ổn định, điểm hài lòng khách hàng cũ đạt 4.8/5", "Đội ngũ tư vấn nhiệt tình, am hiểu nghiệp vụ"],
        weaknesses: ["Quy trình duyệt báo giá nhiều tầng nấc", "Chưa có bộ Case Study phân loại theo từng ngành"],
        opportunities: ["Nhu cầu chuyển đổi số của khối doanh nghiệp SME tăng mạnh cuối năm"],
        threats: ["Đối thủ tung gói dùng thử miễn phí 60 ngày không giới hạn"],
        tows: {
          so: ["Đẩy mạnh chiến dịch giới thiệu từ khách hàng cũ (Referral) kết hợp gói triển khai nhanh 7 ngày."],
          wo: ["Chuẩn hóa thư viện Case Study theo ngành và rút gọn quy trình báo giá xuống 15 phút."],
          st: ["Nhấn mạnh giá trị đồng hành tư vấn thực chiến mà gói miễn phí của đối thủ không có."],
          wt: ["Tập trung nguồn lực vào phân khúc khách hàng cần giải pháp may đo chuyên sâu."]
        }
      },
      mindmap: {
        layout: "radial",
        root: {
          id: "mm-b-root",
          text: "Tăng tốc Chuyển đổi B2B (8.5%)",
          color: "#6366f1",
          children: [
            {
              id: "mm-b1",
              text: "Chất lượng Lead đầu vào",
              color: "#10b981",
              children: [
                { id: "mm-b1-1", text: "Form sàng lọc quy mô > 20 nhân sự", children: [] },
                { id: "mm-b1-2", text: "Chấm điểm Lead tự động (Lead Scoring)", children: [] }
              ]
            },
            {
              id: "mm-b2",
              text: "Trải nghiệm Tư vấn & Báo giá",
              color: "#f59e0b",
              children: [
                { id: "mm-b2-1", text: "Demo cá nhân hóa theo ngành", children: [] },
                { id: "mm-b2-2", text: "Báo giá tự động trong 15 phút", children: [] }
              ]
            }
          ]
        }
      },
      sixHats: {
        topic: "Trao quyền tự quyết chiết khấu tới 15% cho chuyên viên kinh doanh để tăng tốc chốt đơn",
        hats: {
          white: ["82% các hợp đồng thành công năm qua có mức chiết khấu nằm trong khoảng 5% - 12%."],
          red: ["Sales cảm thấy được tin tưởng và có động lực chốt nóng ngay trong cuộc họp với khách."],
          black: ["Nguy cơ một số Sales lạm dụng mức chiết khấu tối đa 15% ngay cả khi khách chưa đàm phán."],
          yellow: ["Rút ngắn 95% thời gian chờ đợi, tạo ấn tượng chuyên nghiệp vượt trội so với đối thủ."],
          green: ["Gắn cơ chế thưởng hoa hồng cao hơn nếu Sales chốt được đơn ở mức chiết khấu thấp (< 5%)!"],
          blue: ["Thống nhất áp dụng khung phân quyền 15% kèm công thức thưởng bảo vệ biên lợi nhuận từ tuần tới."]
        }
      },
      a3Report: {
        background: "Số lượng Lead tăng 40% nhưng tỷ lệ chuyển đổi giảm còn 3.2% do độ trễ trong khâu demo và phê duyệt báo giá.",
        currentCondition: "Thời gian trung bình gửi báo giá mất 28 giờ; kịch bản demo chung chung chưa chạm đúng nỗi đau từng ngành.",
        goal: "Đạt tỷ lệ chuyển đổi ≥ 8.5% và gửi báo giá trong vòng 30 phút.",
        rootCauseSummary: "1. Quy trình duyệt giá thủ công qua 3 cấp.\n2. Demo chưa cá nhân hóa theo ngành.\n3. Form thu thập Lead thiếu bộ lọc quy mô doanh nghiệp.",
        countermeasures: "1. Ban hành công cụ báo giá nhanh & phân quyền chiết khấu 15%.\n2. Xây dựng 4 bộ Demo mẫu theo ngành.\n3. Tối ưu Form đăng ký có chấm điểm Lead tự động.",
        checkResults: "Tỷ lệ chốt thử nghiệm đạt 7.4%, thời gian gửi báo giá rút xuống 18 phút.",
        followUp: "Triển khai toàn bộ các đội kinh doanh và tích hợp tự động vào CRM."
      }
    }
  ],

  // Smart Knowledge Base for AI Thinking Coach
  aiCoachKnowledge: {
    domains: [
      {
        id: "manufacturing",
        name: "Sản xuất & Kỹ thuật (6M / Lean)",
        keywords: ["lỗi", "sản xuất", "máy", "hỏng", "chậm", "phế phẩm", "chất lượng", "nhà máy", "công đoạn", "sơn", "lắp ráp", "hao hụt", "an toàn"],
        fishboneSuggestions: {
          man: [
            "Nhân viên mới chưa được đào tạo thực hành chuẩn hóa theo OPL (One-Point Lesson)",
            "Mệt mỏi, giảm tập trung vào cuối ca hoặc ca đêm do bố trí công thái học chưa tối ưu",
            "Thao tác giữa các ca/tổ chưa đồng nhất do thiếu kiểm tra chéo"
          ],
          machine: [
            "Linh kiện tiêu hao bị mòn/lệch chuẩn nhưng chưa có lịch bảo trì dự đoán (PM)",
            "Thông số áp suất / nhiệt độ / tốc độ máy dao động không có cảnh báo tự động",
            "Đồ gá (Jig) bị rơ lỏng sau thời gian dài vận hành"
          ],
          material: [
            "Độ đồng đều giữa các lô nguyên vật liệu đầu vào biến thiên vượt dung sai",
            "Điều kiện bảo quản tại kho tạm (nhiệt độ, độ ẩm) làm thay đổi tính chất vật liệu",
            "Bao bì hoặc ký hiệu nguyên liệu dễ gây nhầm lẫn khi cấp phát lên chuyền"
          ],
          method: [
            "Tài liệu SOP dài dòng, thiếu hình ảnh tiêu chuẩn Đúng/Sai trực quan tại chỗ",
            "Chưa có cơ chế chống sai lỗi (Poka-Yoke) ở bước thao tác quan trọng",
            "Thứ tự thao tác chưa tối ưu gây lãng phí di chuyển và chờ đợi"
          ],
          measurement: [
            "Dụng cụ đo chưa được hiệu chuẩn định kỳ hoặc độ phân giải không đủ nhạy",
            "Kiểm tra chất lượng chỉ thực hiện ở cuối chuyền thay vì kiểm soát tại nguồn",
            "Tiêu chí đánh giá ngoại quan còn phụ thuộc cảm tính, thiếu bảng mẫu giới hạn (Limit Sample)"
          ],
          milieu: [
            "Nhiệt độ / Độ ẩm / Bụi bẩn tại khu vực làm việc vượt ngưỡng tiêu chuẩn kỹ thuật",
            "Độ sáng (Lux) tại vị trí thao tác hoặc kiểm tra không đạt chuẩn",
            "Tiếng ồn cao và không gian chật hẹp gây cản trở giao tiếp giữa các vị trí"
          ]
        }
      },
      {
        id: "business",
        name: "Kinh doanh, Marketing & Dịch vụ (4P / 4S)",
        keywords: ["doanh thu", "khách hàng", "bán hàng", "marketing", "chuyển đổi", "lead", "chi phí", "giá", "khiếu nại", "dịch vụ", "thị phần", "đơn hàng"],
        fishboneSuggestions: {
          product: [
            "Tính năng / Trải nghiệm cốt lõi chưa giải quyết triệt để nỗi đau lớn nhất của phân khúc mục tiêu",
            "Quy trình dùng thử (Onboarding/Demo) phức tạp khiến khách hàng bỏ cuộc sớm",
            "Thiếu gói sản phẩm linh hoạt để khách hàng dễ dàng bắt đầu với ngân sách nhỏ"
          ],
          price: [
            "Cấu trúc bảng giá khó hiểu hoặc phát sinh chi phí ẩn gây tâm lý e ngại",
            "Quy trình phê duyệt báo giá và chiết khấu mất quá nhiều thời gian chờ đợi",
            "Chưa làm nổi bật bài toán hoàn vốn (ROI) so với chi phí khách hàng bỏ ra"
          ],
          place: [
            "Tốc độ phản hồi khách hàng ở các kênh trực tuyến ngoài giờ hành chính còn chậm",
            "Trải nghiệm giữa kênh Online và Offline chưa đồng bộ dữ liệu lịch sử khách hàng",
            "Thiếu sự hiện diện tại các nền tảng/cộng đồng nơi khách hàng mục tiêu thường tra cứu"
          ],
          promotion: [
            "Thông điệp quảng cáo thu hút lượng truy cập lớn nhưng sai tệp khách hàng có nhu cầu thực",
            "Thiếu bằng chứng xã hội (Case Study thực tế, số liệu thành công theo ngành)",
            "Chưa có kịch bản nuôi dưỡng (Remarketing / Follow-up) tự động cho khách chưa mua ngay"
          ]
        }
      },
      {
        id: "software",
        name: "Công nghệ, Phần mềm & Vận hành (IT / Agile)",
        keywords: ["phần mềm", "code", "bug", "server", "hệ thống", "chậm", "treo", "app", "web", "dự án", "sprint", "deploy", "tải"],
        fishboneSuggestions: {
          man: [
            "Kiến thức về nghiệp vụ/module tập trung vào 1 cá nhân (Key-person dependency)",
            "Lập trình viên phải chuyển ngữ cảnh (Context switching) giữa quá nhiều task cùng lúc"
          ],
          machine: [
            "Cấu hình hạ tầng / Database chưa tối ưu chỉ mục (Index) cho các truy vấn tải cao",
            "Môi trường Staging khác biệt cấu hình so với môi trường Production"
          ],
          material: [
            "Tài liệu yêu cầu (PRD/User Story) thiếu kịch bản biên (Edge cases) ngay từ đầu",
            "Dữ liệu từ API bên thứ ba trả về không đồng nhất hoặc trễ hạn"
          ],
          method: [
            "Quy trình Code Review chưa có checklist kiểm tra hiệu năng và bảo mật tự động",
            "Thiếu bộ kiểm thử tự động (Automated Regression Test) cho các luồng cốt lõi"
          ],
          measurement: [
            "Hệ thống giám sát (Monitoring/Alerting) chưa cảnh báo sớm khi thời gian phản hồi tăng",
            "Chưa đo lường chi tiết tỷ lệ lỗi phát sinh theo từng bản phát hành"
          ],
          milieu: [
            "Áp lực tiến độ gấp khiến đội ngũ bỏ qua bước重构 (Refactoring) nợ kỹ thuật",
            "Giao tiếp giữa đội Sản phẩm (Product) và Kỹ thuật (Dev/QA) còn độ trễ"
          ]
        }
      }
    ],
    fiveWhysPrompts: [
      "Hỏi tầng 1 (Hiện tượng → Cơ chế trực tiếp): Yếu tố vật lý/quy trình nào vừa trực tiếp gây ra hiện tượng này?",
      "Hỏi tầng 2 (Cơ chế → Điều kiện phát sinh): Tại sao sự sai lệch đó lại xảy ra mà không được ngăn chặn tự động?",
      "Hỏi tầng 3 (Điều kiện → Lỗ hổng kiểm soát): Tại sao công cụ kiểm tra hoặc quy trình cảnh báo hiện tại không phát hiện sớm?",
      "Hỏi tầng 4 (Lỗ hổng → Hệ thống/Tiêu chuẩn): Quy định, tiêu chuẩn SOP hay chương trình đào tạo nào đang bị thiếu hoặc lỗi thời?",
      "Hỏi tầng 5 (Gốc rễ quản trị): Làm thế nào để thiết kế lại hệ thống sao cho lỗi này KHÔNG THỂ lặp lại ngay cả khi thay đổi nhân sự?"
    ],
    pdcaTemplates: [
      {
        what: "Thiết lập cơ chế chống sai lỗi (Poka-Yoke) & cảnh báo sớm tự động tại công đoạn trọng yếu",
        why: "Chặn đứng nguyên nhân gốc rễ ngay tại nguồn phát sinh thay vì kiểm tra cuối quy trình",
        how: "Cài đặt ngưỡng giới hạn tự động + Dừng chuyền/Cảnh báo tức thì khi vượt chuẩn"
      },
      {
        what: "Biên soạn Hướng dẫn Điểm Đơn (One-Point Lesson - OPL) 1 trang bằng hình ảnh trực quan",
        why: "Chuẩn hóa thao tác cho 100% nhân sự chỉ trong 10 phút đào tạo tại hiện trường",
        how: "Chụp ảnh thực tế đối chiếu Đúng (OK) vs Sai (NG) và dán ngay tại vị trí làm việc"
      },
      {
        what: "Thiết lập bảng theo dõi chỉ số KPI trực quan hàng ngày (Daily Visual Management)",
        why: "Kiểm tra hiệu quả cải tiến (Check) theo thời gian thực và phản ứng ngay khi có lệch chuẩn",
        how: "Họp đứng đầu ca 5 phút (Stand-up Meeting) rà soát biểu đồ xu hướng"
      }
    ]
  }
};

