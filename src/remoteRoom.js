import { DurableObject } from "cloudflare:workers";

const ROOM_ID_RE = /^[a-zA-Z0-9]{8,32}$/;
const DRAW_COLORS = new Set(["#E03A2B", "#1E40FF", "#111111", "#F5C419", "#16A34A", "#FFFFFF"]);
const STROKE_TOOLS = new Set(["pen", "highlighter", "eraser", "line", "arrow", "rect"]);
const SHAPE_TOOLS = new Set(["line", "arrow", "rect"]);
const TEXT_SIZES = new Set(["s", "m", "l", "xl"]);
const MAX_MOVE_POINTS = 48;
const MAX_ITEMS_PER_VIEW = 400;
const MAX_POINTS_PER_STROKE = 4000;
const MAX_TEXT_LEN = 240;
const MAX_BOARDS = 80;
const VIEW_KEY_RE = /^(single|spread):[0-9]{1,5}$|^board:[a-zA-Z0-9_-]{1,40}$/;
const BOARD_ID_RE = /^[a-zA-Z0-9_-]{1,40}$/;

function json(data) {
  return JSON.stringify(data);
}

function clamp01(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return null;
  return Math.round(Math.max(0, Math.min(1, v)) * 10000) / 10000;
}

function clampZoom(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return 1;
  return Math.round(Math.max(1, Math.min(4, v)) * 1000) / 1000;
}

function normColor(raw) {
  const c = String(raw || "").trim().toUpperCase();
  return DRAW_COLORS.has(c) ? c : null;
}

function sanitizeId(raw) {
  const id = String(raw || "").trim().slice(0, 40);
  return /^[a-zA-Z0-9_-]{1,40}$/.test(id) ? id : null;
}

function sanitizeViewKey(raw, fallback = "") {
  const key = String(raw || "").trim();
  if (VIEW_KEY_RE.test(key)) return key;
  return VIEW_KEY_RE.test(fallback) ? fallback : "";
}

function sanitizeText(raw) {
  return String(raw || "").replace(/\u0000/g, "").slice(0, MAX_TEXT_LEN);
}

function toolWidth(tool) {
  if (tool === "highlighter") return 0.022;
  if (tool === "eraser") return 0.034;
  if (tool === "line" || tool === "arrow" || tool === "rect") return 0.0055;
  return 0.0045;
}

function toolAlpha(tool) {
  return tool === "highlighter" ? 0.35 : 1;
}

function cloneItem(item) {
  if (!item || typeof item !== "object") return null;
  if (item.kind === "text") {
    return {
      kind: "text",
      id: item.id,
      x: item.x,
      y: item.y,
      text: item.text,
      size: item.size,
      color: item.color,
      viewKey: item.viewKey
    };
  }
  if (item.kind === "mask") {
    return {
      kind: "mask",
      id: item.id,
      x: item.x,
      y: item.y,
      w: item.w,
      h: item.h,
      revealed: Boolean(item.revealed),
      viewKey: item.viewKey
    };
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
}

function sanitizePoints(rawPoints, max = MAX_POINTS_PER_STROKE) {
  if (!Array.isArray(rawPoints)) return [];
  const points = [];
  for (const pt of rawPoints.slice(0, max)) {
    const x = clamp01(pt?.x ?? pt?.[0]);
    const y = clamp01(pt?.y ?? pt?.[1]);
    if (x == null || y == null) continue;
    points.push({ x, y });
  }
  return points;
}

function sanitizeStoredItem(raw, viewKey) {
  if (!raw || typeof raw !== "object") return null;
  const kind = raw.kind === "text" || raw.kind === "mask" ? raw.kind : "stroke";
  const id = sanitizeId(raw.id);
  if (!id) return null;
  if (kind === "text") {
    const x = clamp01(raw.x);
    const y = clamp01(raw.y);
    const color = normColor(raw.color) || "#E03A2B";
    const size = TEXT_SIZES.has(raw.size) ? raw.size : "m";
    const text = sanitizeText(raw.text);
    if (x == null || y == null || !text) return null;
    return { kind: "text", id, x, y, text, size, color, viewKey };
  }
  if (kind === "mask") {
    const x = clamp01(raw.x);
    const y = clamp01(raw.y);
    const w = clamp01(raw.w);
    const h = clamp01(raw.h);
    if (x == null || y == null || w == null || h == null || w < 0.01 || h < 0.01) return null;
    return { kind: "mask", id, x, y, w, h, revealed: Boolean(raw.revealed), viewKey };
  }
  const tool = STROKE_TOOLS.has(raw.tool) ? raw.tool : "pen";
  const color = tool === "eraser" ? "#111111" : (normColor(raw.color) || "#E03A2B");
  const points = sanitizePoints(raw.points);
  if (!points.length) return null;
  if (SHAPE_TOOLS.has(tool) && points.length < 2) return null;
  return {
    kind: "stroke",
    id,
    tool,
    color,
    width: toolWidth(tool),
    alpha: toolAlpha(tool),
    viewKey,
    points: SHAPE_TOOLS.has(tool) ? points.slice(0, 2) : points
  };
}

function sanitizeDeck(raw, pdfCount) {
  const count = Math.max(0, Math.min(5000, Number(pdfCount) || 0));
  const fallback = [];
  for (let i = 0; i < count; i++) fallback.push({ t: "p", i });
  if (!Array.isArray(raw) || !raw.length) return fallback;
  const seenPdf = new Set();
  const seenBoard = new Set();
  const deck = [];
  for (const item of raw.slice(0, count + MAX_BOARDS)) {
    if (!item || typeof item !== "object") continue;
    if (item.t === "b" || item.kind === "board") {
      const id = sanitizeId(item.id);
      if (!id || seenBoard.has(id)) continue;
      seenBoard.add(id);
      deck.push({ t: "b", id, theme: item.theme === "black" ? "black" : "white" });
    } else {
      const i = Number(item.i ?? item.pdfIndex);
      if (!Number.isInteger(i) || i < 0 || i >= count || seenPdf.has(i)) continue;
      seenPdf.add(i);
      deck.push({ t: "p", i });
    }
  }
  for (let i = 0; i < count; i++) {
    if (!seenPdf.has(i)) deck.push({ t: "p", i });
  }
  return deck.length ? deck : fallback;
}

function sanitizeBookmarks(raw, deckLen) {
  if (!Array.isArray(raw)) return [];
  const max = Math.max(0, deckLen - 1);
  const out = [];
  const seen = new Set();
  for (const n of raw) {
    const i = Number(n);
    if (!Number.isInteger(i) || i < 0 || i > max || seen.has(i)) continue;
    seen.add(i);
    out.push(i);
  }
  return out.sort((a, b) => a - b);
}

function sanitizeDraw(data, role, fallbackViewKey) {
  const type = String(data.type || "");
  const viewKey = sanitizeViewKey(data.viewKey, fallbackViewKey);
  if (type === "draw_clear" || type === "draw_undo") {
    if (role !== "ctrl" && role !== "host") return null;
    return { type, viewKey };
  }
  if (type === "draw_sync") {
    if (role !== "host") return null;
    if (!viewKey || !Array.isArray(data.items || data.strokes)) return null;
    return { type, viewKey, items: data.items || data.strokes };
  }
  if (role !== "ctrl") return null;
  if (type === "draw_start") {
    const id = sanitizeId(data.id);
    const x = clamp01(data.x);
    const y = clamp01(data.y);
    const tool = STROKE_TOOLS.has(data.tool) ? data.tool : "pen";
    const color = tool === "eraser" ? "#111111" : normColor(data.color);
    if (!id || x == null || y == null || !color || !viewKey) return null;
    return { type, id, x, y, color, tool, width: toolWidth(tool), alpha: toolAlpha(tool), viewKey };
  }
  if (type === "draw_move") {
    const id = sanitizeId(data.id);
    if (!id || !Array.isArray(data.pts) || !viewKey) return null;
    const pts = [];
    for (const pt of data.pts.slice(0, MAX_MOVE_POINTS)) {
      const pair = Array.isArray(pt) ? pt : [pt?.x, pt?.y];
      const x = clamp01(pair[0]);
      const y = clamp01(pair[1]);
      if (x == null || y == null) continue;
      pts.push([x, y]);
    }
    if (!pts.length) return null;
    return { type, id, pts, viewKey };
  }
  if (type === "draw_end") {
    const id = sanitizeId(data.id);
    if (!id || !viewKey) return null;
    const out = { type, id, viewKey };
    const x = clamp01(data.x);
    const y = clamp01(data.y);
    if (x != null && y != null) {
      out.x = x;
      out.y = y;
    }
    return out;
  }
  return null;
}

function sanitizeAnnot(data, role, fallbackViewKey) {
  const type = String(data.type || "");
  const viewKey = sanitizeViewKey(data.viewKey, fallbackViewKey);
  if (role !== "ctrl" && role !== "host") return null;
  if (type === "text_add" || type === "text_update") {
    if (role !== "ctrl") return null;
    const item = sanitizeStoredItem({
      kind: "text",
      id: data.id,
      x: data.x,
      y: data.y,
      text: data.text,
      size: data.size,
      color: data.color
    }, viewKey);
    if (!item || !viewKey) return null;
    return { type, viewKey, item };
  }
  if (type === "text_move") {
    if (role !== "ctrl") return null;
    const id = sanitizeId(data.id);
    const x = clamp01(data.x);
    const y = clamp01(data.y);
    if (!id || x == null || y == null || !viewKey) return null;
    return { type, id, x, y, viewKey };
  }
  if (type === "text_delete" || type === "mask_delete") {
    if (role !== "ctrl") return null;
    const id = sanitizeId(data.id);
    if (!id || !viewKey) return null;
    return { type, id, viewKey };
  }
  if (type === "mask_add") {
    if (role !== "ctrl") return null;
    const item = sanitizeStoredItem({
      kind: "mask",
      id: data.id,
      x: data.x,
      y: data.y,
      w: data.w,
      h: data.h,
      revealed: false
    }, viewKey);
    if (!item || !viewKey) return null;
    return { type, viewKey, item };
  }
  if (type === "mask_toggle") {
    if (role !== "ctrl") return null;
    const id = sanitizeId(data.id);
    if (!id || !viewKey) return null;
    return { type, id, viewKey };
  }
  if (type === "laser") {
    if (role !== "ctrl") return null;
    const on = Boolean(data.on);
    if (!on) return { type, on: false, viewKey };
    const x = clamp01(data.x);
    const y = clamp01(data.y);
    if (x == null || y == null) return null;
    return { type, on: true, x, y, viewKey };
  }
  if (type === "zoom") {
    if (role !== "ctrl" && role !== "host") return null;
    const panX = Number(data.panX);
    const panY = Number(data.panY);
    return {
      type,
      scale: clampZoom(data.scale),
      cx: clamp01(data.cx) ?? 0.5,
      cy: clamp01(data.cy) ?? 0.5,
      panX: Number.isFinite(panX) ? Math.round(panX * 100) / 100 : 0,
      panY: Number.isFinite(panY) ? Math.round(panY * 100) / 100 : 0,
      viewKey
    };
  }
  return null;
}

export class RemoteRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.liveStroke = null;
    this.laserOn = false;
  }

  countRoles() {
    let hosts = 0;
    let ctrls = 0;
    for (const ws of this.ctx.getWebSockets()) {
      const att = ws.deserializeAttachment() || {};
      if (att.role === "host") hosts += 1;
      else if (att.role === "ctrl") ctrls += 1;
    }
    return { hosts, ctrls };
  }

  broadcast(payload, except = null) {
    const msg = typeof payload === "string" ? payload : json(payload);
    for (const ws of this.ctx.getWebSockets()) {
      if (except && ws === except) continue;
      try { ws.send(msg); } catch {}
    }
  }

  broadcastRole(role, payload, except = null) {
    const msg = typeof payload === "string" ? payload : json(payload);
    for (const ws of this.ctx.getWebSockets()) {
      if (except && ws === except) continue;
      const att = ws.deserializeAttachment() || {};
      if (att.role !== role) continue;
      try { ws.send(msg); } catch {}
    }
  }

  sendPeers() {
    const { hosts, ctrls } = this.countRoles();
    this.broadcast({ type: "peers", hosts, ctrls });
  }

  notesKey(viewKey) {
    return "notes:" + viewKey;
  }

  async loadNotes(viewKey) {
    if (!viewKey) return [];
    const stored = await this.ctx.storage.get(this.notesKey(viewKey));
    const list = Array.isArray(stored) ? stored : Array.isArray(stored?.items) ? stored.items : [];
    return list.map((item) => sanitizeStoredItem(item, viewKey)).filter(Boolean);
  }

  async saveNotes(viewKey, items) {
    if (!viewKey) return;
    const clean = (items || []).slice(-MAX_ITEMS_PER_VIEW).map((item) => sanitizeStoredItem(item, viewKey)).filter(Boolean);
    await this.ctx.storage.put(this.notesKey(viewKey), { v: 2, items: clean });
    const keys = new Set(await this.ctx.storage.get("noteKeys") || []);
    keys.add(viewKey);
    await this.ctx.storage.put("noteKeys", Array.from(keys));
  }

  async currentViewKey() {
    const last = await this.ctx.storage.get("lastState");
    return sanitizeViewKey(last?.viewKey, last?.page ? "single:" + (Number(last.page) - 1) : "single:0");
  }

  async loadDeck() {
    const pdfCount = Number(await this.ctx.storage.get("pdfCount")) || 0;
    const stored = await this.ctx.storage.get("deck");
    return sanitizeDeck(stored, pdfCount);
  }

  async saveDeck(deck, pdfCount) {
    const count = Math.max(0, Number(pdfCount) || 0);
    await this.ctx.storage.put("pdfCount", count);
    await this.ctx.storage.put("deck", sanitizeDeck(deck, count));
  }

  async loadBookmarks() {
    const deck = await this.loadDeck();
    return sanitizeBookmarks(await this.ctx.storage.get("bookmarks"), deck.length || 1);
  }

  async syncPayload(viewKey) {
    const key = viewKey || await this.currentViewKey();
    const items = await this.loadNotes(key);
    return { type: "draw_sync", viewKey: key, items, strokes: items.filter((it) => it.kind === "stroke") };
  }

  async deckPayload() {
    const deck = await this.loadDeck();
    const bookmarks = await this.loadBookmarks();
    const pdfCount = Number(await this.ctx.storage.get("pdfCount")) || 0;
    return { type: "deck_sync", deck, bookmarks, pdfCount };
  }

  async notesAllPayload() {
    const keys = await this.ctx.storage.get("noteKeys") || [];
    const notes = {};
    for (const key of Array.isArray(keys) ? keys : []) {
      const viewKey = sanitizeViewKey(key);
      if (!viewKey) continue;
      notes[viewKey] = await this.loadNotes(viewKey);
    }
    return { type: "notes_all", notes };
  }

  async sendSync(ws, viewKey) {
    try { ws.send(json(await this.syncPayload(viewKey))); } catch {}
    try { ws.send(json(await this.deckPayload())); } catch {}
    try { ws.send(json(await this.notesAllPayload())); } catch {}
    const zoom = await this.ctx.storage.get("lastZoom");
    if (zoom) {
      try { ws.send(json(zoom)); } catch {}
    }
  }

  async applyDraw(draw) {
    const viewKey = draw.viewKey || await this.currentViewKey();
    if (!viewKey) return draw;
    if (draw.type === "draw_start") {
      this.liveStroke = {
        kind: "stroke",
        id: draw.id,
        tool: draw.tool,
        color: draw.color,
        width: draw.width,
        alpha: draw.alpha,
        viewKey,
        points: [{ x: draw.x, y: draw.y }]
      };
      return draw;
    }
    if (draw.type === "draw_move") {
      if (this.liveStroke && this.liveStroke.id === draw.id) {
        if (SHAPE_TOOLS.has(this.liveStroke.tool)) {
          const last = draw.pts[draw.pts.length - 1];
          if (last) this.liveStroke.points = [this.liveStroke.points[0], { x: last[0], y: last[1] }];
        } else {
          for (const pt of draw.pts) {
            if (this.liveStroke.points.length >= MAX_POINTS_PER_STROKE) break;
            this.liveStroke.points.push({ x: pt[0], y: pt[1] });
          }
        }
      }
      return draw;
    }
    if (draw.type === "draw_end") {
      if (this.liveStroke && this.liveStroke.id === draw.id) {
        if (draw.x != null && draw.y != null) {
          if (SHAPE_TOOLS.has(this.liveStroke.tool)) {
            this.liveStroke.points = [this.liveStroke.points[0], { x: draw.x, y: draw.y }];
          } else {
            this.liveStroke.points.push({ x: draw.x, y: draw.y });
          }
        }
        const notes = await this.loadNotes(this.liveStroke.viewKey || viewKey);
        const saved = sanitizeStoredItem(this.liveStroke, this.liveStroke.viewKey || viewKey);
        if (saved) notes.push(saved);
        await this.saveNotes(this.liveStroke.viewKey || viewKey, notes);
        this.liveStroke = null;
      }
      return draw;
    }
    if (draw.type === "draw_undo") {
      this.liveStroke = null;
      const notes = await this.loadNotes(viewKey);
      notes.pop();
      await this.saveNotes(viewKey, notes);
      return draw;
    }
    if (draw.type === "draw_clear") {
      this.liveStroke = null;
      await this.saveNotes(viewKey, []);
      return draw;
    }
    if (draw.type === "draw_sync") {
      const clean = (draw.items || []).map((item) => sanitizeStoredItem(item, viewKey)).filter(Boolean);
      await this.saveNotes(viewKey, clean);
      return { type: "draw_sync", viewKey, items: clean, strokes: clean.filter((it) => it.kind === "stroke") };
    }
    return draw;
  }

  async applyAnnot(msg) {
    const viewKey = msg.viewKey || await this.currentViewKey();
    if (msg.type === "text_add") {
      const notes = await this.loadNotes(viewKey);
      notes.push(msg.item);
      await this.saveNotes(viewKey, notes);
      return msg;
    }
    if (msg.type === "text_update") {
      const notes = await this.loadNotes(viewKey);
      const idx = notes.findIndex((it) => it.id === msg.item.id);
      if (idx >= 0) notes[idx] = msg.item;
      else notes.push(msg.item);
      await this.saveNotes(viewKey, notes);
      return msg;
    }
    if (msg.type === "text_move") {
      const notes = await this.loadNotes(viewKey);
      const item = notes.find((it) => it.id === msg.id && it.kind === "text");
      if (item) {
        item.x = msg.x;
        item.y = msg.y;
        await this.saveNotes(viewKey, notes);
      }
      return msg;
    }
    if (msg.type === "text_delete" || msg.type === "mask_delete") {
      const notes = await this.loadNotes(viewKey);
      await this.saveNotes(viewKey, notes.filter((it) => it.id !== msg.id));
      return msg;
    }
    if (msg.type === "mask_add") {
      const notes = await this.loadNotes(viewKey);
      notes.push(msg.item);
      await this.saveNotes(viewKey, notes);
      return msg;
    }
    if (msg.type === "mask_toggle") {
      const notes = await this.loadNotes(viewKey);
      const item = notes.find((it) => it.id === msg.id && it.kind === "mask");
      if (item) {
        item.revealed = !item.revealed;
        await this.saveNotes(viewKey, notes);
        msg.revealed = item.revealed;
      }
      return msg;
    }
    if (msg.type === "laser") {
      this.laserOn = Boolean(msg.on);
      return msg;
    }
    if (msg.type === "zoom") {
      await this.ctx.storage.put("lastZoom", msg);
      return msg;
    }
    return msg;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }
    const role = url.searchParams.get("role") === "host" ? "host" : "ctrl";
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ role });
    this.sendPeers();
    if (role === "ctrl") {
      this.broadcastRole("host", { type: "sync_req" });
      const last = await this.ctx.storage.get("lastState");
      if (last) {
        try { server.send(json(last)); } catch {}
      }
      await this.sendSync(server, last?.viewKey);
    } else {
      await this.sendSync(server);
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    if (typeof message !== "string") return;
    if (message === "ping") {
      try { ws.send("pong"); } catch {}
      return;
    }
    let data;
    try { data = JSON.parse(message); } catch { return; }
    const att = ws.deserializeAttachment() || {};
    if (data.type === "ping") {
      try { ws.send(json({ type: "pong" })); } catch {}
      return;
    }
    if (data.type === "notes_req") {
      if (att.role !== "ctrl" && att.role !== "host") return;
      try { ws.send(json(await this.notesAllPayload())); } catch {}
      return;
    }
    if (att.role === "host" && data.type === "state") {
      const prev = await this.ctx.storage.get("lastState");
      const aspectRaw = Number(data.aspect);
      const page = Number(data.page) || 1;
      const pdfCount = Number(data.pdfCount) || Number(data.total) || 0;
      const viewKey = sanitizeViewKey(data.viewKey, (data.spread ? "spread:" : "single:") + Math.max(0, page - 1));
      const pages = Array.isArray(data.pages)
        ? data.pages.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n < 5000).slice(0, 2)
        : [Math.max(0, page - 1)];
      if (Array.isArray(data.deck) || pdfCount) {
        await this.saveDeck(data.deck, pdfCount || (await this.ctx.storage.get("pdfCount")) || 0);
      }
      if (Array.isArray(data.bookmarks)) {
        const deck = await this.loadDeck();
        await this.ctx.storage.put("bookmarks", sanitizeBookmarks(data.bookmarks, deck.length || 1));
      }
      const deck = await this.loadDeck();
      const bookmarks = await this.loadBookmarks();
      const state = {
        type: "state",
        page,
        total: Number(data.total) || deck.length || 0,
        pdfCount: Number(data.pdfCount) || pdfCount,
        title: typeof data.title === "string" ? data.title.slice(0, 180) : "",
        blackout: Boolean(data.blackout),
        aspect: Number.isFinite(aspectRaw) && aspectRaw > 0.2 && aspectRaw < 5 ? Math.round(aspectRaw * 10000) / 10000 : 16 / 9,
        viewKey,
        spread: Boolean(data.spread),
        pages,
        pdfUrl: typeof data.pdfUrl === "string" ? data.pdfUrl.slice(0, 500) : "",
        deck,
        bookmarks,
        boardTheme: data.boardTheme === "black" ? "black" : data.boardTheme === "white" ? "white" : "",
        zoom: data.zoom && typeof data.zoom === "object" ? {
          scale: clampZoom(data.zoom.scale),
          cx: clamp01(data.zoom.cx) ?? 0.5,
          cy: clamp01(data.zoom.cy) ?? 0.5,
          panX: Number.isFinite(Number(data.zoom.panX)) ? Math.round(Number(data.zoom.panX) * 100) / 100 : 0,
          panY: Number.isFinite(Number(data.zoom.panY)) ? Math.round(Number(data.zoom.panY) * 100) / 100 : 0
        } : undefined
      };
      await this.ctx.storage.put("lastState", state);
      this.broadcastRole("ctrl", state, ws);
      if (!prev || prev.viewKey !== viewKey) {
        this.liveStroke = null;
        this.laserOn = false;
        this.broadcast({ type: "laser", on: false, viewKey });
        this.broadcast(await this.syncPayload(viewKey));
      }
      return;
    }
    if (att.role === "host" && data.type === "deck_sync") {
      const pdfCount = Number(data.pdfCount) || Number(await this.ctx.storage.get("pdfCount")) || 0;
      await this.saveDeck(data.deck, pdfCount);
      if (Array.isArray(data.bookmarks)) {
        const deck = await this.loadDeck();
        await this.ctx.storage.put("bookmarks", sanitizeBookmarks(data.bookmarks, deck.length || 1));
      }
      this.broadcast(await this.deckPayload(), ws);
      return;
    }
    if (att.role === "ctrl" && data.type === "cmd") {
      const action = String(data.action || "");
      const allowed = ["next", "prev", "first", "last", "goto", "blackout", "fullscreen", "download_notes", "clear_page"];
      if (!allowed.includes(action)) return;
      const cmd = { type: "cmd", action };
      if (action === "goto" && Number.isFinite(Number(data.page))) cmd.page = Number(data.page);
      this.broadcastRole("host", cmd, ws);
      if (action === "clear_page") {
        const viewKey = await this.currentViewKey();
        await this.applyDraw({ type: "draw_clear", viewKey });
        this.broadcast({ type: "draw_clear", viewKey });
      }
      return;
    }
    if (data.type === "bookmark_toggle") {
      if (att.role !== "ctrl" && att.role !== "host") return;
      const deck = await this.loadDeck();
      const page = Number(data.page);
      if (!Number.isInteger(page) || page < 0 || page >= Math.max(deck.length, 1)) return;
      const bookmarks = await this.loadBookmarks();
      const next = bookmarks.includes(page) ? bookmarks.filter((n) => n !== page) : bookmarks.concat([page]).sort((a, b) => a - b);
      await this.ctx.storage.put("bookmarks", next);
      this.broadcast({ type: "bookmark_sync", bookmarks: next });
      return;
    }
    if (data.type === "board_insert") {
      if (att.role !== "ctrl" && att.role !== "host") return;
      const pdfCount = Number(await this.ctx.storage.get("pdfCount")) || 0;
      const deck = await this.loadDeck();
      if (deck.filter((it) => it.t === "b").length >= MAX_BOARDS) return;
      const after = Number.isInteger(Number(data.after)) ? Number(data.after) : Math.max(0, ((await this.ctx.storage.get("lastState"))?.page || 1) - 1);
      const id = sanitizeId(data.id) || ("b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
      const theme = data.theme === "black" ? "black" : "white";
      const idx = Math.max(0, Math.min(deck.length, after + 1));
      deck.splice(idx, 0, { t: "b", id, theme });
      await this.saveDeck(deck, pdfCount);
      const bookmarks = sanitizeBookmarks((await this.loadBookmarks()).map((n) => (n >= idx ? n + 1 : n)), deck.length);
      await this.ctx.storage.put("bookmarks", bookmarks);
      this.broadcast({ type: "deck_sync", deck, bookmarks, pdfCount, goto: idx + 1 });
      return;
    }
    if (data.type === "board_delete") {
      if (att.role !== "ctrl" && att.role !== "host") return;
      const id = sanitizeId(data.id);
      if (!id) return;
      const pdfCount = Number(await this.ctx.storage.get("pdfCount")) || 0;
      const deck = await this.loadDeck();
      const idx = deck.findIndex((it) => it.t === "b" && it.id === id);
      if (idx < 0) return;
      deck.splice(idx, 1);
      await this.saveDeck(deck, pdfCount);
      await this.saveNotes("board:" + id, []);
      const bookmarks = sanitizeBookmarks((await this.loadBookmarks()).filter((n) => n !== idx).map((n) => (n > idx ? n - 1 : n)), deck.length || 1);
      await this.ctx.storage.put("bookmarks", bookmarks);
      this.broadcast({ type: "deck_sync", deck, bookmarks, pdfCount, goto: Math.max(1, Math.min(idx + 1, deck.length)) });
      return;
    }
    if (data.type === "board_theme") {
      if (att.role !== "ctrl" && att.role !== "host") return;
      const id = sanitizeId(data.id);
      if (!id) return;
      const pdfCount = Number(await this.ctx.storage.get("pdfCount")) || 0;
      const deck = await this.loadDeck();
      const item = deck.find((it) => it.t === "b" && it.id === id);
      if (!item) return;
      item.theme = data.theme === "black" ? "black" : "white";
      await this.saveDeck(deck, pdfCount);
      const bookmarks = await this.loadBookmarks();
      this.broadcast({ type: "deck_sync", deck, bookmarks, pdfCount });
      return;
    }
    const fallback = await this.currentViewKey();
    const draw = sanitizeDraw(data, att.role, fallback);
    if (draw) {
      const applied = await this.applyDraw(draw);
      this.broadcast(applied, ws);
      return;
    }
    const annot = sanitizeAnnot(data, att.role, fallback);
    if (annot) {
      const applied = await this.applyAnnot(annot);
      this.broadcast(applied, annot.type === "laser" || annot.type === "zoom" ? ws : ws);
    }
  }

  async webSocketClose(ws, code, reason) {
    try { ws.close(code, reason); } catch {}
    const att = ws.deserializeAttachment() || {};
    if (att.role === "ctrl") {
      this.laserOn = false;
      this.broadcast({ type: "laser", on: false });
    }
    this.sendPeers();
  }

  async webSocketError(ws) {
    try { ws.close(1011, "WebSocket error"); } catch {}
    this.sendPeers();
  }
}

export function isValidRemoteRoomId(room) {
  return ROOM_ID_RE.test(String(room || ""));
}
