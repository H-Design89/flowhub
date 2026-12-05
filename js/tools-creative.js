(function () {
  let mmZoom = 0.95;
  let mmPanX = 0;
  let mmPanY = 0;
  let mmLastCx = null;
  let mmLastCy = null;
  let mmInitializedPan = false;
  let selectedNodeId = "mm-root";
  let pendingFocusNodeId = null;

  let activeHatKey = "blue";
  let hatTimerSeconds = 180;
  let hatTimerInterval = null;

  function esc(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function findNodeAndParent(node, targetId, parent = null) {
    if (!node) return null;
    if (node.id === targetId) return { node, parent };
    for (const child of (node.children || [])) {
      const found = findNodeAndParent(child, targetId, node);
      if (found) return found;
    }
    return null;
  }

  function estimateNodeWidth(node, isRoot) {
    const raw = (node && node.text) ? String(node.text) : "";
    const longestLineLen = raw.split("\n").reduce((max, ln) => Math.max(max, ln.length), 10);
    if (isRoot) {
      return Math.min(275, Math.max(205, longestLineLen * 8.5 + 44));
    }
    return Math.min(235, Math.max(145, longestLineLen * 7.6 + 34));
  }

  function estimateNodeLines(node, isRoot) {
    const raw = (node && node.text) ? String(node.text) : "";
    if (!raw) return 1;
    const charsPerLine = isRoot ? 25 : 23;
    let totalLines = 0;
    raw.split("\n").forEach(paragraph => {
      totalLines += Math.max(1, Math.ceil(paragraph.length / charsPerLine));
    });
    return totalLines;
  }

  // Recursive Subtree Height Calculator with multi-line box height awareness so boxes never touch
  function getSubtreeSpan(node, vGap = 94, depth = 1) {
    const lines = estimateNodeLines(node, depth === 0);
    const ownSpan = Math.max(vGap, 54 + lines * 22);
    const children = node.children || [];
    if (children.length === 0) return ownSpan;
    let sum = 0;
    children.forEach((c, idx) => {
      sum += getSubtreeSpan(c, vGap, depth + 1);
      if (idx < children.length - 1) {
        sum += depth === 1 ? 18 : 10;
      }
    });
    return Math.max(ownSpan, sum);
  }

  function getMaxTreeDepth(node, depth = 0) {
    const children = (node && node.children) || [];
    if (children.length === 0) return depth;
    let maxD = depth;
    for (const c of children) {
      maxD = Math.max(maxD, getMaxTreeDepth(c, depth + 1));
    }
    return maxD;
  }

  // Compute spacious (x, y) coordinates for all nodes in the mindmap (unlimited depth & span)
  function computeMindmapLayout(root) {
    const vGap = 94;
    const mainGroupExtraGap = 38; // Extra vertical breathing room between main branch groups
    const horizontalEdgeGap = 105; // Clear horizontal gap between box edges for curved connectors

    const maxDepth = getMaxTreeDepth(root, 0);
    const totalVerticalSpan = getSubtreeSpan(root, vGap, 0);

    // Dynamically expand stage dimensions so even 10-20+ branch levels fit comfortably inside viewBox
    const stageW = Math.max(4000, (maxDepth + 2) * 850);
    const stageH = Math.max(2600, totalVerticalSpan + 900);
    const cx = Math.round(stageW / 2);
    const cy = Math.round(stageH / 2);

    const nodes = [];
    const links = [];

    const rootWidth = estimateNodeWidth(root, true);

    nodes.push({
      node: root,
      x: cx,
      y: cy,
      width: rootWidth,
      side: "center",
      depth: 0,
      color: "#4f46e5"
    });

    const topChildren = root.children || [];
    const rightBranches = [];
    const leftBranches = [];
    topChildren.forEach((b, idx) => {
      if (idx % 2 === 0) rightBranches.push(b);
      else leftBranches.push(b);
    });

    function layoutSubtree(branchList, side, parentX, parentY, parentWidth, depth, inheritedColor) {
      if (!branchList || branchList.length === 0) return;

      const groupGap = depth === 1 ? mainGroupExtraGap : 12;
      const spans = branchList.map(b => getSubtreeSpan(b, vGap, depth));
      const totalSpan = spans.reduce((a, b) => a + b, 0) + Math.max(0, branchList.length - 1) * groupGap;
      let cursorY = parentY - totalSpan / 2;

      branchList.forEach((child, i) => {
        const span = spans[i];
        const childY = cursorY + span / 2;
        const dir = side === "right" ? 1 : -1;
        const childWidth = estimateNodeWidth(child, false);

        // Position child center so there is always `horizontalEdgeGap` px between parent edge and child edge
        const centerDistance = (parentWidth / 2) + horizontalEdgeGap + (childWidth / 2);
        const childX = Math.round(parentX + dir * centerDistance);
        const color = depth === 1 ? (child.color || inheritedColor || "#06b6d4") : inheritedColor;

        nodes.push({
          node: child,
          x: childX,
          y: Math.round(childY),
          width: childWidth,
          side,
          depth,
          color
        });

        // Connect from outer edge of parent box to inner edge of child box
        const startEdgeX = Math.round(parentX + dir * (parentWidth / 2));
        const endEdgeX = Math.round(childX - dir * (childWidth / 2));

        links.push({
          x1: startEdgeX,
          y1: Math.round(parentY),
          x2: endEdgeX,
          y2: Math.round(childY),
          side,
          depth,
          color
        });

        if (child.children && child.children.length > 0) {
          layoutSubtree(child.children, side, childX, childY, childWidth, depth + 1, color);
        }

        cursorY += span + groupGap;
      });
    }

    layoutSubtree(rightBranches, "right", cx, cy, rootWidth, 1, "#06b6d4");
    layoutSubtree(leftBranches, "left", cx, cy, rootWidth, 1, "#10b981");

    return { stageW, stageH, cx, cy, nodes, links };
  }

  // =====================================================
  // 1. SƠ ĐỒ TƯ DUY TƯƠNG TÁC TRỰC TIẾP (DIRECT MINDMAP)
  // =====================================================
  function renderMindmapView(container) {
    const project = window.FlowStore.getActiveProject();
    const mm = project.mindmap;
    const layout = computeMindmapLayout(mm.root);

    const pathsHtml = layout.links.map(lk => {
      const dx = (lk.x2 - lk.x1) * 0.52;
      const c1x = lk.x1 + dx;
      const c2x = lk.x2 - dx;
      const strokeW = lk.depth === 1 ? 3 : 2.2;
      return `<path d="M ${lk.x1} ${lk.y1} C ${c1x} ${lk.y1}, ${c2x} ${lk.y2}, ${lk.x2} ${lk.y2}"
                    fill="none" stroke="${lk.color}" stroke-width="${strokeW}" stroke-linecap="round" />`;
    }).join("");

    const nodesHtml = layout.nodes.map(item => {
      const n = item.node;
      const isRoot = item.depth === 0;
      const isSel = selectedNodeId === n.id;
      const plusSideStyle = item.side === "left"
        ? "left: -13px; top: 50%; transform: translateY(-50%);"
        : "right: -13px; top: 50%; transform: translateY(-50%);";

      return `
        <div class="mm-node ${isRoot ? 'is-root' : ''} ${isSel ? 'selected' : ''}"
             data-node-id="${esc(n.id)}"
             style="left:${item.x}px; top:${item.y}px; width:${item.width}px; ${!isRoot ? `border-color:${item.color};` : ''}">
          
          <!-- Floating Action Pill right above node -->
          <div class="mm-node-toolbar">
            <button class="mm-tool-btn" data-mm-add-child="${esc(n.id)}" title="Thêm nhánh con (Phím Tab)">+ Nhánh con</button>
            ${!isRoot ? `
              <button class="mm-tool-btn" data-mm-add-sibling="${esc(n.id)}" title="Thêm nhánh ngang hàng (Phím Enter)">+ Nhánh ngang</button>
              <button class="mm-tool-btn" data-mm-to-fb="${esc(n.id)}" title="Chuyển sang Biểu đồ Xương cá">🐟</button>
              <button class="mm-tool-btn" data-mm-to-pdca="${esc(n.id)}" title="Chuyển sang hành động PDCA">🔄</button>
              <button class="mm-tool-btn" data-mm-del="${esc(n.id)}" title="Xóa nhánh này" style="color:var(--danger);">✕</button>
            ` : ""}
          </div>

          <!-- Direct Editable Multi-line Textarea right on the node -->
          <textarea rows="1"
                    class="mm-node-input"
                    id="mm-input-${esc(n.id)}"
                    data-mm-input="${esc(n.id)}"
                    placeholder="Nhập nội dung...">${esc(n.text)}</textarea>

          <!-- Quick + Badge on edge of node -->
          <button class="mm-plus-badge"
                  style="${plusSideStyle}"
                  data-mm-add-child="${esc(n.id)}"
                  title="Bấm để thêm nhánh con (+)">+</button>
        </div>
      `;
    }).join("");

    container.innerHTML = `
      <div class="interactive-board" id="mm-board">
        <!-- Top Minimal Floating Controls -->
        <div class="canvas-top-controls">
          <div class="canvas-control-pill">
            <button class="btn btn-sm btn-primary" id="mm-top-add-branch">+ Thêm nhánh chính</button>
          </div>
          <div class="canvas-control-pill">
            <button class="btn btn-sm btn-icon" id="mm-zoom-out" title="Thu nhỏ">➖</button>
            <span id="mm-zoom-label" style="font-size:12px; font-weight:600; min-width:42px; text-align:center;">${Math.round(mmZoom * 100)}%</span>
            <button class="btn btn-sm btn-icon" id="mm-zoom-in" title="Phóng to">➕</button>
            <button class="btn btn-sm" id="mm-center-btn" title="Đưa sơ đồ về chính giữa">🎯 Căn giữa</button>
          </div>
        </div>

        <!-- Pan & Zoom Stage -->
        <div class="board-stage" id="mm-stage" style="width:${layout.stageW}px; height:${layout.stageH}px;">
          <svg class="board-svg-layer" viewBox="0 0 ${layout.stageW} ${layout.stageH}" style="overflow:visible;">
            ${pathsHtml}
          </svg>
          <div class="board-html-layer">
            ${nodesHtml}
          </div>
        </div>

        <!-- Bottom Hint Dock -->
        <div class="canvas-dock">
          <span>💡 <strong>Bấm vào ô</strong> để gõ (tự động xuống dòng)</span>
          <span>·</span>
          <span><strong>Shift + Enter</strong> ngắt dòng</span>
          <span>·</span>
          <span><strong>Tab</strong> tạo nhánh con</span>
          <span>·</span>
          <span><strong>Enter</strong> tạo nhánh ngang</span>
        </div>
      </div>
    `;

    const board = container.querySelector("#mm-board");
    const stage = container.querySelector("#mm-stage");

    // Center stage on first render, or seamlessly compensate if stage center expanded
    if (!mmInitializedPan && board) {
      const rect = board.getBoundingClientRect();
      const w = rect.width || 1100;
      const h = rect.height || 650;
      mmPanX = Math.round(w / 2 - layout.cx * mmZoom);
      mmPanY = Math.round(h / 2 - layout.cy * mmZoom);
      mmInitializedPan = true;
    } else if (mmLastCx !== null && mmLastCy !== null) {
      if (layout.cx !== mmLastCx || layout.cy !== mmLastCy) {
        mmPanX = Math.round(mmPanX - (layout.cx - mmLastCx) * mmZoom);
        mmPanY = Math.round(mmPanY - (layout.cy - mmLastCy) * mmZoom);
      }
    }
    mmLastCx = layout.cx;
    mmLastCy = layout.cy;

    function applyTransform() {
      if (stage) {
        stage.style.transform = `translate(${mmPanX}px, ${mmPanY}px) scale(${mmZoom})`;
      }
      const lbl = container.querySelector("#mm-zoom-label");
      if (lbl) lbl.textContent = Math.round(mmZoom * 100) + "%";
    }
    applyTransform();

    bindDirectMindmapEvents(container, board, layout, applyTransform);

    // If a node was just created, focus and select its input text immediately!
    if (pendingFocusNodeId) {
      const inp = container.querySelector(`#mm-input-${pendingFocusNodeId}`);
      if (inp) {
        inp.focus();
        inp.select();
      }
      pendingFocusNodeId = null;
    }
  }

  function addChildToNode(root, targetNodeId) {
    const found = findNodeAndParent(root, targetNodeId);
    if (!found) return null;
    const parentNode = found.node;
    if (!Array.isArray(parentNode.children)) parentNode.children = [];
    const palette = ["#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#3b82f6"];
    const newChild = {
      id: window.FlowStore.uid("mm"),
      text: "Nhánh mới",
      color: parentNode.id === root.id
        ? palette[parentNode.children.length % palette.length]
        : (parentNode.color || "#06b6d4"),
      children: []
    };
    parentNode.children.push(newChild);
    selectedNodeId = newChild.id;
    pendingFocusNodeId = newChild.id;
    window.FlowStore.save();
    window.FlowApp.updateBadges();
    return newChild;
  }

  function addSiblingToNode(root, targetNodeId) {
    if (targetNodeId === root.id) {
      return addChildToNode(root, root.id);
    }
    const found = findNodeAndParent(root, targetNodeId);
    if (!found || !found.parent) return null;
    const parentNode = found.parent;
    const palette = ["#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#3b82f6"];
    const newSibling = {
      id: window.FlowStore.uid("mm"),
      text: "Nhánh mới",
      color: parentNode.id === root.id
        ? palette[parentNode.children.length % palette.length]
        : (parentNode.color || found.node.color || "#06b6d4"),
      children: []
    };
    const idx = parentNode.children.findIndex(c => c.id === targetNodeId);
    parentNode.children.splice(idx + 1, 0, newSibling);
    selectedNodeId = newSibling.id;
    pendingFocusNodeId = newSibling.id;
    window.FlowStore.save();
    window.FlowApp.updateBadges();
    return newSibling;
  }

  function bindDirectMindmapEvents(container, board, layout, applyTransform) {
    const project = window.FlowStore.getActiveProject();
    const mm = project.mindmap;

    // 1. Pan canvas by dragging empty background
    let isPanning = false;
    let startX = 0;
    let startY = 0;

    board.addEventListener("mousedown", e => {
      if (e.target.closest(".mm-node") || e.target.closest(".canvas-top-controls") || e.target.closest(".canvas-dock")) {
        return;
      }
      isPanning = true;
      board.classList.add("panning");
      startX = e.clientX - mmPanX;
      startY = e.clientY - mmPanY;
    });

    window.addEventListener("mousemove", e => {
      if (!isPanning) return;
      mmPanX = e.clientX - startX;
      mmPanY = e.clientY - startY;
      applyTransform();
    });

    window.addEventListener("mouseup", () => {
      if (isPanning) {
        isPanning = false;
        board.classList.remove("panning");
      }
    });

    // Wheel zoom
    board.addEventListener("wheel", e => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      mmZoom = Math.min(2.0, Math.max(0.2, +(mmZoom + delta).toFixed(2)));
      applyTransform();
    }, { passive: false });

    // Top controls
    const topAddBtn = container.querySelector("#mm-top-add-branch");
    if (topAddBtn) {
      topAddBtn.addEventListener("click", () => {
        addChildToNode(mm.root, mm.root.id);
        renderMindmapView(container);
      });
    }

    const zIn = container.querySelector("#mm-zoom-in");
    const zOut = container.querySelector("#mm-zoom-out");
    const centerBtn = container.querySelector("#mm-center-btn");
    if (zIn) zIn.addEventListener("click", () => { mmZoom = Math.min(2.0, +(mmZoom + 0.1).toFixed(2)); applyTransform(); });
    if (zOut) zOut.addEventListener("click", () => { mmZoom = Math.max(0.2, +(mmZoom - 0.1).toFixed(2)); applyTransform(); });
    if (centerBtn) {
      centerBtn.addEventListener("click", () => {
        mmZoom = 0.95;
        const rect = board.getBoundingClientRect();
        mmPanX = Math.round((rect.width || 1100) / 2 - layout.cx * mmZoom);
        mmPanY = Math.round((rect.height || 650) / 2 - layout.cy * mmZoom);
        applyTransform();
      });
    }

    // 2. Direct Node Selection & Inline Input Editing
    container.querySelectorAll(".mm-node").forEach(nodeEl => {
      nodeEl.addEventListener("mousedown", e => {
        e.stopPropagation();
        const id = nodeEl.getAttribute("data-node-id");
        if (id && selectedNodeId !== id) {
          selectedNodeId = id;
          container.querySelectorAll(".mm-node").forEach(el => {
            el.classList.toggle("selected", el.getAttribute("data-node-id") === id);
          });
        }
      });
    });

    const autoResizeTextarea = ta => {
      if (!ta) return;
      ta.style.height = "auto";
      ta.style.height = Math.max(20, ta.scrollHeight) + "px";
    };

    container.querySelectorAll("[data-mm-input]").forEach(inp => {
      const id = inp.getAttribute("data-mm-input");
      autoResizeTextarea(inp);

      inp.addEventListener("input", e => {
        autoResizeTextarea(inp);
        const found = findNodeAndParent(mm.root, id);
        if (found && found.node) {
          found.node.text = e.target.value;
          window.FlowStore.save();
        }
      });

      inp.addEventListener("change", () => {
        renderMindmapView(container);
      });

      // Keyboard shortcuts right inside the node: Tab -> Add Child, Enter -> Add Sibling, Shift+Enter -> Newline
      inp.addEventListener("keydown", e => {
        if (e.key === "Tab") {
          e.preventDefault();
          addChildToNode(mm.root, id);
          renderMindmapView(container);
        } else if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          addSiblingToNode(mm.root, id);
          renderMindmapView(container);
        }
      });
    });

    // 3. Node Toolbar Actions (+ Child, + Sibling, Delete, Send to Fishbone / PDCA)
    container.querySelectorAll("[data-mm-add-child]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.getAttribute("data-mm-add-child");
        addChildToNode(mm.root, id);
        renderMindmapView(container);
      });
    });

    container.querySelectorAll("[data-mm-add-sibling]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.getAttribute("data-mm-add-sibling");
        addSiblingToNode(mm.root, id);
        renderMindmapView(container);
      });
    });

    container.querySelectorAll("[data-mm-del]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.getAttribute("data-mm-del");
        const found = findNodeAndParent(mm.root, id);
        if (found && found.parent) {
          found.parent.children = found.parent.children.filter(c => c.id !== id);
          selectedNodeId = found.parent.id;
          window.FlowStore.save();
          window.FlowApp.updateBadges();
          renderMindmapView(container);
        }
      });
    });

    container.querySelectorAll("[data-mm-to-fb]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.getAttribute("data-mm-to-fb");
        const found = findNodeAndParent(mm.root, id);
        if (found && found.node) {
          window.FlowStore.sendToFishbone(found.node.text, null, false, "Sơ đồ tư duy");
          window.FlowApp.toast(`Đã chuyển "${found.node.text}" sang Biểu đồ Xương cá!`);
          window.FlowApp.updateBadges();
        }
      });
    });

    container.querySelectorAll("[data-mm-to-pdca]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.getAttribute("data-mm-to-pdca");
        const found = findNodeAndParent(mm.root, id);
        if (found && found.node) {
          window.FlowStore.sendToPDCA(found.node.text, "Triển khai ý tưởng từ Sơ đồ tư duy", "Sơ đồ tư duy");
          window.FlowApp.toast(`Đã chuyển "${found.node.text}" sang Chu trình PDCA!`);
          window.FlowApp.updateBadges();
        }
      });
    });
  }

  // =====================================================
  // 2. 6 CHIẾC MŨ TƯ DUY (MINIMALIST & CLEAN)
  // =====================================================
  const HATS_META = [
    { key: "white", name: "⚪ Mũ Trắng (Dữ kiện)", border: "#94a3b8", hint: "Số liệu, sự thật khách quan" },
    { key: "red", name: "🔴 Mũ Đỏ (Cảm xúc)", border: "#ef4444", hint: "Trực giác, cảm nhận tức thời" },
    { key: "black", name: "⚫ Mũ Đen (Rủi ro)", border: "#475569", hint: "Điểm nghẽn, nguy cơ sai sót" },
    { key: "yellow", name: "🟡 Mũ Vàng (Lợi ích)", border: "#f59e0b", hint: "Giá trị tích cực, cơ hội" },
    { key: "green", name: "🟢 Mũ Xanh Lá (Sáng tạo)", border: "#10b981", hint: "Ý tưởng mới, giải pháp đột phá" },
    { key: "blue", name: "🔵 Mũ Xanh Dương (Đúc kết)", border: "#3b82f6", hint: "Mục tiêu & quyết định hành động" }
  ];

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderSixHatsView(container) {
    const project = window.FlowStore.getActiveProject();
    const sh = project.sixHats;

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px; max-width:1200px; margin:0 auto; width:100%;">
        <div class="card" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
          <div style="flex:1; min-width:240px;">
            <input class="input" id="six-hats-topic" style="font-weight:600; font-size:14px;"
                   value="${esc(sh.topic)}" placeholder="Chủ đề thảo luận 6 Chiếc mũ tư duy..." />
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:12px; color:var(--text-secondary);">Đồng hồ 3 phút/mũ:</span>
            <strong id="hat-timer-display" style="font-size:16px; font-variant-numeric:tabular-nums; color:var(--primary);">${formatTimer(hatTimerSeconds)}</strong>
            <button class="btn btn-sm btn-primary" id="hat-timer-toggle">${hatTimerInterval ? "⏸ Dừng" : "▶ Bắt đầu"}</button>
            <button class="btn btn-sm" id="hat-timer-reset">↺</button>
          </div>
        </div>

        <div class="grid-3">
          ${HATS_META.map(meta => {
            const notes = sh.hats[meta.key] || [];
            return `
              <div class="card" style="border-top: 3px solid ${meta.border}; display:flex; flex-direction:column; gap:10px;">
                <div>
                  <div style="font-size:14px; font-weight:700;">${meta.name}</div>
                  <div style="font-size:11.5px; color:var(--text-muted);">${meta.hint}</div>
                </div>

                <div style="display:flex; gap:6px;">
                  <input class="input" id="hat-inp-${meta.key}" placeholder="Nhập ý kiến + Enter..." />
                  <button class="btn btn-sm btn-primary" data-add-hat="${meta.key}">+</button>
                </div>

                <div style="display:flex; flex-direction:column; gap:6px;">
                  ${notes.map((nText, nIdx) => `
                    <div style="background:var(--bg-muted); border-radius:6px; padding:7px 9px; font-size:12.5px; display:flex; align-items:flex-start; justify-content:space-between; gap:6px;">
                      <span style="line-height:1.4;">${esc(nText)}</span>
                      <div style="display:flex; gap:3px; flex-shrink:0;">
                        ${(meta.key === 'green' || meta.key === 'blue') ? `
                          <button class="btn btn-sm" data-hat-to-pdca="${meta.key}" data-idx="${nIdx}" title="Chuyển sang PDCA" style="padding:1px 5px; font-size:11px;">🔄</button>
                        ` : ""}
                        <button class="btn btn-sm btn-icon" data-del-hat="${meta.key}" data-idx="${nIdx}" style="padding:1px 5px;">✕</button>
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

    bindSixHatsEvents(container);
  }

  function bindSixHatsEvents(container) {
    const project = window.FlowStore.getActiveProject();
    const sh = project.sixHats;

    const topicInp = container.querySelector("#six-hats-topic");
    if (topicInp) {
      topicInp.addEventListener("input", e => {
        sh.topic = e.target.value;
        window.FlowStore.save();
      });
    }

    const toggleBtn = container.querySelector("#hat-timer-toggle");
    const resetBtn = container.querySelector("#hat-timer-reset");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (hatTimerInterval) {
          clearInterval(hatTimerInterval);
          hatTimerInterval = null;
          renderSixHatsView(container);
        } else {
          hatTimerInterval = setInterval(() => {
            if (hatTimerSeconds > 0) {
              hatTimerSeconds--;
              const disp = document.getElementById("hat-timer-display");
              if (disp) disp.textContent = formatTimer(hatTimerSeconds);
            } else {
              clearInterval(hatTimerInterval);
              hatTimerInterval = null;
              window.FlowApp.toast("⏰ Đã hết 3 phút! Hãy chuyển sang chiếc mũ tiếp theo.");
              renderSixHatsView(container);
            }
          }, 1000);
          renderSixHatsView(container);
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (hatTimerInterval) { clearInterval(hatTimerInterval); hatTimerInterval = null; }
        hatTimerSeconds = 180;
        renderSixHatsView(container);
      });
    }

    container.querySelectorAll("[data-add-hat]").forEach(btn => {
      const key = btn.getAttribute("data-add-hat");
      const inp = container.querySelector(`#hat-inp-${key}`);
      const addFn = () => {
        if (!inp || !inp.value.trim()) return;
        sh.hats[key].push(inp.value.trim());
        window.FlowStore.save();
        renderSixHatsView(container);
      };
      btn.addEventListener("click", addFn);
      if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") addFn(); });
    });

    container.querySelectorAll("[data-del-hat]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-del-hat");
        const idx = Number(btn.getAttribute("data-idx"));
        sh.hats[key].splice(idx, 1);
        window.FlowStore.save();
        renderSixHatsView(container);
      });
    });

    container.querySelectorAll("[data-hat-to-pdca]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-hat-to-pdca");
        const idx = Number(btn.getAttribute("data-idx"));
        const text = sh.hats[key][idx];
        if (!text) return;
        window.FlowStore.sendToPDCA(text, "Ý tưởng từ 6 Chiếc mũ tư duy", "6 Chiếc Mũ");
        window.FlowApp.toast("Đã chuyển sang Chu trình PDCA!");
        window.FlowApp.updateBadges();
      });
    });
  }

  window.FlowToolsCreative = {
    renderMindmapView,
    renderSixHatsView
  };
})();
