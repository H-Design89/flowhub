(function () {
  let fbZoom = 1;
  let fbPanX = 0;
  let fbPanY = 0;
  let fbInitializedPan = false;
  let pendingFocusCauseId = null;
  let showThereforeTest = {};

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // =====================================================
  // 1. BIỂU ĐỒ XƯƠNG CÁ TƯƠNG TÁC TRỰC TIẾP TRÊN SƠ ĐỒ
  // =====================================================
  function renderFishboneView(container) {
    const project = window.FlowStore.getActiveProject();
    const fb = project.fishbone;
    const cats = fb.categories || [];

    const pairsCount = Math.max(1, Math.ceil(cats.length / 2));
    const pairSpacing = 370;
    const spineLength = pairsCount * pairSpacing + 180;
    const maxCausesInCat = cats.reduce((m, c) => Math.max(m, (c.causes || []).length), 0);
    const stageW = Math.max(2800, spineLength + 900);
    const stageH = Math.max(1600, (maxCausesInCat * 64 + 400) * 2);
    const spineY = Math.round(stageH / 2);
    const spineStartX = Math.round((stageW - spineLength - 240) / 2);
    const spineEndX = spineStartX + spineLength;

    let svgLines = `
      <!-- Tail -->
      <polygon points="${spineStartX - 38},${spineY - 40} ${spineStartX + 4},${spineY} ${spineStartX - 38},${spineY + 40}"
               fill="rgba(79, 70, 229, 0.15)" stroke="var(--text-secondary)" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Central Spine -->
      <line x1="${spineStartX}" y1="${spineY}" x2="${spineEndX}" y2="${spineY}"
            stroke="var(--text-secondary)" stroke-width="4.5" stroke-linecap="round" />
    `;

    let htmlNodes = `
      <!-- Editable Fish Head (Problem / Effect) -->
      <div class="fb-head-node" style="left:${spineEndX}px; top:${spineY}px;">
        <div style="font-size:10px; font-weight:700; opacity:0.8; letter-spacing:0.06em; margin-bottom:4px;">VẤN ĐỀ / HỆ QUẢ (BẤM ĐỂ SỬA)</div>
        <textarea id="fb-head-input"
                  style="width:100%; border:none; background:transparent; color:#fff; font-family:inherit; font-size:13.5px; font-weight:700; resize:none; outline:none; line-height:1.35;"
                  rows="3">${esc(fb.effect)}</textarea>
      </div>
    `;

    cats.forEach((cat, idx) => {
      const isTop = idx % 2 === 0;
      const pairIndex = Math.floor(idx / 2);
      const attachX = spineEndX - 110 - pairIndex * pairSpacing;
      const causes = cat.causes || [];
      const count = causes.length;
      const ribHeight = Math.max(275, count * 64 + 75);
      const ribSlopeX = 125;
      const tipX = attachX - ribSlopeX;
      const tipY = isTop ? spineY - ribHeight : spineY + ribHeight;
      const color = cat.color || "#4f46e5";

      // Main angled rib line
      svgLines += `
        <line x1="${tipX}" y1="${tipY}" x2="${attachX}" y2="${spineY}"
              stroke="${color}" stroke-width="3" stroke-linecap="round" />
        <circle cx="${attachX}" cy="${spineY}" r="5" fill="${color}" />
      `;

      // Category Header Node with direct "+" button
      const catNodeY = isTop ? tipY - 28 : tipY + 28;
      htmlNodes += `
        <div class="fb-cat-node" style="left:${tipX}px; top:${catNodeY}px; border-color:${color};">
          <span style="font-size:12.5px; font-weight:700;">${esc(cat.icon || "")} ${esc(cat.name)}</span>
          <button class="btn btn-sm btn-primary" data-fb-add-cause="${esc(cat.id)}"
                  style="padding:2px 7px; font-size:12px; border-radius:99px;"
                  title="Thêm nguyên nhân vào nhánh này">+</button>
        </div>
      `;

      // Causes along the rib
      causes.forEach((cause, cIdx) => {
        const ratio = (cIdx + 1) / (Math.max(count, 3) + 0.7);
        const branchAttachX = tipX + (attachX - tipX) * ratio;
        const branchAttachY = tipY + (spineY - tipY) * ratio;
        const branchLen = 215;
        const branchStartX = branchAttachX - branchLen;
        const strokeColor = cause.isRoot ? "#ef4444" : color;

        svgLines += `
          <line x1="${branchStartX}" y1="${branchAttachY}" x2="${branchAttachX}" y2="${branchAttachY}"
                stroke="${strokeColor}" stroke-width="${cause.isRoot ? 2.5 : 1.8}" />
          <circle cx="${branchAttachX}" cy="${branchAttachY}" r="3.5" fill="${strokeColor}" />
        `;

        htmlNodes += `
          <div class="fb-cause-box ${cause.isRoot ? 'is-root' : ''}"
               style="left:${branchStartX}px; top:${branchAttachY - 18}px;">
            <input class="fb-cause-input"
                   id="fb-cause-inp-${esc(cause.id)}"
                   data-fb-cause-inp="${esc(cause.id)}"
                   data-cat="${esc(cat.id)}"
                   value="${esc(cause.text)}"
                   placeholder="Nhập nguyên nhân..." />
            <div class="fb-cause-actions">
              <button class="mm-tool-btn" data-fb-root="${esc(cause.id)}" data-cat="${esc(cat.id)}"
                      title="${cause.isRoot ? 'Bỏ đánh dấu Gốc rễ' : 'Đánh dấu Nguyên nhân gốc'}">🎯</button>
              <button class="mm-tool-btn" data-fb-5whys="${esc(cause.id)}" data-cat="${esc(cat.id)}"
                      title="Đào sâu sang 5 Whys">🔍</button>
              <button class="mm-tool-btn" data-fb-pdca="${esc(cause.id)}" data-cat="${esc(cat.id)}"
                      title="Chuyển sang hành động PDCA">🔄</button>
              <button class="mm-tool-btn" data-fb-del="${esc(cause.id)}" data-cat="${esc(cat.id)}"
                      title="Xóa" style="color:var(--danger);">✕</button>
            </div>
          </div>
        `;
      });
    });

    container.innerHTML = `
      <div class="interactive-board" id="fb-board">
        <!-- Top Floating Controls -->
        <div class="canvas-top-controls">
          <div class="canvas-control-pill">
            <span style="font-size:12px; color:var(--text-secondary); padding:0 4px;">Mô hình:</span>
            <button class="btn btn-sm ${fb.framework === '6M' ? 'btn-primary' : ''}" data-fb-preset="6M">6M (Sản xuất)</button>
            <button class="btn btn-sm ${fb.framework === '4P' ? 'btn-primary' : ''}" data-fb-preset="4P">4P (Kinh doanh)</button>
            <button class="btn btn-sm ${fb.framework === '4S' ? 'btn-primary' : ''}" data-fb-preset="4S">4S (Dịch vụ)</button>
            <button class="btn btn-sm" id="fb-add-cat-btn">+ Nhánh lớn</button>
          </div>

          <div class="canvas-control-pill">
            <button class="btn btn-sm btn-icon" id="fb-zoom-out">➖</button>
            <span id="fb-zoom-label" style="font-size:12px; font-weight:600; min-width:42px; text-align:center;">${Math.round(fbZoom * 100)}%</span>
            <button class="btn btn-sm btn-icon" id="fb-zoom-in">➕</button>
            <button class="btn btn-sm" id="fb-center-btn">🎯 Căn giữa</button>
          </div>
        </div>

        <!-- Stage -->
        <div class="board-stage" id="fb-stage" style="width:${stageW}px; height:${stageH}px;">
          <svg class="board-svg-layer" viewBox="0 0 ${stageW} ${stageH}" style="overflow:visible;">
            ${svgLines}
          </svg>
          <div class="board-html-layer">
            ${htmlNodes}
          </div>
        </div>

        <!-- Bottom Hint Dock -->
        <div class="canvas-dock">
          <span>💡 Bấm nút <strong>+</strong> trên đầu mỗi xương để thêm nguyên nhân</span>
          <span>·</span>
          <span>Bấm vào chữ để sửa trực tiếp</span>
          <span>·</span>
          <span>🎯 Đánh dấu nguyên nhân gốc</span>
        </div>
      </div>
    `;

    const board = container.querySelector("#fb-board");
    const stage = container.querySelector("#fb-stage");

    if (!fbInitializedPan && board) {
      const rect = board.getBoundingClientRect();
      fbPanX = Math.round((rect.width || 1000) / 2 - (stageW / 2) * fbZoom);
      fbPanY = Math.round((rect.height || 620) / 2 - spineY * fbZoom);
      fbInitializedPan = true;
    }

    function applyTransform() {
      if (stage) {
        stage.style.transform = `translate(${fbPanX}px, ${fbPanY}px) scale(${fbZoom})`;
      }
      const lbl = container.querySelector("#fb-zoom-label");
      if (lbl) lbl.textContent = Math.round(fbZoom * 100) + "%";
    }
    applyTransform();

    bindDirectFishboneEvents(container, board, stageW, spineY, applyTransform);

    if (pendingFocusCauseId) {
      const inp = container.querySelector(`#fb-cause-inp-${pendingFocusCauseId}`);
      if (inp) {
        inp.focus();
        inp.select();
      }
      pendingFocusCauseId = null;
    }
  }

  function bindDirectFishboneEvents(container, board, stageW, spineY, applyTransform) {
    const project = window.FlowStore.getActiveProject();
    const fb = project.fishbone;

    // Pan canvas
    let isPanning = false;
    let startX = 0;
    let startY = 0;

    board.addEventListener("mousedown", e => {
      if (
        e.target.closest(".fb-head-node") ||
        e.target.closest(".fb-cat-node") ||
        e.target.closest(".fb-cause-box") ||
        e.target.closest(".canvas-top-controls") ||
        e.target.closest(".canvas-dock")
      ) {
        return;
      }
      isPanning = true;
      board.classList.add("panning");
      startX = e.clientX - fbPanX;
      startY = e.clientY - fbPanY;
    });

    window.addEventListener("mousemove", e => {
      if (!isPanning) return;
      fbPanX = e.clientX - startX;
      fbPanY = e.clientY - startY;
      applyTransform();
    });

    window.addEventListener("mouseup", () => {
      if (isPanning) {
        isPanning = false;
        board.classList.remove("panning");
      }
    });

    board.addEventListener("wheel", e => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      fbZoom = Math.min(1.5, Math.max(0.55, +(fbZoom + delta).toFixed(2)));
      applyTransform();
    }, { passive: false });

    // Zoom & Center buttons
    const zIn = container.querySelector("#fb-zoom-in");
    const zOut = container.querySelector("#fb-zoom-out");
    const centerBtn = container.querySelector("#fb-center-btn");
    if (zIn) zIn.addEventListener("click", () => { fbZoom = Math.min(1.5, +(fbZoom + 0.1).toFixed(2)); applyTransform(); });
    if (zOut) zOut.addEventListener("click", () => { fbZoom = Math.max(0.55, +(fbZoom - 0.1).toFixed(2)); applyTransform(); });
    if (centerBtn) {
      centerBtn.addEventListener("click", () => {
        fbZoom = 1;
        const rect = board.getBoundingClientRect();
        fbPanX = Math.round((rect.width || 1000) / 2 - stageW / 2);
        fbPanY = Math.round((rect.height || 620) / 2 - spineY);
        applyTransform();
      });
    }

    // Head input (Effect)
    const headInp = container.querySelector("#fb-head-input");
    if (headInp) {
      headInp.addEventListener("input", e => {
        fb.effect = e.target.value;
        window.FlowStore.save();
      });
    }

    // Preset framework switcher
    container.querySelectorAll("[data-fb-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const presetKey = btn.getAttribute("data-fb-preset");
        const presetCats = window.FLOW_TEMPLATES.fishbonePresets[presetKey];
        if (!presetCats) return;
        const oldCauses = fb.categories.map(c => c.causes || []);
        fb.framework = presetKey;
        fb.categories = presetCats.map((c, i) => ({
          id: c.id,
          name: c.name,
          icon: c.icon,
          color: c.color,
          causes: oldCauses[i] || []
        }));
        window.FlowStore.save();
        renderFishboneView(container);
      });
    });

    // Add custom category
    const addCatBtn = container.querySelector("#fb-add-cat-btn");
    if (addCatBtn) {
      addCatBtn.addEventListener("click", () => {
        const name = prompt("Nhập tên nhánh xương lớn mới:");
        if (!name || !name.trim()) return;
        const colors = ["#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];
        fb.categories.push({
          id: window.FlowStore.uid("cat"),
          name: name.trim(),
          icon: "📌",
          color: colors[fb.categories.length % colors.length],
          causes: []
        });
        window.FlowStore.save();
        renderFishboneView(container);
      });
    }

    // Add cause directly on rib
    container.querySelectorAll("[data-fb-add-cause]").forEach(btn => {
      btn.addEventListener("click", () => {
        const catId = btn.getAttribute("data-fb-add-cause");
        const cat = fb.categories.find(c => c.id === catId);
        if (!cat) return;
        const newCause = {
          id: window.FlowStore.uid("cause"),
          text: "Nguyên nhân mới",
          impact: "high",
          isRoot: false,
          subCauses: []
        };
        cat.causes.push(newCause);
        pendingFocusCauseId = newCause.id;
        window.FlowStore.save();
        window.FlowApp.updateBadges();
        renderFishboneView(container);
      });
    });

    // Edit cause text inline
    container.querySelectorAll("[data-fb-cause-inp]").forEach(inp => {
      const causeId = inp.getAttribute("data-fb-cause-inp");
      const catId = inp.getAttribute("data-cat");
      inp.addEventListener("input", e => {
        const cat = fb.categories.find(c => c.id === catId);
        const cause = cat && cat.causes.find(x => x.id === causeId);
        if (cause) {
          cause.text = e.target.value;
          window.FlowStore.save();
        }
      });
      inp.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          const cat = fb.categories.find(c => c.id === catId);
          if (!cat) return;
          const nextCause = {
            id: window.FlowStore.uid("cause"),
            text: "Nguyên nhân mới",
            impact: "high",
            isRoot: false,
            subCauses: []
          };
          cat.causes.push(nextCause);
          pendingFocusCauseId = nextCause.id;
          window.FlowStore.save();
          window.FlowApp.updateBadges();
          renderFishboneView(container);
        }
      });
    });

    // Cause actions: Toggle Root, 5 Whys, PDCA, Delete
    container.querySelectorAll("[data-fb-root]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cat = fb.categories.find(c => c.id === btn.getAttribute("data-cat"));
        const cause = cat && cat.causes.find(x => x.id === btn.getAttribute("data-fb-root"));
        if (cause) {
          cause.isRoot = !cause.isRoot;
          window.FlowStore.save();
          renderFishboneView(container);
        }
      });
    });

    container.querySelectorAll("[data-fb-5whys]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cat = fb.categories.find(c => c.id === btn.getAttribute("data-cat"));
        const cause = cat && cat.causes.find(x => x.id === btn.getAttribute("data-fb-5whys"));
        if (cause) {
          window.FlowStore.sendCauseTo5Whys(cause.text, cat.name.split(" ")[0]);
          window.FlowApp.toast("Đã chuyển sang 5 Whys!");
          window.FlowApp.switchTool("five-whys");
        }
      });
    });

    container.querySelectorAll("[data-fb-pdca]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cat = fb.categories.find(c => c.id === btn.getAttribute("data-cat"));
        const cause = cat && cat.causes.find(x => x.id === btn.getAttribute("data-fb-pdca"));
        if (cause) {
          window.FlowStore.sendToPDCA(`Khắc phục: ${cause.text}`, `Nguyên nhân từ ${cat.name.split(" ")[0]}`, "Biểu đồ Xương Cá");
          window.FlowApp.toast("Đã thêm vào Chu trình PDCA!");
          window.FlowApp.updateBadges();
        }
      });
    });

    container.querySelectorAll("[data-fb-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        const cat = fb.categories.find(c => c.id === btn.getAttribute("data-cat"));
        if (cat) {
          cat.causes = cat.causes.filter(x => x.id !== btn.getAttribute("data-fb-del"));
          window.FlowStore.save();
          window.FlowApp.updateBadges();
          renderFishboneView(container);
        }
      });
    });
  }

  // =====================================================
  // 2. 5 WHYS (TINH GỌN, DỄ NHÌN)
  // =====================================================
  function renderFiveWhysView(container) {
    const project = window.FlowStore.getActiveProject();
    const chains = project.fiveWhys || [];

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px; max-width:920px; margin:0 auto; width:100%;">
        <div style="display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:13px; color:var(--text-secondary);">Hỏi "Tại sao?" liên tiếp để tìm ra nguyên nhân gốc rễ và giải pháp.</span>
          <button class="btn btn-primary btn-sm" id="add-why-chain-btn">+ Thêm nhánh 5 Whys</button>
        </div>

        ${chains.map(chain => {
          const isTesting = Boolean(showThereforeTest[chain.id]);
          const reversedSteps = [...(chain.whys || [])].reverse();
          return `
            <div class="card" style="display:flex; flex-direction:column; gap:12px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                <input class="input" style="font-weight:700; font-size:14px;"
                       data-chain-title="${esc(chain.id)}" value="${esc(chain.title)}" />
                <div style="display:flex; gap:6px; flex-shrink:0;">
                  <button class="btn btn-sm" data-toggle-therefore="${esc(chain.id)}">🔄 Kiểm tra ngược</button>
                  <button class="btn btn-sm btn-icon" data-del-chain="${esc(chain.id)}">🗑️</button>
                </div>
              </div>

              <div>
                <label style="font-size:11px; font-weight:600; color:var(--text-muted); display:block; margin-bottom:4px;">Hiện tượng ban đầu</label>
                <input class="input" data-chain-symptom="${esc(chain.id)}" value="${esc(chain.symptom)}" />
              </div>

              <div style="display:flex; flex-direction:column; gap:8px; padding-left:8px; border-left:2px solid var(--border-strong);">
                ${(chain.whys || []).map((wText, wIdx) => `
                  <div style="display:flex; align-items:center; gap:8px;">
                    <span class="badge" style="min-width:58px; justify-content:center; background:var(--primary-soft); color:var(--primary);">Why ${wIdx + 1}</span>
                    <input class="input" data-why-input="${wIdx}" data-chain="${esc(chain.id)}" value="${esc(wText)}" />
                    <button class="btn btn-sm btn-icon" data-del-why-step="${wIdx}" data-chain="${esc(chain.id)}">✕</button>
                  </div>
                `).join("")}
                <div>
                  <button class="btn btn-sm" data-add-why-step="${esc(chain.id)}">+ Thêm câu hỏi Tại sao</button>
                </div>
              </div>

              ${isTesting ? `
                <div style="background:var(--warning-soft); padding:12px; border-radius:var(--radius-sm); font-size:12.5px; line-height:1.6;">
                  <strong>🔄 Đọc ngược kiểm chứng logic:</strong><br/>
                  🎯 Gốc rễ: <strong>${esc(chain.rootCause || "(Chưa nhập)")}</strong>
                  ${reversedSteps.map(s => `<br/>↳ Vì vậy: ${esc(s)}`).join("")}
                </div>
              ` : ""}

              <div class="grid-2" style="padding-top:6px; border-top:1px solid var(--border);">
                <div>
                  <label style="font-size:11px; font-weight:700; color:var(--danger); display:block; margin-bottom:4px;">🎯 Nguyên nhân gốc rễ</label>
                  <textarea class="textarea" data-chain-root="${esc(chain.id)}">${esc(chain.rootCause)}</textarea>
                </div>
                <div>
                  <label style="font-size:11px; font-weight:700; color:var(--success); display:block; margin-bottom:4px;">🛠️ Giải pháp khắc phục</label>
                  <textarea class="textarea" data-chain-counter="${esc(chain.id)}">${esc(chain.countermeasure)}</textarea>
                </div>
              </div>

              <div style="display:flex; justify-content:flex-end;">
                <button class="btn btn-sm btn-success" data-why-to-pdca="${esc(chain.id)}">🚀 Chuyển giải pháp sang PDCA</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    bindFiveWhysEvents(container);
  }

  function bindFiveWhysEvents(container) {
    const project = window.FlowStore.getActiveProject();

    const addChainBtn = container.querySelector("#add-why-chain-btn");
    if (addChainBtn) {
      addChainBtn.addEventListener("click", () => {
        project.fiveWhys.push({
          id: window.FlowStore.uid("why"),
          title: `Nhánh điều tra #${project.fiveWhys.length + 1}`,
          symptom: project.fishbone.effect || "",
          whys: ["Tại sao? → ", "Tại sao? → ", "Tại sao? → "],
          rootCause: "",
          countermeasure: ""
        });
        window.FlowStore.save();
        renderFiveWhysView(container);
      });
    }

    container.querySelectorAll("[data-chain-title]").forEach(inp => {
      inp.addEventListener("input", e => {
        const c = project.fiveWhys.find(x => x.id === inp.getAttribute("data-chain-title"));
        if (c) { c.title = e.target.value; window.FlowStore.save(); }
      });
    });

    container.querySelectorAll("[data-chain-symptom]").forEach(inp => {
      inp.addEventListener("input", e => {
        const c = project.fiveWhys.find(x => x.id === inp.getAttribute("data-chain-symptom"));
        if (c) { c.symptom = e.target.value; window.FlowStore.save(); }
      });
    });

    container.querySelectorAll("[data-chain-root]").forEach(inp => {
      inp.addEventListener("input", e => {
        const c = project.fiveWhys.find(x => x.id === inp.getAttribute("data-chain-root"));
        if (c) { c.rootCause = e.target.value; window.FlowStore.save(); }
      });
    });

    container.querySelectorAll("[data-chain-counter]").forEach(inp => {
      inp.addEventListener("input", e => {
        const c = project.fiveWhys.find(x => x.id === inp.getAttribute("data-chain-counter"));
        if (c) { c.countermeasure = e.target.value; window.FlowStore.save(); }
      });
    });

    container.querySelectorAll("[data-why-input]").forEach(inp => {
      inp.addEventListener("input", e => {
        const c = project.fiveWhys.find(x => x.id === inp.getAttribute("data-chain"));
        const wIdx = Number(inp.getAttribute("data-why-input"));
        if (c && c.whys) { c.whys[wIdx] = e.target.value; window.FlowStore.save(); }
      });
    });

    container.querySelectorAll("[data-add-why-step]").forEach(btn => {
      btn.addEventListener("click", () => {
        const c = project.fiveWhys.find(x => x.id === btn.getAttribute("data-add-why-step"));
        if (c) { c.whys.push("Tại sao? → "); window.FlowStore.save(); renderFiveWhysView(container); }
      });
    });

    container.querySelectorAll("[data-del-why-step]").forEach(btn => {
      btn.addEventListener("click", () => {
        const c = project.fiveWhys.find(x => x.id === btn.getAttribute("data-chain"));
        const wIdx = Number(btn.getAttribute("data-del-why-step"));
        if (c && c.whys.length > 1) { c.whys.splice(wIdx, 1); window.FlowStore.save(); renderFiveWhysView(container); }
      });
    });

    container.querySelectorAll("[data-toggle-therefore]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-therefore");
        showThereforeTest[id] = !showThereforeTest[id];
        renderFiveWhysView(container);
      });
    });

    container.querySelectorAll("[data-del-chain]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (project.fiveWhys.length <= 1) return;
        project.fiveWhys = project.fiveWhys.filter(x => x.id !== btn.getAttribute("data-del-chain"));
        window.FlowStore.save();
        renderFiveWhysView(container);
      });
    });

    container.querySelectorAll("[data-why-to-pdca]").forEach(btn => {
      btn.addEventListener("click", () => {
        const c = project.fiveWhys.find(x => x.id === btn.getAttribute("data-why-to-pdca"));
        if (!c) return;
        window.FlowStore.sendToPDCA(c.countermeasure || `Khắc phục: ${c.rootCause}`, c.rootCause || c.symptom, "5 Whys");
        window.FlowApp.toast("Đã chuyển giải pháp sang Chu trình PDCA!");
        window.FlowApp.updateBadges();
      });
    });
  }

  window.FlowToolsCause = {
    renderFishboneView,
    renderFiveWhysView
  };
})();
