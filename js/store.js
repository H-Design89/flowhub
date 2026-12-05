(function () {
  const STORAGE_KEY = "FLOW_HUB_STATE_V2";
  const CLOUD_URL_KEY = "FLOW_HUB_GSHEET_URL";
  const DEFAULT_CLOUD_URL = "https://script.google.com/macros/s/AKfycbwx1GVQDtUfgdu7iLrcFMkdngPQZq6zaEQGPczw62_1MZeRw-STxcMoL5qby5UQ04yI/exec";

  let syncDebounceTimer = null;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function uid(prefix = "id") {
    return prefix + "-" + Math.random().toString(36).substring(2, 8) + "-" + Date.now().toString(36).slice(-4);
  }

  function getNowTimeStr() {
    const d = new Date();
    return d.toTimeString().slice(0, 5);
  }

  function getTodayDateStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function createBlankProject(name, domain, problemStatement, framework = "6M") {
    const presetCats = window.FLOW_TEMPLATES.fishbonePresets[framework] || window.FLOW_TEMPLATES.fishbonePresets["6M"];
    return {
      id: uid("proj"),
      name: name || "Dự án Tư duy & Giải quyết Vấn đề mới",
      domain: domain || "Đa lĩnh vực",
      owner: "Chủ dự án",
      createdAt: getTodayDateStr(),
      updatedAt: getTodayDateStr(),
      problemStatement: problemStatement || "Mô tả rõ vấn đề hiện tại, mức độ chênh lệch so với mục tiêu và tác động cần giải quyết...",
      flowLinks: [],
      fishbone: {
        effect: name || "Vấn đề cốt lõi cần phân tích",
        framework: framework,
        categories: presetCats.map(c => ({
          id: c.id,
          name: c.name,
          icon: c.icon,
          color: c.color,
          causes: []
        }))
      },
      fiveWhys: [
        {
          id: uid("why"),
          title: "Nhánh điều tra #1",
          symptom: problemStatement || "Hiện tượng/Vấn đề ghi nhận tại hiện trường",
          whys: [
            "Tại sao vấn đề này xảy ra? → ",
            "Tại sao? → ",
            "Tại sao? → "
          ],
          rootCause: "",
          countermeasure: ""
        }
      ],
      pdca: {
        plan: {
          objective: "",
          targetDate: getTodayDateStr(),
          owner: "Chủ dự án",
          kpiBaseline: "",
          kpiTarget: ""
        },
        doActions: [],
        check: {
          summary: "",
          metrics: []
        },
        act: {
          standardization: "",
          expansion: "",
          nextCycle: "",
          lessons: []
        }
      },
      priorityMatrix: {
        mode: "impact-effort",
        items: []
      },
      swot: {
        strengths: [],
        weaknesses: [],
        opportunities: [],
        threats: [],
        tows: { so: [], wo: [], st: [], wt: [] }
      },
      mindmap: {
        layout: "radial",
        root: {
          id: "mm-root",
          text: name || "Chủ đề Trung tâm",
          color: "#4f46e5",
          children: [
            { id: uid("mm"), text: "Nhánh ý tưởng 1", color: "#06b6d4", children: [] },
            { id: uid("mm"), text: "Nhánh ý tưởng 2", color: "#10b981", children: [] },
            { id: uid("mm"), text: "Nhánh ý tưởng 3", color: "#f59e0b", children: [] }
          ]
        }
      },
      sixHats: {
        topic: name || "Chủ đề thảo luận 6 Chiếc mũ tư duy",
        hats: {
          white: [],
          red: [],
          black: [],
          yellow: [],
          green: [],
          blue: []
        }
      },
      a3Report: {
        background: problemStatement || "",
        currentCondition: "",
        goal: "",
        rootCauseSummary: "",
        countermeasures: "",
        checkResults: "",
        followUp: ""
      }
    };
  }

  // Ready-to-copy Google Apps Script for the user's Google Sheet (full version also in google-apps-script/Code.gs)
  const APPS_SCRIPT_TEMPLATE = `// Mã đầy đủ nằm tại file: google-apps-script/Code.gs
var RAW_SHEET_NAME = "_FlowHub_Data";
var CHUNK_SIZE = 40000;

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var rawSheet = ss.getSheetByName(RAW_SHEET_NAME);
    if (!rawSheet || rawSheet.getLastRow() < 2) {
      return ContentService.createTextOutput(JSON.stringify({ status: "empty" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var values = rawSheet.getRange(2, 1, rawSheet.getLastRow() - 1, 1).getValues();
    var fullJson = values.map(function(r) { return r[0] || ""; }).join("");
    return ContentService.createTextOutput(fullJson || JSON.stringify({ status: "empty" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var body = e.postData.contents;
  var data = JSON.parse(body);
  var nowStr = new Date().toISOString();

  // 1. Lưu dữ liệu gốc chia chunk an toàn vào _FlowHub_Data
  var rawSheet = ss.getSheetByName(RAW_SHEET_NAME) || ss.insertSheet(RAW_SHEET_NAME);
  rawSheet.clear();
  rawSheet.getRange(1, 1, 1, 2).setValues([["JSON_CHUNK", "SYNCED_AT"]]).setFontWeight("bold");
  var chunks = [];
  for (var i = 0; i < body.length; i += CHUNK_SIZE) {
    chunks.push([body.substring(i, i + CHUNK_SIZE), i === 0 ? nowStr : ""]);
  }
  if (chunks.length > 0) rawSheet.getRange(2, 1, chunks.length, 2).setValues(chunks);

  // 2. Bảng 1: Tổng quan dự án
  var projSheet = ss.getSheetByName("1_Tong_Quan_Du_An") || ss.insertSheet("1_Tong_Quan_Du_An");
  projSheet.clear();
  var projRows = [["Mã Dự Án", "Tên Dự Án", "Lĩnh Vực", "Người Phụ Trách", "Vấn Đề Cốt Lõi", "Mục Tiêu PDCA", "Cập Nhật"]];
  var analysisRows = [["Dự Án", "Công Cụ", "Nhánh / Nhóm", "Nội Dung", "Ghi Chú"]];
  var actionRows = [["Dự Án", "Công Việc (What)", "Mục Đích (Why)", "Phụ Trách (Who)", "Hạn (When)", "Cách Làm (How)", "Tiến Độ (%)"]];

  (data.projects || []).forEach(function(p) {
    projRows.push([p.id, p.name, p.domain, p.owner, p.problemStatement, (p.pdca && p.pdca.plan) ? p.pdca.plan.objective : "", p.updatedAt]);
    if (p.fishbone && p.fishbone.categories) {
      p.fishbone.categories.forEach(function(cat) {
        (cat.causes || []).forEach(function(c) {
          analysisRows.push([p.name, "Xương cá", cat.name, c.text, c.isRoot ? "Nguyên nhân gốc" : ""]);
        });
      });
    }
    if (p.pdca && p.pdca.doActions) {
      p.pdca.doActions.forEach(function(a) {
        actionRows.push([p.name, a.what, a.why, a.who, a.when, a.how, a.progress]);
      });
    }
  });

  projSheet.getRange(1, 1, projRows.length, projRows[0].length).setValues(projRows);
  var analysisSheet = ss.getSheetByName("2_Mindmap_Va_Xuong_Ca") || ss.insertSheet("2_Mindmap_Va_Xuong_Ca");
  analysisSheet.clear();
  analysisSheet.getRange(1, 1, analysisRows.length, analysisRows[0].length).setValues(analysisRows);

  var actSheet = ss.getSheetByName("3_Ke_Hoach_PDCA_5W1H") || ss.insertSheet("3_Ke_Hoach_PDCA_5W1H");
  actSheet.clear();
  actSheet.getRange(1, 1, actionRows.length, actionRows[0].length).setValues(actionRows);

  return ContentService.createTextOutput(JSON.stringify({ status: "ok", syncedAt: nowStr }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  const Store = {
    state: {
      theme: "light",
      activeTool: "mindmap",
      activeProjectId: null,
      aiDrawerOpen: false,
      geminiApiKey: "",
      projects: []
    },
    googleSheetUrl: DEFAULT_CLOUD_URL,
    syncStatus: "unsynced", // "synced" | "unsynced" | "syncing"
    lastSyncTime: null,

    init() {
      // 1. Load Google Sheet URL (defaults to DEFAULT_CLOUD_URL)
      try {
        const savedUrl = localStorage.getItem(CLOUD_URL_KEY);
        this.googleSheetUrl = (savedUrl && savedUrl.trim()) ? savedUrl.trim() : DEFAULT_CLOUD_URL;
      } catch (e) {
        this.googleSheetUrl = DEFAULT_CLOUD_URL;
      }

      // 2. Load local machine cache first for instant startup
      this.loadFromLocalCache();

      // 3. Prioritize loading from Google Sheet if URL is configured
      if (this.googleSheetUrl) {
        this.loadFromGoogleSheet(true);
      } else {
        this.setSyncStatus("unsynced");
      }
    },

    loadFromLocalCache() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
            this.state = Object.assign(this.state, parsed);
          }
        }
      } catch (e) {
        console.warn("Không thể đọc dữ liệu localStorage, khởi tạo mặc định.", e);
      }

      if (!this.state.projects || this.state.projects.length === 0) {
        this.state.projects = deepClone(window.FLOW_TEMPLATES.projects);
        this.state.activeProjectId = this.state.projects[0].id;
        this.saveToLocalCacheOnly();
      }

      if (!this.getActiveProject()) {
        this.state.activeProjectId = this.state.projects[0].id;
      }
    },

    saveToLocalCacheOnly() {
      const p = this.getActiveProject();
      if (p) {
        p.updatedAt = getTodayDateStr();
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) {
        console.error("Lỗi lưu trữ LocalStorage:", e);
      }
    },

    setGoogleSheetUrl(url) {
      this.googleSheetUrl = (url || "").trim();
      try {
        localStorage.setItem(CLOUD_URL_KEY, this.googleSheetUrl);
      } catch (e) {}
      if (!this.googleSheetUrl) {
        this.setSyncStatus("unsynced");
      }
    },

    setSyncStatus(status) {
      this.syncStatus = status;
      if (status === "synced") {
        this.lastSyncTime = getNowTimeStr();
      }
      if (window.FlowApp && typeof window.FlowApp.updateCloudIcon === "function") {
        window.FlowApp.updateCloudIcon();
      }
    },

    // Priority Load: Fetch from Google Sheet first; if empty or unreachable, fallback to local machine storage
    async loadFromGoogleSheet(isStartup = false) {
      if (!this.googleSheetUrl) {
        this.setSyncStatus("unsynced");
        return false;
      }

      this.setSyncStatus("syncing");
      try {
        const sep = this.googleSheetUrl.includes("?") ? "&" : "?";
        const res = await fetch(`${this.googleSheetUrl}${sep}t=${Date.now()}`, {
          method: "GET",
          mode: "cors",
          redirect: "follow"
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();

        if (data && Array.isArray(data.projects) && data.projects.length > 0) {
          // Prioritize data from Google Sheet!
          this.state.projects = data.projects;
          if (data.activeProjectId && this.state.projects.some(p => p.id === data.activeProjectId)) {
            this.state.activeProjectId = data.activeProjectId;
          } else {
            this.state.activeProjectId = this.state.projects[0].id;
          }
          this.saveToLocalCacheOnly();
          this.setSyncStatus("synced");

          if (window.FlowApp) {
            window.FlowApp.renderSidebarProjects();
            window.FlowApp.renderActiveTool();
            window.FlowApp.refreshAIDrawer();
            window.FlowApp.toast("☁️ Đã tải dữ liệu mới nhất từ Google Sheet!");
          }
          return true;
        } else if (data && data.status === "empty") {
          // Google Sheet is empty — push local data up to initialize it
          await this.syncToGoogleSheetNow();
          return true;
        } else {
          throw new Error("Dữ liệu Google Sheet không hợp lệ");
        }
      } catch (err) {
        console.warn("Không tải được từ Google Sheet, sử dụng dữ liệu bộ nhớ máy:", err);
        this.setSyncStatus("unsynced");
        if (!isStartup && window.FlowApp) {
          window.FlowApp.toast("Không kết nối được Google Sheet — Đang dùng dữ liệu bộ nhớ máy.");
        }
        return false;
      }
    },

    async syncToGoogleSheetNow() {
      this.saveToLocalCacheOnly();
      if (!this.googleSheetUrl) {
        this.setSyncStatus("unsynced");
        return false;
      }

      this.setSyncStatus("syncing");
      try {
        const payload = JSON.stringify({
          activeProjectId: this.state.activeProjectId,
          projects: this.state.projects,
          syncedAt: new Date().toISOString()
        });

        // Use text/plain to avoid CORS preflight rejection on Google Apps Script Web Apps
        const res = await fetch(this.googleSheetUrl, {
          method: "POST",
          mode: "cors",
          redirect: "follow",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: payload
        });

        if (!res.ok) throw new Error("HTTP " + res.status);
        this.setSyncStatus("synced");
        return true;
      } catch (err) {
        console.warn("Đồng bộ lên Google Sheet thất bại, dữ liệu đã được bảo toàn ở bộ nhớ máy:", err);
        this.setSyncStatus("unsynced");
        return false;
      }
    },

    save() {
      // 1. Always save immediately to local machine memory
      this.saveToLocalCacheOnly();

      // 2. If no Google Sheet URL configured, mark unsynced immediately
      if (!this.googleSheetUrl) {
        this.setSyncStatus("unsynced");
        return;
      }

      // 3. Debounce cloud sync (1.2s) while user is actively typing
      this.setSyncStatus("syncing");
      if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
      syncDebounceTimer = setTimeout(() => {
        this.syncToGoogleSheetNow();
      }, 1200);
    },

    getActiveProject() {
      return this.state.projects.find(p => p.id === this.state.activeProjectId) || this.state.projects[0];
    },

    setActiveProject(projectId) {
      if (this.state.projects.some(p => p.id === projectId)) {
        this.state.activeProjectId = projectId;
        this.save();
      }
    },

    addProject(projObj) {
      this.state.projects.unshift(projObj);
      this.state.activeProjectId = projObj.id;
      this.save();
      return projObj;
    },

    createBlank(name, domain, problem, framework) {
      const p = createBlankProject(name, domain, problem, framework);
      return this.addProject(p);
    },

    loadPresetTemplate(templateIndex) {
      const tpl = window.FLOW_TEMPLATES.projects[templateIndex];
      if (!tpl) return null;
      const copy = deepClone(tpl);
      copy.id = uid("proj");
      copy.name = copy.name + " (Bản sao)";
      copy.createdAt = getTodayDateStr();
      return this.addProject(copy);
    },

    duplicateProject(projectId) {
      const orig = this.state.projects.find(p => p.id === projectId);
      if (!orig) return null;
      const copy = deepClone(orig);
      copy.id = uid("proj");
      copy.name = orig.name + " (Bản sao)";
      copy.createdAt = getTodayDateStr();
      copy.updatedAt = getTodayDateStr();
      return this.addProject(copy);
    },

    deleteProject(projectId) {
      if (this.state.projects.length <= 1) {
        return false;
      }
      this.state.projects = this.state.projects.filter(p => p.id !== projectId);
      if (this.state.activeProjectId === projectId) {
        this.state.activeProjectId = this.state.projects[0].id;
      }
      this.save();
      return true;
    },

    recordFlowLink(fromTool, toTool, content) {
      const p = this.getActiveProject();
      if (!p) return;
      if (!Array.isArray(p.flowLinks)) p.flowLinks = [];
      p.flowLinks.unshift({
        id: uid("link"),
        fromTool,
        toTool,
        content,
        timestamp: getNowTimeStr()
      });
      if (p.flowLinks.length > 30) {
        p.flowLinks = p.flowLinks.slice(0, 30);
      }
      this.save();
    },

    sendCauseTo5Whys(causeText, categoryName) {
      const p = this.getActiveProject();
      if (!p) return;
      const newChain = {
        id: uid("why"),
        title: `Điều tra từ Xương cá [${categoryName}]`,
        symptom: causeText,
        whys: [
          `Tại sao "${causeText}" lại xảy ra? → `,
          "Tại sao điều đó không được phát hiện hoặc ngăn chặn sớm? → ",
          "Tại sao tiêu chuẩn/quy trình hiện tại chưa kiểm soát được? → "
        ],
        rootCause: "",
        countermeasure: ""
      };
      p.fiveWhys.push(newChain);
      this.recordFlowLink("Biểu đồ Xương Cá", "5 Whys", causeText);
      this.save();
      return newChain;
    },

    sendToPDCA(whatText, whyText, sourceToolName = "Công cụ tư duy") {
      const p = this.getActiveProject();
      if (!p) return;
      const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      const newAction = {
        id: uid("act"),
        what: whatText,
        why: whyText || `Khắc phục nguyên nhân từ ${sourceToolName}`,
        who: p.owner || "Nhóm phụ trách",
        where: "Hiện trường / Bộ phận liên quan",
        when: nextWeek,
        how: "Xây dựng tiêu chuẩn thực hiện & kiểm tra kết quả",
        status: "todo",
        progress: 0
      };
      p.pdca.doActions.push(newAction);
      this.recordFlowLink(sourceToolName, "PDCA (5W1H)", whatText);
      this.save();
      return newAction;
    },

    sendToPriorityMatrix(itemText, impact = 8, effort = 4, sourceToolName = "Công cụ tư duy") {
      const p = this.getActiveProject();
      if (!p) return;
      let category = "quick-win";
      if (impact >= 6 && effort <= 5) category = "quick-win";
      else if (impact >= 6 && effort > 5) category = "major";
      else if (impact < 6 && effort <= 5) category = "fill-in";
      else category = "thankless";

      const item = {
        id: uid("pm"),
        text: itemText,
        impact: Number(impact),
        effort: Number(effort),
        category
      };
      p.priorityMatrix.items.push(item);
      this.recordFlowLink(sourceToolName, "Ma trận Ưu tiên", itemText);
      this.save();
      return item;
    },

    sendToFishbone(causeText, categoryId, isRoot = false, sourceToolName = "Công cụ tư duy") {
      const p = this.getActiveProject();
      if (!p || !p.fishbone || !p.fishbone.categories.length) return;
      const targetCat = p.fishbone.categories.find(c => c.id === categoryId) || p.fishbone.categories[0];
      const newCause = {
        id: uid("cause"),
        text: causeText,
        impact: "high",
        isRoot: Boolean(isRoot),
        subCauses: []
      };
      targetCat.causes.push(newCause);
      this.recordFlowLink(sourceToolName, `Xương cá (${targetCat.name})`, causeText);
      this.save();
      return newCause;
    },

    syncProjectToA3() {
      const p = this.getActiveProject();
      if (!p) return;

      if (!p.a3Report.background) {
        p.a3Report.background = p.problemStatement;
      }
      p.a3Report.currentCondition = `• Vấn đề trọng tâm: ${p.fishbone.effect}\n• Hiện trạng KPI: ${p.pdca.plan.kpiBaseline || "Đang cập nhật"}`;
      p.a3Report.goal = `• Mục tiêu: ${p.pdca.plan.objective || "Giải quyết triệt để vấn đề cốt lõi"}\n• Chỉ số KPI kỳ vọng: ${p.pdca.plan.kpiTarget || "Đang cập nhật"}\n• Hạn hoàn thành: ${p.pdca.plan.targetDate || "Đang cập nhật"}`;

      const rootLines = [];
      p.fishbone.categories.forEach(cat => {
        cat.causes.filter(c => c.isRoot).forEach(c => {
          rootLines.push(`• [${cat.name.split(" ")[0]}] ${c.text}`);
        });
      });
      p.fiveWhys.forEach((chain, idx) => {
        if (chain.rootCause && chain.rootCause.trim()) {
          rootLines.push(`• [5 Whys #${idx + 1}] ${chain.rootCause}`);
        }
      });
      if (rootLines.length > 0) {
        p.a3Report.rootCauseSummary = rootLines.join("\n");
      }

      if (p.pdca.doActions.length > 0) {
        p.a3Report.countermeasures = p.pdca.doActions
          .map((a, idx) => `${idx + 1}. ${a.what} — Phụ trách: ${a.who} | Hạn: ${a.when} (${a.progress}%)`)
          .join("\n");
      }

      const checkLines = [];
      if (p.pdca.check.summary) checkLines.push(p.pdca.check.summary);
      p.pdca.check.metrics.forEach(m => {
        checkLines.push(`• ${m.name}: Trước = ${m.before}${m.unit} → Sau = ${m.after}${m.unit} (Mục tiêu: ${m.target}${m.unit})`);
      });
      if (checkLines.length > 0) {
        p.a3Report.checkResults = checkLines.join("\n");
      }

      const actLines = [];
      if (p.pdca.act.standardization) actLines.push(`• Chuẩn hóa: ${p.pdca.act.standardization}`);
      if (p.pdca.act.expansion) actLines.push(`• Nhân rộng: ${p.pdca.act.expansion}`);
      if (p.pdca.act.nextCycle) actLines.push(`• Vòng PDCA tiếp theo: ${p.pdca.act.nextCycle}`);
      if (actLines.length > 0) {
        p.a3Report.followUp = actLines.join("\n");
      }

      this.recordFlowLink("Toàn bộ Dự án", "Báo cáo A3 Toyota", "Đồng bộ dữ liệu tự động");
      this.save();
    },

    APPS_SCRIPT_TEMPLATE,
    uid
  };

  window.FlowStore = Store;
})();
