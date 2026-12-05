(function () {
  let customKeyword = "";

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function detectDomain(project, extraText = "") {
    const kb = window.FLOW_TEMPLATES.aiCoachKnowledge;
    const text = `${project.name} ${project.domain} ${project.problemStatement} ${project.fishbone.effect} ${extraText}`.toLowerCase();

    let bestDomain = kb.domains[0];
    let bestScore = -1;

    kb.domains.forEach(dom => {
      let score = 0;
      dom.keywords.forEach(kw => {
        if (text.includes(kw)) score += 2;
      });
      if (score > bestScore) {
        bestScore = score;
        bestDomain = dom;
      }
    });

    if (project.fishbone.framework === "4P" && bestScore === 0) {
      return kb.domains[1]; // Business
    }
    return bestDomain;
  }

  function generateDynamicKeywordCauses(kw) {
    const clean = kw.trim();
    if (!clean) return [];
    return [
      { catIdx: 0, catLabel: "Con người / Kỹ năng", text: `Nhân sự phụ trách "${clean}" chưa có hướng dẫn thao tác chuẩn (OPL) hoặc thiếu kiểm tra chéo` },
      { catIdx: 1, catLabel: "Thiết bị / Công cụ", text: `Công cụ/Hệ thống phục vụ "${clean}" chưa có cảnh báo sớm khi thông số lệch chuẩn` },
      { catIdx: 2, catLabel: "Đầu vào / Dữ liệu", text: `Chất lượng đầu vào của "${clean}" biến động giữa các lô/ca làm việc nhưng thiếu bước sàng lọc` },
      { catIdx: 3, catLabel: "Quy trình / Phương pháp", text: `Quy trình SOP cho "${clean}" còn bước thủ công dễ sai sót, thiếu cơ chế chống lỗi Poka-Yoke` }
    ];
  }

  function renderAIDrawer(drawerBodyEl) {
    if (!drawerBodyEl) return;
    const project = window.FlowStore.getActiveProject();
    const activeTool = window.FlowStore.state.activeTool;
    const kb = window.FLOW_TEMPLATES.aiCoachKnowledge;
    const domainObj = detectDomain(project, customKeyword);

    let toolSpecificHtml = "";

    if (activeTool === "fishbone" || activeTool === "dashboard") {
      const fbCats = project.fishbone.categories || [];
      const suggestionsMap = domainObj.fishboneSuggestions || {};
      const dynamicItems = customKeyword ? generateDynamicKeywordCauses(customKeyword) : [];

      toolSpecificHtml = `
        <div style="font-size:11.5px; font-weight:700; color:var(--accent-secondary); text-transform:uppercase;">
          🐟 Gợi ý Nguyên nhân Xương Cá (${esc(domainObj.name)})
        </div>

        ${dynamicItems.length > 0 ? `
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${dynamicItems.map((dItem, idx) => {
              const targetCat = fbCats[dItem.catIdx % fbCats.length] || fbCats[0];
              return `
                <div class="ai-suggestion-card" style="border-color:var(--accent-primary);">
                  <div style="font-size:11px; font-weight:700; color:var(--accent-primary); margin-bottom:3px;">
                    ✨ Phân tích theo từ khóa: [${esc(targetCat ? targetCat.name.split(' ')[0] : dItem.catLabel)}]
                  </div>
                  <div style="margin-bottom:7px;">${esc(dItem.text)}</div>
                  <button class="btn btn-sm btn-primary" data-ai-add-fb="${esc(dItem.text)}" data-cat-id="${esc(targetCat ? targetCat.id : '')}">
                    + Thêm vào nhánh ${esc(targetCat ? targetCat.name.split(' ')[0] : '')}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        ` : ""}

        <div style="display:flex; flex-direction:column; gap:8px;">
          ${fbCats.map(cat => {
            const list = suggestionsMap[cat.id] || suggestionsMap.method || [];
            if (!list.length) return "";
            return list.slice(0, 2).map(sug => `
              <div class="ai-suggestion-card">
                <div style="font-size:11px; font-weight:700; color:${cat.color || 'var(--accent-secondary)'}; margin-bottom:4px;">
                  ${esc(cat.icon || "📌")} ${esc(cat.name)}
                </div>
                <div style="margin-bottom:8px;">${esc(sug)}</div>
                <button class="btn btn-sm" style="width:100%;" data-ai-add-fb="${esc(sug)}" data-cat-id="${esc(cat.id)}">
                  + Thêm vào ${esc(cat.name.split(" ")[0])}
                </button>
              </div>
            `).join("");
          }).join("")}
        </div>
      `;
    } else if (activeTool === "five-whys") {
      toolSpecificHtml = `
        <div style="font-size:11.5px; font-weight:700; color:var(--accent-secondary); text-transform:uppercase;">
          🔍 Khung Câu Hỏi Đào Sâu 5 Tầng (5 Whys)
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${kb.fiveWhysPrompts.map((promptText, idx) => `
            <div class="ai-suggestion-card">
              <div style="font-weight:700; color:var(--accent-primary); margin-bottom:4px;">Tầng Why #${idx + 1}</div>
              <div style="margin-bottom:6px;">${esc(promptText)}</div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (activeTool === "pdca") {
      toolSpecificHtml = `
        <div style="font-size:11.5px; font-weight:700; color:var(--accent-secondary); text-transform:uppercase;">
          🔄 Gợi ý Đối sách Chuẩn 5W1H & Poka-Yoke
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${kb.pdcaTemplates.map((tpl, idx) => `
            <div class="ai-suggestion-card">
              <div style="font-weight:700; margin-bottom:4px;">🛠️ ${esc(tpl.what)}</div>
              <div style="font-size:11.5px; color:var(--text-secondary); margin-bottom:4px;"><strong>Why:</strong> ${esc(tpl.why)}</div>
              <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;"><strong>How:</strong> ${esc(tpl.how)}</div>
              <button class="btn btn-sm btn-success" style="width:100%;" data-ai-add-pdca="${idx}">
                + Thêm vào Bảng 5W1H
              </button>
            </div>
          `).join("")}
        </div>
      `;
    } else {
      toolSpecificHtml = `
        <div style="font-size:11.5px; font-weight:700; color:var(--accent-secondary); text-transform:uppercase;">
          💡 Gợi ý Tư duy Chiến lược & Sáng tạo
        </div>
        <div class="ai-suggestion-card">
          <div style="font-weight:700; margin-bottom:4px;">🎯 Nguyên tắc Pareto 80/20</div>
          <div style="margin-bottom:8px;">80% hệ quả thường xuất phát từ 20% nguyên nhân cốt lõi. Hãy ưu tiên chọn ra 2-3 hạng mục thuộc góc <strong>Quick Wins</strong> để đưa vào bảng 5W1H trước.</div>
          <button class="btn btn-sm" style="width:100%;" id="ai-quick-sync-a3">🔄 Đồng bộ toàn dự án sang Báo cáo A3</button>
        </div>
        <div class="ai-suggestion-card">
          <div style="font-weight:700; margin-bottom:4px;">🎩 Mẹo sử dụng 6 Chiếc Mũ Tư Duy</div>
          <div>Luôn bắt đầu bằng <strong>Mũ Xanh Dương</strong> (xác định mục tiêu) → <strong>Mũ Trắng</strong> (dữ liệu) → <strong>Mũ Xanh Lá</strong> (giải pháp) → <strong>Mũ Vàng & Đen</strong> (đánh giá lợi ích/rủi ro) trước khi chốt kế hoạch PDCA.</div>
        </div>
      `;
    }

    drawerBodyEl.innerHTML = `
      <!-- Smart Keyword Brainstorm Box -->
      <div style="background:var(--bg-primary); border:1px solid var(--border-highlight); border-radius:var(--radius-sm); padding:11px;">
        <label style="font-size:11px; font-weight:700; color:var(--text-secondary); display:block; margin-bottom:5px;">
          🧠 Phân tích nhanh theo vấn đề / từ khóa của bạn:
        </label>
        <div style="display:flex; gap:6px;">
          <input class="input" id="ai-custom-kw" style="padding:6px 9px; font-size:12px;"
                 value="${esc(customKeyword)}" placeholder="VD: giao hàng trễ, lỗi lắp ráp, giảm doanh số..." />
          <button class="btn btn-ai btn-sm" id="ai-kw-btn">Gợi ý</button>
        </div>
        <div style="font-size:11px; color:var(--text-muted); margin-top:6px;">
          Ngữ cảnh nhận diện: <strong style="color:var(--text-primary);">${esc(domainObj.name)}</strong>
        </div>
      </div>

      ${toolSpecificHtml}
    `;

    // Bind AI Drawer Events
    const kwInp = drawerBodyEl.querySelector("#ai-custom-kw");
    const kwBtn = drawerBodyEl.querySelector("#ai-kw-btn");
    const runKw = () => {
      if (kwInp) {
        customKeyword = kwInp.value.trim();
        renderAIDrawer(drawerBodyEl);
      }
    };
    if (kwBtn) kwBtn.addEventListener("click", runKw);
    if (kwInp) kwInp.addEventListener("keydown", e => { if (e.key === "Enter") runKw(); });

    drawerBodyEl.querySelectorAll("[data-ai-add-fb]").forEach(btn => {
      btn.addEventListener("click", () => {
        const text = btn.getAttribute("data-ai-add-fb");
        const catId = btn.getAttribute("data-cat-id");
        window.FlowStore.sendToFishbone(text, catId, false, "Trợ lý Tư duy AI");
        window.FlowApp.toast("Đã thêm gợi ý nguyên nhân vào Biểu đồ Xương Cá!");
        window.FlowApp.renderActiveTool();
        window.FlowApp.updateBadges();
      });
    });

    drawerBodyEl.querySelectorAll("[data-ai-add-pdca]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-ai-add-pdca"));
        const tpl = kb.pdcaTemplates[idx];
        if (!tpl) return;
        const act = window.FlowStore.sendToPDCA(tpl.what, tpl.why, "Trợ lý Tư duy AI");
        if (act) act.how = tpl.how;
        window.FlowStore.save();
        window.FlowApp.toast("Đã thêm đối sách mẫu vào bảng PDCA (5W1H)!");
        window.FlowApp.renderActiveTool();
        window.FlowApp.updateBadges();
      });
    });

    const syncBtn = drawerBodyEl.querySelector("#ai-quick-sync-a3");
    if (syncBtn) {
      syncBtn.addEventListener("click", () => {
        window.FlowStore.syncProjectToA3();
        window.FlowApp.switchTool("a3-report");
        window.FlowApp.toast("Đã đồng bộ dữ liệu sang Báo cáo A3 Toyota!");
      });
    }
  }

  window.FlowAICoach = {
    renderAIDrawer
  };
})();

