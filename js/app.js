(function () {
  const TOOL_META = {
    "mindmap": {
      title: "Sơ Đồ Tư Duy (Mindmap)",
      subtitle: "Nhấp trực tiếp vào ô trên sơ đồ để gõ chữ · Nhấn [Tab] tạo nhánh con · [Enter] tạo nhánh ngang"
    },
    "fishbone": {
      title: "Biểu Đồ Xương Cá (Ishikawa)",
      subtitle: "Bấm nút [+] trên đầu nhánh để thêm nguyên nhân · Bấm trực tiếp vào chữ để sửa · 🎯 Đánh dấu gốc rễ"
    },
    "five-whys": {
      title: "5 Whys (5 Tại Sao)",
      subtitle: "Hỏi 'Tại sao?' liên tiếp để truy tìm nguyên nhân gốc rễ"
    },
    "pdca": {
      title: "Chu Trình PDCA & Bảng Hành Động 5W1H",
      subtitle: "Plan (Kế hoạch) · Do (Thực hiện 5W1H) · Check (Kiểm tra) · Act (Chuẩn hóa)"
    },
    "priority-matrix": {
      title: "Ma Trận Ưu Tiên (Impact - Effort)",
      subtitle: "Đánh giá Tác động và Công sức để chọn ra việc cần làm ngay"
    },
    "swot": {
      title: "Phân Tích SWOT",
      subtitle: "Điểm mạnh · Điểm yếu · Cơ hội · Thách thức"
    },
    "six-hats": {
      title: "6 Chiếc Mũ Tư Duy",
      subtitle: "Đánh giá vấn đề dưới 6 góc nhìn độc lập"
    },
    "a3-report": {
      title: "Báo Cáo A3 Toyota",
      subtitle: "Tổng hợp toàn bộ quá trình giải quyết vấn đề trên 1 trang A3"
    },
    "dashboard": {
      title: "Tổng Quan Dự Án",
      subtitle: "Thông tin chung và tiến độ dự án"
    },
    "guide": {
      title: "Hướng Dẫn Sử Dụng & Ví Dụ Thực Hành",
      subtitle: "Cách sử dụng, ưu điểm nổi bật và ví dụ mẫu chi tiết cho từng sơ đồ, biểu đồ"
    }
  };

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const App = {
    init() {
      window.FlowStore.init();
      window.FlowStore.state.aiDrawerOpen = false;
      this.applyTheme(window.FlowStore.state.theme || "light");
      this.bindGlobalShellEvents();
      this.renderSidebarProjects();
      this.switchTool(window.FlowStore.state.activeTool || "mindmap");
      this.syncAIDrawerState();
      this.updateCloudIcon();
    },

    updateCloudIcon() {
      const btn = document.getElementById("cloud-sync-btn");
      const lbl = document.getElementById("cloud-sync-label");
      if (!btn || !lbl) return;

      const status = window.FlowStore.syncStatus;
      btn.classList.remove("synced", "unsynced", "syncing");

      if (status === "synced") {
        btn.classList.add("synced");
        lbl.textContent = "Synced";
        btn.title = "Synced — Đã đồng bộ với Google Sheet và bộ nhớ máy";
      } else if (status === "syncing") {
        btn.classList.add("syncing");
        lbl.textContent = "Syncing...";
        btn.title = "Syncing — Đang đồng bộ dữ liệu với Google Sheet...";
      } else {
        btn.classList.add("unsynced");
        lbl.textContent = "Unsynced";
        btn.title = "Unsynced — Chưa đồng bộ Google Sheet (Đang lưu bộ nhớ máy)";
      }
    },

    applyTheme(theme) {
      window.FlowStore.state.theme = theme;
      document.documentElement.setAttribute("data-theme", theme);
      const btn = document.getElementById("theme-toggle-btn");
      if (btn) {
        btn.innerHTML = theme === "light" ? "🌙 Tối" : "☀️ Sáng";
      }
      window.FlowStore.save();
    },

    renderSidebarProjects() {
      const p = window.FlowStore.getActiveProject();
      const nameEl = document.getElementById("active-project-name-display");
      if (nameEl && p) {
        nameEl.textContent = p.name;
      }
      this.updateBadges();
    },

    updateBadges() {
      const p = window.FlowStore.getActiveProject();
      if (!p) return;

      let totalCauses = 0;
      p.fishbone.categories.forEach(c => { totalCauses += c.causes.length; });

      const setBadge = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };

      setBadge("badge-mindmap", (p.mindmap.root.children || []).length);
      setBadge("badge-fishbone", totalCauses);
      setBadge("badge-5whys", (p.fiveWhys || []).length);
      setBadge("badge-pdca", (p.pdca.doActions || []).length);
      setBadge("badge-pm", (p.priorityMatrix.items || []).length);
      setBadge("badge-swot", (p.swot.strengths || []).length + (p.swot.weaknesses || []).length + (p.swot.opportunities || []).length + (p.swot.threats || []).length);
    },

    switchTool(toolId) {
      if (!TOOL_META[toolId]) toolId = "mindmap";
      window.FlowStore.state.activeTool = toolId;
      window.FlowStore.save();

      document.querySelectorAll("[data-nav-tool]").forEach(btn => {
        btn.classList.toggle("active", btn.getAttribute("data-nav-tool") === toolId);
      });

      const meta = TOOL_META[toolId];
      const titleEl = document.getElementById("topbar-tool-title");
      const subEl = document.getElementById("topbar-tool-subtitle");
      if (titleEl) titleEl.textContent = meta.title;
      if (subEl) subEl.textContent = meta.subtitle;

      const container = document.getElementById("workspace-content");
      if (container) {
        const isCanvasTool = toolId === "mindmap" || toolId === "fishbone";
        container.classList.toggle("canvas-mode", isCanvasTool);
      }

      this.renderActiveTool();
      this.refreshAIDrawer();
      this.updateBadges();
    },

    renderActiveTool() {
      const toolId = window.FlowStore.state.activeTool;
      const container = document.getElementById("workspace-content");
      if (!container) return;

      switch (toolId) {
        case "mindmap":
          window.FlowToolsCreative.renderMindmapView(container);
          break;
        case "fishbone":
          window.FlowToolsCause.renderFishboneView(container);
          break;
        case "five-whys":
          window.FlowToolsCause.renderFiveWhysView(container);
          break;
        case "pdca":
          window.FlowToolsPDCA.renderPDCAView(container);
          break;
        case "priority-matrix":
          window.FlowToolsStrategic.renderPriorityMatrixView(container);
          break;
        case "swot":
          window.FlowToolsStrategic.renderSWOTView(container);
          break;
        case "six-hats":
          window.FlowToolsCreative.renderSixHatsView(container);
          break;
        case "a3-report":
          window.FlowToolsA3.renderA3ReportView(container);
          break;
        case "dashboard":
          window.FlowToolsA3.renderDashboardView(container);
          break;
        case "guide":
          window.FlowToolsGuide.renderGuideView(container);
          break;
        default:
          window.FlowToolsCreative.renderMindmapView(container);
      }
    },

    refreshAIDrawer() {
      const body = document.getElementById("ai-drawer-body");
      if (body && window.FlowAICoach) {
        window.FlowAICoach.renderAIDrawer(body);
      }
    },

    syncAIDrawerState() {
      const drawer = document.getElementById("ai-drawer");
      if (!drawer) return;
      drawer.classList.toggle("closed", !window.FlowStore.state.aiDrawerOpen);
    },

    bindGlobalShellEvents() {
      document.querySelectorAll("[data-nav-tool]").forEach(el => {
        el.addEventListener("click", () => {
          const t = el.getAttribute("data-nav-tool");
          if (t) this.switchTool(t);
        });
      });

      const openHubBtn = document.getElementById("open-project-hub-btn");
      if (openHubBtn) {
        openHubBtn.addEventListener("click", () => this.openNewProjectModal("open"));
      }

      const aiToggle = document.getElementById("ai-drawer-toggle-btn");
      const aiClose = document.getElementById("ai-drawer-close-btn");
      const toggleFn = e => {
        if (e) e.stopPropagation();
        window.FlowStore.state.aiDrawerOpen = !window.FlowStore.state.aiDrawerOpen;
        this.syncAIDrawerState();
      };
      if (aiToggle) aiToggle.addEventListener("click", toggleFn);
      if (aiClose) aiClose.addEventListener("click", toggleFn);

      document.addEventListener("mousedown", e => {
        if (!window.FlowStore.state.aiDrawerOpen) return;
        const drawer = document.getElementById("ai-drawer");
        if (drawer && !drawer.contains(e.target) && (!aiToggle || !aiToggle.contains(e.target))) {
          window.FlowStore.state.aiDrawerOpen = false;
          this.syncAIDrawerState();
        }
      });

      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && window.FlowStore.state.aiDrawerOpen) {
          window.FlowStore.state.aiDrawerOpen = false;
          this.syncAIDrawerState();
        }
      });

      const themeBtn = document.getElementById("theme-toggle-btn");
      if (themeBtn) {
        themeBtn.addEventListener("click", () => {
          const next = window.FlowStore.state.theme === "light" ? "dark" : "light";
          this.applyTheme(next);
          this.renderActiveTool();
        });
      }

      const expJsonBtn = document.getElementById("export-json-btn");
      if (expJsonBtn) {
        expJsonBtn.addEventListener("click", () => {
          const p = window.FlowStore.getActiveProject();
          const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(p, null, 2));
          const a = document.createElement("a");
          a.setAttribute("href", dataStr);
          a.setAttribute("download", `FlowHub-${p.id}.json`);
          document.body.appendChild(a);
          a.click();
          a.remove();
          this.toast("Đã lưu file JSON!");
        });
      }

      const impJsonBtn = document.getElementById("import-json-btn");
      const impFileInput = document.getElementById("import-json-input");
      if (impJsonBtn && impFileInput) {
        impJsonBtn.addEventListener("click", () => impFileInput.click());
        impFileInput.addEventListener("change", e => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            try {
              const parsed = JSON.parse(ev.target.result);
              if (parsed && parsed.name && parsed.fishbone && parsed.pdca) {
                parsed.id = window.FlowStore.uid("proj");
                window.FlowStore.addProject(parsed);
                this.renderSidebarProjects();
                this.renderActiveTool();
                this.refreshAIDrawer();
                this.toast(`Đã mở dự án "${parsed.name}"!`);
              } else {
                this.toast("File JSON không hợp lệ.", "warning");
              }
            } catch (err) {
              this.toast("Không thể đọc file JSON.", "warning");
            }
          };
          reader.readAsText(file);
          impFileInput.value = "";
        });
      }

      const printBtn = document.getElementById("print-page-btn");
      if (printBtn) printBtn.addEventListener("click", () => window.print());

      const cloudBtn = document.getElementById("cloud-sync-btn");
      if (cloudBtn) {
        cloudBtn.addEventListener("click", () => this.openCloudSyncModal());
      }
    },

    openCloudSyncModal() {
      const modal = document.getElementById("app-modal");
      const contentBox = modal ? modal.querySelector(".modal-content") : null;
      const body = document.getElementById("app-modal-body");
      const title = document.getElementById("app-modal-title");
      if (!modal || !body || !title) return;
      if (contentBox) contentBox.classList.remove("wide-window");

      const currentUrl = window.FlowStore.googleSheetUrl || "";
      const isSynced = window.FlowStore.syncStatus === "synced";

      title.textContent = "☁️ Đồng Bộ Dữ Liệu Google Sheet & Bộ Nhớ Máy";
      body.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:14px;">
          <div style="background:var(--bg-muted); padding:10px 12px; border-radius:var(--radius-sm); font-size:12.5px; line-height:1.5;">
            <div>
              Trạng thái hiện tại:
              <strong style="color:${isSynced ? 'var(--success)' : 'var(--text-secondary)'};">
                ${isSynced ? "🟢 Synced (Đã đồng bộ Google Sheet + Bộ nhớ máy)" : "⚪ Unsynced (Đang lưu trên bộ nhớ máy)"}
              </strong>
            </div>
            <div style="color:var(--text-muted); font-size:11.5px; margin-top:4px;">
              Cơ chế: Khi mở phần mềm sẽ <strong>ưu tiên tải dữ liệu từ Google Sheet</strong>; nếu chưa có hoặc mất mạng sẽ tự động dùng dữ liệu từ <strong>bộ nhớ máy</strong>.
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:6px;">
            <label style="font-size:12px; font-weight:600;">Đường dẫn Google Sheet Web App URL (Apps Script):</label>
            <input class="input" id="gsheet-url-input"
                   value="${esc(currentUrl)}"
                   placeholder="https://script.google.com/macros/s/.../exec" />
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button class="btn btn-primary" id="gsheet-save-sync-btn">☁️ Lưu & Đồng bộ lên Sheet ngay</button>
            <button class="btn" id="gsheet-pull-btn">📥 Tải dữ liệu từ Sheet về</button>
            ${currentUrl ? `<button class="btn btn-danger" id="gsheet-disconnect-btn">Ngắt kết nối</button>` : ""}
          </div>

          <div style="border-top:1px solid var(--border); padding-top:12px;">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
              <span style="font-size:12px; font-weight:700;">Mã Google Apps Script (Code.gs):</span>
              <button class="btn btn-sm" id="copy-apps-script-btn">📋 Sao chép mã Apps Script</button>
            </div>
            <textarea class="textarea" readonly style="font-family:monospace; font-size:11px; min-height:110px; background:var(--bg-muted);">${esc(window.FlowStore.APPS_SCRIPT_TEMPLATE)}</textarea>
          </div>
        </div>
      `;

      modal.classList.remove("hidden");
      const closeModal = () => modal.classList.add("hidden");
      const closeBtn = document.getElementById("app-modal-close");
      if (closeBtn) closeBtn.onclick = closeModal;
      modal.onclick = e => { if (e.target === modal) closeModal(); };

      const urlInp = body.querySelector("#gsheet-url-input");
      const saveSyncBtn = body.querySelector("#gsheet-save-sync-btn");
      const pullBtn = body.querySelector("#gsheet-pull-btn");
      const discBtn = body.querySelector("#gsheet-disconnect-btn");
      const copyBtn = body.querySelector("#copy-apps-script-btn");

      if (saveSyncBtn) {
        saveSyncBtn.addEventListener("click", async () => {
          const val = urlInp ? urlInp.value.trim() : "";
          window.FlowStore.setGoogleSheetUrl(val);
          if (!val) {
            this.toast("Đã lưu chế độ chỉ dùng bộ nhớ máy.");
            closeModal();
            return;
          }
          closeModal();
          const ok = await window.FlowStore.syncToGoogleSheetNow();
          if (ok) {
            this.toast("🟢 Đã đồng bộ dữ liệu lên Google Sheet thành công!");
          } else {
            this.toast("⚠️ Không kết nối được Google Sheet. Đã lưu vào bộ nhớ máy.");
          }
        });
      }

      if (pullBtn) {
        pullBtn.addEventListener("click", async () => {
          const val = urlInp ? urlInp.value.trim() : "";
          window.FlowStore.setGoogleSheetUrl(val);
          if (!val) {
            this.toast("Vui lòng nhập URL Google Sheet trước.");
            return;
          }
          closeModal();
          await window.FlowStore.loadFromGoogleSheet(false);
        });
      }

      if (discBtn) {
        discBtn.addEventListener("click", () => {
          window.FlowStore.setGoogleSheetUrl("");
          this.updateCloudIcon();
          closeModal();
          this.toast("Đã ngắt kết nối Google Sheet — Chuyển về lưu bộ nhớ máy.");
        });
      }

      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          navigator.clipboard.writeText(window.FlowStore.APPS_SCRIPT_TEMPLATE).then(() => {
            this.toast("📋 Đã sao chép mã Apps Script!");
          });
        });
      }
    },

    openNewProjectModal(initialTab = "open") {
      const modal = document.getElementById("app-modal");
      const contentBox = modal ? modal.querySelector(".modal-content") : null;
      const body = document.getElementById("app-modal-body");
      const title = document.getElementById("app-modal-title");
      if (!modal || !body || !title) return;

      if (contentBox) contentBox.classList.add("wide-window");
      title.textContent = "📁 Quản Lý Dự Án (Mở Dự Án Cũ · Tạo Mới · Mẫu)";

      let currentTab = initialTab || "open";
      let searchFilter = "";

      const closeModal = () => {
        modal.classList.add("hidden");
        if (contentBox) contentBox.classList.remove("wide-window");
      };
      const closeBtn = document.getElementById("app-modal-close");
      if (closeBtn) closeBtn.onclick = closeModal;
      modal.onclick = e => { if (e.target === modal) closeModal(); };

      const renderWindowContent = () => {
        const projects = window.FlowStore.state.projects || [];
        const activeId = window.FlowStore.state.activeProjectId;

        let mainPanelHtml = "";

        if (currentTab === "open") {
          const filtered = projects.filter(p => {
            if (!searchFilter) return true;
            const q = searchFilter.toLowerCase();
            return (p.name || "").toLowerCase().includes(q) || (p.domain || "").toLowerCase().includes(q);
          });

          mainPanelHtml = `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:4px;">
              <input class="input" id="proj-win-search" value="${esc(searchFilter)}"
                     placeholder="🔍 Tìm kiếm dự án đã lưu..." style="max-width:320px;" />
              <button class="btn btn-primary btn-sm" data-switch-win-tab="create">+ Tạo dự án mới</button>
            </div>

            <div style="display:flex; flex-direction:column; gap:8px;">
              ${filtered.length === 0 ? `
                <div style="text-align:center; padding:36px 10px; color:var(--text-muted); font-size:13px;">
                  Không tìm thấy dự án nào phù hợp.
                </div>
              ` : ""}
              ${filtered.map(p => {
                const isActive = p.id === activeId;
                const mmCount = (p.mindmap && p.mindmap.root && p.mindmap.root.children) ? p.mindmap.root.children.length : 0;
                let fbCount = 0;
                if (p.fishbone && p.fishbone.categories) {
                  p.fishbone.categories.forEach(c => { fbCount += (c.causes || []).length; });
                }
                const pdcaCount = (p.pdca && p.pdca.doActions) ? p.pdca.doActions.length : 0;

                return `
                  <div class="project-list-card ${isActive ? 'is-active-proj' : ''}">
                    <div style="min-width:0; flex:1; cursor:pointer;" data-open-proj="${esc(p.id)}">
                      <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                        <strong style="font-size:13.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(p.name)}</strong>
                        ${isActive ? `<span class="badge badge-done">Đang mở</span>` : ""}
                      </div>
                      <div style="font-size:11.5px; color:var(--text-secondary); display:flex; flex-wrap:wrap; gap:10px;">
                        <span>📌 ${esc(p.domain || "Đa lĩnh vực")}</span>
                        <span>·</span>
                        <span>🧠 ${mmCount} nhánh Mindmap</span>
                        <span>·</span>
                        <span>🐟 ${fbCount} nguyên nhân</span>
                        <span>·</span>
                        <span>🔄 ${pdcaCount} việc PDCA</span>
                        <span>·</span>
                        <span>📅 ${esc(p.updatedAt || p.createdAt || "")}</span>
                      </div>
                    </div>

                    <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
                      <button class="btn btn-sm ${isActive ? '' : 'btn-primary'}" data-open-proj="${esc(p.id)}">
                        ${isActive ? 'Đang chọn' : 'Mở'}
                      </button>
                      <button class="btn btn-sm btn-icon" data-rename-proj="${esc(p.id)}" title="Đổi tên dự án">✏️</button>
                      <button class="btn btn-sm btn-icon" data-dup-proj="${esc(p.id)}" title="Nhân bản dự án">📋</button>
                      <button class="btn btn-sm btn-icon" data-del-proj="${esc(p.id)}" title="Xóa dự án" style="color:var(--danger);">🗑️</button>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          `;
        } else if (currentTab === "create") {
          mainPanelHtml = `
            <div style="font-size:15px; font-weight:700; margin-bottom:4px;">➕ Tạo Dự Án Tư Duy Mới</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">
              Khởi tạo một không gian làm việc trống gồm đầy đủ Sơ đồ tư duy, Xương cá, 5 Whys và PDCA.
            </div>

            <div style="display:flex; flex-direction:column; gap:12px; max-width:520px;">
              <div>
                <label style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Tên dự án / Chủ đề trọng tâm *</label>
                <input class="input" id="modal-proj-name" placeholder="VD: Kế hoạch ra mắt sản phẩm mới Quý 4..." />
              </div>

              <div class="grid-2">
                <div>
                  <label style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Lĩnh vực / Bộ phận</label>
                  <input class="input" id="modal-proj-domain" placeholder="VD: Kinh doanh, Sản xuất, IT..." />
                </div>
                <div>
                  <label style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Khung Xương cá mặc định</label>
                  <select class="select" id="modal-proj-fw">
                    <option value="6M">6M — Sản xuất & Kỹ thuật</option>
                    <option value="4P">4P — Kinh doanh & Marketing</option>
                    <option value="4S">4S — Dịch vụ & Văn phòng</option>
                  </select>
                </div>
              </div>

              <div>
                <label style="font-size:12px; font-weight:600; display:block; margin-bottom:4px;">Mô tả ngắn vấn đề / Mục tiêu ban đầu</label>
                <textarea class="textarea" id="modal-proj-prob" placeholder="Nhập bối cảnh hoặc mục tiêu cần đạt..."></textarea>
              </div>

              <div>
                <button class="btn btn-primary" id="modal-create-blank-btn">🚀 Tạo & Mở Dự Án Ngay</button>
              </div>
            </div>
          `;
        } else if (currentTab === "templates") {
          mainPanelHtml = `
            <div style="font-size:15px; font-weight:700; margin-bottom:4px;">📋 Kho Dự Án Mẫu Thực Chiến</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:8px;">
              Chọn một mẫu có sẵn dữ liệu minh họa đầy đủ để tham khảo hoặc chỉnh sửa nhanh.
            </div>

            <div style="display:flex; flex-direction:column; gap:10px;">
              ${window.FLOW_TEMPLATES.projects.map((tpl, idx) => `
                <div class="project-list-card">
                  <div>
                    <div style="font-size:13.5px; font-weight:700; margin-bottom:3px;">${esc(tpl.name)}</div>
                    <div style="font-size:12px; color:var(--text-secondary); margin-bottom:4px;">${esc(tpl.domain)}</div>
                    <div style="font-size:11.5px; color:var(--text-muted);">${esc(tpl.problemStatement)}</div>
                  </div>
                  <button class="btn btn-primary btn-sm" data-load-tpl="${idx}">Sử dụng mẫu này</button>
                </div>
              `).join("")}
            </div>
          `;
        } else if (currentTab === "file") {
          mainPanelHtml = `
            <div style="font-size:15px; font-weight:700; margin-bottom:4px;">💻 Mở hoặc Sao Lưu File Máy Tính (.json)</div>
            <div style="font-size:12px; color:var(--text-secondary); margin-bottom:12px;">
              Lưu dự án thành file độc lập trên ổ cứng hoặc mở lại file dự án đã xuất trước đó.
            </div>

            <div class="grid-2">
              <div class="card" style="display:flex; flex-direction:column; gap:10px;">
                <strong style="font-size:13.5px;">📂 Mở dự án từ File (.json)</strong>
                <p style="font-size:12px; color:var(--text-secondary);">Chọn file .json từ máy tính để nạp thêm vào danh sách dự án.</p>
                <button class="btn btn-primary" id="win-import-json-btn">Chọn File từ máy tính...</button>
              </div>

              <div class="card" style="display:flex; flex-direction:column; gap:10px;">
                <strong style="font-size:13.5px;">💾 Xuất dự án đang mở ra File</strong>
                <p style="font-size:12px; color:var(--text-secondary);">Tải dự án hiện tại về máy tính dưới dạng file .json.</p>
                <button class="btn" id="win-export-json-btn">Tải File .json về máy</button>
              </div>
            </div>
          `;
        }

        body.innerHTML = `
          <div class="project-window-layout">
            <div class="project-window-rail">
              <button class="project-rail-btn ${currentTab === 'open' ? 'active' : ''}" data-switch-win-tab="open">
                <span>📂</span>
                <span>Mở dự án cũ (${projects.length})</span>
              </button>
              <button class="project-rail-btn ${currentTab === 'create' ? 'active' : ''}" data-switch-win-tab="create">
                <span>➕</span>
                <span>Tạo dự án mới</span>
              </button>
              <button class="project-rail-btn ${currentTab === 'templates' ? 'active' : ''}" data-switch-win-tab="templates">
                <span>📋</span>
                <span>Kho mẫu có sẵn</span>
              </button>
              <button class="project-rail-btn ${currentTab === 'file' ? 'active' : ''}" data-switch-win-tab="file">
                <span>💻</span>
                <span>Mở / Lưu File</span>
              </button>
            </div>

            <div class="project-window-main">
              ${mainPanelHtml}
            </div>
          </div>
        `;

        // Bind events inside the Project Manager Window
        body.querySelectorAll("[data-switch-win-tab]").forEach(btn => {
          btn.addEventListener("click", () => {
            currentTab = btn.getAttribute("data-switch-win-tab");
            renderWindowContent();
          });
        });

        const searchInp = body.querySelector("#proj-win-search");
        if (searchInp) {
          searchInp.focus();
          searchInp.setSelectionRange(searchFilter.length, searchFilter.length);
          searchInp.addEventListener("input", e => {
            searchFilter = e.target.value;
            renderWindowContent();
          });
        }

        // Open existing project
        body.querySelectorAll("[data-open-proj]").forEach(el => {
          el.addEventListener("click", () => {
            const id = el.getAttribute("data-open-proj");
            window.FlowStore.setActiveProject(id);
            closeModal();
            this.renderSidebarProjects();
            this.renderActiveTool();
            this.refreshAIDrawer();
            const opened = window.FlowStore.getActiveProject();
            this.toast(`Đã mở dự án "${opened ? opened.name : ''}"!`);
          });
        });

        // Rename project
        body.querySelectorAll("[data-rename-proj]").forEach(btn => {
          btn.addEventListener("click", e => {
            e.stopPropagation();
            const id = btn.getAttribute("data-rename-proj");
            const proj = window.FlowStore.state.projects.find(p => p.id === id);
            if (!proj) return;
            const newName = prompt("Nhập tên mới cho dự án:", proj.name);
            if (newName && newName.trim()) {
              proj.name = newName.trim();
              window.FlowStore.save();
              this.renderSidebarProjects();
              renderWindowContent();
              this.toast("Đã đổi tên dự án!");
            }
          });
        });

        // Duplicate project
        body.querySelectorAll("[data-dup-proj]").forEach(btn => {
          btn.addEventListener("click", e => {
            e.stopPropagation();
            const id = btn.getAttribute("data-dup-proj");
            const copy = window.FlowStore.duplicateProject(id);
            if (copy) {
              this.renderSidebarProjects();
              this.renderActiveTool();
              renderWindowContent();
              this.toast(`Đã nhân bản thành "${copy.name}"!`);
            }
          });
        });

        // Delete project
        body.querySelectorAll("[data-del-proj]").forEach(btn => {
          btn.addEventListener("click", e => {
            e.stopPropagation();
            const id = btn.getAttribute("data-del-proj");
            if (window.FlowStore.state.projects.length <= 1) {
              this.toast("Cần giữ lại ít nhất 1 dự án.");
              return;
            }
            const proj = window.FlowStore.state.projects.find(p => p.id === id);
            if (proj && confirm(`Bạn có chắc muốn xóa dự án "${proj.name}"?`)) {
              window.FlowStore.deleteProject(id);
              this.renderSidebarProjects();
              this.renderActiveTool();
              renderWindowContent();
              this.toast("Đã xóa dự án.");
            }
          });
        });

        // Create blank project
        const createBlankBtn = body.querySelector("#modal-create-blank-btn");
        if (createBlankBtn) {
          const nameInp = body.querySelector("#modal-proj-name");
          if (nameInp) nameInp.focus();
          createBlankBtn.addEventListener("click", () => {
            const name = (body.querySelector("#modal-proj-name").value || "").trim() || "Dự án tư duy mới";
            const domain = (body.querySelector("#modal-proj-domain").value || "").trim() || "Đa lĩnh vực";
            const fw = body.querySelector("#modal-proj-fw").value;
            const prob = (body.querySelector("#modal-proj-prob").value || "").trim();
            window.FlowStore.createBlank(name, domain, prob, fw);
            closeModal();
            this.renderSidebarProjects();
            this.switchTool("mindmap");
            this.toast(`Đã tạo và mở dự án "${name}"!`);
          });
        }

        // Load template
        body.querySelectorAll("[data-load-tpl]").forEach(btn => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-load-tpl"));
            const p = window.FlowStore.loadPresetTemplate(idx);
            closeModal();
            if (p) {
              this.renderSidebarProjects();
              this.switchTool("mindmap");
              this.toast(`Đã tạo dự án từ mẫu "${p.name}"!`);
            }
          });
        });

        // File Import / Export inside window
        const winImp = body.querySelector("#win-import-json-btn");
        const winExp = body.querySelector("#win-export-json-btn");
        if (winImp) {
          winImp.addEventListener("click", () => {
            closeModal();
            const fInp = document.getElementById("import-json-input");
            if (fInp) fInp.click();
          });
        }
        if (winExp) {
          winExp.addEventListener("click", () => {
            const expBtn = document.getElementById("export-json-btn");
            if (expBtn) expBtn.click();
          });
        }
      };

      renderWindowContent();
      modal.classList.remove("hidden");
    },

    toast(msg) {
      const container = document.getElementById("toast-container");
      if (!container) return;
      const el = document.createElement("div");
      el.className = "toast";
      el.innerHTML = `<span>✓</span><span>${esc(msg)}</span>`;
      container.appendChild(el);
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transition = "opacity 0.2s ease";
        setTimeout(() => el.remove(), 220);
      }, 2400);
    }
  };

  window.FlowApp = App;

  document.addEventListener("DOMContentLoaded", () => {
    App.init();
  });
})();
