(function () {
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderPDCAView(container) {
    const project = window.FlowStore.getActiveProject();
    const pdca = project.pdca;
    const actions = pdca.doActions || [];
    const avgProgress = actions.length > 0
      ? Math.round(actions.reduce((acc, a) => acc + (Number(a.progress) || 0), 0) / actions.length)
      : 0;
    const metrics = pdca.check.metrics || [];

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px; max-width:1180px; margin:0 auto; width:100%;">
        <!-- 4-Step Progress Summary Bar -->
        <div class="grid-4">
          <div class="card" style="border-top:3px solid #4f46e5; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#4f46e5;">1. PLAN (KẾ HOẠCH)</div>
            <div style="font-size:13px; font-weight:600; margin-top:4px;">Mục tiêu & KPI kỳ vọng</div>
          </div>
          <div class="card" style="border-top:3px solid #06b6d4; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#06b6d4;">2. DO (THỰC HIỆN 5W1H)</div>
            <div style="font-size:13px; font-weight:600; margin-top:4px;">${actions.length} đầu việc · Tiến độ ${avgProgress}%</div>
          </div>
          <div class="card" style="border-top:3px solid #f59e0b; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#f59e0b;">3. CHECK (KIỂM TRA)</div>
            <div style="font-size:13px; font-weight:600; margin-top:4px;">${metrics.length} chỉ số đo lường</div>
          </div>
          <div class="card" style="border-top:3px solid #10b981; padding:12px 14px;">
            <div style="font-size:11px; font-weight:700; color:#10b981;">4. ACT (CHUẨN HÓA)</div>
            <div style="font-size:13px; font-weight:600; margin-top:4px;">Tiêu chuẩn SOP & Nhân rộng</div>
          </div>
        </div>

        <!-- P - PLAN -->
        <div class="card">
          <div style="font-size:14px; font-weight:700; margin-bottom:12px; color:#4f46e5;">P · Lập Kế Hoạch (Plan)</div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <label style="font-size:11.5px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Mục tiêu cải tiến (SMART)</label>
              <input class="input" id="pdca-plan-obj" value="${esc(pdca.plan.objective)}" placeholder="Nhập mục tiêu cụ thể..." />
            </div>
            <div class="grid-3">
              <div>
                <label style="font-size:11.5px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Chỉ số hiện tại (Baseline)</label>
                <input class="input" id="pdca-plan-baseline" value="${esc(pdca.plan.kpiBaseline)}" />
              </div>
              <div>
                <label style="font-size:11.5px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Chỉ số mục tiêu (Target)</label>
                <input class="input" id="pdca-plan-target" value="${esc(pdca.plan.kpiTarget)}" />
              </div>
              <div>
                <label style="font-size:11.5px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Hạn hoàn thành</label>
                <input type="date" class="input" id="pdca-plan-date" value="${esc(pdca.plan.targetDate)}" />
              </div>
            </div>
          </div>
        </div>

        <!-- D - DO (5W1H Table) -->
        <div class="card">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
            <span style="font-size:14px; font-weight:700; color:#06b6d4;">D · Bảng Thực Thi Hành Động (5W1H)</span>
            <button class="btn btn-primary btn-sm" id="add-5w1h-btn">+ Thêm công việc</button>
          </div>

          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="min-width:220px;">Công việc (What)</th>
                  <th style="min-width:170px;">Mục đích (Why)</th>
                  <th style="min-width:130px;">Phụ trách (Who)</th>
                  <th style="min-width:125px;">Hạn (When)</th>
                  <th style="min-width:170px;">Cách làm (How)</th>
                  <th style="min-width:130px;">Tiến độ</th>
                  <th style="width:40px;"></th>
                </tr>
              </thead>
              <tbody>
                ${actions.map(act => `
                  <tr>
                    <td><input class="input" data-act-field="what" data-act-id="${esc(act.id)}" value="${esc(act.what)}" /></td>
                    <td><input class="input" data-act-field="why" data-act-id="${esc(act.id)}" value="${esc(act.why)}" /></td>
                    <td><input class="input" data-act-field="who" data-act-id="${esc(act.id)}" value="${esc(act.who)}" /></td>
                    <td><input type="date" class="input" data-act-field="when" data-act-id="${esc(act.id)}" value="${esc(act.when)}" /></td>
                    <td><input class="input" data-act-field="how" data-act-id="${esc(act.id)}" value="${esc(act.how)}" /></td>
                    <td>
                      <div style="display:flex; align-items:center; gap:6px;">
                        <input type="range" min="0" max="100" step="10" value="${Number(act.progress) || 0}"
                               data-act-progress="${esc(act.id)}" style="flex:1; cursor:pointer;" />
                        <span style="font-size:11.5px; font-weight:600; min-width:34px;" id="prog-lbl-${esc(act.id)}">${Number(act.progress) || 0}%</span>
                      </div>
                    </td>
                    <td>
                      <button class="btn btn-sm btn-icon" data-del-act="${esc(act.id)}">✕</button>
                    </td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <!-- C (CHECK) & A (ACT) -->
        <div class="grid-2">
          <div class="card">
            <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
              <span style="font-size:14px; font-weight:700; color:#f59e0b;">C · Kiểm Tra Kết Quả (Check)</span>
              <button class="btn btn-sm" id="add-check-metric-btn">+ Thêm chỉ số</button>
            </div>
            <textarea class="textarea" id="pdca-check-summary" style="margin-bottom:10px;"
                      placeholder="Nhận xét kết quả đạt được...">${esc(pdca.check.summary)}</textarea>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${metrics.map(m => `
                <div style="background:var(--bg-muted); padding:8px 10px; border-radius:var(--radius-sm); display:grid; grid-template-columns: 1.4fr 1fr 1fr auto; gap:8px; align-items:center;">
                  <input class="input" style="padding:5px 8px; font-size:12px;" data-metric-field="name" data-metric-id="${esc(m.id)}" value="${esc(m.name)}" />
                  <div style="font-size:11.5px;">Trước: <input type="number" step="any" class="input" style="width:65px; padding:4px 6px; display:inline-block;" data-metric-field="before" data-metric-id="${esc(m.id)}" value="${m.before}" /></div>
                  <div style="font-size:11.5px;">Sau: <input type="number" step="any" class="input" style="width:65px; padding:4px 6px; display:inline-block;" data-metric-field="after" data-metric-id="${esc(m.id)}" value="${m.after}" /></div>
                  <button class="btn btn-sm btn-icon" data-del-metric="${esc(m.id)}">✕</button>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="card">
            <div style="font-size:14px; font-weight:700; margin-bottom:10px; color:#10b981;">A · Chuẩn Hóa & Duy Trì (Act)</div>
            <div style="display:flex; flex-direction:column; gap:10px;">
              <div>
                <label style="font-size:11.5px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Tiêu chuẩn hóa quy trình (SOP)</label>
                <textarea class="textarea" id="pdca-act-std">${esc(pdca.act.standardization)}</textarea>
              </div>
              <div>
                <label style="font-size:11.5px; color:var(--text-secondary); font-weight:600; display:block; margin-bottom:4px;">Nhân rộng & Kế hoạch tiếp theo</label>
                <textarea class="textarea" id="pdca-act-exp">${esc(pdca.act.expansion)}</textarea>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    bindPDCAEvents(container);
  }

  function bindPDCAEvents(container) {
    const project = window.FlowStore.getActiveProject();
    const pdca = project.pdca;

    const bindInput = (sel, obj, key) => {
      const el = container.querySelector(sel);
      if (el) el.addEventListener("input", e => { obj[key] = e.target.value; window.FlowStore.save(); });
    };

    bindInput("#pdca-plan-obj", pdca.plan, "objective");
    bindInput("#pdca-plan-baseline", pdca.plan, "kpiBaseline");
    bindInput("#pdca-plan-target", pdca.plan, "kpiTarget");
    bindInput("#pdca-plan-date", pdca.plan, "targetDate");
    bindInput("#pdca-check-summary", pdca.check, "summary");
    bindInput("#pdca-act-std", pdca.act, "standardization");
    bindInput("#pdca-act-exp", pdca.act, "expansion");

    const add5w1hBtn = container.querySelector("#add-5w1h-btn");
    if (add5w1hBtn) {
      add5w1hBtn.addEventListener("click", () => {
        window.FlowStore.sendToPDCA("Hạng mục mới", "", "PDCA");
        renderPDCAView(container);
        window.FlowApp.updateBadges();
      });
    }

    container.querySelectorAll("[data-act-field]").forEach(el => {
      el.addEventListener("input", e => {
        const act = pdca.doActions.find(a => a.id === el.getAttribute("data-act-id"));
        if (act) { act[el.getAttribute("data-act-field")] = e.target.value; window.FlowStore.save(); }
      });
    });

    container.querySelectorAll("[data-act-progress]").forEach(rng => {
      rng.addEventListener("input", e => {
        const id = rng.getAttribute("data-act-progress");
        const val = Number(e.target.value);
        const lbl = container.querySelector(`#prog-lbl-${id}`);
        if (lbl) lbl.textContent = val + "%";
        const act = pdca.doActions.find(a => a.id === id);
        if (act) { act.progress = val; window.FlowStore.save(); }
      });
      rng.addEventListener("change", () => renderPDCAView(container));
    });

    container.querySelectorAll("[data-del-act]").forEach(btn => {
      btn.addEventListener("click", () => {
        pdca.doActions = pdca.doActions.filter(a => a.id !== btn.getAttribute("data-del-act"));
        window.FlowStore.save();
        renderPDCAView(container);
        window.FlowApp.updateBadges();
      });
    });

    const addMetricBtn = container.querySelector("#add-check-metric-btn");
    if (addMetricBtn) {
      addMetricBtn.addEventListener("click", () => {
        pdca.check.metrics.push({ id: window.FlowStore.uid("m"), name: "Chỉ số mới", before: 10, after: 5, target: 5, unit: "%" });
        window.FlowStore.save();
        renderPDCAView(container);
      });
    }

    container.querySelectorAll("[data-metric-field]").forEach(inp => {
      inp.addEventListener("change", e => {
        const m = pdca.check.metrics.find(x => x.id === inp.getAttribute("data-metric-id"));
        const field = inp.getAttribute("data-metric-field");
        if (m) {
          m[field] = field === "name" ? e.target.value : Number(e.target.value);
          window.FlowStore.save();
        }
      });
    });

    container.querySelectorAll("[data-del-metric]").forEach(btn => {
      btn.addEventListener("click", () => {
        pdca.check.metrics = pdca.check.metrics.filter(x => x.id !== btn.getAttribute("data-del-metric"));
        window.FlowStore.save();
        renderPDCAView(container);
      });
    });
  }

  window.FlowToolsPDCA = { renderPDCAView };
})();
