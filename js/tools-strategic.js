(function () {
  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function classifyItem(impact, effort) {
    if (impact >= 6 && effort <= 5) return "quick-win";
    if (impact >= 6 && effort > 5) return "major";
    if (impact < 6 && effort <= 5) return "fill-in";
    return "thankless";
  }

  // ==========================================
  // 1. MA TRẬN ƯU TIÊN (TINH GỌN 2x2)
  // ==========================================
  function renderPriorityMatrixView(container) {
    const project = window.FlowStore.getActiveProject();
    const pm = project.priorityMatrix;
    const items = pm.items || [];

    items.forEach(it => {
      it.category = classifyItem(Number(it.impact) || 5, Number(it.effort) || 5);
    });

    const quadrants = [
      { key: "quick-win", title: "🟢 1. Thắng lợi nhanh (Làm ngay)", sub: "Tác động Cao · Công sức Thấp", color: "#10b981" },
      { key: "major", title: "🔵 2. Dự án trọng điểm (Lập kế hoạch)", sub: "Tác động Cao · Công sức Cao", color: "#4f46e5" },
      { key: "fill-in", title: "🟡 3. Việc bổ trợ (Làm khi rảnh)", sub: "Tác động Thấp · Công sức Thấp", color: "#f59e0b" },
      { key: "thankless", title: "🔴 4. Tốn sức ít hiệu quả (Cắt giảm)", sub: "Tác động Thấp · Công sức Cao", color: "#ef4444" }
    ];

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px; max-width:1100px; margin:0 auto; width:100%;">
        <!-- Quick Add Bar -->
        <div class="card" style="display:grid; grid-template-columns: 1fr 140px 140px auto; gap:12px; align-items:end;">
          <div>
            <label style="font-size:11.5px; font-weight:600; color:var(--text-secondary); display:block; margin-bottom:4px;">Giải pháp / Hạng mục</label>
            <input class="input" id="pm-new-text" placeholder="Nhập hạng mục công việc..." />
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:600; color:var(--text-secondary); display:block; margin-bottom:4px;">Tác động: <strong id="pm-imp-val">8</strong>/10</label>
            <input type="range" min="1" max="10" value="8" id="pm-new-impact" style="width:100%;" />
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:600; color:var(--text-secondary); display:block; margin-bottom:4px;">Công sức: <strong id="pm-eff-val">3</strong>/10</label>
            <input type="range" min="1" max="10" value="3" id="pm-new-effort" style="width:100%;" />
          </div>
          <button class="btn btn-primary" id="pm-add-btn">+ Thêm</button>
        </div>

        <!-- 2x2 Grid -->
        <div class="grid-2">
          ${quadrants.map(q => {
            const qItems = items.filter(x => x.category === q.key);
            return `
              <div class="card" style="border-top: 3px solid ${q.color}; min-height:220px; display:flex; flex-direction:column; gap:10px;">
                <div>
                  <div style="font-size:14px; font-weight:700;">${q.title}</div>
                  <div style="font-size:11.5px; color:var(--text-muted);">${q.sub}</div>
                </div>
                <div style="display:flex; flex-direction:column; gap:7px;">
                  ${qItems.map(it => `
                    <div style="background:var(--bg-muted); border-radius:8px; padding:8px 10px; display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:12.5px;">
                      <div>
                        <div style="font-weight:600;">${esc(it.text)}</div>
                        <div style="font-size:11px; color:var(--text-muted); margin-top:2px;">Tác động ${it.impact}/10 · Công sức ${it.effort}/10</div>
                      </div>
                      <div style="display:flex; gap:4px; flex-shrink:0;">
                        <button class="btn btn-sm btn-success" data-pm-to-pdca="${esc(it.id)}" title="Chuyển sang PDCA">🔄 PDCA</button>
                        <button class="btn btn-sm btn-icon" data-del-pm="${esc(it.id)}">✕</button>
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    const projectRef = window.FlowStore.getActiveProject();
    const impSlider = container.querySelector("#pm-new-impact");
    const effSlider = container.querySelector("#pm-new-effort");
    const impVal = container.querySelector("#pm-imp-val");
    const effVal = container.querySelector("#pm-eff-val");
    if (impSlider && impVal) impSlider.addEventListener("input", e => { impVal.textContent = e.target.value; });
    if (effSlider && effVal) effSlider.addEventListener("input", e => { effVal.textContent = e.target.value; });

    const addBtn = container.querySelector("#pm-add-btn");
    const txtInput = container.querySelector("#pm-new-text");
    const addFn = () => {
      if (!txtInput || !txtInput.value.trim()) return;
      const imp = Number(impSlider ? impSlider.value : 8);
      const eff = Number(effSlider ? effSlider.value : 3);
      projectRef.priorityMatrix.items.push({
        id: window.FlowStore.uid("pm"),
        text: txtInput.value.trim(),
        impact: imp,
        effort: eff,
        category: classifyItem(imp, eff)
      });
      window.FlowStore.save();
      renderPriorityMatrixView(container);
      window.FlowApp.updateBadges();
    };
    if (addBtn) addBtn.addEventListener("click", addFn);
    if (txtInput) txtInput.addEventListener("keydown", e => { if (e.key === "Enter") addFn(); });

    container.querySelectorAll("[data-del-pm]").forEach(btn => {
      btn.addEventListener("click", () => {
        projectRef.priorityMatrix.items = projectRef.priorityMatrix.items.filter(x => x.id !== btn.getAttribute("data-del-pm"));
        window.FlowStore.save();
        renderPriorityMatrixView(container);
        window.FlowApp.updateBadges();
      });
    });

    container.querySelectorAll("[data-pm-to-pdca]").forEach(btn => {
      btn.addEventListener("click", () => {
        const it = projectRef.priorityMatrix.items.find(x => x.id === btn.getAttribute("data-pm-to-pdca"));
        if (!it) return;
        window.FlowStore.sendToPDCA(it.text, `Ưu tiên từ Ma trận (${it.impact}/10)`, "Ma trận Ưu tiên");
        window.FlowApp.toast("Đã chuyển sang Chu trình PDCA!");
        window.FlowApp.updateBadges();
      });
    });
  }

  // ==========================================
  // 2. PHÂN TÍCH SWOT (TINH GỌN 2x2)
  // ==========================================
  function renderSWOTView(container) {
    const project = window.FlowStore.getActiveProject();
    const swot = project.swot;

    const sections = [
      { key: "strengths", title: "💪 Điểm mạnh (Strengths)", color: "#10b981", placeholder: "Thêm điểm mạnh nội tại..." },
      { key: "weaknesses", title: "🩹 Điểm yếu (Weaknesses)", color: "#f59e0b", placeholder: "Thêm điểm yếu cần khắc phục..." },
      { key: "opportunities", title: "🌟 Cơ hội (Opportunities)", color: "#06b6d4", placeholder: "Thêm cơ hội từ bên ngoài..." },
      { key: "threats", title: "⚡ Thách thức (Threats)", color: "#ef4444", placeholder: "Thêm rủi ro / thách thức..." }
    ];

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px; max-width:1100px; margin:0 auto; width:100%;">
        <div class="grid-2">
          ${sections.map(sec => {
            const list = swot[sec.key] || [];
            return `
              <div class="card" style="border-top: 3px solid ${sec.color}; min-height:220px; display:flex; flex-direction:column; gap:10px;">
                <div style="font-size:14px; font-weight:700;">${sec.title}</div>
                <div style="display:flex; gap:6px;">
                  <input class="input" id="swot-input-${sec.key}" placeholder="${sec.placeholder}" />
                  <button class="btn btn-primary btn-sm" data-add-swot="${sec.key}">+</button>
                </div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                  ${list.map((txt, idx) => `
                    <div style="background:var(--bg-muted); border-radius:6px; padding:7px 10px; display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:12.5px;">
                      <span>${esc(txt)}</span>
                      <div style="display:flex; gap:4px; flex-shrink:0;">
                        <button class="btn btn-sm" data-swot-to-pdca="${sec.key}" data-idx="${idx}" title="Chuyển thành hành động PDCA" style="padding:1px 6px; font-size:11px;">🔄</button>
                        <button class="btn btn-sm btn-icon" data-del-swot="${sec.key}" data-idx="${idx}" style="padding:1px 5px;">✕</button>
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;

    container.querySelectorAll("[data-add-swot]").forEach(btn => {
      const key = btn.getAttribute("data-add-swot");
      const inp = container.querySelector(`#swot-input-${key}`);
      const addFn = () => {
        if (!inp || !inp.value.trim()) return;
        swot[key].push(inp.value.trim());
        window.FlowStore.save();
        renderSWOTView(container);
        window.FlowApp.updateBadges();
      };
      btn.addEventListener("click", addFn);
      if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") addFn(); });
    });

    container.querySelectorAll("[data-del-swot]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-del-swot");
        const idx = Number(btn.getAttribute("data-idx"));
        swot[key].splice(idx, 1);
        window.FlowStore.save();
        renderSWOTView(container);
        window.FlowApp.updateBadges();
      });
    });

    container.querySelectorAll("[data-swot-to-pdca]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-swot-to-pdca");
        const idx = Number(btn.getAttribute("data-idx"));
        const txt = swot[key][idx];
        if (!txt) return;
        window.FlowStore.sendToPDCA(txt, "Từ phân tích SWOT", "SWOT");
        window.FlowApp.toast("Đã chuyển sang Chu trình PDCA!");
        window.FlowApp.updateBadges();
      });
    });
  }

  window.FlowToolsStrategic = {
    renderPriorityMatrixView,
    renderSWOTView
  };
})();
