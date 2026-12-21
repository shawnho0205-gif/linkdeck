import { DurableObject } from "cloudflare:workers";

const ROOM_ID_RE = /^[a-zA-Z0-9]{8,32}$/;

function json(data) {
  return JSON.stringify(data);
}

export class RemoteRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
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
      const state = {
        type: "state",
        page: Number(data.page) || 1,
        total: Number(data.total) || 0,
        title: typeof data.title === "string" ? data.title.slice(0, 180) : "",
        blackout: Boolean(data.blackout)
      };
      await this.ctx.storage.put("lastState", state);
      this.broadcastRole("ctrl", state, ws);
      return;
    }
    if (att.role === "ctrl" && data.type === "cmd") {
      const action = String(data.action || "");
      if (!["next", "prev", "first", "last", "goto", "blackout", "fullscreen"].includes(action)) return;
      const cmd = { type: "cmd", action };
      if (action === "goto" && Number.isFinite(Number(data.page))) cmd.page = Number(data.page);
      this.broadcastRole("host", cmd, ws);
    }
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
