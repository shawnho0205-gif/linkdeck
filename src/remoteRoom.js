import { DurableObject } from "cloudflare:workers";

const ROOM_ID_RE = /^[a-zA-Z0-9]{8,32}$/;
const DRAW_COLORS = new Set(["#E03A2B", "#1E40FF", "#111111", "#F5C419", "#16A34A"]);
const MAX_MOVE_POINTS = 48;
const MAX_STROKES_PER_VIEW = 300;
const MAX_POINTS_PER_STROKE = 4000;
const VIEW_KEY_RE = /^(single|spread):[0-9]{1,5}$/;

function json(data) {
  return JSON.stringify(data);
}

function clamp01(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return null;
  return Math.round(Math.max(0, Math.min(1, v)) * 10000) / 10000;
}

function normColor(raw) {
  const c = String(raw || "").trim().toUpperCase();
  return DRAW_COLORS.has(c) ? c : null;
}

function sanitizeStrokeId(raw) {
  const id = String(raw || "").trim().slice(0, 40);
  return /^[a-zA-Z0-9_-]{1,40}$/.test(id) ? id : null;
}

function sanitizeViewKey(raw, fallback = "") {
  const key = String(raw || "").trim();
  if (VIEW_KEY_RE.test(key)) return key;
  return VIEW_KEY_RE.test(fallback) ? fallback : "";
}

function cloneStroke(stroke) {
  return {
    id: stroke.id,
    tool: stroke.tool,
    color: stroke.color,
    width: stroke.width,
    alpha: stroke.alpha,
    viewKey: stroke.viewKey,
    points: (stroke.points || []).map((pt) => ({ x: pt.x, y: pt.y }))
  };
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
    if (!viewKey || !Array.isArray(data.strokes)) return null;
    return { type, viewKey, strokes: data.strokes };
  }
  if (role !== "ctrl") return null;
  if (type === "draw_start") {
    const id = sanitizeStrokeId(data.id);
    const x = clamp01(data.x);
    const y = clamp01(data.y);
    const tool = data.tool === "highlighter" ? "highlighter" : data.tool === "eraser" ? "eraser" : "pen";
    const color = tool === "eraser" ? "#111111" : normColor(data.color);
    if (!id || x == null || y == null || !color || !viewKey) return null;
    const width = tool === "highlighter" ? 0.022 : tool === "eraser" ? 0.034 : 0.0045;
    const alpha = tool === "highlighter" ? 0.35 : 1;
    return { type, id, x, y, color, tool, width, alpha, viewKey };
  }
  if (type === "draw_move") {
    const id = sanitizeStrokeId(data.id);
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
    const id = sanitizeStrokeId(data.id);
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

function sanitizeStoredStroke(raw, viewKey) {
  if (!raw || typeof raw !== "object") return null;
  const id = sanitizeStrokeId(raw.id);
  const tool = raw.tool === "highlighter" ? "highlighter" : raw.tool === "eraser" ? "eraser" : "pen";
  const color = tool === "eraser" ? "#111111" : normColor(raw.color);
  if (!id || !color || !Array.isArray(raw.points) || !raw.points.length) return null;
  const points = [];
  for (const pt of raw.points.slice(0, MAX_POINTS_PER_STROKE)) {
    const x = clamp01(pt?.x ?? pt?.[0]);
    const y = clamp01(pt?.y ?? pt?.[1]);
    if (x == null || y == null) continue;
    points.push({ x, y });
  }
  if (!points.length) return null;
  return {
    id,
    tool,
    color,
    width: tool === "highlighter" ? 0.022 : tool === "eraser" ? 0.034 : 0.0045,
    alpha: tool === "highlighter" ? 0.35 : 1,
    viewKey,
    points
  };
}

export class RemoteRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.liveStroke = null;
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
    if (!Array.isArray(stored)) return [];
    return stored.map((stroke) => sanitizeStoredStroke(stroke, viewKey)).filter(Boolean);
  }

  async saveNotes(viewKey, strokes) {
    if (!viewKey) return;
    const clean = (strokes || []).slice(-MAX_STROKES_PER_VIEW).map((stroke) => sanitizeStoredStroke(stroke, viewKey)).filter(Boolean);
    await this.ctx.storage.put(this.notesKey(viewKey), clean);
    const keys = new Set(await this.ctx.storage.get("noteKeys") || []);
    keys.add(viewKey);
    await this.ctx.storage.put("noteKeys", Array.from(keys));
  }

  async currentViewKey() {
    const last = await this.ctx.storage.get("lastState");
    return sanitizeViewKey(last?.viewKey, last?.page ? "single:" + (Number(last.page) - 1) : "single:0");
  }

  async syncPayload(viewKey) {
    const key = viewKey || await this.currentViewKey();
    return { type: "draw_sync", viewKey: key, strokes: await this.loadNotes(key) };
  }

  async sendSync(ws, viewKey) {
    try { ws.send(json(await this.syncPayload(viewKey))); } catch {}
  }

  async applyDraw(draw) {
    const viewKey = draw.viewKey || await this.currentViewKey();
    if (!viewKey) return draw;
    if (draw.type === "draw_start") {
      this.liveStroke = {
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
        for (const pt of draw.pts) {
          if (this.liveStroke.points.length >= MAX_POINTS_PER_STROKE) break;
          this.liveStroke.points.push({ x: pt[0], y: pt[1] });
        }
      }
      return draw;
    }
    if (draw.type === "draw_end") {
      if (this.liveStroke && this.liveStroke.id === draw.id) {
        if (draw.x != null && draw.y != null) this.liveStroke.points.push({ x: draw.x, y: draw.y });
        const notes = await this.loadNotes(this.liveStroke.viewKey || viewKey);
        notes.push(cloneStroke(this.liveStroke));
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
      const clean = (draw.strokes || []).map((stroke) => sanitizeStoredStroke(stroke, viewKey)).filter(Boolean);
      await this.saveNotes(viewKey, clean);
      return { type: "draw_sync", viewKey, strokes: clean };
    }
    return draw;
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
    if (att.role === "host" && data.type === "state") {
      const prev = await this.ctx.storage.get("lastState");
      const aspectRaw = Number(data.aspect);
      const page = Number(data.page) || 1;
      const viewKey = sanitizeViewKey(data.viewKey, (data.spread ? "spread:" : "single:") + Math.max(0, page - 1));
      const pages = Array.isArray(data.pages)
        ? data.pages.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n < 5000).slice(0, 2)
        : [Math.max(0, page - 1)];
      const state = {
        type: "state",
        page,
        total: Number(data.total) || 0,
        title: typeof data.title === "string" ? data.title.slice(0, 180) : "",
        blackout: Boolean(data.blackout),
        aspect: Number.isFinite(aspectRaw) && aspectRaw > 0.2 && aspectRaw < 5 ? Math.round(aspectRaw * 10000) / 10000 : 16 / 9,
        viewKey,
        spread: Boolean(data.spread),
        pages
      };
      await this.ctx.storage.put("lastState", state);
      this.broadcastRole("ctrl", state, ws);
      if (!prev || prev.viewKey !== viewKey) {
        this.liveStroke = null;
        this.broadcast(await this.syncPayload(viewKey));
      }
      return;
    }
    if (att.role === "ctrl" && data.type === "cmd") {
      const action = String(data.action || "");
      if (!["next", "prev", "first", "last", "goto", "blackout", "fullscreen"].includes(action)) return;
      const cmd = { type: "cmd", action };
      if (action === "goto" && Number.isFinite(Number(data.page))) cmd.page = Number(data.page);
      this.broadcastRole("host", cmd, ws);
      return;
    }
    const fallback = await this.currentViewKey();
    const draw = sanitizeDraw(data, att.role, fallback);
    if (!draw) return;
    const applied = await this.applyDraw(draw);
    this.broadcast(applied, ws);
  }

  async webSocketClose(ws, code, reason) {
    try { ws.close(code, reason); } catch {}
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
