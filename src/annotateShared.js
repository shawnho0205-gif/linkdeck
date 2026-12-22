export const ANNOTATE_CLIENT_SCRIPT = `(() => {
  const DRAW_COLORS = ["#E03A2B", "#1E40FF", "#F5C419", "#16A34A", "#111111"];
  const TEXT_SIZE = { s: 0.028, m: 0.042, l: 0.062, xl: 0.088 };
  const SHAPE_TOOLS = { line: 1, arrow: 1, rect: 1 };

  function toolWidth(tool) {
    if (tool === "highlighter") return 0.022;
    if (tool === "eraser") return 0.034;
    if (SHAPE_TOOLS[tool]) return 0.0055;
    return 0.0045;
  }
  function toolAlpha(tool) {
    return tool === "highlighter" ? 0.35 : 1;
  }
  function displayInk(color, darkBoard) {
    const c = String(color || "#111111").toUpperCase();
    if (darkBoard && (c === "#111111" || c === "#000000")) return "#FFFFFF";
    return color || "#111111";
  }
  function cloneItems(list) {
    return (list || []).map((item) => {
      if (!item) return null;
      if (item.kind === "text") {
        return { kind: "text", id: item.id, x: item.x, y: item.y, text: item.text, size: item.size, color: item.color, viewKey: item.viewKey };
      }
      if (item.kind === "mask") {
        return { kind: "mask", id: item.id, x: item.x, y: item.y, w: item.w, h: item.h, revealed: Boolean(item.revealed), viewKey: item.viewKey };
      }
      return {
        kind: "stroke",
        id: item.id,
        tool: item.tool,
        color: item.color,
        width: item.width,
        alpha: item.alpha,
        viewKey: item.viewKey,
        points: (item.points || []).map((pt) => ({ x: pt.x, y: pt.y }))
      };
    }).filter(Boolean);
  }
  function normalizeItems(payload) {
    if (Array.isArray(payload?.items)) return cloneItems(payload.items);
    if (Array.isArray(payload?.strokes)) {
      return cloneItems(payload.strokes.map((s) => Object.assign({ kind: "stroke" }, s)));
    }
    if (Array.isArray(payload)) {
      return cloneItems(payload.map((s) => s && s.kind ? s : Object.assign({ kind: "stroke" }, s)));
    }
    return [];
  }
  function strokeWidthPx(stroke, cssW) {
    return Math.max(1.25, (Number(stroke.width) || toolWidth(stroke.tool)) * cssW);
  }
  function traceStroke(ctx, pts, cssW, cssH) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x * cssW, pts[0].y * cssH);
    if (pts.length === 1) {
      ctx.lineTo(pts[0].x * cssW + 0.01, pts[0].y * cssH);
    } else {
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = ((pts[i].x + pts[i + 1].x) / 2) * cssW;
        const my = ((pts[i].y + pts[i + 1].y) / 2) * cssH;
        ctx.quadraticCurveTo(pts[i].x * cssW, pts[i].y * cssH, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x * cssW, last.y * cssH);
    }
    ctx.stroke();
  }
  function paintShape(ctx, stroke, cssW, cssH, darkBoard) {
    const pts = stroke.points || [];
    if (pts.length < 1) return;
    const a = pts[0];
    const b = pts[pts.length - 1] || a;
    const x1 = a.x * cssW, y1 = a.y * cssH, x2 = b.x * cssW, y2 = b.y * cssH;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = displayInk(stroke.color, darkBoard);
    ctx.fillStyle = displayInk(stroke.color, darkBoard);
    ctx.lineWidth = strokeWidthPx(stroke, cssW);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (stroke.tool === "rect") {
      ctx.strokeRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
    } else {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      if (stroke.tool === "arrow") {
        const ang = Math.atan2(y2 - y1, x2 - x1);
        const len = Math.max(10, strokeWidthPx(stroke, cssW) * 4.2);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - len * Math.cos(ang - 0.42), y2 - len * Math.sin(ang - 0.42));
        ctx.lineTo(x2 - len * Math.cos(ang + 0.42), y2 - len * Math.sin(ang + 0.42));
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function paintStroke(targetCtx, stroke, cssW, cssH, dpr, offscreen, darkBoard) {
    const tool = stroke.tool || "pen";
    if (SHAPE_TOOLS[tool]) {
      paintShape(targetCtx, stroke, cssW, cssH, darkBoard);
      return;
    }
    if (tool === "highlighter") {
      offscreen.width = targetCtx.canvas.width;
      offscreen.height = targetCtx.canvas.height;
      const octx = offscreen.getContext("2d");
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, cssW, cssH);
      octx.lineCap = "round";
      octx.lineJoin = "round";
      octx.strokeStyle = displayInk(stroke.color, darkBoard);
      octx.globalAlpha = 1;
      octx.lineWidth = strokeWidthPx(stroke, cssW);
      traceStroke(octx, stroke.points, cssW, cssH);
      targetCtx.save();
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
      targetCtx.globalCompositeOperation = "source-over";
      targetCtx.globalAlpha = 0.35;
      targetCtx.drawImage(offscreen, 0, 0);
      targetCtx.restore();
      targetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return;
    }
    targetCtx.save();
    targetCtx.lineCap = "round";
    targetCtx.lineJoin = "round";
    targetCtx.lineWidth = strokeWidthPx(stroke, cssW);
    if (tool === "eraser") {
      targetCtx.globalCompositeOperation = "destination-out";
      targetCtx.strokeStyle = "rgba(17,17,17,1)";
      targetCtx.globalAlpha = 1;
    } else {
      targetCtx.globalCompositeOperation = "source-over";
      targetCtx.strokeStyle = displayInk(stroke.color, darkBoard);
      targetCtx.globalAlpha = 1;
    }
    traceStroke(targetCtx, stroke.points, cssW, cssH);
    targetCtx.restore();
  }
  function wrapText(ctx, text, maxW) {
    const raw = String(text || "");
    const lines = [];
    for (const para of raw.split(/\\n/)) {
      if (!para) { lines.push(""); continue; }
      let line = "";
      for (const ch of para) {
        const next = line + ch;
        if (ctx.measureText(next).width > maxW && line) {
          lines.push(line);
          line = ch;
        } else {
          line = next;
        }
      }
      lines.push(line);
    }
    return lines;
  }
  function paintText(ctx, item, cssW, cssH, darkBoard) {
    const size = (TEXT_SIZE[item.size] || TEXT_SIZE.m) * cssH;
    ctx.save();
    ctx.font = "600 " + size + "px Inter, 'Noto Sans TC', 'Noto Sans KR', 'PingFang TC', 'Apple SD Gothic Neo', sans-serif";
    ctx.fillStyle = displayInk(item.color, darkBoard);
    ctx.textBaseline = "top";
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    const maxW = Math.max(24, cssW - item.x * cssW - 8);
    const lines = wrapText(ctx, item.text, maxW);
    const lh = size * 1.28;
    lines.forEach((line, i) => ctx.fillText(line, item.x * cssW, item.y * cssH + i * lh));
    ctx.restore();
    return { width: maxW, height: Math.max(lh, lines.length * lh), size };
  }
  function paintMask(ctx, item, cssW, cssH, darkBoard) {
    const x = item.x * cssW, y = item.y * cssH, w = item.w * cssW, h = item.h * cssH;
    ctx.save();
    if (item.revealed) {
      ctx.strokeStyle = darkBoard ? "rgba(255,255,255,.55)" : "rgba(17,17,17,.35)";
      ctx.lineWidth = Math.max(1.5, cssW * 0.003);
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(x, y, w, h);
    } else {
      ctx.fillStyle = darkBoard ? "#2A2A28" : "#E4E1D8";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = darkBoard ? "rgba(255,255,255,.28)" : "rgba(17,17,17,.18)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, w - 1), Math.max(0, h - 1));
    }
    ctx.restore();
  }
  function paintLaser(ctx, laser, cssW, cssH) {
    if (!laser || !laser.on) return;
    const x = laser.x * cssW, y = laser.y * cssH;
    const r = Math.max(7, cssW * 0.012);
    ctx.save();
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
    g.addColorStop(0, "rgba(255,48,48,.95)");
    g.addColorStop(0.35, "rgba(224,58,43,.72)");
    g.addColorStop(1, "rgba(224,58,43,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FF2A2A";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function paintItems(ctx, items, cssW, cssH, dpr, offscreen, opts) {
    const darkBoard = Boolean(opts && opts.darkBoard);
    const skipMasks = Boolean(opts && opts.skipMasks);
    const live = opts && opts.liveStroke;
    for (const item of items || []) {
      if (!item) continue;
      if (item.kind === "text") paintText(ctx, item, cssW, cssH, darkBoard);
      else if (item.kind === "mask") { if (!skipMasks) paintMask(ctx, item, cssW, cssH, darkBoard); }
      else paintStroke(ctx, item, cssW, cssH, dpr, offscreen, darkBoard);
    }
    if (live) paintStroke(ctx, live, cssW, cssH, dpr, offscreen, darkBoard);
    if (opts && opts.liveMask && !skipMasks) paintMask(ctx, opts.liveMask, cssW, cssH, darkBoard);
    if (opts && opts.laser) paintLaser(ctx, opts.laser, cssW, cssH);
  }
  function hitText(items, x, y, cssW, cssH) {
    for (let i = (items || []).length - 1; i >= 0; i--) {
      const item = items[i];
      if (!item || item.kind !== "text") continue;
      const size = (TEXT_SIZE[item.size] || TEXT_SIZE.m);
      const h = size * 1.4;
      const w = Math.min(0.72, Math.max(0.12, String(item.text || "").length * size * 0.55));
      if (x >= item.x - 0.01 && x <= item.x + w && y >= item.y - 0.01 && y <= item.y + h) return item;
    }
    return null;
  }
  function hitMask(items, x, y) {
    for (let i = (items || []).length - 1; i >= 0; i--) {
      const item = items[i];
      if (!item || item.kind !== "mask") continue;
      if (x >= item.x && x <= item.x + item.w && y >= item.y && y <= item.y + item.h) return item;
    }
    return null;
  }
  function defaultDeck(pdfCount) {
    const n = Math.max(0, Number(pdfCount) || 0);
    const deck = [];
    for (let i = 0; i < n; i++) deck.push({ t: "p", i });
    return deck;
  }
  function viewKeyForDeck(deck, index, spread) {
    const item = (deck || [])[index];
    if (!item) return "single:0";
    if (item.t === "b") return "board:" + item.id;
    if (spread) return "spread:" + item.i;
    return "single:" + item.i;
  }

  window.LinkDeckAnnotate = {
    DRAW_COLORS, TEXT_SIZE, SHAPE_TOOLS,
    toolWidth, toolAlpha, displayInk, cloneItems, normalizeItems,
    paintItems, paintStroke, paintText, paintMask, paintLaser,
    hitText, hitMask, defaultDeck, viewKeyForDeck
  };
})();`;
