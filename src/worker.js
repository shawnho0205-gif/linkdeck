import { renderAdminPage } from "./adminPage.js";
import { renderFlipbookPage } from "./flipbookPage.js";
import { getDict, normalizeLang, resolveViewerLangFromRequest } from "./i18n.js";
import { renderManifest, renderServiceWorker } from "./pwa.js";
import { getPwaIconBytes } from "./pwaAssets.js";
import { QR_CLIENT_SCRIPT } from "./qr.js";
import { renderRemotePage } from "./remotePage.js";
import { RemoteRoom, isValidRemoteRoomId } from "./remoteRoom.js";
import { getLogoPngBytes } from "./logoAsset.js";
import { ANNOTATE_CLIENT_SCRIPT } from "./annotateShared.js";

export { RemoteRoom };

const MAX_UPLOAD_MB = 24;
const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
const DEFAULT_TTL_DAYS = 7;
const SESSION_COOKIE_NAME = "linkdeck_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;
const FILE_TOKEN_TTL_SECONDS = 60 * 60 * 2;
const MAX_FAILED_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const LOCKOUT_MS = 15 * 60 * 1000;
const SLUG_REGEX = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const BASE_RESERVED = new Set(["robots.txt","favicon.ico","sitemap.xml","manifest.json","api","admin","cdn-cgi",".well-known"]);
const EXT_MIME = {
  ".html":"text/html; charset=utf-8",".htm":"text/html; charset=utf-8",".pdf":"application/pdf",
  ".ppt":"application/vnd.ms-powerpoint",".pptx":"application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".doc":"application/msword",".docx":"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls":"application/vnd.ms-excel",".xlsx":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".key":"application/vnd.apple.keynote",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",
  ".gif":"image/gif",".webp":"image/webp",".svg":"image/svg+xml",".ico":"image/x-icon",
  ".txt":"text/plain; charset=utf-8",".md":"text/markdown; charset=utf-8",".csv":"text/csv; charset=utf-8",
  ".json":"application/json; charset=utf-8",".xml":"application/xml; charset=utf-8",".css":"text/css; charset=utf-8",
  ".js":"application/javascript; charset=utf-8",".zip":"application/zip",".7z":"application/x-7z-compressed",
  ".rar":"application/vnd.rar",".mp3":"audio/mpeg",".wav":"audio/wav",".m4a":"audio/mp4",".mp4":"video/mp4",".webm":"video/webm"
};
const encoder = new TextEncoder();

function normalizeSlug(raw) { return String(raw || "").trim().replace(/^\/+|\/+$/g, "").toLowerCase(); }
function validateSlug(raw, adminPath) {
  const slug = normalizeSlug(raw);
  if (!slug) return { ok: false, error: "請填寫短網址名稱" };
  if (slug.includes("..") || slug.includes("/")) return { ok: false, error: "短網址不可包含斜線或連續小數點" };
  if (!SLUG_REGEX.test(slug)) return { ok: false, error: "短網址只能包含英文字母、數字、連字號(-)、底線(_)與點(.)，最長 64 字元" };
  if (slug === normalizeSlug(adminPath) || BASE_RESERVED.has(slug)) return { ok: false, error: `「${slug}」為系統保留路徑，請換一個名稱` };
  return { ok: true, slug };
}
function resolveDestinationUrl(rawUrl, mode) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) throw new Error("請貼上有效的網址");
  let u;
  try { u = new URL(trimmed); } catch { throw new Error("網址格式不正確，請確認包含 https:// 或 http://"); }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("僅支援 http:// 或 https:// 網址");
  const originalUrl = u.toString();
  const h = u.hostname.toLowerCase(), p = u.pathname;
  let provider = "web", id = null;
  if (h === "drive.google.com" || h === "drive.usercontent.google.com") {
    const m = p.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
    const q = u.searchParams.get("id");
    if (m) { provider = "google_drive"; id = m[1]; }
    else if (q && /^[a-zA-Z0-9_-]{10,}$/.test(q)) { provider = "google_drive"; id = q; }
  } else if (h === "docs.google.com") {
    const dm = p.match(/\/document\/d\/([a-zA-Z0-9_-]{10,})/);
    const sm = p.match(/\/presentation\/d\/([a-zA-Z0-9_-]{10,})/);
    const xm = p.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,})/);
    if (dm) { provider = "google_docs"; id = dm[1]; }
    else if (sm) { provider = "google_slides"; id = sm[1]; }
    else if (xm) { provider = "google_sheets"; id = xm[1]; }
  }
  let targetUrl = originalUrl;
  if (id) {
    if (provider === "google_drive") targetUrl = (mode === "flipbook" || mode === "html") ? `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t` : mode === "download" ? `https://drive.google.com/uc?export=download&id=${id}` : `https://drive.google.com/file/d/${id}/preview`;
    else if (provider === "google_docs") targetUrl = mode === "html" ? `https://docs.google.com/document/d/${id}/export?format=html` : (mode === "flipbook" || mode === "download") ? `https://docs.google.com/document/d/${id}/export?format=pdf` : `https://docs.google.com/document/d/${id}/preview`;
    else if (provider === "google_slides") targetUrl = mode === "flipbook" ? `https://docs.google.com/presentation/d/${id}/export/pdf` : mode === "download" ? `https://docs.google.com/presentation/d/${id}/export/pptx` : `https://docs.google.com/presentation/d/${id}/preview`;
    else if (provider === "google_sheets") targetUrl = mode === "flipbook" ? `https://docs.google.com/spreadsheets/d/${id}/export?format=pdf` : mode === "download" ? `https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx` : `https://docs.google.com/spreadsheets/d/${id}/preview`;
  }
  return { originalUrl, targetUrl, provider };
}
function getExt(f) { const i = f.lastIndexOf("."); return i < 0 ? "" : f.slice(i).toLowerCase(); }
function detectContentType(f, provided) {
  const e = getExt(f);
  if (e && EXT_MIME[e]) return EXT_MIME[e];
  if (provided && provided !== "application/octet-stream") return provided.startsWith("text/") && !provided.includes("charset") ? `${provided}; charset=utf-8` : provided;
  return "application/octet-stream";
}
function isHtmlContent(f, ct) {
  const e = f ? getExt(f) : "";
  return e === ".html" || e === ".htm" || Boolean(ct && ct.toLowerCase().startsWith("text/html"));
}
function isPdfContent(f, ct) {
  const e = f ? getExt(f) : "";
  return e === ".pdf" || Boolean(ct && ct.toLowerCase().startsWith("application/pdf"));
}
function buildContentDisposition(disp, f) {
  const clean = f.replace(/[\r\n"\/\\]/g, "_").trim() || "download";
  const ascii = clean.replace(/[^\x20-\x7e]/g, "_") || "download";
  const utf8 = encodeURIComponent(clean).replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  return `${disp}; filename="${ascii}"; filename*=UTF-8''${utf8}`;
}
function renderBlankRootPage() {
  return '<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title></title></head><body></body></html>';
}
function escapeHtml(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function renderNotFoundPage(expired, defaultLang = "zh-TW") {
  const lang = normalizeLang(defaultLang);
  const t = getDict(lang);
  const h = expired ? t.expiredTitle : t.notFoundTitle;
  const d = expired ? t.expiredDesc : t.notFoundDesc;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow,noarchive"><title>${escapeHtml(h)}</title><style>*,*::before,*::after{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:max(24px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));background:#F6F5F1;color:#18181B;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC","Apple SD Gothic Neo","Microsoft JhengHei",sans-serif}main{width:100%;max-width:420px;background:#FFF;border:1px solid #E4E2DC;border-radius:16px;padding:36px 28px;text-align:center;box-shadow:0 8px 28px rgba(24,24,27,.05)}.code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;letter-spacing:.12em;color:#71717A;margin-bottom:10px}h1{margin:0 0 10px;font-size:22px;font-weight:700}p{margin:0;font-size:15px;line-height:1.65;color:#52525B}</style></head><body><main><div class="code">404</div><h1>${escapeHtml(h)}</h1><p>${escapeHtml(d)}</p></main></body></html>`;
}
function renderLinkPasswordPage({ slug, hostDisplay, error, defaultLang = "zh-TW" }) {
  const lang = normalizeLang(defaultLang);
  const t = getDict(lang);
  const safeHost = escapeHtml(hostDisplay);
  const safeSlug = escapeHtml(slug);
  const safeErr = error ? escapeHtml(error) : "";
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow,noarchive"><title>${escapeHtml(t.pwPageTitle)} · ${safeHost}/${safeSlug}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=Inter:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet"><style>*,*::before,*::after{box-sizing:border-box}body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:max(24px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));background:#F7F6F2;color:#111111;font-family:Inter,"Noto Sans TC","PingFang TC",sans-serif}main{width:100%;max-width:390px;background:#FFF;border:1px solid #E5E3DC;border-radius:2px;padding:34px 26px 30px} .brand{display:inline-flex;align-items:center;gap:8px;font-family:"IBM Plex Mono",ui-monospace,Menlo,Consolas,monospace;font-weight:500;font-size:12px;letter-spacing:.06em;color:#6B6964;word-break:break-all}.dot{width:7px;height:7px;border-radius:999px;background:#1E40FF;flex-shrink:0}h1{margin:16px 0 6px;font-size:22px;font-weight:600;letter-spacing:-.02em}p{margin:0 0 20px;font-size:14px;line-height:1.6;color:#6B6964}.err{margin-bottom:14px;padding:10px 12px;border-radius:2px;background:#FFF;border:1px solid #E03A2B;color:#E03A2B;font-size:13px;font-weight:500}.pw-wrap{position:relative;margin-bottom:14px}input{width:100%;height:46px;padding:0 58px 0 14px;border:1px solid #E5E3DC;border-radius:2px;font:inherit;font-size:16px;background:#FFF;color:#111111}input:focus{outline:none;border-color:#1E40FF;box-shadow:0 0 0 3px rgba(30,64,255,.12)}.toggle{position:absolute;right:4px;top:50%;transform:translateY(-50%);background:transparent;border:none;color:#6B6964;min-height:38px;padding:0 10px;border-radius:2px;font:inherit;font-size:13px;cursor:pointer}.toggle:hover{color:#111111;background:#F7F6F2}.btn{width:100%;min-height:46px;border:none;border-radius:2px;background:#111111;color:#FFF;font:inherit;font-size:15px;font-weight:600;cursor:pointer}.btn:hover{background:#000}</style></head><body><main><div class="brand"><span class="dot"></span>${safeHost}/${safeSlug}</div><h1>${escapeHtml(t.pwPageHeading)}</h1><p>${escapeHtml(t.pwPageDesc)}</p>${safeErr ? `<div class="err">${safeErr}</div>` : ""}<form method="POST" autocomplete="off"><div class="pw-wrap"><input id="pw" name="password" type="password" inputmode="text" placeholder="${escapeHtml(t.pwPlaceholder)}" maxlength="64" required autofocus><button id="tg" type="button" class="toggle">${escapeHtml(t.show)}</button></div><button type="submit" class="btn">${escapeHtml(t.pwPageSubmit)}</button></form></main><script>(()=>{const i=document.getElementById("pw"),b=document.getElementById("tg");b.addEventListener("click",()=>{const p=i.type==="password";i.type=p?"text":"password";b.textContent=p?${JSON.stringify(t.hide)}:${JSON.stringify(t.show)};});})();</script></body></html>`;
}
function renderMaskedFramePage({ targetUrl, title, hostDisplay, slug }) {
  const safeSrc = escapeHtml(targetUrl);
  const safeTitle = escapeHtml(title || `${hostDisplay}/${slug}`);
  return `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><title>${safeTitle}</title><style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#FFF}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;display:block}</style></head><body><iframe src="${safeSrc}" title="${safeTitle}" referrerpolicy="no-referrer" allow="fullscreen; clipboard-read; clipboard-write; autoplay; encrypted-media" allowfullscreen></iframe></body></html>`;
}
function isSafeProxyUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const h = u.hostname.toLowerCase();
    if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || h === "[::1]" || h === "0.0.0.0") return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
    return true;
  } catch {
    return false;
  }
}
async function serveProxiedHtml(request, targetUrl) {
  if (!isSafeProxyUrl(targetUrl)) {
    return new Response("Forbidden target URL", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const upstream = await fetch(targetUrl, { method: request.method === "HEAD" ? "HEAD" : "GET", redirect: "follow" });
  let needsLogin = false;
  try {
    if (upstream.url && new URL(upstream.url).hostname.includes("accounts.google.com")) needsLogin = true;
  } catch {}
  if (!upstream.ok || needsLogin) {
    if (upstream.body) await upstream.body.cancel();
    const errHtml = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>無法載入雲端 HTML</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#F6F5F1;color:#18181B;font-family:-apple-system,BlinkMacSystemFont,"Noto Sans TC","PingFang TC",sans-serif}main{max-width:440px;background:#FFF;border:1px solid #E4E2DC;border-radius:16px;padding:32px 26px;text-align:center;box-shadow:0 8px 28px rgba(24,24,27,.05)}h1{margin:0 0 10px;font-size:20px}p{margin:0;font-size:14px;line-height:1.65;color:#52525B}</style></head><body><main><h1>無法讀取來源 HTML 檔案</h1><p>請確認 Google 雲端共用權限已設為「知道連結的任何人皆可檢視」，且網址指向有效的 HTML 檔案。</p></main></body></html>`;
    return new Response(request.method === "HEAD" ? null : errHtml, { status: 502, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  }
  const h = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "Referrer-Policy": "no-referrer"
  });
  if (request.method === "HEAD") {
    if (upstream.body) await upstream.body.cancel();
    return new Response(null, { status: 200, headers: h });
  }
  return new Response(upstream.body, { status: 200, headers: h });
}
async function serveProxiedFlipbookPdf(request, targetUrl, slug, title, forceDownload) {
  if (!isSafeProxyUrl(targetUrl)) {
    return new Response("Forbidden target URL", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const upstream = await fetch(targetUrl, { method: request.method === "HEAD" ? "HEAD" : "GET", redirect: "follow" });
  if (!upstream.ok) {
    return new Response(`Upstream PDF fetch failed (${upstream.status})`, { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const upCt = (upstream.headers.get("Content-Type") || "").toLowerCase();
  if (upCt.includes("text/html")) {
    if (upstream.body) await upstream.body.cancel();
    return new Response("來源網址回傳網頁而非 PDF，請確認 Google 雲端已開啟「知道連結的任何人皆可檢視」", { status: 502, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const fnBase = (title || slug || "slides").replace(/\.pdf$/i, "");
  const fn = `${fnBase}.pdf`;
  const h = new Headers({
    "Content-Type": "application/pdf",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": buildContentDisposition(forceDownload ? "attachment" : "inline", fn)
  });
  const len = upstream.headers.get("Content-Length");
  if (len) h.set("Content-Length", len);
  if (request.method === "HEAD") {
    if (upstream.body) await upstream.body.cancel();
    return new Response(null, { status: 200, headers: h });
  }
  return new Response(upstream.body, { status: 200, headers: h });
}
async function proxyMaskedDownload(request, targetUrl, slug) {
  if (!isSafeProxyUrl(targetUrl)) {
    return new Response("Forbidden target URL", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  const upstream = await fetch(targetUrl, { method: request.method === "HEAD" ? "HEAD" : "GET", redirect: "follow" });
  if (!upstream.ok) {
    return new Response(renderNotFoundPage(false), { status: 502, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  }
  const ct = upstream.headers.get("Content-Type") || "application/octet-stream";
  const upDisp = upstream.headers.get("Content-Disposition") || "";
  const h = new Headers({ "Content-Type": ct, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff" });
  const len = upstream.headers.get("Content-Length");
  if (len) h.set("Content-Length", len);
  h.set("Content-Disposition", upDisp.toLowerCase().includes("attachment") ? upDisp : buildContentDisposition("attachment", slug));
  if (request.method === "HEAD") {
    if (upstream.body) await upstream.body.cancel();
    return new Response(null, { status: 200, headers: h });
  }
  return new Response(upstream.body, { status: 200, headers: h });
}
async function timingSafeEq(a, b) {
  const [ha, hb] = await Promise.all([crypto.subtle.digest("SHA-256", encoder.encode(a)), crypto.subtle.digest("SHA-256", encoder.encode(b))]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}
function bytesToHex(bytes) {
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}
function hexToBytes(hex) {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}
function normalizeLinkPassword(raw) {
  if (raw === undefined || raw === null) return "";
  const p = String(raw).trim();
  if (p.length > 64) throw new Error("開啟密碼最長不可超過 64 字元");
  return p;
}
async function hashLinkPassword(plain) {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey("raw", encoder.encode(plain), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, key, 256);
  return `pbkdf2$100000$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(bits))}`;
}
async function verifyLinkPassword(plain, stored) {
  if (!plain || !stored) return false;
  const parts = String(stored).split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  const salt = hexToBytes(parts[2]);
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 300000 || !salt) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(plain), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, 256);
  return timingSafeEq(bytesToHex(new Uint8Array(bits)), parts[3]);
}
async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
function b64u(buf) {
  const bytes = new Uint8Array(buf); let bin = "";
  for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function sessSecret(env) { return env.SESSION_SECRET && env.SESSION_SECRET.length >= 16 ? env.SESSION_SECRET : "app-session-fallback:" + env.ADMIN_PASSWORD; }
async function createToken(env) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nb = new Uint8Array(16); crypto.getRandomValues(nb);
  const nonce = Array.from(nb, b => b.toString(16).padStart(2, "0")).join("");
  const payload = `v1.${exp}.${nonce}`;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(sessSecret(env)), encoder.encode(payload));
  return `${payload}.${b64u(sig)}`;
}
async function verifyToken(token, env) {
  if (!token) return false;
  const p = token.split(".");
  if (p.length !== 4 || p[0] !== "v1") return false;
  const exp = Number(p[1]);
  if (!Number.isInteger(exp) || exp <= Math.floor(Date.now() / 1000)) return false;
  const payload = `${p[0]}.${p[1]}.${p[2]}`;
  const sig = b64u(await crypto.subtle.sign("HMAC", await hmacKey(sessSecret(env)), encoder.encode(payload)));
  return timingSafeEq(p[3], sig);
}
async function createFileViewToken(env, slug, updatedAt) {
  const exp = Math.floor(Date.now() / 1000) + FILE_TOKEN_TTL_SECONDS;
  const payload = `fv1.${exp}.${slug}.${updatedAt || 0}`;
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(sessSecret(env)), encoder.encode(payload));
  return `${exp}.${b64u(sig)}`;
}
async function verifyFileViewToken(token, env, slug, updatedAt) {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = Number(token.slice(0, dot));
  const sigPart = token.slice(dot + 1);
  if (!Number.isInteger(exp) || exp <= Math.floor(Date.now() / 1000) || !sigPart) return false;
  const payload = `fv1.${exp}.${slug}.${updatedAt || 0}`;
  const sig = b64u(await crypto.subtle.sign("HMAC", await hmacKey(sessSecret(env)), encoder.encode(payload)));
  return timingSafeEq(sigPart, sig);
}
function readCookie(req, name) {
  const h = req.headers.get("Cookie"); if (!h) return null;
  for (const part of h.split(";")) {
    const i = part.indexOf("="); if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}
async function isAuthed(req, env) { return verifyToken(readCookie(req, SESSION_COOKIE_NAME), env); }
function cookieStr(val, maxAge, adminPath, isHttps) {
  const a = [`${SESSION_COOKIE_NAME}=${encodeURIComponent(val)}`, `Path=/${adminPath}`, `Max-Age=${maxAge}`, "HttpOnly", "SameSite=Strict"];
  if (isHttps) a.push("Secure");
  return a.join("; ");
}
function jsonRes(data, status = 200, extra) {
  const h = new Headers(extra); h.set("Content-Type", "application/json; charset=utf-8"); h.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(data), { status, headers: h });
}
function parseMode(raw, fb = "open") {
  return raw === "download" ? "download" : raw === "flipbook" ? "flipbook" : raw === "html" ? "html" : raw === "open" ? "open" : fb;
}
function parseTtlDays(raw) {
  if (raw === undefined || raw === null || raw === "") return DEFAULT_TTL_DAYS;
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 3650) throw new Error("有效天數必須介於 0（永久）至 3650 天之間");
  return n === 0 ? null : Math.floor(n);
}
function computeExpiresAt(days, now) { return days === null ? null : Math.round(now + days * 86400000); }
function serializeLink(row) {
  if (!row) return null;
  const { password_hash, ...rest } = row;
  return { ...rest, has_password: Boolean(password_hash), mask_url: Boolean(row.mask_url) };
}
async function getLink(env, slug) {
  return env.DB.prepare("SELECT slug,type,mode,target_url,original_url,kv_key,filename,content_type,file_size,title,clicks,created_at,updated_at,expires_at,password_hash,mask_url FROM links WHERE slug=?").bind(slug).first();
}
async function cleanupExpired(env, now = Date.now()) {
  const exp = await env.DB.prepare("SELECT slug,kv_key FROM links WHERE expires_at IS NOT NULL AND expires_at<=?").bind(now).all();
  const rows = exp.results || [];
  let deletedFiles = 0;
  for (const r of rows) { if (r.kv_key) { await env.FILES_KV.delete(r.kv_key); deletedFiles++; } }
  if (rows.length) await env.DB.prepare("DELETE FROM links WHERE expires_at IS NOT NULL AND expires_at<=?").bind(now).run();
  await env.DB.prepare("DELETE FROM login_attempts WHERE first_failed_at<?").bind(now - 86400000).run();
  return { deletedCount: rows.length, deletedFiles };
}

async function handleAdminApi(request, env, ctx, url, sub, adminPath) {
  const isHttps = url.protocol === "https:", method = request.method.toUpperCase();
  if (method === "GET" && sub === "/session") return jsonRes({ authenticated: await isAuthed(request, env) });
  if (method === "POST" && sub === "/login") {
    if (request.headers.get("X-Requested-With") !== "linkdeck-admin") return jsonRes({ error: "無效的請求來源" }, 403);
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const now = Date.now();
    const row = await env.DB.prepare("SELECT failed_count,first_failed_at,locked_until FROM login_attempts WHERE ip=?").bind(ip).first();
    if (row && row.locked_until && row.locked_until > now) {
      return jsonRes({ error: `密碼錯誤次數過多，請於 ${Math.ceil((row.locked_until - now) / 60000)} 分鐘後再試` }, 429);
    }
    let body; try { body = await request.json(); } catch { return jsonRes({ error: "請輸入密碼" }, 400); }
    const provided = typeof body.password === "string" ? body.password : "";
    const expected = env.ADMIN_PASSWORD || "";
    if (!expected) return jsonRes({ error: "伺服器尚未設定管理密碼" }, 500);
    if (!(provided.length > 0 && await timingSafeEq(provided, expected))) {
      let c = 1, first = now;
      if (row && now - row.first_failed_at <= ATTEMPT_WINDOW_MS) { c = row.failed_count + 1; first = row.first_failed_at; }
      const locked = c >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_MS : null;
      await env.DB.prepare("INSERT INTO login_attempts(ip,failed_count,first_failed_at,locked_until) VALUES(?,?,?,?) ON CONFLICT(ip) DO UPDATE SET failed_count=excluded.failed_count,first_failed_at=excluded.first_failed_at,locked_until=excluded.locked_until").bind(ip, c, first, locked).run();
      const rem = Math.max(0, MAX_FAILED_ATTEMPTS - c);
      console.log(JSON.stringify({ message: "admin login failed", ip, remaining: rem }));
      return jsonRes({ error: rem > 0 ? `密碼不正確（剩餘嘗試次數：${rem}）` : "密碼錯誤次數過多，已暫時鎖定 15 分鐘" }, 401);
    }
    await env.DB.prepare("DELETE FROM login_attempts WHERE ip=?").bind(ip).run();
    const token = await createToken(env);
    console.log(JSON.stringify({ message: "admin login succeeded", ip }));
    return jsonRes({ ok: true }, 200, { "Set-Cookie": cookieStr(token, SESSION_TTL_SECONDS, adminPath, isHttps) });
  }
  if (method === "POST" && sub === "/logout") {
    return jsonRes({ ok: true }, 200, { "Set-Cookie": cookieStr("", 0, adminPath, isHttps) });
  }
  if (!(await isAuthed(request, env))) return jsonRes({ error: "請先輸入管理密碼" }, 401);
  if (method !== "GET" && method !== "HEAD" && request.headers.get("X-Requested-With") !== "linkdeck-admin") return jsonRes({ error: "無效的請求標頭" }, 403);

  if (method === "GET" && sub === "/links") {
    const res = await env.DB.prepare("SELECT slug,type,mode,target_url,original_url,kv_key,filename,content_type,file_size,title,clicks,created_at,updated_at,expires_at,password_hash,mask_url FROM links ORDER BY created_at DESC LIMIT 500").all();
    return jsonRes({ links: (res.results || []).map(serializeLink) });
  }
  if (method === "DELETE" && sub === "/links") {
    const all = await env.DB.prepare("SELECT slug,kv_key FROM links").all();
    const rows = all.results || [];
    let deletedFiles = 0;
    for (const r of rows) {
      if (r.kv_key) { await env.FILES_KV.delete(r.kv_key); deletedFiles++; }
    }
    await env.DB.prepare("DELETE FROM links").run();
    console.log(JSON.stringify({ message: "all links deleted", deletedCount: rows.length, deletedFiles }));
    return jsonRes({ ok: true, deletedCount: rows.length, deletedFiles });
  }
  if (method === "POST" && sub === "/cleanup") {
    const r = await cleanupExpired(env);
    console.log(JSON.stringify({ message: "manual cleanup completed", ...r }));
    return jsonRes({ ok: true, ...r });
  }
  if (method === "POST" && sub === "/links") {
    const ct = request.headers.get("Content-Type") || "", now = Date.now();
    if (ct.includes("multipart/form-data")) {
      const fd = await request.formData(), f = fd.get("file");
      if (!(f instanceof File)) return jsonRes({ error: "請選擇要上傳的檔案" }, 400);
      if (f.size === 0) return jsonRes({ error: "不可上傳空白檔案" }, 400);
      if (f.size > MAX_UPLOAD_BYTES) return jsonRes({ error: `檔案大小超過上限（最大 ${MAX_UPLOAD_MB} MB）` }, 413);
      const sc = validateSlug(fd.get("slug"), adminPath); if (!sc.ok) return jsonRes({ error: sc.error }, 400);
      const ow = String(fd.get("overwrite") || "") === "true";
      const ex = await getLink(env, sc.slug);
      if (ex && !ow && !(ex.expires_at !== null && ex.expires_at <= now)) return jsonRes({ error: `短網址「${sc.slug}」已被使用，請更換名稱或勾選覆蓋` }, 409);
      const expiresAt = computeExpiresAt(parseTtlDays(fd.get("ttlDays")), now);
      const mime = detectContentType(f.name, f.type);
      let mode = parseMode(fd.get("mode"), "open");
      if (mode === "html") mode = "open";
      if (mode === "flipbook" && !isPdfContent(f.name, mime)) {
        return jsonRes({ error: "電子書翻頁模式僅支援 PDF 檔案" }, 400);
      }
      const title = String(fd.get("title") || "").trim().slice(0, 100) || null;
      const plainPw = normalizeLinkPassword(fd.get("password"));
      const passwordHash = plainPw ? await hashLinkPassword(plainPw) : null;
      const kvKey = `file:${sc.slug}:${crypto.randomUUID()}`;
      await env.FILES_KV.put(kvKey, f.stream(), { metadata: { slug: sc.slug, contentType: mime } });
      await env.DB.prepare("INSERT INTO links(slug,type,mode,target_url,original_url,kv_key,filename,content_type,file_size,title,clicks,created_at,updated_at,expires_at,password_hash,mask_url) VALUES(?,?,?,?,?,?,?,?,?,?,0,?,?,?,?,0) ON CONFLICT(slug) DO UPDATE SET type=excluded.type,mode=excluded.mode,target_url=excluded.target_url,original_url=excluded.original_url,kv_key=excluded.kv_key,filename=excluded.filename,content_type=excluded.content_type,file_size=excluded.file_size,title=excluded.title,clicks=0,created_at=excluded.created_at,updated_at=excluded.updated_at,expires_at=excluded.expires_at,password_hash=excluded.password_hash,mask_url=0")
        .bind(sc.slug, "file", mode, null, null, kvKey, f.name, mime, f.size, title, now, now, expiresAt, passwordHash).run();
      if (ex && ex.kv_key && ex.kv_key !== kvKey) ctx.waitUntil(env.FILES_KV.delete(ex.kv_key));
      console.log(JSON.stringify({ message: "file link created", slug: sc.slug, filename: f.name, fileSize: f.size, mode, expiresAt, hasPassword: Boolean(passwordHash) }));
      return jsonRes({ ok: true, link: serializeLink(await getLink(env, sc.slug)) }, 201);
    }
    let body; try { body = await request.json(); } catch { return jsonRes({ error: "無效的請求格式" }, 400); }
    const sc = validateSlug(body.slug, adminPath); if (!sc.ok) return jsonRes({ error: sc.error }, 400);
    const ex = await getLink(env, sc.slug);
    if (ex && body.overwrite !== true && !(ex.expires_at !== null && ex.expires_at <= now)) return jsonRes({ error: `短網址「${sc.slug}」已被使用，請更換名稱或勾選覆蓋` }, 409);
    const mode = parseMode(body.mode, "open");
    const resolved = resolveDestinationUrl(body.url, mode);
    const expiresAt = computeExpiresAt(parseTtlDays(body.ttlDays), now);
    const title = String(body.title || "").trim().slice(0, 100) || null;
    const plainPw = normalizeLinkPassword(body.password);
    const passwordHash = plainPw ? await hashLinkPassword(plainPw) : null;
    const maskUrl = body.maskUrl === true ? 1 : 0;
    await env.DB.prepare("INSERT INTO links(slug,type,mode,target_url,original_url,kv_key,filename,content_type,file_size,title,clicks,created_at,updated_at,expires_at,password_hash,mask_url) VALUES(?,?,?,?,?,?,?,?,?,?,0,?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET type=excluded.type,mode=excluded.mode,target_url=excluded.target_url,original_url=excluded.original_url,kv_key=excluded.kv_key,filename=excluded.filename,content_type=excluded.content_type,file_size=excluded.file_size,title=excluded.title,clicks=0,created_at=excluded.created_at,updated_at=excluded.updated_at,expires_at=excluded.expires_at,password_hash=excluded.password_hash,mask_url=excluded.mask_url")
      .bind(sc.slug, "url", mode, resolved.targetUrl, resolved.originalUrl, null, null, null, null, title, now, now, expiresAt, passwordHash, maskUrl).run();
    if (ex && ex.kv_key) ctx.waitUntil(env.FILES_KV.delete(ex.kv_key));
    console.log(JSON.stringify({ message: "url link created", slug: sc.slug, provider: resolved.provider, mode, expiresAt, hasPassword: Boolean(passwordHash), maskUrl: Boolean(maskUrl) }));
    return jsonRes({ ok: true, link: serializeLink(await getLink(env, sc.slug)) }, 201);
  }
  if (sub.startsWith("/links/")) {
    const slug = normalizeSlug(decodeURIComponent(sub.slice(7)));
    if (!slug) return jsonRes({ error: "無效的短網址名稱" }, 400);
    if (method === "DELETE") {
      const ex = await getLink(env, slug); if (!ex) return jsonRes({ error: "找不到此短網址" }, 404);
      await env.DB.prepare("DELETE FROM links WHERE slug=?").bind(slug).run();
      if (ex.kv_key) await env.FILES_KV.delete(ex.kv_key);
      console.log(JSON.stringify({ message: "link deleted", slug }));
      return jsonRes({ ok: true, slug });
    }
    if (method === "PUT") {
      const ex = await getLink(env, slug); if (!ex) return jsonRes({ error: "找不到此短網址" }, 404);
      let body; try { body = await request.json(); } catch { return jsonRes({ error: "無效的請求格式" }, 400); }
      const now = Date.now();
      let nextMode = body.mode !== undefined ? parseMode(body.mode, ex.mode) : ex.mode;
      if (ex.type === "file" && nextMode === "html") nextMode = "open";
      if (ex.type === "file" && nextMode === "flipbook" && !isPdfContent(ex.filename || "", ex.content_type || "")) {
        return jsonRes({ error: "電子書翻頁模式僅支援 PDF 檔案" }, 400);
      }
      const nextTitle = body.title !== undefined ? (String(body.title || "").trim().slice(0, 100) || null) : ex.title;
      const nextExp = body.ttlDays !== undefined ? computeExpiresAt(parseTtlDays(body.ttlDays), now) : ex.expires_at;
      const nextMask = ex.type === "url" && body.maskUrl !== undefined ? (body.maskUrl === true ? 1 : 0) : (ex.mask_url ? 1 : 0);
      let nextPasswordHash = ex.password_hash || null;
      if (body.passwordAction === "clear") {
        nextPasswordHash = null;
      } else if (body.passwordAction === "set") {
        const plainPw = normalizeLinkPassword(body.password);
        if (!plainPw) return jsonRes({ error: "請輸入要設定的開啟密碼" }, 400);
        nextPasswordHash = await hashLinkPassword(plainPw);
      }
      let orig = ex.original_url, target = ex.target_url;
      if (ex.type === "url") {
        const src = typeof body.url === "string" && body.url.trim() ? body.url.trim() : (ex.original_url || ex.target_url || "");
        const r = resolveDestinationUrl(src, nextMode); orig = r.originalUrl; target = r.targetUrl;
      }
      await env.DB.prepare("UPDATE links SET mode=?,target_url=?,original_url=?,title=?,expires_at=?,updated_at=?,password_hash=?,mask_url=? WHERE slug=?").bind(nextMode, target, orig, nextTitle, nextExp, now, nextPasswordHash, nextMask, slug).run();
      console.log(JSON.stringify({ message: "link updated", slug, mode: nextMode, expiresAt: nextExp, hasPassword: Boolean(nextPasswordHash), maskUrl: Boolean(nextMask) }));
      return jsonRes({ ok: true, link: serializeLink(await getLink(env, slug)) });
    }
  }
  return jsonRes({ error: "找不到此 API 路徑" }, 404);
}

async function serveFileBinary(request, env, link, slug, forceDownload) {
  const stream = await env.FILES_KV.get(link.kv_key, "stream");
  if (!stream) return new Response(renderNotFoundPage(false), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  const fn = link.filename || slug, ct = link.content_type || detectContentType(fn);
  const h = new Headers({ "Content-Type": ct, "X-Robots-Tag": "noindex, nofollow", "Cache-Control": link.password_hash ? "no-store" : "private, max-age=60" });
  if (link.file_size !== null) h.set("Content-Length", String(link.file_size));
  if (forceDownload) { h.set("Content-Disposition", buildContentDisposition("attachment", fn)); h.set("X-Content-Type-Options", "nosniff"); }
  else if (!isHtmlContent(fn, ct)) { h.set("Content-Disposition", buildContentDisposition("inline", fn)); h.set("X-Content-Type-Options", "nosniff"); }
  if (request.method === "HEAD") { await stream.cancel(); return new Response(null, { status: 200, headers: h }); }
  return new Response(stream, { status: 200, headers: h });
}

async function serveUnlockedLink(request, env, ctx, link, slug, countClick) {
  if (countClick) {
    ctx.waitUntil(env.DB.prepare("UPDATE links SET clicks=clicks+1 WHERE slug=?").bind(slug).run().catch(e => console.error(JSON.stringify({ message: "click update failed", slug, error: String(e) }))));
  }
  if (link.type === "url" && link.target_url) {
    if (link.mode === "html") {
      return await serveProxiedHtml(request, link.target_url);
    }
    if (link.mode === "flipbook") {
      const basePath = "/" + encodeURIComponent(slug);
      let pdfUrl = `${basePath}?raw=1`;
      let downloadUrl = `${basePath}?raw=1&dl=1`;
      if (link.password_hash) {
        const tok = await createFileViewToken(env, slug, link.updated_at);
        const encTok = encodeURIComponent(tok);
        pdfUrl = `${basePath}?raw=1&t=${encTok}`;
        downloadUrl = `${basePath}?raw=1&dl=1&t=${encTok}`;
      }
      const html = renderFlipbookPage({
        title: link.title,
        filename: `${(link.title || slug).replace(/\.pdf$/i, "")}.pdf`,
        pdfUrl,
        downloadUrl,
        slug,
        hostDisplay: new URL(request.url).host,
        defaultLang: env.DEFAULT_LANG,
        lang: resolveViewerLangFromRequest(request, env.DEFAULT_LANG)
      });
      return new Response(request.method === "HEAD" ? null : html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
          "Referrer-Policy": "no-referrer"
        }
      });
    }
    if (link.mask_url) {
      if (link.mode === "download") {
        return await proxyMaskedDownload(request, link.target_url, slug);
      }
      const html = renderMaskedFramePage({ targetUrl: link.target_url, title: link.title, hostDisplay: new URL(request.url).host, slug });
      return new Response(request.method === "HEAD" ? null : html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
    }
    return new Response(null, { status: request.method === "POST" ? 303 : 302, headers: { Location: link.target_url, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
  }
  if (link.type === "file" && link.kv_key) {
    const fn = link.filename || slug, ct = link.content_type || detectContentType(fn);
    if (link.mode === "flipbook" && isPdfContent(fn, ct)) {
      const basePath = "/" + encodeURIComponent(slug);
      let pdfUrl = `${basePath}?raw=1`;
      let downloadUrl = `${basePath}?raw=1&dl=1`;
      if (link.password_hash) {
        const tok = await createFileViewToken(env, slug, link.updated_at);
        const encTok = encodeURIComponent(tok);
        pdfUrl = `${basePath}?raw=1&t=${encTok}`;
        downloadUrl = `${basePath}?raw=1&dl=1&t=${encTok}`;
      }
      const html = renderFlipbookPage({
        title: link.title,
        filename: fn,
        pdfUrl,
        downloadUrl,
        slug,
        hostDisplay: new URL(request.url).host,
        defaultLang: env.DEFAULT_LANG,
        lang: resolveViewerLangFromRequest(request, env.DEFAULT_LANG)
      });
      return new Response(request.method === "HEAD" ? null : html, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
          "Referrer-Policy": "no-referrer"
        }
      });
    }
    return await serveFileBinary(request, env, link, slug, link.mode === "download");
  }
  return new Response(renderNotFoundPage(false), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), pathname = url.pathname;
    const adminPath = normalizeSlug(env.ADMIN_PATH || "admin") || "admin";
    const adminPrefix = "/" + adminPath;
    try {
      if (pathname === "/" || pathname === "") {
        return new Response(renderBlankRootPage(), { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      if (pathname === "/favicon.ico" || pathname === "/logo.png") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        const bytes = getLogoPngBytes();
        return new Response(request.method === "HEAD" ? null : bytes, { status: 200, headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=604800", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname === "/_remote/qr.js") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        return new Response(request.method === "HEAD" ? null : QR_CLIENT_SCRIPT, { status: 200, headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=604800", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname === "/_remote/annotate.js") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        return new Response(request.method === "HEAD" ? null : ANNOTATE_CLIENT_SCRIPT, { status: 200, headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-cache", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname === "/_remote/ws") {
        const room = url.searchParams.get("room") || "";
        if (!isValidRemoteRoomId(room)) return new Response("Invalid room ID", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
        if (!env.REMOTE_ROOM) return new Response("Remote unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
        const stub = env.REMOTE_ROOM.get(env.REMOTE_ROOM.idFromName(room));
        return stub.fetch(request);
      }
      if (pathname === "/_remote" || pathname === "/_remote/") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        const room = url.searchParams.get("room") || "";
        if (!isValidRemoteRoomId(room)) return new Response(renderNotFoundPage(false, env.DEFAULT_LANG), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
        const html = renderRemotePage({ roomId: room, defaultLang: env.DEFAULT_LANG, lang: resolveViewerLangFromRequest(request, env.DEFAULT_LANG) });
        return new Response(request.method === "HEAD" ? null : html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
      }
      if (pathname === adminPrefix) {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        return new Response(null, { status: 302, headers: { Location: adminPrefix + "/" + url.search, "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname === adminPrefix + "/") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        const authed = await isAuthed(request, env);
        const html = renderAdminPage({ adminPath, authenticated: authed, origin: url.origin, maxUploadMb: MAX_UPLOAD_MB, defaultLang: env.DEFAULT_LANG });
        return new Response(request.method === "HEAD" ? null : html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" } });
      }
      if (pathname === adminPrefix + "/manifest.json") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        const manifest = renderManifest({ adminPath, origin: url.origin });
        return new Response(request.method === "HEAD" ? null : manifest, { status: 200, headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=3600", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname === adminPrefix + "/sw.js") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        const sw = renderServiceWorker({ adminPath });
        return new Response(request.method === "HEAD" ? null : sw, { status: 200, headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-cache", "Service-Worker-Allowed": adminPrefix + "/", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname === adminPrefix + "/qr.js") {
        if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
        return new Response(request.method === "HEAD" ? null : QR_CLIENT_SCRIPT, { status: 200, headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=604800", "X-Robots-Tag": "noindex, nofollow" } });
      }
      if (pathname.startsWith(adminPrefix + "/") && !pathname.startsWith(adminPrefix + "/api/")) {
        const iconBytes = getPwaIconBytes(pathname.slice(adminPrefix.length + 1));
        if (iconBytes) {
          if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
          return new Response(request.method === "HEAD" ? null : iconBytes, { status: 200, headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=604800", "X-Robots-Tag": "noindex, nofollow" } });
        }
      }
      if (pathname.startsWith(adminPrefix + "/api/")) {
        return await handleAdminApi(request, env, ctx, url, pathname.slice((adminPrefix + "/api").length), adminPath);
      }
      if (request.method !== "GET" && request.method !== "HEAD" && request.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
      const seg = pathname.slice(1).replace(/\/+$/, "");
      if (!seg || seg.includes("/")) return new Response(renderNotFoundPage(false), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
      let dec; try { dec = decodeURIComponent(seg); } catch { dec = seg; }
      const slug = normalizeSlug(dec);
      const link = await getLink(env, slug);
      if (!link) return new Response(renderNotFoundPage(false, env.DEFAULT_LANG), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });
      if (link.expires_at !== null && link.expires_at <= Date.now()) return new Response(renderNotFoundPage(true, env.DEFAULT_LANG), { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" } });

      if ((request.method === "GET" || request.method === "HEAD") && url.searchParams.get("raw") === "1" && link.mode === "flipbook") {
        if (link.password_hash) {
          const okTok = await verifyFileViewToken(url.searchParams.get("t") || "", env, slug, link.updated_at);
          if (!okTok) return new Response("Unauthorized", { status: 401, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
        }
        if (link.type === "file" && link.kv_key) {
          return await serveFileBinary(request, env, link, slug, url.searchParams.get("dl") === "1");
        }
        if (link.type === "url" && link.target_url) {
          return await serveProxiedFlipbookPdf(request, link.target_url, slug, link.title, url.searchParams.get("dl") === "1");
        }
      }

      if (link.password_hash) {
        const lockHeaders = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer" };
        if (request.method === "GET" || request.method === "HEAD") {
          const html = renderLinkPasswordPage({ slug, hostDisplay: url.host, defaultLang: env.DEFAULT_LANG });
          return new Response(request.method === "HEAD" ? null : html, { status: 200, headers: lockHeaders });
        }
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const attemptKey = `link:${slug}:${ip}`;
        const now = Date.now();
        const row = await env.DB.prepare("SELECT failed_count,first_failed_at,locked_until FROM login_attempts WHERE ip=?").bind(attemptKey).first();
        if (row && row.locked_until && row.locked_until > now) {
          const mins = Math.ceil((row.locked_until - now) / 60000);
          return new Response(renderLinkPasswordPage({ slug, hostDisplay: url.host, error: `密碼錯誤次數過多，請於 ${mins} 分鐘後再試` }), { status: 429, headers: lockHeaders });
        }
        let provided = "";
        try {
          const ct = request.headers.get("Content-Type") || "";
          if (ct.includes("application/json")) {
            const b = await request.json();
            provided = typeof b.password === "string" ? b.password.trim() : "";
          } else {
            const fd = await request.formData();
            provided = String(fd.get("password") || "").trim();
          }
        } catch {
          provided = "";
        }
        if (!(provided.length > 0 && await verifyLinkPassword(provided, link.password_hash))) {
          let c = 1, first = now;
          if (row && now - row.first_failed_at <= ATTEMPT_WINDOW_MS) { c = row.failed_count + 1; first = row.first_failed_at; }
          const locked = c >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_MS : null;
          await env.DB.prepare("INSERT INTO login_attempts(ip,failed_count,first_failed_at,locked_until) VALUES(?,?,?,?) ON CONFLICT(ip) DO UPDATE SET failed_count=excluded.failed_count,first_failed_at=excluded.first_failed_at,locked_until=excluded.locked_until").bind(attemptKey, c, first, locked).run();
          const rem = Math.max(0, MAX_FAILED_ATTEMPTS - c);
          console.log(JSON.stringify({ message: "link password failed", slug, ip, remaining: rem }));
          const errMsg = rem > 0 ? `密碼不正確（剩餘嘗試次數：${rem}）` : "密碼錯誤次數過多，已暫時鎖定 15 分鐘";
          return new Response(renderLinkPasswordPage({ slug, hostDisplay: url.host, error: errMsg }), { status: 401, headers: lockHeaders });
        }
        if (row) ctx.waitUntil(env.DB.prepare("DELETE FROM login_attempts WHERE ip=?").bind(attemptKey).run().catch(() => {}));
        console.log(JSON.stringify({ message: "link unlocked", slug, ip }));
        return await serveUnlockedLink(request, env, ctx, link, slug, true);
      }

      if (request.method === "POST") return new Response("Method Not Allowed", { status: 405 });
      return await serveUnlockedLink(request, env, ctx, link, slug, request.method === "GET");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(JSON.stringify({ message: "unhandled worker error", path: pathname, error: msg }));
      if (pathname.startsWith(adminPrefix + "/api/")) {
        const v = err instanceof Error && (msg.includes("網址") || msg.includes("天數") || msg.includes("短網址") || msg.includes("密碼"));
        return jsonRes({ error: v ? msg : "系統處理發生錯誤，請稍後再試" }, v ? 400 : 500);
      }
      return new Response("Internal Server Error", { status: 500 });
    }
  },
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(cleanupExpired(env).then(r => console.log(JSON.stringify({ message: "scheduled cleanup finished", ...r }))).catch(e => console.error(JSON.stringify({ message: "scheduled cleanup failed", error: String(e) }))));
  }
};