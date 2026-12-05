(function () {
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==========================================
  // 1. TỔNG QUAN DỰ ÁN (CLEAN DASHBOARD)
  // ==========================================
  function renderDashboardView(container) {
    const project = window.FlowStore.getActiveProject();
    let totalCauses = 0;
    let rootCauses = 0;
    project.fishbone.categories.forEach(c => {
      totalCauses += c.causes.length;
      rootCauses += c.causes.filter(x => x.isRoot).length;
    });

    const actions = project.pdca.doActions || [];
    const avgProgress = actions.length > 0
      ? Math.round(actions.reduce((acc, a) => acc + (Number(a.progress) || 0), 0) / actions.length)
      : 0;

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px; max-width:1050px; margin:0 auto; width:100%;">
        <div class="card" style="display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <input class="input" id="dash-proj-name" style="font-size:16px; font-weight:700;" value="${esc(project.name)}" />
            <button class="btn btn-primary btn-sm" id="dash-new-proj-btn">+ Dự án mới / Mẫu</button>
          </div>
          <div class="grid-2">
            <div>
              <label style="font-size:11px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Lĩnh vực</label>
              <input class="input" id="dash-proj-domain" value="${esc(project.domain)}" />
            </div>
            <div>
              <label style="font-size:11px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Người phụ trách</label>
              <input class="input" id="dash-proj-owner" value="${esc(project.owner)}" />
            </div>
          </div>
          <div>
            <label style="font-size:11px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Mô tả vấn đề cốt lõi</label>
            <textarea class="textarea" id="dash-proj-problem">${esc(project.problemStatement)}</textarea>
          </div>
        </div>

        <div class="grid-4">
          <div class="card" style="cursor:pointer;" data-launch-tool="mindmap">
            <div style="font-size:11px; color:var(--text-muted); font-weight:600;">SƠ ĐỒ TƯ DUY</div>
            <div style="font-size:22px; font-weight:800; margin:4px 0;">${(project.mindmap.root.children || []).length} nhánh</div>
            <div style="font-size:12px; color:var(--primary);">Mở sơ đồ →</div>
          </div>
          <div class="card" style="cursor:pointer;" data-launch-tool="fishbone">
            <div style="font-size:11px; color:var(--text-muted); font-weight:600;">XƯƠNG CÁ (${esc(project.fishbone.framework)})</div>
            <div style="font-size:22px; font-weight:800; margin:4px 0;">${rootCauses} gốc / ${totalCauses}</div>
            <div style="font-size:12px; color:var(--primary);">Mở sơ đồ →</div>
          </div>
          <div class="card" style="cursor:pointer;" data-launch-tool="five-whys">
            <div style="font-size:11px; color:var(--text-muted); font-weight:600;">5 WHYS</div>
            <div style="font-size:22px; font-weight:800; margin:4px 0;">${(project.fiveWhys || []).length} chuỗi</div>
            <div style="font-size:12px; color:var(--primary);">Mở 5 Whys →</div>
          </div>
          <div class="card" style="cursor:pointer;" data-launch-tool="pdca">
            <div style="font-size:11px; color:var(--text-muted); font-weight:600;">CHU TRÌNH PDCA</div>
            <div style="font-size:22px; font-weight:800; margin:4px 0;">${avgProgress}% (${actions.length} việc)</div>
            <div style="font-size:12px; color:var(--primary);">Mở PDCA →</div>
          </div>
        </div>
      </div>
    `;

    const bindDashField = (sel, key) => {
      const el = container.querySelector(sel);
      if (el) {
        el.addEventListener("input", e => {
          project[key] = e.target.value;
          window.FlowStore.save();
          window.FlowApp.renderSidebarProjects();
        });
      }
    };
    bindDashField("#dash-proj-name", "name");
    bindDashField("#dash-proj-domain", "domain");
    bindDashField("#dash-proj-owner", "owner");
    bindDashField("#dash-proj-problem", "problemStatement");

    container.querySelectorAll("[data-launch-tool]").forEach(card => {
      card.addEventListener("click", () => window.FlowApp.switchTool(card.getAttribute("data-launch-tool")));
    });

    const newProjBtn = container.querySelector("#dash-new-proj-btn");
    if (newProjBtn) newProjBtn.addEventListener("click", () => window.FlowApp.openNewProjectModal());
  }

  // ==========================================
  // 2. BÁO CÁO A3 TOYOTA (CLEAN 2-COLUMN)
  // ==========================================
  function renderA3ReportView(container) {
    const project = window.FlowStore.getActiveProject();
    const a3 = project.a3Report;

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:14px; max-width:1180px; margin:0 auto; width:100%;">
        <div class="no-print" style="display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:13px; color:var(--text-secondary);">Tổng hợp 7 bước giải quyết vấn đề trên 1 trang A3.</span>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-sm btn-primary" id="a3-auto-sync-btn">🔄 Tự động lấy dữ liệu từ Xương cá & PDCA</button>
            <button class="btn btn-sm" id="a3-print-btn">🖨️ In A3 / PDF</button>
          </div>
        </div>

        <div class="card" style="padding:20px;">
          <div style="padding-bottom:12px; margin-bottom:16px; border-bottom:2px solid var(--border); display:flex; justify-content:space-between; align-items:baseline;">
            <strong style="font-size:16px;">${esc(project.name)}</strong>
            <span style="font-size:12px; color:var(--text-muted);">${esc(project.domain)} · ${esc(project.owner)}</span>
          </div>

          <div class="grid-2" style="align-items:start;">
            <div style="display:flex; flex-direction:column; gap:12px;">
              <div>
                <label style="font-size:11.5px; font-weight:700; color:var(--primary); display:block; margin-bottom:4px;">1. Bối cảnh (Background)</label>
                <textarea class="textarea" data-a3-field="background">${esc(a3.background)}</textarea>
              </div>
              <div>
                <label style="font-size:11.5px; font-weight:700; color:var(--primary); display:block; margin-bottom:4px;">2. Hiện trạng (Current Condition)</label>
                <textarea class="textarea" data-a3-field="currentCondition">${esc(a3.currentCondition)}</textarea>
              </div>
              <div>
                <label style="font-size:11.5px; font-weight:700; color:var(--primary); display:block; margin-bottom:4px;">3. Mục tiêu (Goal)</label>
                <textarea class="textarea" data-a3-field="goal">${esc(a3.goal)}</textarea>
              </div>
              <div>
                <label style="font-size:11.5px; font-weight:700; color:var(--danger); display:block; margin-bottom:4px;">4. Nguyên nhân gốc rễ (Root Causes)</label>
                <textarea class="textarea" data-a3-field="rootCauseSummary" style="min-height:95px;">${esc(a3.rootCauseSummary)}</textarea>
              </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:12px;">
              <div>
                <label style="font-size:11.5px; font-weight:700; color:var(--success); display:block; margin-bottom:4px;">5. Giải pháp & Kế hoạch 5W1H (Countermeasures)</label>
                <textarea class="textarea" data-a3-field="countermeasures" style="min-height:115px;">${esc(a3.countermeasures)}</textarea>
              </div>
              <div>
                <label style="font-size:11.5px; font-weight:700; color:var(--warning); display:block; margin-bottom:4px;">6. Kiểm tra kết quả (Check)</label>
                <textarea class="textarea" data-a3-field="checkResults" style="min-height:95px;">${esc(a3.checkResults)}</textarea>
              </div>
              <div>
                <label style="font-size:11.5px; font-weight:700; color:var(--text-main); display:block; margin-bottom:4px;">7. Chuẩn hóa & Bước tiếp theo (Act)</label>
                <textarea class="textarea" data-a3-field="followUp" style="min-height:85px;">${esc(a3.followUp)}</textarea>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-a3-field]").forEach(el => {
      el.addEventListener("input", e => {
        a3[el.getAttribute("data-a3-field")] = e.target.value;
        window.FlowStore.save();
      });
    });

    const syncBtn = container.querySelector("#a3-auto-sync-btn");
    if (syncBtn) {
      syncBtn.addEventListener("click", () => {
        window.FlowStore.syncProjectToA3();
        renderA3ReportView(container);
        window.FlowApp.toast("Đã đồng bộ dữ liệu sang Báo cáo A3!");
      });
    }

    const printBtn = container.querySelector("#a3-print-btn");
    if (printBtn) printBtn.addEventListener("click", () => window.print());
  }

  window.FlowToolsA3 = {
    renderDashboardView,
    renderA3ReportView
  };
})();
