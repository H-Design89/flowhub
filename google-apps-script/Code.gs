/**
 * ============================================================================
 * FLOW HUB — GOOGLE SHEETS BACKEND & AUTO-SYNC SCRIPT (Code.gs)
 * Solution by H-Design
 * ============================================================================
 * HƯỚNG DẪN CÀI ĐẶT TRONG 1 PHÚT:
 * 1. Mở một file Google Sheet mới (hoặc file có sẵn).
 * 2. Trên thanh menu của Google Sheet, chọn: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa toàn bộ mã mặc định trong khung soạn thảo và dán toàn bộ nội dung file này vào.
 * 4. Nhấn biểu tượng Lưu (Ctrl + S).
 * 5. Nhấn nút "Triển khai" (Deploy) ở góc trên bên phải -> Chọn "Tùy chọn triển khai mới" (New deployment).
 * 6. Ở mục Chọn loại (Select type - biểu tượng bánh răng), chọn "Ứng dụng web" (Web app):
 *    - Thực thi dưới dạng (Execute as): "Tôi" (Me)
 *    - Ai có quyền truy cập (Who has access): "Bất kỳ ai" (Anyone)
 * 7. Nhấn "Triển khai" (Deploy) -> Cấp quyền truy cập (Authorize access) -> Sao chép URL Web App (.../exec).
 * 8. Quay lại phần mềm Flow Hub, bấm vào nút Đám mây "Unsynced" ở góc trên bên phải và dán URL đó vào!
 * ============================================================================
 */

var RAW_SHEET_NAME = "_FlowHub_Data";
var CHUNK_SIZE = 40000; // Chia nhỏ chuỗi JSON để không bao giờ vượt giới hạn 50.000 ký tự/ô của Google Sheet

/**
 * Tạo menu tiện ích trực tiếp trên thanh công cụ của Google Sheet
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("🧠 Flow Hub")
    .addItem("🔄 Khởi tạo các trang tính chuẩn", "setupSheets")
    .addToUi();
}

/**
 * API GET: Phần mềm Flow Hub gọi hàm này đầu tiên khi mở app để ưu tiên tải dữ liệu từ Google Sheet
 */
function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var rawSheet = ss.getSheetByName(RAW_SHEET_NAME);

    if (!rawSheet) {
      return createJsonResponse({ status: "empty", message: "Chưa có dữ liệu trên Google Sheet" });
    }

    var lastRow = rawSheet.getLastRow();
    if (lastRow < 2) {
      return createJsonResponse({ status: "empty", message: "Sheet dữ liệu đang trống" });
    }

    // Ghép các đoạn JSON từ cột A (từ dòng 2 trở đi)
    var values = rawSheet.getRange(2, 1, lastRow - 1, 1).getValues();
    var jsonChunks = [];
    for (var i = 0; i < values.length; i++) {
      if (values[i][0]) {
        jsonChunks.push(String(values[i][0]));
      }
    }

    var fullJson = jsonChunks.join("");
    if (!fullJson) {
      return createJsonResponse({ status: "empty" });
    }

    return ContentService.createTextOutput(fullJson)
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return createJsonResponse({ status: "error", message: String(err) });
  }
}

/**
 * API POST: Phần mềm Flow Hub gọi hàm này để đồng bộ toàn bộ dữ liệu lên Google Sheet
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var body = e && e.postData && e.postData.contents ? e.postData.contents : "";
    if (!body) {
      return createJsonResponse({ status: "error", message: "Empty request body" });
    }

    var data = JSON.parse(body);
    var projects = data.projects || [];
    var nowStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "GMT+7", "yyyy-MM-dd HH:mm:ss");

    // 1. LƯU DỮ LIỆU GỐC VÀO SHEET _FlowHub_Data (chia chunk an toàn)
    var rawSheet = getOrCreateSheet(ss, RAW_SHEET_NAME);
    rawSheet.clear();
    rawSheet.getRange(1, 1, 1, 2).setValues([["JSON_CHUNK", "SYNCED_AT"]]).setFontWeight("bold");

    var chunks = splitStringByLength(body, CHUNK_SIZE);
    var chunkRows = chunks.map(function (c, idx) {
      return [c, idx === 0 ? nowStr : ""];
    });
    if (chunkRows.length > 0) {
      rawSheet.getRange(2, 1, chunkRows.length, 2).setValues(chunkRows);
    }

    // 2. CẬP NHẬT BẢNG 1: TỔNG QUAN DỰ ÁN (1_Tong_Quan_Du_An)
    var projSheet = getOrCreateSheet(ss, "1_Tong_Quan_Du_An");
    projSheet.clear();
    var projRows = [
      ["Mã Dự Án", "Tên Dự Án", "Lĩnh Vực", "Người Phụ Trách", "Vấn Đề Cốt Lõi", "Mục Tiêu PDCA", "KPI Hiện Tại", "KPI Mục Tiêu", "Cập Nhật Lần Cuối"]
    ];

    // 3. CẬP NHẬT BẢNG 2: SƠ ĐỒ TƯ DUY & XƯƠNG CÁ (2_Mindmap_Va_Xuong_Ca)
    var analysisSheet = getOrCreateSheet(ss, "2_Mindmap_Va_Xuong_Ca");
    analysisSheet.clear();
    var analysisRows = [
      ["Dự Án", "Công Cụ", "Nhánh / Nhóm (6M/4P)", "Nội Dung Chi Tiết", "Đánh Dấu Gốc Rễ"]
    ];

    // 4. CẬP NHẬT BẢNG 3: KẾ HOẠCH PDCA & 5W1H (3_Ke_Hoach_PDCA_5W1H)
    var pdcaSheet = getOrCreateSheet(ss, "3_Ke_Hoach_PDCA_5W1H");
    pdcaSheet.clear();
    var pdcaRows = [
      ["Dự Án", "Công Việc (What)", "Mục Đích / Gốc Rễ (Why)", "Phụ Trách (Who)", "Hạn (When)", "Cách Thực Hiện (How)", "Tiến Độ (%)"]
    ];

    projects.forEach(function (p) {
      var plan = (p.pdca && p.pdca.plan) ? p.pdca.plan : {};
      projRows.push([
        p.id || "",
        p.name || "",
        p.domain || "",
        p.owner || "",
        p.problemStatement || "",
        plan.objective || "",
        plan.kpiBaseline || "",
        plan.kpiTarget || "",
        p.updatedAt || nowStr
      ]);

      // Duyệt các nhánh Sơ đồ tư duy (Mindmap)
      if (p.mindmap && p.mindmap.root) {
        flattenMindmapNodes(p.name, p.mindmap.root, "Trung tâm", analysisRows);
      }

      // Duyệt các nhánh Biểu đồ Xương Cá (Fishbone)
      if (p.fishbone && Array.isArray(p.fishbone.categories)) {
        p.fishbone.categories.forEach(function (cat) {
          (cat.causes || []).forEach(function (cause) {
            analysisRows.push([
              p.name || "",
              "Biểu đồ Xương cá (" + (p.fishbone.framework || "6M") + ")",
              cat.name || "",
              cause.text || "",
              cause.isRoot ? "🎯 Nguyên nhân gốc" : "Nguyên nhân phụ"
            ]);
          });
        });
      }

      // Duyệt các chuỗi 5 Whys
      if (Array.isArray(p.fiveWhys)) {
        p.fiveWhys.forEach(function (chain) {
          if (chain.rootCause || chain.countermeasure) {
            analysisRows.push([
              p.name || "",
              "5 Whys",
              chain.title || "",
              "Gốc rễ: " + (chain.rootCause || "") + " | Giải pháp: " + (chain.countermeasure || ""),
              "🎯 Gốc rễ 5 Whys"
            ]);
          }
        });
      }

      // Duyệt bảng hành động PDCA (5W1H)
      if (p.pdca && Array.isArray(p.pdca.doActions)) {
        p.pdca.doActions.forEach(function (act) {
          pdcaRows.push([
            p.name || "",
            act.what || "",
            act.why || "",
            act.who || "",
            act.when || "",
            act.how || "",
            Number(act.progress) || 0
          ]);
        });
      }
    });

    writeAndFormatTable(projSheet, projRows, "#4f46e5");
    writeAndFormatTable(analysisSheet, analysisRows, "#0891b2");
    writeAndFormatTable(pdcaSheet, pdcaRows, "#059669");

    return createJsonResponse({
      status: "ok",
      syncedAt: nowStr,
      projectsCount: projects.length
    });
  } catch (err) {
    return createJsonResponse({ status: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Hàm phụ trợ: Đệ quy lấy danh sách các nút trong Sơ đồ tư duy
 */
function flattenMindmapNodes(projectName, node, parentName, outRows) {
  if (!node) return;
  outRows.push([
    projectName || "",
    "Sơ đồ tư duy (Mindmap)",
    parentName,
    node.text || "",
    ""
  ]);
  var children = node.children || [];
  for (var i = 0; i < children.length; i++) {
    flattenMindmapNodes(projectName, children[i], node.text || "Nhánh", outRows);
  }
}

/**
 * Hàm phụ trợ: Ghi bảng và định dạng tiêu đề đẹp mắt trên Google Sheet
 */
function writeAndFormatTable(sheet, rows, headerColor) {
  if (!rows || rows.length === 0) return;
  var numRows = rows.length;
  var numCols = rows[0].length;
  var range = sheet.getRange(1, 1, numRows, numCols);
  range.setValues(rows);
  range.setVerticalAlignment("middle");
  range.setWrap(true);

  var headerRange = sheet.getRange(1, 1, 1, numCols);
  headerRange.setBackground(headerColor);
  headerRange.setFontColor("#ffffff");
  headerRange.setFontWeight("bold");
  sheet.setFrozenRows(1);
}

function getOrCreateSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function splitStringByLength(str, len) {
  var chunks = [];
  for (var i = 0; i < str.length; i += len) {
    chunks.push(str.substring(i, i + len));
  }
  return chunks;
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function setupSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  getOrCreateSheet(ss, "1_Tong_Quan_Du_An");
  getOrCreateSheet(ss, "2_Mindmap_Va_Xuong_Ca");
  getOrCreateSheet(ss, "3_Ke_Hoach_PDCA_5W1H");
  getOrCreateSheet(ss, RAW_SHEET_NAME);
  SpreadsheetApp.getUi().alert("✅ Đã khởi tạo 4 trang tính chuẩn cho Flow Hub!");
}

