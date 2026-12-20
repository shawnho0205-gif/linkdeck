import { getDict, normalizeLang } from "./i18n.js";

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderFlipbookPage({ title, filename, pdfUrl, downloadUrl, slug, hostDisplay, defaultLang = "zh-TW" }) {
  const lang = normalizeLang(defaultLang);
  const t = getDict(lang);
  const displayTitle = title || filename || `${hostDisplay}/${slug}`;
  const safeTitle = escapeHtml(displayTitle);
  const safeFilename = escapeHtml(filename || `${slug}.pdf`);
  const safeDownloadUrl = escapeHtml(downloadUrl);
  const configJson = JSON.stringify({
    pdfUrl,
    downloadUrl,
    title: displayTitle,
    filename: filename || `${slug}.pdf`,
    i18n: {
      drawerCount: t.fbDrawerCount,
      pageLabel: t.fbPageLabel,
      downloading: t.fbDownloading,
      rendering: t.fbRendering,
      errTitle: t.fbErrorTitle,
      errSub: t.fbErrorSub,
      noFs: t.fbNoFs,
    },
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<title>${safeTitle}</title>
<style>
:root {
  --bg: #111318;
  --surface: rgba(20, 23, 30, 0.88);
  --surface-solid: #181B23;
  --border: rgba(255, 255, 255, 0.12);
  --ink: #F4F4F5;
  --ink-muted: #A1A1AA;
  --accent: #3B82F6;
  --accent-hover: #60A5FA;
  --shadow: 0 24px 64px rgba(0, 0, 0, 0.58);
}
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background: radial-gradient(circle at 50% 42%, #1C202B 0%, var(--bg) 72%);
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", "PingFang TC", "Apple SD Gothic Neo", "Malgun Gothic", "Microsoft JhengHei", sans-serif;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}
button, input { font: inherit; color: inherit; }
button { cursor: pointer; }

.app {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.top-bar {
  position: fixed;
  top: max(14px, env(safe-area-inset-top));
  left: max(16px, env(safe-area-inset-left));
  right: max(16px, env(safe-area-inset-right));
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  pointer-events: none;
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.top-pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  max-width: min(560px, 78vw);
  padding: 8px 14px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}
.top-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--accent);
  flex-shrink: 0;
}
.top-title {
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.top-hint {
  pointer-events: auto;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(20, 23, 30, 0.7);
  border: 1px solid var(--border);
  font-size: 12px;
  color: var(--ink-muted);
  backdrop-filter: blur(10px);
}

.stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
}
.zoom-layer {
  position: relative;
  display: grid;
  place-items: center;
  transform-origin: center center;
  will-change: transform;
  transition: transform 0.14s ease-out;
}
.zoom-layer.dragging {
  transition: none;
}
.book-frame {
  position: relative;
  border-radius: 6px;
  box-shadow: var(--shadow);
  background: #0D0F14;
}
.book-host {
  position: relative;
  overflow: visible;
}
.slide-page {
  background: #FFFFFF;
  overflow: hidden;
  position: relative;
}
.slide-page-inner {
  width: 100%;
  height: 100%;
  position: relative;
  display: grid;
  place-items: center;
  background: #FFFFFF;
}
.slide-canvas {
  width: 100%;
  height: 100%;
  display: block;
}
.slide-links {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
}
.pdf-link {
  position: absolute;
  pointer-events: auto;
  display: block;
  border-radius: 4px;
  cursor: pointer;
  background: transparent;
  transition: background-color 0.15s ease, box-shadow 0.15s ease;
}
.pdf-link:hover {
  background: rgba(59, 130, 246, 0.16);
  box-shadow: inset 0 0 0 1.5px rgba(59, 130, 246, 0.55);
}
.pdf-link.is-video::after {
  content: "▶";
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: rgba(24, 24, 27, 0.78);
  color: #FFF;
  font-size: 10px;
  display: grid;
  place-items: center;
  opacity: 0.75;
  pointer-events: none;
}
.pdf-link.is-video:hover::after {
  opacity: 1;
  background: var(--accent);
}
.video-modal {
  position: fixed;
  inset: 0;
  z-index: 70;
  background: rgba(0, 0, 0, 0.84);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: none;
  place-items: center;
  padding: max(18px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(18px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left));
}
.video-modal.open {
  display: grid;
}
.video-box {
  width: min(960px, 94vw);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.video-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.video-ext {
  color: #93C5FD;
  font-size: 13px;
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 8px;
}
.video-ext:hover {
  background: rgba(255, 255, 255, 0.1);
}
.video-stage {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: var(--shadow);
  border: 1px solid var(--border);
}
.video-stage iframe, .video-stage video {
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
.slide-placeholder {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #F4F4F5 0%, #E4E4E7 100%);
  color: #71717A;
  font-size: 13px;
  font-weight: 500;
  pointer-events: none;
  transition: opacity 0.18s ease;
}
.slide-placeholder.ready {
  opacity: 0;
}

.pan-overlay {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: none;
  cursor: grab;
}
.pan-overlay.active {
  display: block;
}
.pan-overlay.grabbing {
  cursor: grabbing;
}

.side-nav {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  z-index: 25;
  width: 46px;
  height: 76px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: rgba(20, 23, 30, 0.62);
  color: var(--ink);
  display: grid;
  place-items: center;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transition: opacity 0.25s ease, background-color 0.15s ease, transform 0.15s ease;
}
.side-nav:hover:not(:disabled) {
  background: rgba(34, 39, 50, 0.92);
}
.side-nav:disabled {
  opacity: 0.18 !important;
  cursor: default;
}
.side-nav.prev { left: max(14px, env(safe-area-inset-left)); }
.side-nav.next { right: max(14px, env(safe-area-inset-right)); }

.toolbar {
  position: fixed;
  bottom: max(18px, env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  z-index: 35;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 7px 10px;
  border-radius: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
  max-width: calc(100vw - 24px);
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  min-width: 36px;
  padding: 0 9px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--ink);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  transition: background-color 0.14s ease, color 0.14s ease;
  white-space: nowrap;
}
.tb-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.12);
}
.tb-btn:disabled {
  opacity: 0.35;
  cursor: default;
}
.tb-btn.active {
  background: rgba(59, 130, 246, 0.26);
  color: #93C5FD;
}
.tb-btn svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.tb-sep {
  width: 1px;
  height: 20px;
  background: var(--border);
  margin: 0 3px;
  flex-shrink: 0;
}
.page-jump {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 4px;
  font-size: 13px;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}
.page-input {
  width: 44px;
  height: 30px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--ink);
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  padding: 0 4px;
}
.page-input:focus {
  outline: none;
  border-color: var(--accent);
  background: rgba(255, 255, 255, 0.14);
}
.zoom-readout {
  min-width: 48px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--ink-muted);
}

.ui-hidden .top-bar {
  opacity: 0;
  transform: translateY(-10px);
  pointer-events: none;
}
.ui-hidden .toolbar {
  opacity: 0;
  transform: translateX(-50%) translateY(14px);
  pointer-events: none;
}
.ui-hidden .side-nav {
  opacity: 0;
  pointer-events: none;
}

.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 45;
  background: rgba(0, 0, 0, 0.48);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}
.drawer-backdrop.open {
  opacity: 1;
  pointer-events: auto;
}
.thumb-drawer {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 50;
  width: min(330px, 86vw);
  background: rgba(20, 23, 30, 0.96);
  border-right: 1px solid var(--border);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  display: flex;
  flex-direction: column;
  transform: translateX(-100%);
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.thumb-drawer.open {
  transform: translateX(0);
}
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--border);
}
.drawer-title {
  font-size: 15px;
  font-weight: 700;
}
.drawer-count {
  font-size: 12px;
  color: var(--ink-muted);
  margin-left: 8px;
  font-weight: 500;
}
.drawer-grid {
  flex: 1;
  overflow-y: auto;
  padding: 14px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  touch-action: pan-y;
}
.thumb-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border-radius: 12px;
  border: 1.5px solid transparent;
  background: rgba(255, 255, 255, 0.04);
  text-align: left;
  transition: border-color 0.14s ease, background-color 0.14s ease;
}
.thumb-card:hover {
  background: rgba(255, 255, 255, 0.09);
}
.thumb-card.active {
  border-color: var(--accent);
  background: rgba(59, 130, 246, 0.16);
}
.thumb-box {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  background: #27272A;
  display: grid;
  place-items: center;
}
.thumb-box canvas {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.thumb-label {
  font-size: 12px;
  color: var(--ink-muted);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.thumb-card.active .thumb-label {
  color: #BFDBFE;
  font-weight: 600;
}

.loader-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  background: var(--bg);
  padding: 24px;
  transition: opacity 0.25s ease;
}
.loader-overlay.hidden {
  opacity: 0;
  pointer-events: none;
}
.loader-card {
  width: 100%;
  max-width: 360px;
  text-align: center;
  padding: 28px 24px;
  border-radius: 18px;
  background: var(--surface-solid);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
}
.spinner {
  width: 36px;
  height: 36px;
  margin: 0 auto 14px;
  border-radius: 999px;
  border: 3px solid rgba(255, 255, 255, 0.14);
  border-top-color: var(--accent);
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.loader-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 6px;
}
.loader-sub {
  font-size: 13px;
  color: var(--ink-muted);
  line-height: 1.5;
}
.loader-actions {
  margin-top: 16px;
  display: none;
  justify-content: center;
  gap: 10px;
}
.loader-actions.show { display: flex; }
.loader-btn {
  padding: 8px 16px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--accent);
  color: #FFF;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}

.toast {
  position: fixed;
  top: max(62px, calc(env(safe-area-inset-top) + 48px));
  left: 50%;
  transform: translateX(-50%) translateY(-6px);
  z-index: 55;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(20, 23, 30, 0.92);
  border: 1px solid var(--border);
  color: var(--ink);
  font-size: 12px;
  font-weight: 500;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}

@media (max-width: 768px) {
  .top-hint, .side-nav, .tb-label { display: none; }
  .toolbar { gap: 2px; padding: 6px 8px; }
  .tb-btn { min-width: 44px; height: 44px; padding: 0 8px; }
  .page-input { width: 44px; height: 36px; font-size: 16px; }
  .zoom-readout { display: none; }
}
</style>
</head>
<body>
<div id="app" class="app">
  <header class="top-bar">
    <div class="top-pill" title="${safeFilename}">
      <span class="top-dot"></span>
      <span class="top-title">${safeTitle}</span>
    </div>
    <div class="top-hint">${escapeHtml(t.fbHint)}</div>
  </header>

  <main id="stage" class="stage">
    <div id="zoomLayer" class="zoom-layer">
      <div id="bookFrame" class="book-frame">
        <div id="bookHost" class="book-host"></div>
      </div>
    </div>
  </main>

  <div id="panOverlay" class="pan-overlay" aria-label="拖曳移動放大畫面"></div>

  <button id="sidePrevBtn" type="button" class="side-nav prev" title="上一頁 (←)" aria-label="上一頁">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
  </button>
  <button id="sideNextBtn" type="button" class="side-nav next" title="下一頁 (→)" aria-label="下一頁">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
  </button>

  <nav id="toolbar" class="toolbar" aria-label="Controls">
    <button id="thumbBtn" type="button" class="tb-btn" title="${escapeHtml(t.fbToc)} (G)" aria-label="${escapeHtml(t.fbToc)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
      <span class="tb-label">${escapeHtml(t.fbToc)}</span>
    </button>
    <span class="tb-sep"></span>
    <button id="prevBtn" type="button" class="tb-btn" title="${escapeHtml(t.fbPrev)} (←)" aria-label="${escapeHtml(t.fbPrev)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
    </button>
    <div class="page-jump">
      <input id="pageInput" class="page-input" type="text" inputmode="numeric" value="1" aria-label="Page">
      <span>/</span>
      <span id="pageTotal">-</span>
    </div>
    <button id="nextBtn" type="button" class="tb-btn" title="${escapeHtml(t.fbNext)} (→)" aria-label="${escapeHtml(t.fbNext)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
    </button>
    <span class="tb-sep"></span>
    <button id="zoomOutBtn" type="button" class="tb-btn" title="${escapeHtml(t.fbZoomOut)} (-)" aria-label="${escapeHtml(t.fbZoomOut)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
    </button>
    <button id="zoomResetBtn" type="button" class="tb-btn zoom-readout" title="${escapeHtml(t.fbZoomReset)} (0)" aria-label="${escapeHtml(t.fbZoomReset)}">100%</button>
    <button id="zoomInBtn" type="button" class="tb-btn" title="${escapeHtml(t.fbZoomIn)} (+)" aria-label="${escapeHtml(t.fbZoomIn)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
    </button>
    <span class="tb-sep"></span>
    <button id="spreadBtn" type="button" class="tb-btn" style="display:none" title="單頁 / 雙頁切換" aria-label="單頁或雙頁切換">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
      <span id="spreadLabel" class="tb-label">雙頁</span>
    </button>
    <button id="fsBtn" type="button" class="tb-btn" title="${escapeHtml(t.fbFs)} (F)" aria-label="${escapeHtml(t.fbFs)}">
      <svg id="fsIconEnter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
      <svg id="fsIconExit" style="display:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
      <span class="tb-label">${escapeHtml(t.fbFs)}</span>
    </button>
    <a id="downloadBtn" class="tb-btn" href="${safeDownloadUrl}" download="${safeFilename}" title="${escapeHtml(t.fbDownloadOrig)}" aria-label="${escapeHtml(t.fbDownload)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      <span class="tb-label">${escapeHtml(t.fbDownload)}</span>
    </a>
  </nav>

  <div id="drawerBackdrop" class="drawer-backdrop"></div>
  <aside id="thumbDrawer" class="thumb-drawer" aria-label="${escapeHtml(t.fbDrawerTitle)}">
    <div class="drawer-header">
      <div><span class="drawer-title">${escapeHtml(t.fbDrawerTitle)}</span><span id="drawerCount" class="drawer-count"></span></div>
      <button id="drawerCloseBtn" type="button" class="tb-btn" aria-label="Close">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div id="drawerGrid" class="drawer-grid"></div>
  </aside>

  <div id="loaderOverlay" class="loader-overlay">
    <div class="loader-card">
      <div id="loaderSpinner" class="spinner"></div>
      <div id="loaderTitle" class="loader-title">${escapeHtml(t.fbLoading)}</div>
      <div id="loaderSub" class="loader-sub">${escapeHtml(t.fbLoadingSub)}</div>
      <div id="loaderActions" class="loader-actions">
        <a class="loader-btn" href="${safeDownloadUrl}" download="${safeFilename}">${escapeHtml(t.fbDownloadOrig)}</a>
      </div>
    </div>
  </div>

  <div id="videoModal" class="video-modal" role="dialog" aria-modal="true" aria-label="Video Player">
    <div class="video-box">
      <div class="video-bar">
        <a id="videoExtLink" class="video-ext" href="#" target="_blank" rel="noopener noreferrer">↗ Open in new tab</a>
        <button id="videoCloseBtn" type="button" class="tb-btn" aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div id="videoStage" class="video-stage"></div>
    </div>
  </div>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>
</div>

<script src="https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.min.js"></script>
<script type="module">
import * as pdfjsLib from "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";

const CFG = ${configJson};
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";

const $ = (id) => document.getElementById(id);
const appEl = $("app");
const bookFrame = $("bookFrame");
let bookHost = $("bookHost");
const zoomLayer = $("zoomLayer");
const panOverlay = $("panOverlay");
const toolbarEl = $("toolbar");
const pageInput = $("pageInput");
const pageTotalEl = $("pageTotal");
const prevBtn = $("prevBtn");
const nextBtn = $("nextBtn");
const sidePrevBtn = $("sidePrevBtn");
const sideNextBtn = $("sideNextBtn");
const zoomOutBtn = $("zoomOutBtn");
const zoomInBtn = $("zoomInBtn");
const zoomResetBtn = $("zoomResetBtn");
const spreadBtn = $("spreadBtn");
const spreadLabel = $("spreadLabel");
const fsBtn = $("fsBtn");
const fsIconEnter = $("fsIconEnter");
const fsIconExit = $("fsIconExit");
const thumbBtn = $("thumbBtn");
const thumbDrawer = $("thumbDrawer");
const drawerBackdrop = $("drawerBackdrop");
const drawerCloseBtn = $("drawerCloseBtn");
const drawerGrid = $("drawerGrid");
const drawerCount = $("drawerCount");
const loaderOverlay = $("loaderOverlay");
const loaderSpinner = $("loaderSpinner");
const loaderTitle = $("loaderTitle");
const loaderSub = $("loaderSub");
const loaderActions = $("loaderActions");
const toastEl = $("toast");
const videoModal = $("videoModal");
const videoStage = $("videoStage");
const videoExtLink = $("videoExtLink");
const videoCloseBtn = $("videoCloseBtn");

function parseVideoUrl(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    const h = u.hostname.toLowerCase();
    let ytId = null;
    if (h === "youtu.be") {
      ytId = u.pathname.slice(1).split("/")[0];
    } else if (h === "youtube.com" || h === "www.youtube.com" || h === "m.youtube.com") {
      if (u.pathname === "/watch") ytId = u.searchParams.get("v");
      else if (u.pathname.startsWith("/shorts/")) ytId = u.pathname.split("/")[2];
      else if (u.pathname.startsWith("/embed/")) ytId = u.pathname.split("/")[2];
    }
    if (ytId && /^[a-zA-Z0-9_-]{11}$/.test(ytId)) {
      return { kind: "youtube", embedUrl: "https://www.youtube.com/embed/" + ytId + "?autoplay=1&rel=0", raw };
    }
    const p = u.pathname.toLowerCase();
    if (p.endsWith(".mp4") || p.endsWith(".webm") || p.endsWith(".m4v")) {
      return { kind: "video", raw };
    }
  } catch {}
  return null;
}

function openVideoLightbox(info) {
  videoStage.innerHTML = "";
  videoExtLink.href = info.raw;
  if (info.kind === "youtube") {
    const f = document.createElement("iframe");
    f.src = info.embedUrl;
    f.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    videoStage.appendChild(f);
  } else {
    const v = document.createElement("video");
    v.src = info.raw;
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    videoStage.appendChild(v);
  }
  videoModal.classList.add("open");
  showUi(true);
}

function closeVideoLightbox() {
  videoModal.classList.remove("open");
  videoStage.innerHTML = "";
  showUi();
}
videoCloseBtn.addEventListener("click", closeVideoLightbox);
videoModal.addEventListener("click", (e) => { if (e.target === videoModal) closeVideoLightbox(); });

let pdfDoc = null;
let totalPages = 0;
let currentPage = 0; // 0-indexed
let aspectRatio = 16 / 9;
let isPortraitDoc = false;
let spreadMode = false; // true = two-page spread for portrait PDFs on wide screens
let bookW = 960;
let bookH = 540;
let pageW = 960;
let pageFlip = null;
let pageElements = [];
let renderedAtWidth = new Map();
let renderingSet = new Set();
let thumbRendered = new Set();
let thumbObserver = null;
let zoom = 1;
let panX = 0;
let panY = 0;
let uiTimer = null;
let toastTimer = null;
let resizeTimer = null;
let isHoveringUi = false;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

function showUi(keepVisible = false) {
  appEl.classList.remove("ui-hidden");
  clearTimeout(uiTimer);
  if (!keepVisible && !isHoveringUi && !thumbDrawer.classList.contains("open") && document.activeElement !== pageInput) {
    uiTimer = setTimeout(() => {
      if (!isHoveringUi && !thumbDrawer.classList.contains("open") && document.activeElement !== pageInput) {
        appEl.classList.add("ui-hidden");
      }
    }, 3000);
  }
}

function canUseSpread() {
  return isPortraitDoc && totalPages >= 2 && window.innerWidth >= 820;
}

function updateSpreadBtn() {
  const show = canUseSpread();
  spreadBtn.style.display = show ? "inline-flex" : "none";
  spreadBtn.classList.toggle("active", show && spreadMode);
  if (spreadLabel) spreadLabel.textContent = spreadMode ? "雙頁" : "單頁";
}

function computeBookSize() {
  const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  const isMobile = window.innerWidth <= 720;
  const padX = isFs ? 24 : (isMobile ? 16 : 132);
  const padY = isFs ? 28 : (isMobile ? 112 : 126);
  const availW = Math.max(260, window.innerWidth - padX);
  const availH = Math.max(180, window.innerHeight - padY);
  const twoUp = canUseSpread() && spreadMode;
  if (twoUp) {
    // Each single page has width = pageW, total spread width = 2 * pageW
    let pageW = availW / 2;
    let pageH = pageW / aspectRatio;
    if (pageH > availH) {
      pageH = availH;
      pageW = pageH * aspectRatio;
    }
    return { pageWidth: Math.floor(pageW), pageHeight: Math.floor(pageH), frameWidth: Math.floor(pageW) * 2, frameHeight: Math.floor(pageH), twoUp: true };
  }
  let w = availW;
  let h = w / aspectRatio;
  if (h > availH) {
    h = availH;
    w = h * aspectRatio;
  }
  return { pageWidth: Math.floor(w), pageHeight: Math.floor(h), frameWidth: Math.floor(w), frameHeight: Math.floor(h), twoUp: false };
}

function applyZoom() {
  zoom = Math.max(1, Math.min(3, Math.round(zoom * 100) / 100));
  if (zoom <= 1.001) {
    zoom = 1;
    panX = 0;
    panY = 0;
  } else {
    const maxX = (bookW * (zoom - 1)) / 2 + 60;
    const maxY = (bookH * (zoom - 1)) / 2 + 60;
    panX = Math.max(-maxX, Math.min(maxX, panX));
    panY = Math.max(-maxY, Math.min(maxY, panY));
  }
  zoomLayer.style.transform = \`translate3d(\${panX}px, \${panY}px, 0) scale(\${zoom})\`;
  zoomResetBtn.textContent = Math.round(zoom * 100) + "%";
  zoomOutBtn.disabled = zoom <= 1;
  zoomInBtn.disabled = zoom >= 3;
  panOverlay.classList.toggle("active", zoom > 1);
}

function resetZoom() {
  zoom = 1;
  panX = 0;
  panY = 0;
  applyZoom();
}

function updateNavUi() {
  pageInput.value = String(currentPage + 1);
  pageTotalEl.textContent = String(totalPages);
  const atStart = currentPage <= 0;
  const atEnd = currentPage >= totalPages - 1;
  prevBtn.disabled = atStart;
  sidePrevBtn.disabled = atStart;
  nextBtn.disabled = atEnd;
  sideNextBtn.disabled = atEnd;
  drawerGrid.querySelectorAll(".thumb-card").forEach((card, idx) => {
    card.classList.toggle("active", idx === currentPage);
  });
}

async function renderPageCanvas(index) {
  if (!pdfDoc || index < 0 || index >= totalPages) return;
  const pageEl = pageElements[index];
  if (!pageEl) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const targetPixelW = Math.round(pageW * dpr);
  if (renderedAtWidth.get(index) === targetPixelW || renderingSet.has(index)) return;
  renderingSet.add(index);
  try {
    const page = await pdfDoc.getPage(index + 1);
    const baseVp = page.getViewport({ scale: 1 });
    const scale = targetPixelW / baseVp.width;
    const vp = page.getViewport({ scale });
    const canvas = pageEl.querySelector("canvas");
    const ph = pageEl.querySelector(".slide-placeholder");
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    renderedAtWidth.set(index, targetPixelW);
    if (ph) ph.classList.add("ready");
    renderPageLinks(page, pageEl, baseVp).catch(() => {});
  } catch (err) {
    console.error("renderPageCanvas error:", index + 1, err);
  } finally {
    renderingSet.delete(index);
  }
}

function pruneFarCanvases(center) {
  if (totalPages <= 16) return;
  for (let i = 0; i < totalPages; i++) {
    if (Math.abs(i - center) > 6 && renderedAtWidth.has(i)) {
      const pageEl = pageElements[i];
      if (!pageEl) continue;
      const canvas = pageEl.querySelector("canvas");
      const ph = pageEl.querySelector(".slide-placeholder");
      if (canvas) { canvas.width = 0; canvas.height = 0; }
      if (ph) ph.classList.remove("ready");
      renderedAtWidth.delete(i);
    }
  }
}

async function ensureWindowRendered(center) {
  const order = [center, center + 1, center - 1, center + 2, center - 2];
  for (const idx of order) {
    if (idx >= 0 && idx < totalPages) {
      await renderPageCanvas(idx);
    }
  }
  pruneFarCanvases(center);
}

async function renderPageLinks(page, pageEl, baseVp) {
  const layer = pageEl.querySelector(".slide-links");
  if (!layer || layer.dataset.ready === "1") return;
  layer.dataset.ready = "1";
  const annots = await page.getAnnotations({ intent: "display" });
  if (!annots || !annots.length) return;
  const frag = document.createDocumentFragment();
  for (const a of annots) {
    if (a.subtype !== "Link" || !Array.isArray(a.rect) || a.rect.length !== 4) continue;
    const rawUrl = a.url || a.unsafeUrl || "";
    const hasDest = Boolean(a.dest);
    if (!rawUrl && !hasDest) continue;
    if (rawUrl) {
      try {
        const p = new URL(rawUrl).protocol;
        if (p !== "https:" && p !== "http:") continue;
      } catch { continue; }
    }
    const r = baseVp.convertToViewportRectangle(a.rect);
    const x1 = Math.min(r[0], r[2]), x2 = Math.max(r[0], r[2]);
    const y1 = Math.min(r[1], r[3]), y2 = Math.max(r[1], r[3]);
    const left = (x1 / baseVp.width) * 100;
    const top = (y1 / baseVp.height) * 100;
    const width = ((x2 - x1) / baseVp.width) * 100;
    const height = ((y2 - y1) / baseVp.height) * 100;
    if (width <= 0 || height <= 0) continue;

    const el = document.createElement("a");
    el.className = "pdf-link";
    el.style.left = left.toFixed(3) + "%";
    el.style.top = top.toFixed(3) + "%";
    el.style.width = width.toFixed(3) + "%";
    el.style.height = height.toFixed(3) + "%";
    const videoInfo = rawUrl ? parseVideoUrl(rawUrl) : null;
    if (videoInfo) {
      el.classList.add("is-video");
      el.href = rawUrl;
      el.title = "Play video";
    } else if (rawUrl) {
      el.href = rawUrl;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
      el.title = rawUrl;
    } else {
      el.href = "#";
    }
    const stopFlip = (ev) => { ev.stopPropagation(); };
    el.addEventListener("mousedown", stopFlip);
    el.addEventListener("pointerdown", stopFlip);
    el.addEventListener("touchstart", stopFlip, { passive: true });
    el.addEventListener("click", async (ev) => {
      ev.stopPropagation();
      if (videoInfo) {
        ev.preventDefault();
        openVideoLightbox(videoInfo);
      } else if (!rawUrl && hasDest) {
        ev.preventDefault();
        try {
          const dest = typeof a.dest === "string" ? await pdfDoc.getDestination(a.dest) : a.dest;
          if (Array.isArray(dest) && dest[0]) {
            const pageIdx = await pdfDoc.getPageIndex(dest[0]);
            if (Number.isInteger(pageIdx)) goToPage(pageIdx);
          }
        } catch {}
      }
    });
    frag.appendChild(el);
  }
  layer.appendChild(frag);
}

function buildPageNodes() {
  bookHost.innerHTML = "";
  pageElements = [];
  renderedAtWidth.clear();
  for (let i = 0; i < totalPages; i++) {
    const page = document.createElement("div");
    page.className = "slide-page";
    page.innerHTML = '<div class="slide-page-inner"><canvas class="slide-canvas"></canvas><div class="slide-links"></div><div class="slide-placeholder">' + CFG.i18n.pageLabel.replace("{n}", String(i + 1)) + '</div></div>';
    bookHost.appendChild(page);
    pageElements.push(page);
  }
}

function mountFlipbook(startPage = 0, force = false) {
  updateSpreadBtn();
  const size = computeBookSize();
  if (!force && pageFlip && Math.abs(size.frameWidth - bookW) < 4 && Math.abs(size.frameHeight - bookH) < 4) {
    return Promise.resolve();
  }
  bookW = size.frameWidth;
  bookH = size.frameHeight;
  pageW = size.pageWidth;
  bookFrame.style.width = bookW + "px";
  bookFrame.style.height = bookH + "px";

  if (pageFlip) {
    try { pageFlip.destroy(); } catch {}
    pageFlip = null;
  }
  // Recreate a fresh host node inside bookFrame because StPageFlip.destroy() detaches its container
  bookFrame.innerHTML = "";
  bookHost = document.createElement("div");
  bookHost.id = "bookHost";
  bookHost.className = "book-host";
  bookHost.style.width = bookW + "px";
  bookHost.style.height = bookH + "px";
  bookFrame.appendChild(bookHost);

  buildPageNodes();

  if (window.St && window.St.PageFlip) {
    pageFlip = new window.St.PageFlip(bookHost, {
      width: size.pageWidth,
      height: size.pageHeight,
      size: "fixed",
      startPage,
      showCover: size.twoUp,
      usePortrait: !size.twoUp,
      maxShadowOpacity: 0.45,
      flippingTime: 620,
      mobileScrollSupport: false,
      clickEventForward: false,
      useMouseEvents: true,
      swipeDistance: 24,
      showPageCorners: true,
      disableFlipByClick: false,
    });
    pageFlip.loadFromHTML(pageElements);
    pageFlip.on("flip", (e) => {
      currentPage = Number(e.data) || 0;
      updateNavUi();
      ensureWindowRendered(currentPage);
    });
  } else {
    // Fallback if StPageFlip CDN fails
    pageElements.forEach((el, idx) => {
      el.style.position = "absolute";
      el.style.inset = "0";
      el.style.display = idx === startPage ? "block" : "none";
    });
  }
  currentPage = startPage;
  updateNavUi();
  return ensureWindowRendered(currentPage);
}

function goPrev() {
  if (currentPage <= 0) return;
  if (zoom > 1) resetZoom();
  if (pageFlip) {
    pageFlip.flipPrev();
  } else {
    goToPage(currentPage - 1);
  }
}

function goNext() {
  if (currentPage >= totalPages - 1) return;
  if (zoom > 1) resetZoom();
  if (pageFlip) {
    pageFlip.flipNext();
  } else {
    goToPage(currentPage + 1);
  }
}

function goToPage(targetIdx) {
  const idx = Math.max(0, Math.min(totalPages - 1, targetIdx));
  if (zoom > 1) resetZoom();
  if (idx === currentPage) {
    pageInput.value = String(currentPage + 1);
    return;
  }
  if (pageFlip) {
    pageFlip.turnToPage(idx);
    currentPage = idx;
    updateNavUi();
    ensureWindowRendered(currentPage);
  } else {
    pageElements[currentPage].style.display = "none";
    currentPage = idx;
    pageElements[currentPage].style.display = "block";
    updateNavUi();
    ensureWindowRendered(currentPage);
  }
}

async function renderThumb(index, canvas) {
  if (!pdfDoc || thumbRendered.has(index)) return;
  thumbRendered.add(index);
  try {
    const page = await pdfDoc.getPage(index + 1);
    const baseVp = page.getViewport({ scale: 1 });
    const scale = 280 / baseVp.width;
    const vp = page.getViewport({ scale });
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
  } catch {
    thumbRendered.delete(index);
  }
}

function buildThumbnails() {
  drawerGrid.innerHTML = "";
  drawerCount.textContent = CFG.i18n.drawerCount.replace("{n}", String(totalPages));
  if (thumbObserver) thumbObserver.disconnect();
  thumbObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const idx = Number(entry.target.dataset.page);
        const canvas = entry.target.querySelector("canvas");
        if (canvas) renderThumb(idx, canvas);
        thumbObserver.unobserve(entry.target);
      }
    }
  }, { root: drawerGrid, rootMargin: "180px 0px" });

  for (let i = 0; i < totalPages; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thumb-card" + (i === currentPage ? " active" : "");
    btn.dataset.page = String(i);
    btn.innerHTML = '<div class="thumb-box" style="aspect-ratio:' + aspectRatio.toFixed(4) + '"><canvas></canvas></div><div class="thumb-label"><span>' + CFG.i18n.pageLabel.replace("{n}", String(i + 1)) + '</span></div>';
    btn.addEventListener("click", () => {
      goToPage(i);
      closeDrawer();
    });
    drawerGrid.appendChild(btn);
    thumbObserver.observe(btn);
  }
}

function openDrawer() {
  thumbDrawer.classList.add("open");
  drawerBackdrop.classList.add("open");
  thumbBtn.classList.add("active");
  showUi(true);
  const activeCard = drawerGrid.querySelector(".thumb-card.active");
  if (activeCard) activeCard.scrollIntoView({ block: "center", behavior: "smooth" });
}
function closeDrawer() {
  thumbDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
  thumbBtn.classList.remove("active");
  showUi();
}
function toggleDrawer() {
  if (thumbDrawer.classList.contains("open")) closeDrawer();
  else openDrawer();
}

function updateFsIcon() {
  const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  fsIconEnter.style.display = isFs ? "none" : "block";
  fsIconExit.style.display = isFs ? "block" : "none";
  fsBtn.classList.toggle("active", isFs);
}
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
    } else {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else showToast(CFG.i18n.noFs);
    }
  } catch {
    showToast(CFG.i18n.noFs);
  }
}

// Button bindings
prevBtn.addEventListener("click", () => { goPrev(); showUi(); });
nextBtn.addEventListener("click", () => { goNext(); showUi(); });
sidePrevBtn.addEventListener("click", () => { goPrev(); showUi(); });
sideNextBtn.addEventListener("click", () => { goNext(); showUi(); });
zoomInBtn.addEventListener("click", () => { zoom = Math.min(3, zoom + 0.25); applyZoom(); showUi(); });
zoomOutBtn.addEventListener("click", () => { zoom = Math.max(1, zoom - 0.25); applyZoom(); showUi(); });
zoomResetBtn.addEventListener("click", () => { resetZoom(); showUi(); });
spreadBtn.addEventListener("click", () => {
  spreadMode = !spreadMode;
  resetZoom();
  if (pdfDoc) mountFlipbook(currentPage, true);
  showUi();
});
fsBtn.addEventListener("click", () => { toggleFullscreen(); showUi(); });
thumbBtn.addEventListener("click", toggleDrawer);
drawerCloseBtn.addEventListener("click", closeDrawer);
drawerBackdrop.addEventListener("click", closeDrawer);

pageInput.addEventListener("focus", () => { pageInput.select(); showUi(true); });
pageInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const n = parseInt(pageInput.value, 10);
    if (Number.isFinite(n)) goToPage(n - 1);
    else pageInput.value = String(currentPage + 1);
    pageInput.blur();
  } else if (e.key === "Escape") {
    pageInput.value = String(currentPage + 1);
    pageInput.blur();
  }
});
pageInput.addEventListener("blur", () => {
  const n = parseInt(pageInput.value, 10);
  if (Number.isFinite(n) && n >= 1 && n <= totalPages && n - 1 !== currentPage) {
    goToPage(n - 1);
  } else {
    pageInput.value = String(currentPage + 1);
  }
  showUi();
});

// Panning when zoomed in
let panDrag = null;
panOverlay.addEventListener("pointerdown", (e) => {
  panOverlay.setPointerCapture(e.pointerId);
  panOverlay.classList.add("grabbing");
  zoomLayer.classList.add("dragging");
  panDrag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, origX: panX, origY: panY };
});
panOverlay.addEventListener("pointermove", (e) => {
  if (!panDrag || e.pointerId !== panDrag.id) return;
  panX = panDrag.origX + (e.clientX - panDrag.startX);
  panY = panDrag.origY + (e.clientY - panDrag.startY);
  applyZoom();
});
function endPan(e) {
  if (!panDrag || e.pointerId !== panDrag.id) return;
  panDrag = null;
  panOverlay.classList.remove("grabbing");
  zoomLayer.classList.remove("dragging");
}
panOverlay.addEventListener("pointerup", endPan);
panOverlay.addEventListener("pointercancel", endPan);
panOverlay.addEventListener("dblclick", () => resetZoom());

// Wheel zoom (Ctrl/Cmd + wheel)
window.addEventListener("wheel", (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    zoom = zoom + (e.deltaY < 0 ? 0.15 : -0.15);
    applyZoom();
    showUi();
  }
}, { passive: false });

// Keyboard & presenter remote
document.addEventListener("keydown", (e) => {
  if (document.activeElement === pageInput) return;
  if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
    e.preventDefault();
    goNext();
  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
    e.preventDefault();
    goPrev();
  } else if (e.key === "Home") {
    e.preventDefault();
    goToPage(0);
  } else if (e.key === "End") {
    e.preventDefault();
    goToPage(totalPages - 1);
  } else if (e.key === "f" || e.key === "F") {
    e.preventDefault();
    toggleFullscreen();
  } else if (e.key === "g" || e.key === "G") {
    e.preventDefault();
    toggleDrawer();
  } else if (e.key === "+" || e.key === "=") {
    e.preventDefault();
    zoom = Math.min(3, zoom + 0.25);
    applyZoom();
    showUi();
  } else if (e.key === "-" || e.key === "_") {
    e.preventDefault();
    zoom = Math.max(1, zoom - 0.25);
    applyZoom();
    showUi();
  } else if (e.key === "0") {
    e.preventDefault();
    resetZoom();
    showUi();
  } else if (e.key === "Escape") {
    if (videoModal.classList.contains("open")) closeVideoLightbox();
    else if (thumbDrawer.classList.contains("open")) closeDrawer();
    else if (zoom > 1) resetZoom();
  }
});

// UI auto-hide interactions
toolbarEl.addEventListener("mouseenter", () => { isHoveringUi = true; showUi(true); });
toolbarEl.addEventListener("mouseleave", () => { isHoveringUi = false; showUi(); });
window.addEventListener("mousemove", () => showUi());
window.addEventListener("touchstart", () => showUi(), { passive: true });
function handleViewportChange() {
  updateFsIcon();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (pdfDoc) mountFlipbook(currentPage, true); }, 150);
}
document.addEventListener("fullscreenchange", handleViewportChange);
document.addEventListener("webkitfullscreenchange", handleViewportChange);
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (pdfDoc) mountFlipbook(currentPage, false); }, 180);
});

function showLoadFailure(detail) {
  window.__linkdeckFlipReady = true;
  loaderSpinner.style.display = "none";
  loaderTitle.textContent = CFG.i18n.errTitle;
  loaderSub.textContent = detail ? (CFG.i18n.errSub + " (" + detail + ")") : CFG.i18n.errSub;
  loaderActions.classList.add("show");
}

window.addEventListener("error", (ev) => {
  if (!window.__linkdeckFlipReady) showLoadFailure(ev.message || "Script error");
});
window.addEventListener("unhandledrejection", (ev) => {
  if (!window.__linkdeckFlipReady) showLoadFailure(String(ev.reason?.message || ev.reason || "Unhandled error"));
});

// Init PDF
async function init() {
  const timeoutId = setTimeout(() => {
    if (!window.__linkdeckFlipReady) showLoadFailure("載入逾時（超過 15 秒）");
  }, 15000);
  try {
    const loadingTask = pdfjsLib.getDocument({
      url: CFG.pdfUrl,
      cMapUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",
      cMapPacked: true,
      standardFontDataUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/",
      disableRange: true,
      disableStream: true,
    });
    loadingTask.onProgress = (p) => {
      if (p.total > 0) {
        const pct = Math.min(100, Math.round((p.loaded / p.total) * 100));
        loaderSub.textContent = CFG.i18n.downloading.replace("{pct}", String(pct));
      }
    };
    pdfDoc = await loadingTask.promise;
    totalPages = pdfDoc.numPages;
    const firstPage = await pdfDoc.getPage(1);
    const vp = firstPage.getViewport({ scale: 1 });
    aspectRatio = vp.width / vp.height;
    isPortraitDoc = aspectRatio < 0.95;
    spreadMode = canUseSpread();
    loaderSub.textContent = CFG.i18n.rendering.replace("{n}", String(totalPages));
    await mountFlipbook(0, true);
    buildThumbnails();
    applyZoom();
    window.__linkdeckFlipReady = true;
    clearTimeout(timeoutId);
    loaderOverlay.classList.add("hidden");
    showUi();
  } catch (err) {
    clearTimeout(timeoutId);
    console.error("Failed to load PDF:", err);
    showLoadFailure(err?.message || "");
  }
}

init();
</script>
<script>
setTimeout(function() {
  if (!window.__linkdeckFlipReady) {
    var sp = document.getElementById("loaderSpinner");
    var t = document.getElementById("loaderTitle");
    var s = document.getElementById("loaderSub");
    var a = document.getElementById("loaderActions");
    if (sp) sp.style.display = "none";
    if (t) t.textContent = "載入逾時或閱讀器模組異常";
    if (s) s.textContent = "請重新整理頁面，或直接下載原始 PDF 檢視。";
    if (a) a.classList.add("show");
  }
}, 15000);
</script>
</body>
</html>`;
}
