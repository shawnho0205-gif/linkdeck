import { getDict, getViewerI18nBundle, resolveViewerLang, viewerLangBootScript, VIEWER_LANG_KEY } from "./i18n.js";

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderFlipbookPage({ title, filename, pdfUrl, downloadUrl, slug, hostDisplay, defaultLang = "zh-TW", lang: requestedLang } = {}) {
  const lang = resolveViewerLang({ queryLang: requestedLang, fallback: defaultLang });
  const t = getDict(lang);
  const displayTitle = title || filename || `${hostDisplay}/${slug}`;
  const safeTitle = escapeHtml(displayTitle);
  const safeFilename = escapeHtml(filename || `${slug}.pdf`);
  const safeDownloadUrl = escapeHtml(downloadUrl);
  const i18nBundle = getViewerI18nBundle();
  const configJson = JSON.stringify({
    pdfUrl,
    downloadUrl,
    title: displayTitle,
    filename: filename || `${slug}.pdf`,
    lang,
    langKey: VIEWER_LANG_KEY,
    i18nBundle,
    i18n: i18nBundle[lang],
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<title>${safeTitle}</title>
<script>${viewerLangBootScript(lang)}</script>
<link rel="icon" type="image/png" href="/logo.png">
<link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Noto+Sans+KR:wght@400;500;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root {
  --paper: #F4F3EF;
  --paper-hi: #F7F6F2;
  --surface: rgba(255, 255, 255, 0.78);
  --surface-solid: #FFFFFF;
  --border: rgba(17, 17, 17, 0.08);
  --line: #E5E3DC;
  --ink: #111111;
  --ink-muted: #6B6964;
  --accent: #1E40FF;
  --shadow: 0 1px 0 #E7E4DC, 0 2px 0 #DDD9D0, 0 18px 40px rgba(17,17,17,.10), 0 42px 90px rgba(17,17,17,.08);
  --font: "Inter", "Noto Sans TC", "Noto Sans KR", "PingFang TC", "Apple SD Gothic Neo", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100dvh;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 36%, #FFFFFF 0%, #F7F6F2 38%, var(--paper) 72%, #EEECE6 100%);
  color: var(--ink);
  font-family: var(--font);
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}
html.ambient-dark, html.ambient-dark body {
  background: radial-gradient(ellipse at 50% 36%, #2A2A28 0%, #1A1A18 70%, #121211 100%);
  color: #F4F3EF;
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
  top: max(16px, env(safe-area-inset-top));
  left: max(18px, env(safe-area-inset-left));
  right: max(18px, env(safe-area-inset-right));
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  pointer-events: none;
  transition: opacity 0.28s ease, transform 0.28s ease;
}
  .top-pill {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  max-width: min(420px, 42vw);
  min-width: 0;
  padding: 7px 12px;
  border-radius: 2px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
.top-logo {
  width: 26px;
  height: 26px;
  display: block;
  flex-shrink: 0;
  object-fit: contain;
  background: transparent;
}
.top-title {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: .01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.top-tools {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
  max-width: min(640px, 62vw);
}
.top-hint {
  pointer-events: auto;
  padding: 6px 10px;
  border-radius: 2px;
  background: var(--surface);
  border: 1px solid var(--border);
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: .08em;
  color: var(--ink-muted);
  backdrop-filter: blur(12px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}
.lang-switch {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 0;
  padding: 3px 4px;
  border-radius: 2px;
  background: var(--surface);
  border: 1px solid var(--border);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
.lang-switch button {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--ink-muted);
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: .08em;
  line-height: 1;
  padding: 5px 6px;
  border-radius: 1px;
  min-width: 0;
}
.lang-switch button:hover { color: var(--ink); }
.lang-switch button.active {
  color: var(--accent);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.lang-sep {
  color: var(--ink-muted);
  opacity: .45;
  font-family: var(--mono);
  font-size: 10px;
  padding: 0 1px;
  user-select: none;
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
.zoom-layer.dragging { transition: none; }
.book-shadow {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: -18px;
  height: 42px;
  background: radial-gradient(ellipse at 50% 40%, rgba(17,17,17,.22) 0%, rgba(17,17,17,.08) 48%, transparent 74%);
  filter: blur(10px);
  pointer-events: none;
  z-index: 0;
}
.book-frame {
  position: relative;
  z-index: 1;
  border-radius: 1px;
  box-shadow: var(--shadow);
  background: #F7F4EC;
  transition: transform 0.45s cubic-bezier(.22,1,.36,1);
}
.book-frame::before,
.book-frame::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: 7px;
  pointer-events: none;
  z-index: 4;
}
.book-frame::before {
  left: 0;
  background: linear-gradient(90deg, rgba(17,17,17,.10), rgba(17,17,17,.02) 55%, transparent);
}
.book-frame::after {
  right: 0;
  background: linear-gradient(270deg, rgba(17,17,17,.10), rgba(17,17,17,.02) 55%, transparent);
}
.book-spine {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 28px;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 5;
  opacity: 0;
  background:
    linear-gradient(90deg, rgba(17,17,17,0) 0%, rgba(17,17,17,.12) 34%, rgba(17,17,17,.28) 50%, rgba(17,17,17,.12) 66%, rgba(17,17,17,0) 100%);
  transition: opacity 0.28s ease;
}
.book-frame.is-spread .book-spine { opacity: 1; }
.book-frame.is-cover,
.book-frame.is-back {
  background: transparent;
  box-shadow: none;
}
.book-frame.is-cover::before,
.book-frame.is-back::after {
  display: none;
}
.book-frame.is-cover .book-shadow {
  left: 52%;
  right: 3%;
}
.book-frame.is-back .book-shadow {
  left: 3%;
  right: 52%;
}
.book-frame.is-cover .stf__item.--right,
.book-frame.is-back .stf__item.--left,
.book-frame.is-cover .slide-page.--right,
.book-frame.is-back .slide-page.--left {
  box-shadow:
    0 1px 0 #E7E4DC,
    0 2px 0 #DDD9D0,
    0 16px 36px rgba(17, 17, 17, 0.10),
    0 36px 72px rgba(17, 17, 17, 0.08);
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
.slide-page.board-black,
.slide-page.board-black .slide-page-inner { background: #1A1A18; }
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
  border-radius: 2px;
  cursor: pointer;
  background: transparent;
  transition: background-color 0.15s ease, box-shadow 0.15s ease;
}
.pdf-link:hover {
  background: rgba(30, 64, 255, 0.10);
  box-shadow: inset 0 0 0 1px rgba(30, 64, 255, 0.45);
}
.pdf-link.is-video::after {
  content: "▶";
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: rgba(17, 17, 17, 0.82);
  color: #FFF;
  font-size: 10px;
  display: grid;
  place-items: center;
  opacity: 0.8;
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
  background: rgba(17, 17, 17, 0.42);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: none;
  place-items: center;
  padding: max(18px, env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) max(18px, env(safe-area-inset-bottom)) max(18px, env(safe-area-inset-left));
}
.video-modal.open { display: grid; }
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
  color: var(--ink);
  font-family: var(--mono);
  font-size: 12px;
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: #FFF;
}
.video-ext:hover { border-color: var(--ink); }
.video-stage {
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #111111;
  border-radius: 2px;
  overflow: hidden;
  box-shadow: 0 24px 64px rgba(17,17,17,.22);
  border: 1px solid #111111;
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
  background: #F7F6F2;
  color: var(--ink-muted);
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  pointer-events: none;
  transition: opacity 0.18s ease;
}
.slide-placeholder.ready { opacity: 0; }

.pan-overlay {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: none;
  cursor: grab;
}
.pan-overlay.active { display: block; }
.pan-overlay.grabbing { cursor: grabbing; }

.side-nav {
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  z-index: 25;
  width: 40px;
  height: 64px;
  border-radius: 2px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--ink);
  display: grid;
  place-items: center;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  opacity: 0;
  transition: opacity 0.25s ease, background-color 0.15s ease;
}
.app:hover .side-nav, .side-nav:focus-visible { opacity: 1; }
.side-nav:hover:not(:disabled) { background: #FFFFFF; }
.side-nav:disabled { opacity: 0 !important; cursor: default; }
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
  gap: 2px;
  padding: 6px 8px;
  border-radius: 2px;
  background: rgba(255,255,255,.78);
  border: 1px solid rgba(17,17,17,0.08);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 10px 30px rgba(17,17,17,.06);
  max-width: calc(100vw - 24px);
  transition: opacity 0.28s ease, transform 0.28s ease;
}
.tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  min-width: 34px;
  padding: 0 8px;
  border: none;
  border-radius: 2px;
  background: transparent;
  color: var(--ink);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  transition: background-color 0.14s ease, color 0.14s ease;
  white-space: nowrap;
}
.tb-btn:hover:not(:disabled) { background: rgba(17,17,17,.05); }
.tb-btn:disabled { opacity: 0.32; cursor: default; }
.tb-btn.active {
  background: #111111;
  color: #FFFFFF;
}
.tb-btn svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  stroke-width: 1.6;
}
.tb-sep {
  width: 1px;
  height: 16px;
  background: var(--line);
  margin: 0 4px;
  flex-shrink: 0;
}
.page-jump {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 4px;
  font-family: var(--mono);
  font-size: 12px;
  letter-spacing: .08em;
  color: var(--ink-muted);
  font-variant-numeric: tabular-nums;
}
.page-input {
  width: 36px;
  height: 28px;
  border: 1px solid transparent;
  border-radius: 2px;
  background: transparent;
  color: var(--ink);
  text-align: center;
  font-family: var(--mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: .08em;
  font-variant-numeric: tabular-nums;
  padding: 0 2px;
}
.page-input:focus {
  outline: none;
  border-color: var(--accent);
  background: #FFFFFF;
}
.zoom-readout {
  min-width: 44px;
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: .04em;
  color: var(--ink-muted);
}

.ui-hidden .top-bar {
  opacity: 0;
  transform: translateY(-10px);
  pointer-events: none;
}
.ui-hidden .toolbar {
  opacity: 0;
  transform: translateX(-50%) translateY(16px);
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
  background: rgba(17, 17, 17, 0.18);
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
  width: min(320px, 86vw);
  background: rgba(255,255,255,.94);
  border-right: 1px solid var(--line);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  display: flex;
  flex-direction: column;
  transform: translateX(-100%);
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.thumb-drawer.open { transform: translateX(0); }
.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 12px;
  border-bottom: 1px solid var(--line);
}
.drawer-title {
  font-size: 14px;
  font-weight: 600;
}
.drawer-count {
  font-family: var(--mono);
  font-size: 11px;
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
  border-radius: 2px;
  border: 1px solid transparent;
  background: var(--paper-hi);
  text-align: left;
}
.thumb-card:hover { border-color: var(--line); }
.thumb-card.active {
  border-color: var(--accent);
  background: #FFFFFF;
}
.thumb-box {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 1px;
  overflow: hidden;
  background: #EEECE6;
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
  font-family: var(--mono);
  font-size: 11px;
  color: var(--ink-muted);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.thumb-card.active .thumb-label {
  color: var(--ink);
  font-weight: 500;
}

.loader-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  background: var(--paper);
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
  border-radius: 2px;
  background: #FFFFFF;
  border: 1px solid var(--line);
}
.spinner {
  width: 28px;
  height: 28px;
  margin: 0 auto 14px;
  border-radius: 999px;
  border: 1.5px solid var(--line);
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
  border-radius: 2px;
  border: 1px solid var(--ink);
  background: var(--ink);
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
  border-radius: 2px;
  background: #111111;
  color: #FFFFFF;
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

.pdf-save-bar {
  position: fixed;
  left: 50%;
  bottom: max(18px, env(safe-area-inset-bottom));
  transform: translateX(-50%) translateY(12px);
  z-index: 70;
  display: none;
  align-items: center;
  gap: 10px;
  width: min(520px, calc(100vw - 24px));
  padding: 10px 12px;
  background: #FFFFFF;
  color: #181818;
  border: 1px solid #E4E2DC;
  border-radius: 2px;
  box-shadow: 0 12px 32px rgba(24, 24, 24, 0.12);
}
.pdf-save-bar.show {
  display: flex;
  transform: translateX(-50%) translateY(0);
}
.pdf-save-bar .pdf-save-msg {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  font-weight: 600;
  color: #181818;
}
.pdf-save-bar .pdf-save-link {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 12px;
  background: #181818;
  color: #FFFFFF;
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  border-radius: 2px;
}
.pdf-save-bar .pdf-save-close {
  flex-shrink: 0;
  height: 36px;
  padding: 0 10px;
  border: 1px solid #E4E2DC;
  background: #F6F5F1;
  color: #6B6B6B;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  border-radius: 2px;
}

.remote-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #1E40FF;
  display: none;
}
.tb-btn.remote-on .remote-dot { display: inline-block; }
.remote-modal {
  position: fixed;
  inset: 0;
  z-index: 65;
  background: rgba(17, 17, 17, 0.28);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: none;
  place-items: center;
  padding: 20px;
}
.remote-modal.open { display: grid; }
.remote-card {
  width: min(360px, 92vw);
  background: #FFFFFF;
  border: 1px solid var(--line);
  border-radius: 2px;
  padding: 22px 20px 18px;
  text-align: center;
  box-shadow: 0 24px 64px rgba(17,17,17,.12);
}
.remote-card h3 { margin: 0 0 6px; font-size: 16px; font-weight: 600; }
.remote-card p { margin: 0 0 14px; font-size: 12.5px; color: var(--ink-muted); line-height: 1.55; }
.remote-qr {
  width: 210px;
  height: 210px;
  margin: 0 auto 14px;
  background: #FFFFFF;
  border: 1px solid var(--line);
  border-radius: 2px;
  padding: 10px;
  display: grid;
  place-items: center;
}
.remote-qr svg { width: 100%; height: 100%; display: block; }
.remote-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--mono);
  font-size: 11px;
  letter-spacing: .04em;
  padding: 5px 10px;
  border-radius: 2px;
  background: var(--paper-hi);
  border: 1px solid var(--line);
  color: var(--ink-muted);
  margin-bottom: 14px;
}
.remote-status.ok { color: var(--ink); border-color: var(--accent); }
.remote-actions { display: flex; gap: 8px; justify-content: center; }
.remote-btn {
  height: 36px;
  padding: 0 14px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: #FFFFFF;
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
}
.remote-btn:hover { border-color: var(--ink); }
.remote-btn.danger { color: #E03A2B; border-color: rgba(224, 58, 43, 0.35); }
.draw-overlay {
  position: fixed;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  z-index: 22;
  pointer-events: none;
  display: block;
}
.tb-btn.draw-clear { display: none; }
.tb-btn.draw-clear.show { display: inline-flex; }
.blackout-overlay {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: #111111;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease;
  display: grid;
  place-items: end center;
  padding-bottom: 24px;
}
.blackout-overlay.active { opacity: 1; pointer-events: auto; cursor: pointer; }
.blackout-hint { font-family: var(--mono); font-size: 11px; color: rgba(255, 255, 255, 0.28); letter-spacing: 0.08em; }

html.ambient-dark .toolbar,
html.ambient-dark .top-pill,
html.ambient-dark .top-hint,
html.ambient-dark .lang-switch,
html.ambient-dark .side-nav {
  background: rgba(24,24,22,.78);
  color: #F4F3EF;
  border-color: rgba(255,255,255,.08);
}
html.ambient-dark .lang-switch button { color: rgba(244,243,239,.62); }
html.ambient-dark .lang-switch button:hover { color: #F4F3EF; }
html.ambient-dark .lang-switch button.active { color: #8EA2FF; }
html.ambient-dark .lang-sep { color: rgba(244,243,239,.45); }
html.ambient-dark .top-hint { color: rgba(244,243,239,.62); }
html.ambient-dark .top-logo {
  background: #F7F6F2;
  padding: 3px;
  border-radius: 4px;
  box-sizing: content-box;
}
html.ambient-dark .tb-btn { color: #F4F3EF; }
html.ambient-dark .tb-btn.active { background: #F4F3EF; color: #111111; }
html.ambient-dark .page-input { color: #F4F3EF; }
html.ambient-dark .thumb-drawer { background: rgba(24,24,22,.96); color: #F4F3EF; }
html.ambient-dark .remote-card,
html.ambient-dark .loader-card { background: #1C1C1A; color: #F4F3EF; }

@media (max-width: 768px) {
  .top-hint, .side-nav, .tb-label { display: none; }
  .top-tools { max-width: none; }
  .top-pill { max-width: min(560px, calc(100vw - 132px)); }
  .toolbar {
    gap: 2px;
    padding: 6px 8px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .toolbar::-webkit-scrollbar { display: none; }
  .tb-btn { min-width: 40px; height: 44px; padding: 0 6px; }
  .page-input { width: 40px; height: 36px; font-size: 16px; }
  .zoom-readout { display: none; }
  .lang-switch button { padding: 8px 7px; font-size: 11px; }
}
</style>
</head>
<body>
<div id="app" class="app">
  <header class="top-bar">
    <div class="top-pill" title="${safeFilename}">
      <img class="top-logo" src="/logo.png" width="26" height="26" alt="">
      <span class="top-title">${safeTitle}</span>
    </div>
    <div class="top-tools">
      <div class="top-hint" data-i18n="fbHint">${escapeHtml(t.fbHint)}</div>
      <div class="lang-switch" role="group" data-i18n-aria="fbLang" aria-label="${escapeHtml(t.fbLang)}">
        <button type="button" data-lang="zh-TW" aria-pressed="${lang === "zh-TW" ? "true" : "false"}">繁</button>
        <span class="lang-sep" aria-hidden="true">·</span>
        <button type="button" data-lang="en" aria-pressed="${lang === "en" ? "true" : "false"}">EN</button>
        <span class="lang-sep" aria-hidden="true">·</span>
        <button type="button" data-lang="ko" aria-pressed="${lang === "ko" ? "true" : "false"}">한</button>
      </div>
    </div>
  </header>

  <main id="stage" class="stage">
    <div id="zoomLayer" class="zoom-layer">
      <div id="bookFrame" class="book-frame">
        <div class="book-shadow" aria-hidden="true"></div>
        <div class="book-spine" aria-hidden="true"></div>
        <div id="bookHost" class="book-host"></div>
      </div>
    </div>
  </main>

  <div id="panOverlay" class="pan-overlay" data-i18n-aria="fbPan" aria-label="${escapeHtml(t.fbPan)}"></div>
  <canvas id="drawOverlay" class="draw-overlay" aria-hidden="true"></canvas>

  <button id="sidePrevBtn" type="button" class="side-nav prev" data-i18n-title="fbPrev" data-i18n-title-suffix=" (←)" data-i18n-aria="fbPrev" title="${escapeHtml(t.fbPrev)} (←)" aria-label="${escapeHtml(t.fbPrev)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
  </button>
  <button id="sideNextBtn" type="button" class="side-nav next" data-i18n-title="fbNext" data-i18n-title-suffix=" (→)" data-i18n-aria="fbNext" title="${escapeHtml(t.fbNext)} (→)" aria-label="${escapeHtml(t.fbNext)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
  </button>

  <nav id="toolbar" class="toolbar" aria-label="Controls">
    <button id="thumbBtn" type="button" class="tb-btn" data-i18n-title="fbToc" data-i18n-title-suffix=" (G)" data-i18n-aria="fbToc" title="${escapeHtml(t.fbToc)} (G)" aria-label="${escapeHtml(t.fbToc)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
      <span class="tb-label" data-i18n="fbToc">${escapeHtml(t.fbToc)}</span>
    </button>
    <span class="tb-sep"></span>
    <button id="prevBtn" type="button" class="tb-btn" data-i18n-title="fbPrev" data-i18n-title-suffix=" (←)" data-i18n-aria="fbPrev" title="${escapeHtml(t.fbPrev)} (←)" aria-label="${escapeHtml(t.fbPrev)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
    </button>
    <div class="page-jump">
      <input id="pageInput" class="page-input" type="text" inputmode="numeric" value="1" data-i18n-aria="fbPageAria" aria-label="${escapeHtml(t.fbPageAria)}">
      <span>/</span>
      <span id="pageTotal">-</span>
    </div>
    <button id="nextBtn" type="button" class="tb-btn" data-i18n-title="fbNext" data-i18n-title-suffix=" (→)" data-i18n-aria="fbNext" title="${escapeHtml(t.fbNext)} (→)" aria-label="${escapeHtml(t.fbNext)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
    </button>
    <span class="tb-sep"></span>
    <button id="zoomOutBtn" type="button" class="tb-btn" data-i18n-title="fbZoomOut" data-i18n-title-suffix=" (-)" data-i18n-aria="fbZoomOut" title="${escapeHtml(t.fbZoomOut)} (-)" aria-label="${escapeHtml(t.fbZoomOut)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
    </button>
    <button id="zoomResetBtn" type="button" class="tb-btn zoom-readout" data-i18n-title="fbZoomReset" data-i18n-title-suffix=" (0)" data-i18n-aria="fbZoomReset" title="${escapeHtml(t.fbZoomReset)} (0)" aria-label="${escapeHtml(t.fbZoomReset)}">100%</button>
    <button id="zoomInBtn" type="button" class="tb-btn" data-i18n-title="fbZoomIn" data-i18n-title-suffix=" (+)" data-i18n-aria="fbZoomIn" title="${escapeHtml(t.fbZoomIn)} (+)" aria-label="${escapeHtml(t.fbZoomIn)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
    </button>
    <span class="tb-sep"></span>
    <button id="spreadBtn" type="button" class="tb-btn" style="display:none" data-i18n-title="fbSpreadToggle" data-i18n-aria="fbSpreadToggle" title="${escapeHtml(t.fbSpreadToggle)}" aria-label="${escapeHtml(t.fbSpreadToggle)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
      <span id="spreadLabel" class="tb-label">${escapeHtml(t.fbSpread)}</span>
    </button>
    <button id="clearDrawBtn" type="button" class="tb-btn draw-clear" data-i18n-title="fbClearDraw" data-i18n-aria="fbClearDraw" title="${escapeHtml(t.fbClearDraw)}" aria-label="${escapeHtml(t.fbClearDraw)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 20H8l-5.5-5.5a2 2 0 0 1 0-2.8L13.2 1l7.3 7.3a2 2 0 0 1 0 2.8L13 20"/><path d="M6.5 13.5 12 19"/></svg>
      <span class="tb-label" data-i18n="fbClearDraw">${escapeHtml(t.fbClearDraw)}</span>
    </button>
    <button id="remoteBtn" type="button" class="tb-btn" data-i18n-title="fbRemote" data-i18n-title-suffix=" (R)" data-i18n-aria="fbRemote" title="${escapeHtml(t.fbRemote)} (R)" aria-label="${escapeHtml(t.fbRemote)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="1.5"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
      <span class="tb-label" data-i18n="fbRemote">${escapeHtml(t.fbRemote)}</span>
      <span class="remote-dot"></span>
    </button>
    <button id="ambientBtn" type="button" class="tb-btn" data-i18n-title="fbThemeToDark" data-i18n-aria="fbThemeToDark" title="${escapeHtml(t.fbThemeToDark)}" aria-label="${escapeHtml(t.fbThemeToDark)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
    </button>
    <button id="fsBtn" type="button" class="tb-btn" data-i18n-title="fbFs" data-i18n-title-suffix=" (F)" data-i18n-aria="fbFs" title="${escapeHtml(t.fbFs)} (F)" aria-label="${escapeHtml(t.fbFs)}">
      <svg id="fsIconEnter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
      <svg id="fsIconExit" style="display:none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
      <span class="tb-label" data-i18n="fbFs">${escapeHtml(t.fbFs)}</span>
    </button>
    <a id="downloadBtn" class="tb-btn" href="${safeDownloadUrl}" download="${safeFilename}" data-i18n-title="fbDownloadOrig" data-i18n-aria="fbDownload" title="${escapeHtml(t.fbDownloadOrig)}" aria-label="${escapeHtml(t.fbDownload)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      <span class="tb-label" data-i18n="fbDownload">${escapeHtml(t.fbDownload)}</span>
    </a>
    <button id="downloadNotesBtn" type="button" class="tb-btn" data-i18n-title="fbDownloadNotes" data-i18n-aria="fbDownloadNotes" title="${escapeHtml(t.fbDownloadNotes)}" aria-label="${escapeHtml(t.fbDownloadNotes)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M8 13h8M8 17h5"/></svg>
      <span class="tb-label" data-i18n="fbDownloadNotes">${escapeHtml(t.fbDownloadNotes)}</span>
    </button>
  </nav>

  <div id="drawerBackdrop" class="drawer-backdrop"></div>
  <aside id="thumbDrawer" class="thumb-drawer" data-i18n-aria="fbDrawerTitle" aria-label="${escapeHtml(t.fbDrawerTitle)}">
    <div class="drawer-header">
      <div><span class="drawer-title" data-i18n="fbDrawerTitle">${escapeHtml(t.fbDrawerTitle)}</span><span id="drawerCount" class="drawer-count"></span></div>
      <button id="drawerCloseBtn" type="button" class="tb-btn" data-i18n-aria="close" aria-label="${escapeHtml(t.close)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div id="drawerGrid" class="drawer-grid"></div>
  </aside>

  <div id="remoteModal" class="remote-modal" role="dialog" aria-modal="true" data-i18n-aria="fbRemoteTitle" aria-label="${escapeHtml(t.fbRemoteTitle)}">
    <div class="remote-card">
      <h3 data-i18n="fbRemoteTitle">${escapeHtml(t.fbRemoteTitle)}</h3>
      <p data-i18n="fbRemoteDesc">${escapeHtml(t.fbRemoteDesc)}</p>
      <div id="remoteQr" class="remote-qr"></div>
      <div id="remoteStatus" class="remote-status">${escapeHtml(t.fbRemoteWait)}</div>
      <div class="remote-actions">
        <button id="remoteDisconnectBtn" type="button" class="remote-btn danger" data-i18n="fbRemoteDisconnect">${escapeHtml(t.fbRemoteDisconnect)}</button>
        <button id="remoteCloseBtn" type="button" class="remote-btn" data-i18n="fbRemoteHide">${escapeHtml(t.fbRemoteHide)}</button>
      </div>
    </div>
  </div>

  <div id="blackoutOverlay" class="blackout-overlay" data-i18n-aria="fbBlackout" aria-label="${escapeHtml(t.fbBlackout)}">
    <div class="blackout-hint" data-i18n="fbBlackoutHint">${escapeHtml(t.fbBlackoutHint)}</div>
  </div>

  <div id="loaderOverlay" class="loader-overlay">
    <div class="loader-card">
      <div id="loaderSpinner" class="spinner"></div>
      <div id="loaderTitle" class="loader-title" data-i18n="fbLoading">${escapeHtml(t.fbLoading)}</div>
      <div id="loaderSub" class="loader-sub" data-i18n="fbLoadingSub">${escapeHtml(t.fbLoadingSub)}</div>
      <div id="loaderActions" class="loader-actions">
        <a class="loader-btn" href="${safeDownloadUrl}" download="${safeFilename}" data-i18n="fbDownloadOrig">${escapeHtml(t.fbDownloadOrig)}</a>
      </div>
    </div>
  </div>

  <div id="videoModal" class="video-modal" role="dialog" aria-modal="true" data-i18n-aria="fbVideo" aria-label="${escapeHtml(t.fbVideo)}">
    <div class="video-box">
      <div class="video-bar">
        <a id="videoExtLink" class="video-ext" href="#" target="_blank" rel="noopener noreferrer" data-i18n="fbVideoOpen">↗ ${escapeHtml(t.fbVideoOpen)}</a>
        <button id="videoCloseBtn" type="button" class="tb-btn" data-i18n-aria="close" aria-label="${escapeHtml(t.close)}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div id="videoStage" class="video-stage"></div>
    </div>
  </div>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  <div id="pdfSaveBar" class="pdf-save-bar" role="dialog" aria-live="polite" hidden>
    <span class="pdf-save-msg" id="pdfSaveMsg" data-i18n="fbDownloadNotesReady">${escapeHtml(t.fbDownloadNotesReady)}</span>
    <a class="pdf-save-link" id="pdfSaveLink" href="#" download data-i18n="fbDownloadNotesSave">${escapeHtml(t.fbDownloadNotesSave)}</a>
    <button type="button" class="pdf-save-close" id="pdfSaveClose" data-i18n="close">${escapeHtml(t.close)}</button>
  </div>
</div>

<script src="/_remote/qr.js"></script>
<script src="/_remote/annotate.js"></script>
<script src="https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.min.js"></script>
<script type="module">
import * as pdfjsLib from "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";

const CFG = ${configJson};
pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";

const $ = (id) => document.getElementById(id);
const LANG_KEY = CFG.langKey || "linkdeck_lang";
const I18N_BUNDLE = CFG.i18nBundle || {};
let uiLang = CFG.lang || "zh-TW";
CFG.i18n = Object.assign({}, I18N_BUNDLE[uiLang] || CFG.i18n || {});

function parseLangParam(raw) {
  const v = String(raw || "").trim().toLowerCase().replace(/_/g, "-");
  if (!v) return null;
  if (v === "zh" || v === "zh-tw" || v === "zh-hant" || v === "zh-hk" || v.startsWith("zh-")) return "zh-TW";
  if (v === "en" || v.startsWith("en-")) return "en";
  if (v === "ko" || v.startsWith("ko-")) return "ko";
  return null;
}
function detectLangFromTag(raw) {
  const v = String(raw || "").trim().toLowerCase().replace(/_/g, "-");
  if (!v) return null;
  if (v === "zh" || v.startsWith("zh-")) return "zh-TW";
  if (v === "ko" || v.startsWith("ko-")) return "ko";
  return "en";
}
function readStoredLang() {
  try { return parseLangParam(localStorage.getItem(LANG_KEY)); } catch { return null; }
}
function resolveClientLang() {
  let queryLang = null;
  try { queryLang = parseLangParam(new URLSearchParams(location.search).get("lang")); } catch {}
  return queryLang || readStoredLang() || detectLangFromTag(navigator.language || "") || parseLangParam(CFG.lang) || "en";
}
function t(key, vars) {
  const dict = I18N_BUNDLE[uiLang] || I18N_BUNDLE["zh-TW"] || {};
  let s = dict[key] || key;
  if (vars) for (const [vk, vv] of Object.entries(vars)) s = String(s).replace("{" + vk + "}", String(vv));
  return s;
}
function syncLangQuery(next) {
  try {
    const url = new URL(location.href);
    if (url.searchParams.has("lang") || next) {
      url.searchParams.set("lang", next === "zh-TW" ? "zh" : next);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  } catch {}
}
function applyLang(next, persist) {
  const resolved = parseLangParam(next) || uiLang;
  uiLang = resolved;
  CFG.lang = resolved;
  CFG.i18n = Object.assign({}, I18N_BUNDLE[resolved] || {});
  document.documentElement.lang = resolved;
  document.documentElement.setAttribute("data-lang", resolved);
  if (persist) {
    try { localStorage.setItem(LANG_KEY, resolved); } catch {}
    syncLangQuery(resolved);
  }
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (!key) return;
    if (el.id === "videoExtLink") el.textContent = "↗ " + t(key);
    else el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    const suffix = el.getAttribute("data-i18n-title-suffix") || "";
    if (key) el.setAttribute("title", t(key) + suffix);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    if (key) el.setAttribute("aria-label", t(key));
  });
  document.querySelectorAll(".lang-switch [data-lang]").forEach((btn) => {
    const on = btn.getAttribute("data-lang") === resolved;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  if (typeof updateSpreadBtn === "function") updateSpreadBtn();
  if (typeof updateAmbientBtn === "function") updateAmbientBtn();
  if (document.getElementById("remoteStatus") && typeof updateRemoteStatusUi === "function") updateRemoteStatusUi();
  const countEl = document.getElementById("drawerCount");
  const pageCount = typeof totalPages === "number" ? totalPages : 0;
  if (countEl && pageCount) countEl.textContent = t("fbDrawerCount", { n: pageCount });
  document.querySelectorAll(".thumb-card").forEach((card) => {
    const idx = Number(card.dataset.page);
    const label = card.querySelector(".thumb-label span");
    if (label && Number.isFinite(idx)) label.textContent = t("fbPageLabel", { n: idx + 1 });
  });
  document.querySelectorAll(".slide-placeholder").forEach((el, idx) => {
    el.textContent = t("fbPageLabel", { n: idx + 1 });
  });
  const overlay = document.getElementById("loaderOverlay");
  const actions = document.getElementById("loaderActions");
  const titleEl = document.getElementById("loaderTitle");
  const subEl = document.getElementById("loaderSub");
  if (overlay && !overlay.classList.contains("hidden") && actions && !actions.classList.contains("show")) {
    if (titleEl) titleEl.textContent = t("fbLoading");
    if (subEl && subEl.dataset.i18nLock !== "1") subEl.textContent = t("fbLoadingSub");
  }
}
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
const remoteBtn = $("remoteBtn");
const remoteModal = $("remoteModal");
const remoteQr = $("remoteQr");
const remoteStatus = $("remoteStatus");
const remoteDisconnectBtn = $("remoteDisconnectBtn");
const remoteCloseBtn = $("remoteCloseBtn");
const blackoutOverlay = $("blackoutOverlay");
const ambientBtn = $("ambientBtn");
const drawOverlay = $("drawOverlay");
const clearDrawBtn = $("clearDrawBtn");
const downloadNotesBtn = $("downloadNotesBtn");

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
let pdfPageCount = 0;
let totalPages = 0;
let currentPage = 0; // 0-indexed deck page
let deckItems = [];
let bookmarkPages = [];
const A = window.LinkDeckAnnotate;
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

document.querySelectorAll(".lang-switch [data-lang]").forEach((btn) => {
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    applyLang(btn.getAttribute("data-lang"), true);
    showUi(true);
  });
});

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

function defaultDeck(count) {
  const n = Math.max(0, Number(count) || 0);
  const deck = [];
  for (let i = 0; i < n; i++) deck.push({ t: "p", i });
  return deck;
}
function deckItem(index = currentPage) {
  return deckItems[index] || null;
}
function pdfIndexForDeck(index) {
  const item = deckItem(index);
  return item && item.t === "p" ? item.i : -1;
}
function deckIndexForPdf(pdfIndex) {
  return deckItems.findIndex((item) => item.t === "p" && item.i === pdfIndex);
}
function viewingBoard(index = currentPage) {
  const item = deckItem(index);
  return Boolean(item && item.t === "b");
}
function currentBoardTheme() {
  const item = deckItem();
  return item && item.t === "b" ? item.theme : "";
}

function canUseSpread() {
  if (!(isPortraitDoc && pdfPageCount >= 2 && window.innerWidth >= 820)) return false;
  if (viewingBoard() || viewingBoard(currentPage + 1) || viewingBoard(currentPage - 1)) return false;
  return true;
}

function updateSpreadBtn() {
  const show = canUseSpread();
  spreadBtn.style.display = show ? "inline-flex" : "none";
  spreadBtn.classList.toggle("active", show && spreadMode);
  if (spreadLabel) spreadLabel.textContent = spreadMode ? t("fbSpread") : t("fbSingle");
}

function computeBookSize() {
  const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  const isMobile = window.innerWidth <= 720;
  const padX = isFs ? 24 : (isMobile ? 16 : 148);
  const padY = isFs ? 36 : (isMobile ? 124 : 148);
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
  zoom = Math.max(1, Math.min(4, Math.round(zoom * 100) / 100));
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
  zoomInBtn.disabled = zoom >= 4;
  panOverlay.classList.toggle("active", zoom > 1);
  if (typeof layoutDrawOverlay === "function") layoutDrawOverlay();
}

function resetZoom() {
  zoom = 1;
  panX = 0;
  panY = 0;
  applyZoom();
}

function padPage(n) {
  return String(Math.max(0, Number(n) || 0)).padStart(2, "0");
}

function updateBookPresentation() {
  const twoUp = canUseSpread() && spreadMode;
  const last = Math.max(0, totalPages - 1);
  const coverAlone = twoUp && currentPage === 0;
  const backAlone = twoUp && currentPage === last && totalPages % 2 === 0;
  bookFrame.classList.toggle("is-spread", twoUp && !coverAlone && !backAlone);
  bookFrame.classList.toggle("is-cover", coverAlone);
  bookFrame.classList.toggle("is-back", backAlone);
  if (coverAlone) bookFrame.style.transform = "translateX(" + (-pageW / 2) + "px)";
  else if (backAlone) bookFrame.style.transform = "translateX(" + (pageW / 2) + "px)";
  else bookFrame.style.transform = "";
}

let lastViewKey = "";
function updateNavUi() {
  pageInput.value = padPage(currentPage + 1);
  pageTotalEl.textContent = padPage(totalPages);
  updateBookPresentation();
  if (typeof syncNotesForCurrentView === "function") syncNotesForCurrentView();
  if (typeof sendRemoteState === "function") sendRemoteState();
  if (typeof layoutDrawOverlay === "function") layoutDrawOverlay();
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
  if (index < 0 || index >= totalPages) return;
  const pageEl = pageElements[index];
  if (!pageEl) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const targetPixelW = Math.round(pageW * dpr);
  if (renderedAtWidth.get(index) === targetPixelW || renderingSet.has(index)) return;
  const item = deckItem(index);
  if (item && item.t === "b") {
    const canvas = pageEl.querySelector("canvas");
    const ph = pageEl.querySelector(".slide-placeholder");
    const h = Math.max(1, Math.round(targetPixelW / Math.max(0.2, aspectRatio)));
    canvas.width = targetPixelW;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = item.theme === "black" ? "#1A1A18" : "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    renderedAtWidth.set(index, targetPixelW);
    if (ph) ph.classList.add("ready");
    pageEl.classList.toggle("board-black", item.theme === "black");
    return;
  }
  if (!pdfDoc) return;
  renderingSet.add(index);
  try {
    const pdfIndex = pdfIndexForDeck(index);
    if (pdfIndex < 0) return;
    const page = await pdfDoc.getPage(pdfIndex + 1);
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
            if (Number.isInteger(pageIdx)) {
              const deckIdx = deckIndexForPdf(pageIdx);
              goToPage(deckIdx >= 0 ? deckIdx : pageIdx);
            }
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
    const item = deckItem(i);
    page.className = "slide-page" + (item && item.t === "b" && item.theme === "black" ? " board-black" : "");
    const label = item && item.t === "b" ? t(item.theme === "black" ? "fbBoardBlack" : "fbBoardWhite") : t("fbPageLabel", { n: i + 1 });
    page.innerHTML = '<div class="slide-page-inner"><canvas class="slide-canvas"></canvas><div class="slide-links"></div><div class="slide-placeholder">' + label + '</div></div>';
    bookHost.appendChild(page);
    pageElements.push(page);
  }
}

function mountFlipbook(startPage = 0, force = false) {
  currentPage = Math.max(0, Math.min(Math.max(0, totalPages - 1), startPage));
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
  bookFrame.querySelectorAll(".book-host, .stf__parent, .stf__wrapper").forEach((n) => n.remove());
  if (!bookFrame.querySelector(".book-shadow")) {
    const sh = document.createElement("div");
    sh.className = "book-shadow";
    sh.setAttribute("aria-hidden", "true");
    bookFrame.appendChild(sh);
  }
  if (!bookFrame.querySelector(".book-spine")) {
    const sp = document.createElement("div");
    sp.className = "book-spine";
    sp.setAttribute("aria-hidden", "true");
    bookFrame.appendChild(sp);
  }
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
      if (isPortraitDoc && spreadMode && (viewingBoard() || viewingBoard(currentPage + 1) || viewingBoard(currentPage - 1))) {
        mountFlipbook(currentPage, true);
        return;
      }
      updateNavUi();
      ensureWindowRendered(currentPage);
      updateBookPresentation();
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
  updateBookPresentation();
  if (typeof layoutDrawOverlay === "function") layoutDrawOverlay();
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
    pageInput.value = padPage(currentPage + 1);
    return;
  }
  if (pageFlip) {
    currentPage = idx;
    if (isPortraitDoc && spreadMode && (viewingBoard() || viewingBoard(currentPage + 1) || viewingBoard(currentPage - 1) || !canUseSpread())) {
      mountFlipbook(idx, true);
      return;
    }
    pageFlip.turnToPage(idx);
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
  if (thumbRendered.has(index)) return;
  thumbRendered.add(index);
  const item = deckItem(index);
  if (item && item.t === "b") {
    canvas.width = 280;
    canvas.height = Math.max(1, Math.round(280 / Math.max(0.2, aspectRatio)));
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.fillStyle = item.theme === "black" ? "#1A1A18" : "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return;
  }
  if (!pdfDoc) { thumbRendered.delete(index); return; }
  try {
    const pdfIndex = pdfIndexForDeck(index);
    const page = await pdfDoc.getPage(pdfIndex + 1);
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
  drawerCount.textContent = t("fbDrawerCount", { n: totalPages });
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
    btn.innerHTML = '<div class="thumb-box" style="aspect-ratio:' + aspectRatio.toFixed(4) + '"><canvas></canvas></div><div class="thumb-label"><span>' + t("fbPageLabel", { n: i + 1 }) + '</span></div>';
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
      else showToast(t("fbNoFs"));
    }
  } catch {
    showToast(t("fbNoFs"));
  }
}

let remoteRoomId = null;
let remoteWs = null;
let remotePingTimer = null;
let remoteReconnTimer = null;
let remoteCtrls = 0;
let blackoutOn = false;

function genRoomId() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => chars[b % chars.length]).join("");
}

function visibleStageRect() {
  const twoUp = canUseSpread() && spreadMode;
  const last = Math.max(0, totalPages - 1);
  const coverAlone = twoUp && currentPage === 0;
  const backAlone = twoUp && currentPage === last && totalPages % 2 === 0;
  if ((coverAlone || backAlone) && pageElements[currentPage]) {
    const r = pageElements[currentPage].getBoundingClientRect();
    if (r.width > 2 && r.height > 2) return r;
  }
  if (bookFrame) return bookFrame.getBoundingClientRect();
  return { left: 0, top: 0, width: 1, height: 1 };
}

function visibleStageAspect() {
  const twoUp = canUseSpread() && spreadMode;
  const last = Math.max(0, totalPages - 1);
  const coverAlone = twoUp && currentPage === 0;
  const backAlone = twoUp && currentPage === last && totalPages % 2 === 0;
  if ((coverAlone || backAlone) && pageW > 2 && bookH > 2) return pageW / bookH;
  if (twoUp && bookW > 2 && bookH > 2) return bookW / bookH;
  const r = visibleStageRect();
  return r.height > 0 ? r.width / r.height : (bookH > 0 ? bookW / bookH : 16 / 9);
}

function visiblePageIndices() {
  const twoUp = canUseSpread() && spreadMode;
  const last = Math.max(0, totalPages - 1);
  if (!twoUp) return [currentPage];
  if (viewingBoard(currentPage) || viewingBoard(currentPage + 1)) return [currentPage];
  if (currentPage === 0) return [0];
  if (currentPage === last && totalPages % 2 === 0) return [last];
  const left = currentPage;
  const right = Math.min(last, currentPage + 1);
  if (pdfIndexForDeck(left) < 0 || pdfIndexForDeck(right) < 0) return [currentPage];
  return left === right ? [left] : [left, right];
}

function currentViewKey() {
  const spread = canUseSpread() && spreadMode && visiblePageIndices().length > 1;
  if (A && A.viewKeyForDeck) return A.viewKeyForDeck(deckItems, currentPage, spread);
  const item = deckItem();
  if (item && item.t === "b") return "board:" + item.id;
  const pdfIndex = pdfIndexForDeck();
  return (spread ? "spread:" : "single:") + Math.max(0, pdfIndex);
}

function sendRemoteState() {
  if (!remoteWs || remoteWs.readyState !== 1) return;
  try {
    remoteWs.send(JSON.stringify({
      type: "state",
      page: currentPage + 1,
      total: totalPages,
      pdfCount: pdfPageCount,
      title: CFG.title,
      blackout: blackoutOn,
      aspect: visibleStageAspect(),
      viewKey: currentViewKey(),
      spread: visiblePageIndices().length > 1,
      pages: visiblePageIndices().map((idx) => pdfIndexForDeck(idx)).filter((n) => n >= 0),
      pdfUrl: CFG.pdfUrl,
      deck: deckItems,
      bookmarks: bookmarkPages,
      boardTheme: currentBoardTheme(),
      zoom: {
        scale: zoom,
        cx: zoom > 1.001 && bookW ? Math.max(0, Math.min(1, 0.5 - panX / (bookW * zoom))) : 0.5,
        cy: zoom > 1.001 && bookH ? Math.max(0, Math.min(1, 0.5 - panY / (bookH * zoom))) : 0.5,
        panX,
        panY
      }
    }));
  } catch {}
}

function sendDrawSync() {
  if (!remoteWs || remoteWs.readyState !== 1) return;
  try {
    remoteWs.send(JSON.stringify({
      type: "draw_sync",
      viewKey: currentViewKey(),
      items: drawItems,
      strokes: drawItems.filter((it) => it.kind !== "text" && it.kind !== "mask")
    }));
    remoteWs.send(JSON.stringify({
      type: "deck_sync",
      deck: deckItems,
      bookmarks: bookmarkPages,
      pdfCount: pdfPageCount
    }));
  } catch {}
}

let drawItems = [];
let liveDrawStroke = null;
let liveMask = null;
let laserState = { on: false, x: 0.5, y: 0.5 };
let pageNotes = {};
const drawOffscreen = document.createElement("canvas");

function cloneItems(list) {
  return A && A.cloneItems ? A.cloneItems(list) : (list || []).slice();
}
function rememberCurrentNotes() {
  pageNotes[currentViewKey()] = cloneItems(drawItems);
}
function syncNotesForCurrentView() {
  const key = currentViewKey();
  if (lastViewKey && lastViewKey !== key) {
    pageNotes[lastViewKey] = cloneItems(drawItems);
    liveDrawStroke = null;
    liveMask = null;
    laserState = { on: false, x: 0.5, y: 0.5 };
  }
  if (lastViewKey !== key) {
    lastViewKey = key;
    drawItems = cloneItems(pageNotes[key] || []);
    liveDrawStroke = null;
    redrawDrawOverlay();
  }
}

function paintStroke(targetCtx, stroke, cssW, cssH, dpr) {
  if (A && A.paintStroke) A.paintStroke(targetCtx, stroke, cssW, cssH, dpr, drawOffscreen, currentBoardTheme() === "black");
}
function updateClearDrawBtn() {
  const hasInk = drawItems.length > 0 || Boolean(liveDrawStroke);
  if (clearDrawBtn) clearDrawBtn.classList.toggle("show", hasInk);
}
function redrawDrawOverlay() {
  if (!drawOverlay) return;
  const ctx = drawOverlay.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const cssW = drawOverlay.width / dpr;
  const cssH = drawOverlay.height / dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, drawOverlay.width, drawOverlay.height);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (A && A.paintItems) {
    A.paintItems(ctx, drawItems, cssW, cssH, dpr, drawOffscreen, {
      darkBoard: currentBoardTheme() === "black",
      liveStroke: liveDrawStroke,
      liveMask,
      laser: laserState
    });
  }
  updateClearDrawBtn();
}
function layoutDrawOverlay() {
  if (!drawOverlay) return;
  const r = visibleStageRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  drawOverlay.style.left = r.left + "px";
  drawOverlay.style.top = r.top + "px";
  drawOverlay.style.width = Math.max(0, r.width) + "px";
  drawOverlay.style.height = Math.max(0, r.height) + "px";
  const pw = Math.max(1, Math.round(Math.max(1, r.width) * dpr));
  const ph = Math.max(1, Math.round(Math.max(1, r.height) * dpr));
  if (drawOverlay.width !== pw || drawOverlay.height !== ph) {
    drawOverlay.width = pw;
    drawOverlay.height = ph;
  }
  redrawDrawOverlay();
}
function clearLiveDrawings(broadcast) {
  drawItems = [];
  liveDrawStroke = null;
  liveMask = null;
  pageNotes[currentViewKey()] = [];
  redrawDrawOverlay();
  if (broadcast && remoteWs && remoteWs.readyState === 1) {
    try { remoteWs.send(JSON.stringify({ type: "draw_clear", viewKey: currentViewKey() })); } catch {}
  }
}
function applyRemoteZoom(d) {
  const scale = Math.max(1, Math.min(4, Number(d.scale) || 1));
  const cx = Number.isFinite(Number(d.cx)) ? Number(d.cx) : 0.5;
  const cy = Number.isFinite(Number(d.cy)) ? Number(d.cy) : 0.5;
  zoom = scale;
  if (zoom <= 1.001) {
    resetZoom();
    return;
  }
  panX = (0.5 - cx) * bookW * zoom;
  panY = (0.5 - cy) * bookH * zoom;
  applyZoom();
}
function applyDeckSync(d) {
  if (Array.isArray(d.deck) && d.deck.length) deckItems = d.deck;
  if (Array.isArray(d.bookmarks)) bookmarkPages = d.bookmarks;
  if (Number(d.pdfCount) > 0) pdfPageCount = Number(d.pdfCount);
  totalPages = deckItems.length || pdfPageCount;
  const start = Number.isFinite(Number(d.goto)) ? Math.max(0, Number(d.goto) - 1) : Math.min(currentPage, Math.max(0, totalPages - 1));
  currentPage = start;
  mountFlipbook(start, true);
  buildThumbnails();
  sendRemoteState();
}
function applyRemoteDraw(d) {
  if (!d || typeof d !== "object") return;
  const viewKey = typeof d.viewKey === "string" ? d.viewKey : currentViewKey();
  if (d.type === "draw_sync") {
    pageNotes[viewKey] = A && A.normalizeItems ? A.normalizeItems(d) : cloneItems(d.items || d.strokes || []);
    if (viewKey === currentViewKey()) {
      drawItems = cloneItems(pageNotes[viewKey]);
      liveDrawStroke = null;
      redrawDrawOverlay();
    }
    return;
  }
  if (d.type === "laser") {
    laserState = { on: Boolean(d.on), x: Number(d.x) || 0, y: Number(d.y) || 0 };
    layoutDrawOverlay();
    return;
  }
  if (d.type === "zoom") {
    applyRemoteZoom(d);
    return;
  }
  const bucket = pageNotes[viewKey] || [];
  if (d.type === "text_add" || d.type === "text_update") {
    const idx = bucket.findIndex((it) => it.id === d.item.id);
    if (idx >= 0) bucket[idx] = d.item; else bucket.push(d.item);
    pageNotes[viewKey] = bucket;
    if (viewKey === currentViewKey()) { drawItems = cloneItems(bucket); redrawDrawOverlay(); }
    return;
  }
  if (d.type === "text_move") {
    const item = bucket.find((it) => it.id === d.id);
    if (item) { item.x = d.x; item.y = d.y; }
    pageNotes[viewKey] = bucket;
    if (viewKey === currentViewKey()) { drawItems = cloneItems(bucket); redrawDrawOverlay(); }
    return;
  }
  if (d.type === "text_delete" || d.type === "mask_delete") {
    pageNotes[viewKey] = bucket.filter((it) => it.id !== d.id);
    if (viewKey === currentViewKey()) { drawItems = cloneItems(pageNotes[viewKey]); redrawDrawOverlay(); }
    return;
  }
  if (d.type === "mask_add") {
    bucket.push(d.item);
    pageNotes[viewKey] = bucket;
    if (viewKey === currentViewKey()) { drawItems = cloneItems(bucket); redrawDrawOverlay(); }
    return;
  }
  if (d.type === "mask_toggle") {
    const item = bucket.find((it) => it.id === d.id);
    if (item) item.revealed = typeof d.revealed === "boolean" ? d.revealed : !item.revealed;
    pageNotes[viewKey] = bucket;
    if (viewKey === currentViewKey()) { drawItems = cloneItems(bucket); redrawDrawOverlay(); }
    return;
  }
  if (viewKey !== currentViewKey() && d.type !== "draw_clear" && d.type !== "draw_undo") {
    if (d.type === "draw_end" && liveDrawStroke && liveDrawStroke.id === d.id) {
      bucket.push(liveDrawStroke);
      pageNotes[viewKey] = bucket;
      liveDrawStroke = null;
    }
    return;
  }
  if (d.type === "draw_clear") {
    if (!d.viewKey || d.viewKey === currentViewKey()) clearLiveDrawings(false);
    else pageNotes[d.viewKey] = [];
    return;
  }
  if (d.type === "draw_undo") {
    if (!d.viewKey || d.viewKey === currentViewKey()) {
      drawItems.pop();
      liveDrawStroke = null;
      rememberCurrentNotes();
      redrawDrawOverlay();
    } else if (pageNotes[d.viewKey]) {
      pageNotes[d.viewKey].pop();
    }
    return;
  }
  if (d.type === "draw_start") {
    liveDrawStroke = {
      kind: "stroke",
      id: d.id,
      tool: d.tool || "pen",
      color: d.color || "#E03A2B",
      width: d.width,
      alpha: d.alpha,
      viewKey,
      points: [{ x: Number(d.x) || 0, y: Number(d.y) || 0 }]
    };
    layoutDrawOverlay();
    return;
  }
  if (d.type === "draw_move" && liveDrawStroke && liveDrawStroke.id === d.id && Array.isArray(d.pts)) {
    if (A && A.SHAPE_TOOLS && A.SHAPE_TOOLS[liveDrawStroke.tool]) {
      const last = d.pts[d.pts.length - 1];
      liveDrawStroke.points = [liveDrawStroke.points[0], { x: Number(last[0]) || 0, y: Number(last[1]) || 0 }];
    } else {
      for (const pt of d.pts) liveDrawStroke.points.push({ x: Number(pt[0]) || 0, y: Number(pt[1]) || 0 });
    }
    redrawDrawOverlay();
    return;
  }
  if (d.type === "draw_end" && liveDrawStroke && liveDrawStroke.id === d.id) {
    if (Number.isFinite(Number(d.x)) && Number.isFinite(Number(d.y))) {
      if (A && A.SHAPE_TOOLS && A.SHAPE_TOOLS[liveDrawStroke.tool]) {
        liveDrawStroke.points = [liveDrawStroke.points[0], { x: Number(d.x), y: Number(d.y) }];
      } else {
        liveDrawStroke.points.push({ x: Number(d.x), y: Number(d.y) });
      }
    }
    drawItems.push(liveDrawStroke);
    liveDrawStroke = null;
    rememberCurrentNotes();
    redrawDrawOverlay();
  }
}

function setBlackout(next) {
  blackoutOn = Boolean(next);
  blackoutOverlay.classList.toggle("active", blackoutOn);
  sendRemoteState();
}

function updateRemoteStatusUi() {
  remoteBtn.classList.toggle("remote-on", remoteCtrls > 0);
  if (remoteCtrls > 0) {
    remoteStatus.textContent = t("fbRemoteLinked", { n: remoteCtrls });
    remoteStatus.classList.add("ok");
  } else if (remoteWs && remoteWs.readyState === 1) {
    remoteStatus.textContent = t("fbRemoteWait");
    remoteStatus.classList.remove("ok");
  } else {
    remoteStatus.textContent = t("fbRemoteReady");
    remoteStatus.classList.remove("ok");
  }
}

function connectRemoteHost() {
  if (!remoteRoomId) return;
  clearTimeout(remoteReconnTimer);
  if (remoteWs && remoteWs.readyState <= 1) return;
  const proto = location.protocol === "https:" ? "wss:" : "ws:";
  remoteWs = new WebSocket(proto + "//" + location.host + "/_remote/ws?room=" + encodeURIComponent(remoteRoomId) + "&role=host");
  updateRemoteStatusUi();
  remoteWs.addEventListener("open", () => {
    updateRemoteStatusUi();
    sendRemoteState();
    clearInterval(remotePingTimer);
    remotePingTimer = setInterval(() => {
      if (remoteWs && remoteWs.readyState === 1) remoteWs.send(JSON.stringify({ type: "ping" }));
    }, 25000);
  });
  remoteWs.addEventListener("message", (ev) => {
    let d;
    try { d = JSON.parse(ev.data); } catch { return; }
    if (d.type === "sync_req") {
      sendRemoteState();
      sendDrawSync();
    } else if (d.type === "peers") {
      const prev = remoteCtrls;
      remoteCtrls = Number(d.ctrls) || 0;
      updateRemoteStatusUi();
      if (remoteCtrls > prev) {
        remoteModal.classList.remove("open");
        showToast(t("fbRemoteOn"));
        sendRemoteState();
        sendDrawSync();
      } else if (prev > 0 && remoteCtrls === 0) {
        showToast(t("fbRemoteOff"));
      }
    } else if (d.type === "cmd") {
      if (d.action === "next") { if (blackoutOn) setBlackout(false); goToPage(currentPage + 1); }
      else if (d.action === "prev") { if (blackoutOn) setBlackout(false); goToPage(currentPage - 1); }
      else if (d.action === "first") { if (blackoutOn) setBlackout(false); goToPage(0); }
      else if (d.action === "last") { if (blackoutOn) setBlackout(false); goToPage(totalPages - 1); }
      else if (d.action === "goto" && Number.isFinite(Number(d.page))) {
        if (blackoutOn) setBlackout(false);
        goToPage(Number(d.page) - 1);
      } else if (d.action === "blackout") {
        setBlackout(!blackoutOn);
      }       else if (d.action === "fullscreen") {
        toggleFullscreen();
      } else if (d.action === "download_notes") {
        downloadAnnotatedPdf();
      } else if (d.action === "clear_page") {
        clearLiveDrawings(false);
      }
    } else if (d.type === "deck_sync") {
      applyDeckSync(d);
    } else if (d.type === "bookmark_sync") {
      bookmarkPages = Array.isArray(d.bookmarks) ? d.bookmarks : [];
    } else if (d.type === "laser" || d.type === "zoom" || String(d.type || "").indexOf("draw_") === 0 || String(d.type || "").indexOf("text_") === 0 || String(d.type || "").indexOf("mask_") === 0) {
      applyRemoteDraw(d);
    }
  });
  remoteWs.addEventListener("close", () => {
    clearInterval(remotePingTimer);
    if (remoteRoomId) remoteReconnTimer = setTimeout(connectRemoteHost, 2500);
  });
  remoteWs.addEventListener("error", () => { try { remoteWs.close(); } catch {} });
}

function openRemoteModal() {
  if (!remoteRoomId) remoteRoomId = genRoomId();
  const remoteUrl = location.origin + "/_remote?room=" + encodeURIComponent(remoteRoomId) + "&lang=" + encodeURIComponent(uiLang === "zh-TW" ? "zh" : uiLang);
  const qrApi = window.linkdeckQr || window.kr7Qr;
  if (qrApi) remoteQr.innerHTML = qrApi.toSvg(remoteUrl, { margin: 2, fg: "#111111", bg: "#FFFFFF", ecLevel: "M" });
  else remoteQr.textContent = remoteUrl;
  remoteModal.classList.add("open");
  connectRemoteHost();
  showUi(true);
}

function disconnectRemote() {
  remoteRoomId = null;
  remoteCtrls = 0;
  clearInterval(remotePingTimer);
  clearTimeout(remoteReconnTimer);
  if (remoteWs) { try { remoteWs.close(); } catch {} remoteWs = null; }
  remoteBtn.classList.remove("remote-on");
  remoteModal.classList.remove("open");
  showToast(t("fbRemoteClosed"));
}

clearDrawBtn.addEventListener("click", () => { clearLiveDrawings(true); showUi(); });

function notesHaveInk() {
  rememberCurrentNotes();
  const hasNotes = Object.values(pageNotes).some((items) => Array.isArray(items) && items.some((it) => it && it.kind !== "mask"));
  const hasBoards = deckItems.some((item) => item && item.t === "b");
  return hasNotes || hasBoards;
}

let pdfSaveUrl = "";
let pdfSaveTimer = null;
const pdfSaveBar = $("pdfSaveBar");
const pdfSaveLink = $("pdfSaveLink");
const pdfSaveClose = $("pdfSaveClose");

function revokePdfSaveUrl() {
  if (pdfSaveUrl) {
    try { URL.revokeObjectURL(pdfSaveUrl); } catch {}
    pdfSaveUrl = "";
  }
  clearTimeout(pdfSaveTimer);
  pdfSaveTimer = null;
}

function hidePdfSaveBar() {
  if (pdfSaveBar) {
    pdfSaveBar.classList.remove("show");
    pdfSaveBar.hidden = true;
  }
  if (pdfSaveLink) {
    pdfSaveLink.removeAttribute("href");
    pdfSaveLink.removeAttribute("download");
  }
  revokePdfSaveUrl();
}

function showPdfSaveBar(blob, filename) {
  hidePdfSaveBar();
  pdfSaveUrl = URL.createObjectURL(blob);
  if (pdfSaveLink) {
    pdfSaveLink.href = pdfSaveUrl;
    pdfSaveLink.download = filename;
    pdfSaveLink.target = "_blank";
    pdfSaveLink.rel = "noopener";
  }
  if (pdfSaveBar) {
    pdfSaveBar.hidden = false;
    pdfSaveBar.classList.add("show");
  }
  pdfSaveTimer = setTimeout(hidePdfSaveBar, 120000);
  return pdfSaveUrl;
}

function downloadBlob(blob, filename) {
  const url = showPdfSaveBar(blob, filename);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

if (pdfSaveClose) pdfSaveClose.addEventListener("click", hidePdfSaveBar);
if (pdfSaveLink) {
  pdfSaveLink.addEventListener("click", () => {
    showUi(true);
  });
}

async function loadPdfLib() {
  if (window.PDFLib && window.PDFLib.PDFDocument) return window.PDFLib;
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("pdf-lib"));
    document.head.appendChild(script);
  });
  if (!window.PDFLib || !window.PDFLib.PDFDocument) throw new Error("pdf-lib");
  return window.PDFLib;
}

function renderNotesCanvas(items, aspect, darkBoard) {
  const cssW = 1800;
  const cssH = Math.max(1, Math.round(cssW / Math.max(0.2, aspect || 1)));
  const dpr = 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (A && A.paintItems) {
    A.paintItems(ctx, items || [], cssW, cssH, dpr, drawOffscreen, { darkBoard: Boolean(darkBoard), skipMasks: true });
  }
  return canvas;
}

function canvasToPngBytes(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(async (blob) => {
      if (!blob) return reject(new Error("png"));
      resolve(new Uint8Array(await blob.arrayBuffer()));
    }, "image/png");
  });
}

function cropCanvas(src, sx, sy, sw, sh) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(sw));
  canvas.height = Math.max(1, Math.round(sh));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(src, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function exportIndexForPdf(pdfIndex) {
  return deckItems.findIndex((item) => item.t === "p" && item.i === pdfIndex);
}
function noteRecordPages(viewKey) {
  const [mode, raw] = String(viewKey || "").split(":");
  if (mode === "board") {
    const idx = deckItems.findIndex((item) => item.t === "b" && item.id === raw);
    return idx >= 0 ? [idx] : [];
  }
  const page = Math.max(0, Number(raw) || 0);
  const lastPdf = Math.max(0, pdfPageCount - 1);
  if (mode !== "spread") {
    const idx = exportIndexForPdf(Math.min(lastPdf, page));
    return idx >= 0 ? [idx] : [];
  }
  const left = exportIndexForPdf(page);
  let rightPdf = page;
  if (!(page === 0) && !(page === lastPdf && pdfPageCount % 2 === 0)) rightPdf = Math.min(lastPdf, page + 1);
  const right = exportIndexForPdf(rightPdf);
  if (left < 0) return [];
  if (right < 0 || right === left) return [left];
  return [left, right];
}

async function stampCanvasOnPage(pdfDoc, PDFLib, pageIndex, canvas) {
  const page = pdfDoc.getPage(pageIndex);
  if (!page) return;
  const png = await pdfDoc.embedPng(await canvasToPngBytes(canvas));
  const { width, height } = page.getSize();
  page.drawImage(png, { x: 0, y: 0, width, height });
}

async function downloadAnnotatedPdf() {
  if (!downloadNotesBtn) return;
  downloadNotesBtn.disabled = true;
  showToast(t("fbDownloadNotesBusy"));
  try {
    rememberCurrentNotes();
    const filenameBase = (CFG.filename || "slides.pdf").replace(/\.pdf$/i, "");
    if (!notesHaveInk()) {
      const res = await fetch(CFG.pdfUrl);
      if (!res.ok) throw new Error("pdf");
      downloadBlob(await res.blob(), filenameBase + ".pdf");
      showToast(t("fbDownloadNotesOrig"));
      showUi(true);
      return;
    }
    const PDFLib = await loadPdfLib();
    const src = await fetch(CFG.pdfUrl);
    if (!src.ok) throw new Error("pdf");
    const srcDoc = await PDFLib.PDFDocument.load(await src.arrayBuffer());
    const pdfDocOut = await PDFLib.PDFDocument.create();
    const srcPages = srcDoc.getPages();
    const pageAspect = aspectRatio > 0 ? aspectRatio : 16 / 9;
    const sample = srcPages[0] ? srcPages[0].getSize() : { width: 960, height: 540 };
    for (const item of deckItems) {
      if (item.t === "b") {
        const page = pdfDocOut.addPage([sample.width, sample.height]);
        if (item.theme === "black") page.drawRectangle({ x: 0, y: 0, width: sample.width, height: sample.height, color: PDFLib.rgb(0.102, 0.102, 0.094) });
        else page.drawRectangle({ x: 0, y: 0, width: sample.width, height: sample.height, color: PDFLib.rgb(1, 1, 1) });
      } else {
        const [copied] = await pdfDocOut.copyPages(srcDoc, [item.i]);
        pdfDocOut.addPage(copied);
      }
    }
    for (const [viewKey, items] of Object.entries(pageNotes)) {
      const exportable = (items || []).filter((it) => it && it.kind !== "mask");
      if (!exportable.length) continue;
      const pages = noteRecordPages(viewKey).filter((idx) => idx >= 0 && idx < pdfDocOut.getPageCount());
      if (!pages.length) continue;
      const spread = viewKey.startsWith("spread:") && pages.length > 1;
      const darkBoard = viewKey.startsWith("board:") && deckItems[pages[0]] && deckItems[pages[0]].theme === "black";
      const canvas = renderNotesCanvas(exportable, spread ? pageAspect * 2 : pageAspect, darkBoard);
      if (!spread) {
        await stampCanvasOnPage(pdfDocOut, PDFLib, pages[0], canvas);
      } else {
        const half = canvas.width / 2;
        await stampCanvasOnPage(pdfDocOut, PDFLib, pages[0], cropCanvas(canvas, 0, 0, half, canvas.height));
        await stampCanvasOnPage(pdfDocOut, PDFLib, pages[1], cropCanvas(canvas, half, 0, canvas.width - half, canvas.height));
      }
    }
    const bytes = await pdfDocOut.save();
    downloadBlob(new Blob([bytes], { type: "application/pdf" }), filenameBase + "-notes.pdf");
    showToast(t("fbDownloadNotesReady"));
    showUi(true);
  } catch (err) {
    console.error("annotated pdf export failed", err);
    showToast(t("fbDownloadNotesFail"));
  } finally {
    downloadNotesBtn.disabled = false;
  }
}

downloadNotesBtn.addEventListener("click", () => { downloadAnnotatedPdf(); showUi(); });
remoteBtn.addEventListener("click", openRemoteModal);
remoteCloseBtn.addEventListener("click", () => { remoteModal.classList.remove("open"); showUi(); });
remoteModal.addEventListener("click", (e) => { if (e.target === remoteModal) { remoteModal.classList.remove("open"); showUi(); } });
remoteDisconnectBtn.addEventListener("click", disconnectRemote);
blackoutOverlay.addEventListener("click", () => setBlackout(false));
function updateAmbientBtn() {
  const dark = document.documentElement.classList.contains("ambient-dark");
  ambientBtn.classList.toggle("active", dark);
  const key = dark ? "fbThemeToLight" : "fbThemeToDark";
  ambientBtn.setAttribute("title", t(key));
  ambientBtn.setAttribute("aria-label", t(key));
  ambientBtn.setAttribute("data-i18n-title", key);
  ambientBtn.setAttribute("data-i18n-aria", key);
}
ambientBtn.addEventListener("click", () => {
  document.documentElement.classList.toggle("ambient-dark");
  updateAmbientBtn();
  showUi();
});

// Button bindings
prevBtn.addEventListener("click", () => { goPrev(); showUi(); });
nextBtn.addEventListener("click", () => { goNext(); showUi(); });
sidePrevBtn.addEventListener("click", () => { goPrev(); showUi(); });
sideNextBtn.addEventListener("click", () => { goNext(); showUi(); });
zoomInBtn.addEventListener("click", () => { zoom = Math.min(4, zoom + 0.25); applyZoom(); showUi(); });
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
    else pageInput.value = padPage(currentPage + 1);
    pageInput.blur();
  } else if (e.key === "Escape") {
    pageInput.value = padPage(currentPage + 1);
    pageInput.blur();
  }
});
pageInput.addEventListener("blur", () => {
  const n = parseInt(pageInput.value, 10);
  if (Number.isFinite(n) && n >= 1 && n <= totalPages && n - 1 !== currentPage) {
    goToPage(n - 1);
  } else {
    pageInput.value = padPage(currentPage + 1);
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
  layoutDrawOverlay();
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
    if (blackoutOn) setBlackout(false);
    goNext();
  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
    e.preventDefault();
    if (blackoutOn) setBlackout(false);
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
  } else if (e.key === "r" || e.key === "R") {
    e.preventDefault();
    openRemoteModal();
  } else if (e.key === "b" || e.key === "B") {
    e.preventDefault();
    setBlackout(!blackoutOn);
  } else if (e.key === "+" || e.key === "=") {
    e.preventDefault();
    zoom = Math.min(4, zoom + 0.25);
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
    if (blackoutOn) setBlackout(false);
    else if (remoteModal.classList.contains("open")) remoteModal.classList.remove("open");
    else if (videoModal.classList.contains("open")) closeVideoLightbox();
    else if (thumbDrawer.classList.contains("open")) closeDrawer();
    else if (zoom > 1) resetZoom();
    else if (drawItems.length || liveDrawStroke) clearLiveDrawings(true);
  }
});

// UI auto-hide interactions
toolbarEl.addEventListener("mouseenter", () => { isHoveringUi = true; showUi(true); });
toolbarEl.addEventListener("mouseleave", () => { isHoveringUi = false; showUi(); });
window.addEventListener("mousemove", () => showUi());
window.addEventListener("touchstart", () => showUi(), { passive: true });
function handleViewportChange() {
  updateFsIcon();
  layoutDrawOverlay();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (pdfDoc) mountFlipbook(currentPage, true); layoutDrawOverlay(); sendRemoteState(); }, 150);
}
document.addEventListener("fullscreenchange", handleViewportChange);
document.addEventListener("webkitfullscreenchange", handleViewportChange);
window.addEventListener("resize", () => {
  layoutDrawOverlay();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (pdfDoc) mountFlipbook(currentPage, false); layoutDrawOverlay(); sendRemoteState(); }, 180);
});
zoomLayer.addEventListener("transitionend", () => layoutDrawOverlay());

function showLoadFailure(detail) {
  window.__linkdeckFlipReady = true;
  loaderSpinner.style.display = "none";
  loaderTitle.textContent = t("fbErrorTitle");
  loaderSub.textContent = detail ? (t("fbErrorSub") + " (" + detail + ")") : t("fbErrorSub");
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
    if (!window.__linkdeckFlipReady) showLoadFailure(t("fbTimeout"));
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
        loaderSub.dataset.i18nLock = "1";
        loaderSub.textContent = t("fbDownloading", { pct });
      }
    };
    pdfDoc = await loadingTask.promise;
    pdfPageCount = pdfDoc.numPages;
    deckItems = defaultDeck(pdfPageCount);
    totalPages = deckItems.length;
    const firstPage = await pdfDoc.getPage(1);
    const vp = firstPage.getViewport({ scale: 1 });
    aspectRatio = vp.width / vp.height;
    isPortraitDoc = aspectRatio < 0.95;
    spreadMode = canUseSpread();
    loaderSub.dataset.i18nLock = "1";
    loaderSub.textContent = t("fbRendering", { n: totalPages });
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

applyLang(resolveClientLang(), false);
init();
</script>
<script>
setTimeout(function() {
  if (!window.__linkdeckFlipReady) {
    var lang = document.documentElement.getAttribute("data-lang") || document.documentElement.lang || "zh-TW";
    var copy = {
      "zh-TW": { title: "載入逾時或閱讀器模組異常", sub: "請重新整理頁面，或直接下載原始 PDF 檢視。" },
      en: { title: "Viewer timed out or a module failed to load", sub: "Please refresh the page, or download the original PDF." },
      ko: { title: "뷰어 시간 초과 또는 모듈 오류", sub: "페이지를 새로고침하거나 원본 PDF를 다운로드하세요." }
    };
    var msg = copy[lang] || copy["zh-TW"];
    var sp = document.getElementById("loaderSpinner");
    var titleEl = document.getElementById("loaderTitle");
    var subEl = document.getElementById("loaderSub");
    var actionsEl = document.getElementById("loaderActions");
    if (sp) sp.style.display = "none";
    if (titleEl) titleEl.textContent = msg.title;
    if (subEl) subEl.textContent = msg.sub;
    if (actionsEl) actionsEl.classList.add("show");
  }
}, 15000);
</script>
</body>
</html>`;
}
