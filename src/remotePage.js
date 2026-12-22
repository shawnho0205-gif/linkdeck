import { getDict, getViewerI18nBundle, resolveViewerLang, viewerLangBootScript, VIEWER_LANG_KEY } from "./i18n.js";

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderRemotePage({ roomId, defaultLang = "zh-TW", lang: requestedLang } = {}) {
  const lang = resolveViewerLang({ queryLang: requestedLang, fallback: defaultLang });
  const t = getDict(lang);
  const i18nBundle = getViewerI18nBundle();
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover,interactive-widget=resizes-content">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#F7F6F2">
<title>${escapeHtml(t.remoteTitle)}</title>
<script>${viewerLangBootScript(lang)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Noto+Sans+KR:wght@400;500;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">
<script src="/_remote/annotate.js"></script>
<script type="module">
  import * as pdfjsLib from "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
  window.__linkdeckPdfJs = pdfjsLib;
  window.dispatchEvent(new Event("linkdeck-pdfjs"));
</script>
<style>
:root{
  --paper:#F7F6F2;--surface:#FFFFFF;--ink:#111111;--muted:#6B6964;
  --line:#E5E3DC;--cobalt:#1E40FF;--yellow:#F5C419;--vermilion:#E03A2B;
  --font:"Inter","Noto Sans TC","Noto Sans KR","PingFang TC","Apple SD Gothic Neo",sans-serif;
  --mono:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;padding:0;width:100%;height:100dvh;overflow:hidden;background:var(--paper);color:var(--ink);font-family:var(--font);user-select:none;-webkit-user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.shell{
  height:100dvh;display:flex;flex-direction:column;
  padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 0 max(10px,env(safe-area-inset-left));
  max-width:520px;margin:0 auto;position:relative;
}
.top{
  background:var(--surface);border:1px solid var(--line);border-radius:2px;
  padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0;
}
.status-wrap{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.dot{width:7px;height:7px;border-radius:999px;background:var(--yellow);flex-shrink:0}
.dot.ok{background:var(--cobalt)}
.dot.err{background:var(--vermilion)}
.meta{min-width:0}
.kicker{font-family:var(--mono);font-size:10px;letter-spacing:.16em;color:var(--muted);text-transform:uppercase}
.title{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.sub{font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:2px;letter-spacing:.04em}
.top-side{display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0}
.page-pill{font-family:var(--mono);font-size:16px;font-weight:500;letter-spacing:.08em;color:var(--ink);white-space:nowrap}
.page-pill .tot{font-size:11px;color:var(--muted);font-weight:400}
.lang-switch{display:inline-flex;align-items:center;padding:2px 3px;border-radius:2px;background:var(--surface);border:1px solid var(--line)}
.lang-switch button{appearance:none;border:none;background:transparent;color:var(--muted);font-family:var(--mono);font-size:10px;font-weight:500;letter-spacing:.08em;line-height:1;padding:5px 6px;cursor:pointer}
.lang-switch button.active{color:var(--cobalt);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.lang-sep{color:var(--muted);opacity:.45;font-family:var(--mono);font-size:10px;padding:0 1px}

.stage-wrap{flex:1;min-height:0;display:flex;flex-direction:column;padding:6px 0;position:relative}
.stage{
  flex:1;min-height:0;position:relative;overflow:hidden;
  background:var(--surface);border:1px solid var(--line);border-radius:2px;
  touch-action:none;
}
.page-layer{position:absolute;inset:0;transform-origin:0 0;will-change:transform}
.page-frame{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#FFF;box-shadow:0 8px 24px rgba(17,17,17,.08)}
.page-frame.board-black{background:#1A1A18}
.page-frame canvas,.page-frame .ink{position:absolute;inset:0;width:100%;height:100%;display:block}
.page-frame .ink{pointer-events:none}
.nav-hit{position:absolute;top:0;bottom:0;width:18%;z-index:3;border:0;background:transparent;padding:0}
.nav-hit.prev{left:0}.nav-hit.next{right:0}
.shell:not(.mode-browse) .nav-hit{display:none}
.reset-zoom{
  display:none;position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:6;
  height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:rgba(255,255,255,.94);
  color:var(--ink);font:inherit;font-size:12px;font-weight:600;box-shadow:0 6px 18px rgba(17,17,17,.08);
}
.reset-zoom.show{display:inline-flex;align-items:center}

.pager{
  display:flex;align-items:center;gap:8px;flex-shrink:0;
  height:40px;margin:0 0 6px;
}
.pager-btn{
  appearance:none;flex:1;min-width:0;height:40px;padding:0 10px;
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  border:1px solid var(--line);border-radius:2px;background:var(--surface);
  color:var(--ink);font:inherit;font-size:12px;font-weight:600;cursor:pointer;
  touch-action:manipulation;
}
.pager-btn:hover{border-color:#C9C6BE;background:#FCFBF8}
.pager-btn:active{transform:scale(.98);background:#F3F1EB;border-color:var(--ink)}
.pager-chev{font-family:var(--mono);font-size:18px;line-height:1;font-weight:500}
.pager-pos{
  flex:0 0 auto;min-width:68px;text-align:center;
  font-family:var(--mono);font-size:13px;font-weight:500;letter-spacing:.04em;
  font-variant-numeric:tabular-nums;color:var(--ink);white-space:nowrap;
}
.pager-pos .tot{color:var(--muted);font-weight:400}

.secondary{
  display:none;flex-shrink:0;margin:0 0 6px;padding:8px;gap:6px;
  background:var(--surface);border:1px solid var(--line);border-radius:2px;
  flex-direction:column;
}
.shell.show-draw .secondary.draw,.shell.show-annot .secondary.annot{display:flex}
.tool-row,.swatch-row,.size-row,.act-row{display:flex;gap:6px;align-items:center}
.tool-btn,.size-btn,.act-btn{
  flex:1;min-width:0;height:36px;border-radius:2px;border:1px solid var(--line);background:var(--surface);
  color:var(--ink);font:inherit;font-size:11px;font-weight:600;cursor:pointer;padding:0 4px;
}
.tool-btn.active,.size-btn.active,.act-btn.active{background:var(--ink);border-color:var(--ink);color:#FFF}
.swatch-row{justify-content:space-between;padding:0 2px}
.swatch-row.is-eraser{opacity:.38;pointer-events:none}
.swatch{width:30px;height:30px;border-radius:999px;border:1px solid var(--line);background:var(--swatch);padding:0;cursor:pointer}
.swatch.active{box-shadow:0 0 0 2px #FFF,0 0 0 3px var(--ink)}

.primary{
  display:flex;align-items:stretch;gap:0;flex-shrink:0;
  padding:8px 0 max(10px,env(safe-area-inset-bottom));
  position:relative;z-index:70;
}
.dock-wrap{position:relative;flex:1;min-width:0;display:flex}
.dock-scroll{
  display:flex;align-items:stretch;gap:4px;flex:1;min-width:0;
  overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;
  scrollbar-width:none;scroll-snap-type:x proximity;padding:0 2px 0 0;
}
.dock-scroll::-webkit-scrollbar{display:none}
.dock-scroll.is-fit .p-btn{flex:1 1 0;min-width:0}
.dock-fade{
  pointer-events:none;position:absolute;top:0;right:0;bottom:0;width:22px;
  background:linear-gradient(to right,rgba(247,246,242,0),var(--paper));
  opacity:0;transition:opacity .16s ease;
}
.dock-wrap.is-overflow:not(.at-end) .dock-fade{opacity:1}
.p-btn{
  flex:0 0 auto;min-width:62px;height:56px;border-radius:2px;border:1px solid var(--line);background:var(--surface);
  color:var(--ink);font:inherit;font-size:9px;font-weight:600;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;
  padding:0 2px;scroll-snap-align:start;white-space:nowrap;
  touch-action:manipulation;
}
.p-btn span{max-width:100%;overflow:hidden;text-overflow:clip;white-space:nowrap;line-height:1.15;letter-spacing:-.01em}
.p-btn.active{background:var(--ink);border-color:var(--ink);color:#FFF}
.p-btn.is-empty{opacity:.42}
.p-btn.is-flash{transform:scale(.96);background:#F3F1EB}
.p-btn svg{width:16px;height:16px;flex-shrink:0}
.dock-more{
  flex:0 0 auto;min-width:56px;margin-left:6px;
  border-left:1px solid var(--line);border-radius:0;background:transparent;
  box-shadow:none;
}
.dock-more.p-btn{background:var(--surface);border:1px solid var(--line);border-left:1px solid var(--line);border-radius:2px}

.more-backdrop{position:fixed;inset:0;bottom:calc(72px + max(10px,env(safe-area-inset-bottom)));background:rgba(17,17,17,.22);opacity:0;pointer-events:none;z-index:80;transition:opacity .18s ease}
.more-backdrop.open{opacity:1;pointer-events:auto}
.more-sheet{
  position:fixed;left:0;right:0;bottom:calc(72px + max(10px,env(safe-area-inset-bottom)));z-index:90;max-height:min(78dvh,680px);
  background:#FFFcf8;border-top:1px solid var(--line);border-radius:12px 12px 0 0;
  transform:translateY(calc(110% + 96px));transition:transform .22s cubic-bezier(.22,1,.36,1);
  display:flex;flex-direction:column;padding:10px 12px max(14px,env(safe-area-inset-bottom));
  pointer-events:none;
}
.more-sheet.open{transform:translateY(0);pointer-events:auto}
.more-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.more-title{font-size:14px;font-weight:650}
.more-head-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}
.more-close,.more-customize{
  height:44px;padding:0 12px;border:1px solid var(--line);background:var(--surface);border-radius:2px;
  font:inherit;font-size:12px;font-weight:600;color:var(--ink);cursor:pointer;
}
.more-customize.active{background:var(--ink);border-color:var(--ink);color:#FFF}
.more-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.more-act{height:44px;border:1px solid var(--line);background:var(--surface);border-radius:2px;font:inherit;font-size:12px;font-weight:600;color:var(--ink);cursor:pointer}
.more-act.active{background:var(--ink);border-color:var(--ink);color:#FFF}
.more-context{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.more-context .more-act{width:100%}
#moreNormal{display:flex;flex-direction:column;flex:1;min-height:0}
#moreCustomize{display:none;flex:1;min-height:0;overflow:auto;padding-bottom:8px}
.more-sheet.is-customize #moreNormal{display:none}
.more-sheet.is-customize #moreCustomize{display:block}
.dock-edit-kicker{
  font-family:var(--mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;
  color:var(--muted);margin:10px 0 8px;
}
.dock-edit-row{
  display:flex;align-items:center;gap:8px;min-height:52px;padding:4px 6px 4px 10px;
  border:1px solid var(--line);background:var(--surface);border-radius:2px;margin-bottom:6px;
}
.dock-edit-row .dock-edit-icon{width:22px;height:22px;display:flex;align-items:center;justify-content:center;color:var(--ink);flex-shrink:0}
.dock-edit-row .dock-edit-icon svg{width:18px;height:18px}
.dock-edit-name{flex:1;min-width:0;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dock-edit-btns{display:flex;gap:4px;flex-shrink:0}
.dock-edit-btn{
  min-width:44px;height:44px;padding:0 8px;border:1px solid var(--line);background:var(--paper);
  color:var(--ink);font:inherit;font-size:16px;font-weight:600;border-radius:2px;cursor:pointer;
}
.dock-edit-btn:disabled{opacity:.35;cursor:default}
.dock-edit-btn.pin,.dock-edit-btn.unpin{font-size:11px;min-width:76px;white-space:nowrap}
.dock-edit-foot{display:flex;gap:8px;margin-top:12px}
.dock-edit-foot button{
  flex:1;height:44px;border:1px solid var(--line);background:var(--surface);border-radius:2px;
  font:inherit;font-size:13px;font-weight:600;color:var(--ink);cursor:pointer;
}
.dock-edit-foot .done{background:var(--ink);border-color:var(--ink);color:#FFF}
.thumb-grid{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding-bottom:8px}
.thumb-card{border:1px solid var(--line);background:var(--surface);border-radius:2px;padding:6px;text-align:left;position:relative}
.thumb-card.active{border-color:var(--ink)}
.thumb-card.bookmarked::after{content:"";position:absolute;top:8px;right:8px;width:8px;height:8px;border-radius:999px;background:var(--cobalt)}
.thumb-box{width:100%;background:#F4F3EF;overflow:hidden}
.thumb-box canvas{display:block;width:100%;height:auto}
.thumb-label{font-family:var(--mono);font-size:10px;color:var(--muted);margin-top:4px}

.composer{
  display:none;position:fixed;left:10px;right:10px;z-index:60;
  background:var(--surface);border:1px solid var(--line);border-radius:2px;padding:8px;
  box-shadow:0 12px 32px rgba(17,17,17,.12);
}
.composer.open{display:flex;flex-direction:column;gap:8px}
.composer textarea{
  width:100%;min-height:72px;resize:none;border:1px solid var(--line);border-radius:2px;
  font:inherit;font-size:16px;padding:8px;color:var(--ink);background:#FFF;
}
.composer-row{display:flex;gap:8px}
.composer-row button{flex:1;height:38px;border-radius:2px;border:1px solid var(--line);background:var(--surface);font:inherit;font-size:13px;font-weight:600}
.composer-row .save{background:var(--ink);border-color:var(--ink);color:#FFF}
.composer-row .danger{color:var(--vermilion)}
.composer-row .cancel{color:var(--ink)}
.toast{
  position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));z-index:80;
  transform:translateX(-50%) translateY(-8px);max-width:min(360px,calc(100vw - 24px));
  padding:8px 14px;border-radius:2px;background:#181818;color:#FFFFFF;
  font-size:13px;font-weight:600;opacity:0;pointer-events:none;
  transition:opacity .18s ease,transform .18s ease;
}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.pdf-save-bar{
  display:none;position:fixed;left:10px;right:10px;z-index:82;
  bottom:max(12px,env(safe-area-inset-bottom));
  align-items:center;gap:8px;padding:10px 12px;
  background:#FFFFFF;color:#181818;border:1px solid #E4E2DC;border-radius:2px;
  box-shadow:0 12px 32px rgba(24,24,24,.12);
}
.pdf-save-bar.show{display:flex}
.pdf-save-bar .pdf-save-msg{flex:1;min-width:0;font-size:13px;font-weight:600;color:#181818}
.pdf-save-bar .pdf-save-link{
  flex-shrink:0;display:inline-flex;align-items:center;height:40px;padding:0 12px;
  background:#181818;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;border-radius:2px;border:0;
}
.pdf-save-bar .pdf-save-close{
  flex-shrink:0;height:40px;padding:0 10px;border:1px solid #E4E2DC;background:#F6F5F1;
  color:#6B6B6B;font:inherit;font-size:12px;font-weight:600;border-radius:2px;
}
@media (orientation:landscape) and (max-height:520px){
  .shell{max-width:none}
  .p-btn{height:44px}
  .primary{padding-bottom:6px}
  .dock-more{margin-left:6px}
  .pager,.pager-btn{height:36px}
  .pager{margin-bottom:4px}
}
</style>
</head>
<body>
<main class="shell mode-browse" id="shell">
  <header class="top">
    <div class="status-wrap">
      <span id="dot" class="dot"></span>
      <div class="meta">
        <div class="kicker" data-i18n="remoteKicker">${escapeHtml(t.remoteKicker)}</div>
        <div id="docTitle" class="title">${escapeHtml(t.remoteTitle)}</div>
        <div id="statusText" class="sub">${escapeHtml(t.remoteConnecting)}</div>
      </div>
    </div>
    <div class="top-side">
      <div class="page-pill"><span id="curPage">--</span><span class="tot"> / <span id="totPage">--</span></span></div>
      <div class="lang-switch" role="group" data-i18n-aria="fbLang" aria-label="${escapeHtml(t.fbLang)}">
        <button type="button" data-lang="zh-TW">繁</button>
        <span class="lang-sep" aria-hidden="true">·</span>
        <button type="button" data-lang="en">EN</button>
        <span class="lang-sep" aria-hidden="true">·</span>
        <button type="button" data-lang="ko">한</button>
      </div>
    </div>
  </header>

  <section class="stage-wrap">
    <div id="stage" class="stage" data-i18n-aria="remoteDrawPad" aria-label="${escapeHtml(t.remoteDrawPad)}">
      <div id="pageLayer" class="page-layer">
        <div id="pageFrame" class="page-frame">
          <canvas id="pageCanvas"></canvas>
          <canvas id="inkCanvas" class="ink"></canvas>
        </div>
      </div>
      <button type="button" class="nav-hit prev" id="stagePrev" data-i18n-aria="remotePrev" aria-label="${escapeHtml(t.remotePrev)}"></button>
      <button type="button" class="nav-hit next" id="stageNext" data-i18n-aria="remoteNext" aria-label="${escapeHtml(t.remoteNext)}"></button>
      <button type="button" id="resetZoomBtn" class="reset-zoom" data-i18n="remoteResetZoom">${escapeHtml(t.remoteResetZoom)}</button>
    </div>
  </section>

  <nav class="pager" id="pagerBar" aria-label="${escapeHtml(t.remoteQuick)}">
    <button type="button" class="pager-btn prev" id="pagerPrev" data-i18n-aria="remotePrev" aria-label="${escapeHtml(t.remotePrev)}">
      <span class="pager-chev" aria-hidden="true">‹</span>
      <span data-i18n="remotePrev">${escapeHtml(t.remotePrev)}</span>
    </button>
    <div class="pager-pos" aria-live="polite"><span id="pagerCur">--</span><span class="tot"> / <span id="pagerTot">--</span></span></div>
    <button type="button" class="pager-btn next" id="pagerNext" data-i18n-aria="remoteNext" aria-label="${escapeHtml(t.remoteNext)}">
      <span data-i18n="remoteNext">${escapeHtml(t.remoteNext)}</span>
      <span class="pager-chev" aria-hidden="true">›</span>
    </button>
  </nav>

  <section id="drawStrip" class="secondary draw" data-i18n-aria="remoteDrawTools" aria-label="${escapeHtml(t.remoteDrawTools)}">
    <div class="tool-row">
      <button type="button" class="tool-btn active" data-draw="pen" data-i18n="remotePen">${escapeHtml(t.remotePen)}</button>
      <button type="button" class="tool-btn" data-draw="highlighter" data-i18n="remoteHighlighter">${escapeHtml(t.remoteHighlighter)}</button>
      <button type="button" class="tool-btn" data-draw="line" data-i18n="remoteLine">${escapeHtml(t.remoteLine)}</button>
      <button type="button" class="tool-btn" data-draw="arrow" data-i18n="remoteArrow">${escapeHtml(t.remoteArrow)}</button>
      <button type="button" class="tool-btn" data-draw="rect" data-i18n="remoteRect">${escapeHtml(t.remoteRect)}</button>
      <button type="button" class="tool-btn" data-draw="eraser" data-i18n="remoteEraser">${escapeHtml(t.remoteEraser)}</button>
    </div>
    <div id="drawSwatches" class="swatch-row" data-i18n-aria="remoteDrawColors" aria-label="${escapeHtml(t.remoteDrawColors)}">
      <button type="button" class="swatch active" data-color="#E03A2B" style="--swatch:#E03A2B" data-i18n-aria="remoteColorVermilion" aria-label="${escapeHtml(t.remoteColorVermilion)}"></button>
      <button type="button" class="swatch" data-color="#1E40FF" style="--swatch:#1E40FF" data-i18n-aria="remoteColorCobalt" aria-label="${escapeHtml(t.remoteColorCobalt)}"></button>
      <button type="button" class="swatch" data-color="#F5C419" style="--swatch:#F5C419" data-i18n-aria="remoteColorYellow" aria-label="${escapeHtml(t.remoteColorYellow)}"></button>
      <button type="button" class="swatch" data-color="#16A34A" style="--swatch:#16A34A" data-i18n-aria="remoteColorGreen" aria-label="${escapeHtml(t.remoteColorGreen)}"></button>
      <button type="button" class="swatch" data-color="#111111" style="--swatch:#111111" data-i18n-aria="remoteColorInk" aria-label="${escapeHtml(t.remoteColorInk)}"></button>
    </div>
    <div class="act-row">
      <button type="button" class="act-btn" id="drawUndoBtn" data-i18n="remoteUndo">${escapeHtml(t.remoteUndo)}</button>
    </div>
  </section>

  <section id="annotStrip" class="secondary annot">
    <div class="tool-row">
      <button type="button" class="tool-btn active" data-annot="text" data-i18n="remoteText">${escapeHtml(t.remoteText)}</button>
      <button type="button" class="tool-btn" data-annot="mask" data-i18n="remoteMask">${escapeHtml(t.remoteMask)}</button>
    </div>
    <div class="size-row" id="sizeRow">
      <button type="button" class="size-btn" data-size="s" data-i18n="remoteSizeS">${escapeHtml(t.remoteSizeS)}</button>
      <button type="button" class="size-btn active" data-size="m" data-i18n="remoteSizeM">${escapeHtml(t.remoteSizeM)}</button>
      <button type="button" class="size-btn" data-size="l" data-i18n="remoteSizeL">${escapeHtml(t.remoteSizeL)}</button>
      <button type="button" class="size-btn" data-size="xl" data-i18n="remoteSizeXL">${escapeHtml(t.remoteSizeXL)}</button>
    </div>
    <div id="annotSwatches" class="swatch-row">
      <button type="button" class="swatch active" data-color="#E03A2B" style="--swatch:#E03A2B"></button>
      <button type="button" class="swatch" data-color="#1E40FF" style="--swatch:#1E40FF"></button>
      <button type="button" class="swatch" data-color="#F5C419" style="--swatch:#F5C419"></button>
      <button type="button" class="swatch" data-color="#16A34A" style="--swatch:#16A34A"></button>
      <button type="button" class="swatch" data-color="#111111" style="--swatch:#111111"></button>
    </div>
    <div class="act-row">
      <button type="button" class="act-btn" id="annotUndoBtn" data-i18n="remoteUndo">${escapeHtml(t.remoteUndo)}</button>
    </div>
  </section>

  <nav class="primary" aria-label="${escapeHtml(t.remoteQuick)}">
    <div class="dock-wrap" id="dockWrap">
      <div class="dock-scroll is-fit" id="dockScroll"></div>
      <div class="dock-fade" aria-hidden="true"></div>
    </div>
    <button type="button" class="p-btn dock-more" data-mode="more" id="modeMore">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg>
      <span data-i18n="remoteMore">${escapeHtml(t.remoteMore)}</span>
    </button>
  </nav>
</main>

<div id="moreBackdrop" class="more-backdrop"></div>
<aside id="moreSheet" class="more-sheet" aria-hidden="true">
  <div class="more-head">
    <div class="more-title" id="moreTitle" data-i18n="remoteMore">${escapeHtml(t.remoteMore)}</div>
    <div class="more-head-actions">
      <button type="button" class="more-customize" id="customizeDockBtn" data-i18n="remoteCustomize">${escapeHtml(t.remoteCustomize)}</button>
      <button type="button" class="more-close" id="moreClose" data-i18n="close">${escapeHtml(t.close)}</button>
    </div>
  </div>
  <div id="moreNormal">
    <div class="more-actions" id="moreActions"></div>
    <div class="more-context">
      <button type="button" class="more-act" id="bookmarkFilterBtn" data-i18n="remoteShowBookmarks">${escapeHtml(t.remoteShowBookmarks)}</button>
      <button type="button" class="more-act" id="toggleBoardBtn" data-i18n="remoteToggleBoard">${escapeHtml(t.remoteToggleBoard)}</button>
      <button type="button" class="more-act" id="deleteBoardBtn" data-i18n="remoteDeleteBoard">${escapeHtml(t.remoteDeleteBoard)}</button>
    </div>
    <div class="more-title" data-i18n="remoteThumbs" style="margin:4px 0 8px">${escapeHtml(t.remoteThumbs)}</div>
    <div id="thumbGrid" class="thumb-grid"></div>
  </div>
  <div id="moreCustomize">
    <div class="dock-edit-kicker" data-i18n="remoteDockPinned">${escapeHtml(t.remoteDockPinned)}</div>
    <div id="pinnedEditList"></div>
    <div class="dock-edit-kicker" data-i18n="remoteDockMoreSection">${escapeHtml(t.remoteDockMoreSection)}</div>
    <div id="unpinnedEditList"></div>
    <div class="dock-edit-foot">
      <button type="button" id="dockResetBtn" data-i18n="remoteDockReset">${escapeHtml(t.remoteDockReset)}</button>
      <button type="button" class="done" id="dockDoneBtn" data-i18n="remoteDockDone">${escapeHtml(t.remoteDockDone)}</button>
    </div>
  </div>
</aside>

<div id="composer" class="composer">
  <textarea id="composerInput" data-i18n-ph="remoteTextPh" placeholder="${escapeHtml(t.remoteTextPh)}" maxlength="240"></textarea>
  <div class="composer-row">
    <button type="button" class="danger" id="composerDelete" data-i18n="remoteTextDelete">${escapeHtml(t.remoteTextDelete)}</button>
    <button type="button" class="cancel" id="composerCancel" data-i18n="remoteTextCancel">${escapeHtml(t.remoteTextCancel)}</button>
    <button type="button" class="save" id="composerSave" data-i18n="remoteTextSave">${escapeHtml(t.remoteTextSave)}</button>
  </div>
</div>

<div id="toast" class="toast" role="status" aria-live="polite"></div>
<div id="pdfSaveBar" class="pdf-save-bar" role="dialog" aria-live="polite" hidden>
  <span class="pdf-save-msg" id="pdfSaveMsg" data-i18n="remoteDownloadNotesReady">${escapeHtml(t.remoteDownloadNotesReady)}</span>
  <button type="button" class="pdf-save-link" id="pdfSaveBtn" data-i18n="remoteDownloadNotesOpen">${escapeHtml(t.remoteDownloadNotesOpen)}</button>
  <button type="button" class="pdf-save-close" id="pdfSaveClose" data-i18n="close">${escapeHtml(t.close)}</button>
</div>

<script>
(()=>{
  const ROOM=${JSON.stringify(roomId)};
  const LANG_KEY=${JSON.stringify(VIEWER_LANG_KEY)};
  const I18N_BUNDLE=${JSON.stringify(i18nBundle).replace(/</g, "\\u003c")};
  const SERVER_LANG=${JSON.stringify(lang)};
  const A=window.LinkDeckAnnotate;
  const $=id=>document.getElementById(id);
  const shell=$("shell"),dot=$("dot"),docTitle=$("docTitle"),statusText=$("statusText");
  const curPage=$("curPage"),totPage=$("totPage"),pagerCur=$("pagerCur"),pagerTot=$("pagerTot");
  const stage=$("stage"),pageLayer=$("pageLayer"),pageFrame=$("pageFrame");
  const pageCanvas=$("pageCanvas"),inkCanvas=$("inkCanvas");
  const moreSheet=$("moreSheet"),moreBackdrop=$("moreBackdrop"),thumbGrid=$("thumbGrid");
  const composer=$("composer"),composerInput=$("composerInput");
  const resetZoomBtn=$("resetZoomBtn");
  const offscreen=document.createElement("canvas");
  const pageOffscreen=document.createElement("canvas");

  let ws=null,pingTimer=null,reconnTimer=null,hostCount=0,total=0,pdfCount=0;
  let uiLang=SERVER_LANG,lastStatusKey="remoteConnecting",titleLocked=false;
  let currentViewKey="single:0",deck=[],bookmarks=[],pdfUrl="";
  let stageAspect=16/9,boardTheme="";
  let pageNotes={},items=[],liveStroke=null,liveMask=null,laser={on:false,x:0.5,y:0.5};
  let mode="browse",drawTool="pen",annotTool="text";
  let penColor="#E03A2B",hiColor="#F5C419",textColor="#E03A2B",textSize="m";
  let drawing=false,pendingPts=[],flushTimer=null,lastFlush=0;
  let zoom=1,panX=0,panY=0,pointers=new Map(),pinch=null,panDrag=null;
  let pageSwipe=null,navClickLock=false;
  let pdfDoc=null,pdfLoading=null,thumbObserver=null,thumbsBuilt=false,bookmarkOnly=false;
  let textDrag=null,maskDrag=null,laserTimer=null,lastLaser=0,editingText=null;
  let currentDeckIndex=0;
  let renderedKey="";
  let spreadOn=false,visiblePdfPages=[];
  let pageRenderTasks=[];
  let renderingPage=false,renderPageQueued=false;
  const DOCK_KEY="linkdeck_remote_dock_v1";
  const DOCK_CATALOG=["browse","draw","undo","laser","annot","eraser","clearPage","bookmark","whiteboard","blackboard","blackout","downloadNotes"];
  const DEFAULT_PINNED=["browse","draw","undo","laser","annot"];
  const DOCK_LABEL={
    browse:"remoteDockBrowse",draw:"remoteDockDraw",undo:"remoteDockUndo",laser:"remoteDockLaser",annot:"remoteDockAnnot",
    eraser:"remoteDockEraser",clearPage:"remoteDockClearPage",bookmark:"remoteDockBookmark",whiteboard:"remoteDockWhiteboard",
    blackboard:"remoteDockBlackboard",blackout:"remoteDockBlackout",downloadNotes:"remoteDockDownloadNotes"
  };
  const DOCK_ICONS={
    browse:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    draw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>',
    undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 8H5V4"/><path d="M5.5 8.5A7.5 7.5 0 1 1 6 17"/></svg>',
    laser:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>',
    annot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h10M4 17h13"/></svg>',
    eraser:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 15.5 13 7a2.1 2.1 0 0 1 3 3l-7.2 7.2H7.2L4.5 15.5z"/><path d="M9 20h11"/></svg>',
    clearPage:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 7h14M9 7V5h6v2M8 7l1 12h6l1-12"/></svg>',
    bookmark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M7 4h10v16l-5-3.2L7 20V4z"/></svg>',
    whiteboard:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="16" height="12" rx="1"/><path d="M8 19h8"/></svg>',
    blackboard:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="16" height="12" rx="1" fill="currentColor" opacity=".18"/><path d="M8 19h8"/></svg>',
    blackout:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 12h16"/></svg>',
    downloadNotes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>'
  };
  let pinnedTools=DEFAULT_PINNED.slice();
  let dockEditing=false,dockReady=false,blackoutOn=false;

  function parseLangParam(raw){
    const v=String(raw||"").trim().toLowerCase().replace(/_/g,"-");
    if(!v)return null;
    if(v==="zh"||v==="zh-tw"||v==="zh-hant"||v==="zh-hk"||v.startsWith("zh-"))return "zh-TW";
    if(v==="en"||v.startsWith("en-"))return "en";
    if(v==="ko"||v.startsWith("ko-"))return "ko";
    return null;
  }
  function detectLangFromTag(raw){
    const v=String(raw||"").trim().toLowerCase().replace(/_/g,"-");
    if(!v)return null;
    if(v==="zh"||v.startsWith("zh-"))return "zh-TW";
    if(v==="ko"||v.startsWith("ko-"))return "ko";
    return "en";
  }
  function resolveClientLang(){
    let queryLang=null;
    try{queryLang=parseLangParam(new URLSearchParams(location.search).get("lang"));}catch{}
    let stored=null;
    try{stored=parseLangParam(localStorage.getItem(LANG_KEY));}catch{}
    return queryLang||stored||detectLangFromTag(navigator.language||"")||parseLangParam(SERVER_LANG)||"en";
  }
  function t(key){
    const dict=I18N_BUNDLE[uiLang]||I18N_BUNDLE["zh-TW"]||{};
    return dict[key]||key;
  }
  function applyLang(next,persist){
    const resolved=parseLangParam(next)||uiLang;
    uiLang=resolved;
    document.documentElement.lang=resolved;
    document.documentElement.setAttribute("data-lang",resolved);
    document.title=t("remoteTitle");
    if(persist){
      try{localStorage.setItem(LANG_KEY,resolved);}catch{}
      try{
        const url=new URL(location.href);
        url.searchParams.set("lang", resolved==="zh-TW"?"zh":resolved);
        history.replaceState(null,"",url.pathname+url.search+url.hash);
      }catch{}
    }
    document.querySelectorAll("[data-i18n]").forEach(el=>{
      const key=el.getAttribute("data-i18n");
      if(key)el.textContent=t(key);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(el=>{
      const key=el.getAttribute("data-i18n-aria");
      if(key)el.setAttribute("aria-label",t(key));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el=>{
      const key=el.getAttribute("data-i18n-ph");
      if(key)el.placeholder=t(key);
    });
    document.querySelectorAll(".lang-switch [data-lang]").forEach(btn=>{
      const on=btn.getAttribute("data-lang")===resolved;
      btn.classList.toggle("active",on);
      btn.setAttribute("aria-pressed",on?"true":"false");
    });
    if(!titleLocked)docTitle.textContent=t("remoteTitle");
    statusText.textContent=t(lastStatusKey);
    updateBookmarkUi();
    if(dockReady)refreshDockUi();
  }
  document.querySelectorAll(".lang-switch [data-lang]").forEach(btn=>{
    btn.addEventListener("click",()=>applyLang(btn.getAttribute("data-lang"),true));
  });
  applyLang(resolveClientLang(),false);
  initDock();

  function pad(n){const v=Number(n);return Number.isFinite(v)&&v>0?String(v).padStart(2,"0"):"--";}
  function plainPage(n){const v=Number(n);return Number.isFinite(v)&&v>0?String(v):"--";}
  function syncPageIndicator(page,tot){
    const totalPages=Number(tot);
    curPage.textContent=pad(page);
    totPage.textContent=totalPages>0?pad(totalPages):"--";
    if(pagerCur)pagerCur.textContent=plainPage(page);
    if(pagerTot)pagerTot.textContent=totalPages>0?plainPage(totalPages):"--";
  }
  function canPageSwipe(){return mode==="browse"&&zoom<=1.02;}
  function cancelPageSwipe(){pageSwipe=null;}
  function beginPageSwipe(ev){
    if(!canPageSwipe()||pointers.size>=2){pageSwipe=null;return;}
    pageSwipe={x:ev.clientX,y:ev.clientY,time:Date.now(),pointerId:ev.pointerId,fromNav:Boolean(ev.target.closest(".nav-hit"))};
  }
  function finishPageSwipe(ev){
    if(!pageSwipe||pageSwipe.pointerId!==ev.pointerId)return false;
    const start=pageSwipe;
    pageSwipe=null;
    if(!canPageSwipe())return false;
    const dx=ev.clientX-start.x,dy=ev.clientY-start.y;
    if(Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.35){
      sendCmd(dx<0?"next":"prev");
      if(start.fromNav)navClickLock=true;
      return true;
    }
    return false;
  }
  function vib(){try{if(navigator.vibrate)navigator.vibrate(12);}catch{}}
  function setStatus(kind,key){
    lastStatusKey=key;
    dot.className="dot"+(kind==="ok"?" ok":kind==="err"?" err":"");
    statusText.textContent=t(key);
  }
  function sendRaw(payload){
    if(!ws||ws.readyState!==1){setStatus("err","remoteReconnect");connect();return false;}
    ws.send(JSON.stringify(payload));
    return true;
  }
  function sendCmd(action,extra){
    vib();
    sendRaw(Object.assign({type:"cmd",action},extra||{}));
  }
  function newId(prefix){return prefix+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
  function currentDrawColor(){return drawTool==="highlighter"?hiColor:penColor;}
  function darkBoard(){return boardTheme==="black";}

  function currentDeckItem(){return deck[currentDeckIndex]||null;}

  function fitFrame(){
    const maxW=Math.max(80,stage.clientWidth-8);
    const maxH=Math.max(80,stage.clientHeight-8);
    let w=maxW,h=w/stageAspect;
    if(h>maxH){h=maxH;w=h*stageAspect;}
    pageFrame.style.width=Math.floor(w)+"px";
    pageFrame.style.height=Math.floor(h)+"px";
    pageFrame.classList.toggle("board-black",darkBoard());
    resizeCanvases();
    applyLocalZoom();
  }
  function layoutStage(){
    fitFrame();
    renderCurrentPage();
  }
  function cancelPageRenders(){
    for(const task of pageRenderTasks){try{task.cancel();}catch{}}
    pageRenderTasks=[];
  }
  function previewPdfPages(){
    const item=currentDeckItem();
    if(spreadOn&&visiblePdfPages.length>1)return visiblePdfPages.slice(0,2);
    if(item&&item.t==="p"&&Number.isInteger(item.i))return [item.i];
    if(visiblePdfPages.length)return [visiblePdfPages[0]];
    return [Math.max(0,currentDeckIndex)];
  }
  function resizeCanvases(){
    const rect=pageFrame.getBoundingClientRect();
    const dpr=Math.min(window.devicePixelRatio||1,2.5);
    const cssW=Math.max(1,pageFrame.clientWidth),cssH=Math.max(1,pageFrame.clientHeight);
    let resized=false;
    [pageCanvas,inkCanvas].forEach(cv=>{
      cv.style.width=cssW+"px";cv.style.height=cssH+"px";
      const pw=Math.max(1,Math.round(cssW*dpr)),ph=Math.max(1,Math.round(cssH*dpr));
      if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;resized=true;}
    });
    if(resized)renderedKey="";
    redrawInk();
  }
  function redrawInk(){
    const ctx=inkCanvas.getContext("2d");
    const dpr=Math.min(window.devicePixelRatio||1,2.5);
    const cssW=inkCanvas.width/dpr,cssH=inkCanvas.height/dpr;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,inkCanvas.width,inkCanvas.height);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    A.paintItems(ctx,items,cssW,cssH,dpr,offscreen,{darkBoard:darkBoard(),liveStroke,liveMask,laser:mode==="laser"?laser:null});
    updateUndoDock();
  }
  function rememberNotes(){if(currentViewKey)pageNotes[currentViewKey]=A.cloneItems(items);}
  function loadNotes(viewKey){
    currentViewKey=viewKey||currentViewKey;
    items=A.cloneItems(pageNotes[currentViewKey]||[]);
    liveStroke=null;liveMask=null;pendingPts=[];drawing=false;
    redrawInk();
  }
  function applyLocalZoom(){
    zoom=Math.max(1,Math.min(4,zoom));
    if(zoom<=1.01){zoom=1;panX=0;panY=0;}
    else{
      const sw=Math.max(1,stage.clientWidth),sh=Math.max(1,stage.clientHeight);
      panX=Math.max(sw*(1-zoom),Math.min(0,panX));
      panY=Math.max(sh*(1-zoom),Math.min(0,panY));
    }
    pageLayer.style.transform="translate("+panX+"px,"+panY+"px) scale("+zoom+")";
    resetZoomBtn.classList.toggle("show",zoom>1.01);
  }
  function stageMidpoint(pts){
    const rect=stage.getBoundingClientRect();
    return {
      x:((pts[0].x+pts[1].x)/2)-rect.left,
      y:((pts[0].y+pts[1].y)/2)-rect.top
    };
  }
  function sendZoom(){
    const rect=pageFrame.getBoundingClientRect();
    const stageRect=stage.getBoundingClientRect();
    const cx=rect.width?((stageRect.left+stageRect.width/2)-rect.left)/rect.width:0.5;
    const cy=rect.height?((stageRect.top+stageRect.height/2)-rect.top)/rect.height:0.5;
    sendRaw({
      type:"zoom",
      scale:zoom,
      panX:Math.round(panX*100)/100,
      panY:Math.round(panY*100)/100,
      cx:Math.max(0,Math.min(1,cx)),
      cy:Math.max(0,Math.min(1,cy)),
      viewKey:currentViewKey
    });
  }
  function resetZoom(sync){
    zoom=1;panX=0;panY=0;applyLocalZoom();
    if(sync!==false)sendZoom();
  }

  async function ensurePdf(){
    if(pdfDoc||!pdfUrl)return pdfDoc;
    if(pdfLoading)return pdfLoading;
    const start=()=>{
      const lib=window.__linkdeckPdfJs;
      if(!lib)return Promise.reject(new Error("pdfjs"));
      pdfLoading=lib.getDocument({
        url:pdfUrl,
        cMapUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",
        cMapPacked:true,
        standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/",
        disableRange:true,disableStream:true
      }).promise.then(doc=>{pdfDoc=doc;return doc;}).catch(err=>{pdfLoading=null;throw err;});
      return pdfLoading;
    };
    if(window.__linkdeckPdfJs)return start();
    await Promise.race([
      new Promise(res=>window.addEventListener("linkdeck-pdfjs",res,{once:true})),
      new Promise((_,rej)=>setTimeout(()=>rej(new Error("pdfjs-timeout")),8000))
    ]);
    return start();
  }
  async function paintPdfPage(doc,pdfIndex,targetCtx,dx,dy,dw,dh){
    const page=await doc.getPage(pdfIndex+1);
    const base=page.getViewport({scale:1});
    const scale=Math.min(dw/Math.max(1,base.width),dh/Math.max(1,base.height));
    const vp=page.getViewport({scale});
    const tile=document.createElement("canvas");
    tile.width=Math.max(1,Math.floor(vp.width));
    tile.height=Math.max(1,Math.floor(vp.height));
    const tileCtx=tile.getContext("2d",{alpha:false});
    tileCtx.fillStyle="#FFFFFF";
    tileCtx.fillRect(0,0,tile.width,tile.height);
    const task=page.render({canvasContext:tileCtx,viewport:vp});
    pageRenderTasks.push(task);
    await task.promise;
    targetCtx.drawImage(tile,dx+(dw-tile.width)/2,dy+(dh-tile.height)/2);
    return base;
  }
  async function renderCurrentPageNow(){
    const item=currentDeckItem();
    const cssW=Math.max(1,pageFrame.clientWidth),cssH=Math.max(1,pageFrame.clientHeight);
    const pages=previewPdfPages();
    const key=[currentViewKey,item&&item.t,item&&(item.id||item.i),item&&item.theme,spreadOn?1:0,pages.join("."),Math.round(cssW),Math.round(cssH)].join(":");
    if(renderedKey===key&&pageCanvas.width>10){redrawInk();return;}
    cancelPageRenders();
    if(item&&item.t==="b"){
      const ctx=pageCanvas.getContext("2d",{alpha:false});
      ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle=item.theme==="black"?"#1A1A18":"#FFFFFF";
      ctx.fillRect(0,0,pageCanvas.width,pageCanvas.height);
      renderedKey=key;
      redrawInk();
      return;
    }
    try{
      const doc=await ensurePdf();
      if(renderPageQueued)return;
      if(!doc||!item){redrawInk();return;}
      let totalW=0,maxH=1;
      for(const idx of pages){
        const page=await doc.getPage(idx+1);
        const base=page.getViewport({scale:1});
        totalW+=base.width;
        maxH=Math.max(maxH,base.height);
      }
      if(renderPageQueued)return;
      const nextAspect=totalW/Math.max(1,maxH);
      if(Number.isFinite(nextAspect)&&nextAspect>0.2&&nextAspect<5&&Math.abs(nextAspect-stageAspect)>0.012){
        stageAspect=nextAspect;
        renderedKey="";
        fitFrame();
      }
      const outW=Math.max(1,pageCanvas.width),outH=Math.max(1,pageCanvas.height);
      pageOffscreen.width=outW;
      pageOffscreen.height=outH;
      const octx=pageOffscreen.getContext("2d",{alpha:false});
      octx.setTransform(1,0,0,1,0,0);
      octx.fillStyle="#FFFFFF";
      octx.fillRect(0,0,outW,outH);
      const slotW=outW/Math.max(1,pages.length);
      for(let i=0;i<pages.length;i++){
        if(renderPageQueued)return;
        await paintPdfPage(doc,pages[i],octx,i*slotW,0,slotW,outH);
      }
      if(renderPageQueued)return;
      const ctx=pageCanvas.getContext("2d",{alpha:false});
      ctx.setTransform(1,0,0,1,0,0);
      ctx.drawImage(pageOffscreen,0,0);
      renderedKey=[currentViewKey,item&&item.t,item&&(item.id||item.i),item&&item.theme,spreadOn?1:0,pages.join("."),Math.round(pageFrame.clientWidth),Math.round(pageFrame.clientHeight)].join(":");
    }catch(err){
      const name=err&&err.name||"";
      if(name!=="RenderingCancelledException")console.error(err);
    }
    redrawInk();
  }
  async function renderCurrentPage(){
    if(renderingPage){renderPageQueued=true;cancelPageRenders();return;}
    renderingPage=true;
    try{
      do{
        renderPageQueued=false;
        await renderCurrentPageNow();
      }while(renderPageQueued);
    }finally{
      renderingPage=false;
    }
  }

  function dockLabel(id){
    if(id==="bookmark"&&bookmarks.includes(currentDeckIndex))return t("remoteBookmarked");
    return t(DOCK_LABEL[id]||id);
  }
  function loadPinned(){
    try{
      const raw=localStorage.getItem(DOCK_KEY);
      if(!raw)return DEFAULT_PINNED.slice();
      const parsed=JSON.parse(raw);
      const list=Array.isArray(parsed)?parsed:(parsed&&Array.isArray(parsed.pinned)?parsed.pinned:null);
      if(!list||!list.length)return DEFAULT_PINNED.slice();
      const seen=new Set(),pinned=[];
      for(const id of list){
        if(DOCK_CATALOG.includes(id)&&!seen.has(id)){seen.add(id);pinned.push(id);}
      }
      return pinned.length?pinned:DEFAULT_PINNED.slice();
    }catch{
      return DEFAULT_PINNED.slice();
    }
  }
  function savePinned(){
    try{localStorage.setItem(DOCK_KEY,JSON.stringify({pinned:pinnedTools}));}catch{}
  }
  function unpinnedTools(){
    return DOCK_CATALOG.filter(id=>!pinnedTools.includes(id));
  }
  function updateDockOverflow(){
    const wrap=$("dockWrap"),scroll=$("dockScroll");
    if(!wrap||!scroll)return;
    const overflowing=scroll.scrollWidth>scroll.clientWidth+2;
    wrap.classList.toggle("is-overflow",overflowing);
    wrap.classList.toggle("at-end",!overflowing||scroll.scrollLeft+scroll.clientWidth>=scroll.scrollWidth-3);
  }
  function updateUndoDock(){
    const empty=!liveStroke&&items.length===0;
    document.querySelectorAll('[data-tool="undo"]').forEach(btn=>btn.classList.toggle("is-empty",empty));
  }
  function updateDockState(){
    document.querySelectorAll("[data-tool]").forEach(btn=>{
      const id=btn.getAttribute("data-tool");
      let on=false;
      if(id==="browse")on=mode==="browse";
      else if(id==="draw")on=mode==="draw"&&drawTool!=="eraser";
      else if(id==="eraser")on=mode==="draw"&&drawTool==="eraser";
      else if(id==="laser")on=mode==="laser";
      else if(id==="annot")on=mode==="annot";
      else if(id==="bookmark")on=bookmarks.includes(currentDeckIndex);
      else if(id==="blackout")on=blackoutOn;
      btn.classList.toggle("active",on);
      if(btn.classList.contains("p-btn")||btn.classList.contains("more-act")){
        const label=btn.querySelector("[data-dock-label]")||btn.querySelector("span");
        if(label&&id)label.textContent=dockLabel(id);
      }
    });
    $("modeMore").classList.toggle("active",moreSheet.classList.contains("open"));
    updateUndoDock();
  }
  function renderDock(){
    const scroll=$("dockScroll");
    if(!scroll)return;
    scroll.innerHTML="";
    scroll.classList.toggle("is-fit",pinnedTools.length<=5);
    for(const id of pinnedTools){
      const btn=document.createElement("button");
      btn.type="button";
      btn.className="p-btn";
      btn.dataset.tool=id;
      btn.setAttribute("aria-label",dockLabel(id));
      btn.innerHTML=DOCK_ICONS[id]+'<span data-dock-label></span>';
      btn.querySelector("[data-dock-label]").textContent=dockLabel(id);
      scroll.appendChild(btn);
    }
    updateDockState();
    updateDockOverflow();
  }
  function renderMoreActions(){
    const box=$("moreActions");
    if(!box)return;
    box.innerHTML="";
    for(const id of unpinnedTools()){
      const btn=document.createElement("button");
      btn.type="button";
      btn.className="more-act";
      btn.dataset.tool=id;
      if(id==="bookmark")btn.id="bookmarkBtn";
      if(id==="blackout")btn.id="blackoutBtn";
      btn.textContent=dockLabel(id);
      box.appendChild(btn);
    }
    updateDockState();
  }
  function renderCustomize(){
    const pinnedBox=$("pinnedEditList"),unpinnedBox=$("unpinnedEditList");
    if(!pinnedBox||!unpinnedBox)return;
    pinnedBox.innerHTML="";
    unpinnedBox.innerHTML="";
    pinnedTools.forEach((id,idx)=>{
      const row=document.createElement("div");
      row.className="dock-edit-row";
      row.innerHTML='<span class="dock-edit-icon">'+DOCK_ICONS[id]+'</span><span class="dock-edit-name"></span><span class="dock-edit-btns"></span>';
      row.querySelector(".dock-edit-name").textContent=dockLabel(id);
      const btns=row.querySelector(".dock-edit-btns");
      const left=document.createElement("button");
      left.type="button";left.className="dock-edit-btn";left.textContent="↑";
      left.setAttribute("aria-label",t("remoteDockMoveLeft"));
      left.disabled=idx===0;
      left.addEventListener("click",()=>movePinned(id,-1));
      const right=document.createElement("button");
      right.type="button";right.className="dock-edit-btn";right.textContent="↓";
      right.setAttribute("aria-label",t("remoteDockMoveRight"));
      right.disabled=idx===pinnedTools.length-1;
      right.addEventListener("click",()=>movePinned(id,1));
      const unpin=document.createElement("button");
      unpin.type="button";unpin.className="dock-edit-btn unpin";unpin.textContent=t("remoteDockUnpin");
      unpin.setAttribute("aria-label",t("remoteDockUnpin"));
      unpin.title=t("remoteDockUnpin");
      unpin.disabled=pinnedTools.length<=1;
      unpin.addEventListener("click",()=>unpinTool(id));
      btns.append(left,right,unpin);
      pinnedBox.appendChild(row);
    });
    for(const id of unpinnedTools()){
      const row=document.createElement("div");
      row.className="dock-edit-row";
      row.innerHTML='<span class="dock-edit-icon">'+DOCK_ICONS[id]+'</span><span class="dock-edit-name"></span><span class="dock-edit-btns"></span>';
      row.querySelector(".dock-edit-name").textContent=dockLabel(id);
      const pin=document.createElement("button");
      pin.type="button";pin.className="dock-edit-btn pin";pin.textContent=t("remoteDockPin");
      pin.setAttribute("aria-label",t("remoteDockPin"));
      pin.title=t("remoteDockPin");
      pin.addEventListener("click",()=>pinTool(id));
      row.querySelector(".dock-edit-btns").appendChild(pin);
      unpinnedBox.appendChild(row);
    }
  }
  function refreshDockUi(){
    renderDock();
    renderMoreActions();
    if(dockEditing)renderCustomize();
    const title=$("moreTitle");
    if(title)title.textContent=dockEditing?t("remoteCustomize"):t("remoteMore");
  }
  function persistDock(){
    savePinned();
    refreshDockUi();
    updateBookmarkUi();
  }
  function movePinned(id,dir){
    const i=pinnedTools.indexOf(id),j=i+dir;
    if(i<0||j<0||j>=pinnedTools.length)return;
    const tmp=pinnedTools[i];pinnedTools[i]=pinnedTools[j];pinnedTools[j]=tmp;
    persistDock();
  }
  function unpinTool(id){
    if(pinnedTools.length<=1)return;
    pinnedTools=pinnedTools.filter(item=>item!==id);
    persistDock();
  }
  function pinTool(id){
    if(!DOCK_CATALOG.includes(id)||pinnedTools.includes(id))return;
    pinnedTools.push(id);
    persistDock();
  }
  function resetDock(){
    pinnedTools=DEFAULT_PINNED.slice();
    persistDock();
  }
  function setDockEditing(on){
    dockEditing=Boolean(on);
    moreSheet.classList.toggle("is-customize",dockEditing);
    $("customizeDockBtn").classList.toggle("active",dockEditing);
    $("moreTitle").textContent=dockEditing?t("remoteCustomize"):t("remoteMore");
    if(dockEditing)renderCustomize();
    else{
      renderMoreActions();
      if(!thumbsBuilt)buildThumbs();
    }
  }
  function initDock(){
    pinnedTools=loadPinned();
    dockReady=true;
    refreshDockUi();
  }
  function setDrawTool(tool){
    drawTool=tool;
    document.querySelectorAll("[data-draw]").forEach(b=>b.classList.toggle("active",b.getAttribute("data-draw")===drawTool));
    $("drawSwatches").classList.toggle("is-eraser",drawTool==="eraser");
    updateDockState();
  }
  function releasePointerCaptureSafe(el,pointerId){
    if(!el||pointerId==null)return;
    try{
      if(!el.hasPointerCapture||el.hasPointerCapture(pointerId))el.releasePointerCapture(pointerId);
    }catch{}
  }
  function releaseStagePointers(){
    const ids=[...pointers.keys()];
    for(const id of ids){
      releasePointerCaptureSafe(stage,id);
      stage.querySelectorAll(".nav-hit").forEach(hit=>releasePointerCaptureSafe(hit,id));
    }
  }
  function resetGestureState(){
    drawing=false;
    liveStroke=null;
    liveMask=null;
    textDrag=null;
    maskDrag=null;
    panDrag=null;
    pinch=null;
    pendingPts=[];
    releaseStagePointers();
    pointers.clear();
    cancelPageSwipe();
  }
  function setMode(next){
    if((mode==="laser"||laser.on)&&next!=="laser"){
      laser.on=false;
      sendRaw({type:"laser",on:false,viewKey:currentViewKey});
      redrawInk();
    }
    resetGestureState();
    mode=next;
    shell.classList.toggle("mode-browse",mode==="browse");
    shell.classList.toggle("show-draw",mode==="draw");
    shell.classList.toggle("show-annot",mode==="annot");
    updateDockState();
    if(next!=="annot")closeComposer(false);
    layoutStage();
    redrawInk();
  }
  function openMore(){
    moreSheet.classList.add("open");
    moreBackdrop.classList.add("open");
    moreSheet.setAttribute("aria-hidden","false");
    $("modeMore").classList.add("active");
    renderMoreActions();
    buildThumbs();
  }
  function closeMore(){
    if(dockEditing)setDockEditing(false);
    moreSheet.classList.remove("open");
    moreBackdrop.classList.remove("open");
    moreSheet.setAttribute("aria-hidden","true");
    $("modeMore").classList.remove("active");
  }
  function runDockTool(id){
    if(id==="browse"){
      closeMore();
      setMode("browse");
      return;
    }
    if(id==="laser"){
      closeMore();
      setMode(mode==="laser"?"browse":"laser");
      return;
    }
    if(id==="annot"){
      closeMore();
      setMode(mode==="annot"?"browse":"annot");
      return;
    }
    if(id==="draw"){
      closeMore();
      if(mode==="draw"&&drawTool!=="eraser"){
        setMode("browse");
        return;
      }
      if(mode==="draw"&&drawTool==="eraser"){
        setDrawTool("pen");
        return;
      }
      if(drawTool==="eraser")setDrawTool("pen");
      setMode("draw");
      return;
    }
    if(id==="eraser"){
      closeMore();
      if(mode==="draw"&&drawTool==="eraser"){
        setMode("browse");
        return;
      }
      setDrawTool("eraser");
      setMode("draw");
      return;
    }
    if(id==="undo"){undo();return;}
    if(id==="clearPage"){
      items=[];rememberNotes();
      sendRaw({type:"draw_clear",viewKey:currentViewKey});
      redrawInk();closeMore();
      return;
    }
    if(id==="bookmark"){
      sendRaw({type:"bookmark_toggle",page:currentDeckIndex});
      return;
    }
    if(id==="whiteboard"){
      sendRaw({type:"board_insert",after:currentDeckIndex,theme:"white",id:newId("b")});
      closeMore();
      return;
    }
    if(id==="blackboard"){
      sendRaw({type:"board_insert",after:currentDeckIndex,theme:"black",id:newId("b")});
      closeMore();
      return;
    }
    if(id==="blackout"){sendCmd("blackout");return;}
    if(id==="downloadNotes"){downloadAnnotatedPdf();closeMore();}
  }

  function pagePoint(ev){
    const rect=pageFrame.getBoundingClientRect();
    const x=rect.width?(ev.clientX-rect.left)/rect.width:0;
    const y=rect.height?(ev.clientY-rect.top)/rect.height:0;
    return {x:Math.max(0,Math.min(1,x)),y:Math.max(0,Math.min(1,y)),inside:x>=0&&x<=1&&y>=0&&y<=1};
  }
  function flushMoves(force){
    if(!liveStroke||!pendingPts.length)return;
    const now=Date.now();
    if(!force&&now-lastFlush<20)return;
    const pts=pendingPts.splice(0,pendingPts.length).map(p=>[p.x,p.y]);
    lastFlush=now;
    sendRaw({type:"draw_move",id:liveStroke.id,pts,viewKey:liveStroke.viewKey||currentViewKey});
  }
  function scheduleFlush(){
    if(flushTimer)return;
    flushTimer=setTimeout(()=>{flushTimer=null;flushMoves(true);},20);
  }
  function sendLaser(pt,on){
    const now=Date.now();
    if(on&&now-lastLaser<24)return;
    lastLaser=now;
    laser={on:Boolean(on),x:pt?pt.x:laser.x,y:pt?pt.y:laser.y};
    sendRaw({type:"laser",on:Boolean(on),x:laser.x,y:laser.y,viewKey:currentViewKey});
    redrawInk();
  }

  function placeComposer(){
    const vv=window.visualViewport;
    const kb=vv?Math.max(0,window.innerHeight-vv.height-vv.offsetTop):0;
    const dock=document.querySelector(".primary");
    const dockH=dock?Math.ceil(dock.getBoundingClientRect().height):0;
    composer.style.bottom=Math.max(12,kb+dockH+8)+"px";
  }
  function openComposer(item,pt){
    editingText=item||{id:newId("t"),x:pt?pt.x:0.12,y:pt?pt.y:0.12,text:"",size:textSize,color:textColor,kind:"text",isNew:!item};
    composerInput.value=editingText.text||"";
    composer.classList.add("open");
    placeComposer();
    setTimeout(()=>{composerInput.focus();composerInput.setSelectionRange(composerInput.value.length,composerInput.value.length);},30);
  }
  function closeComposer(save){
    if(!composer.classList.contains("open"))return;
    if(save&&editingText){
      const text=composerInput.value.trim();
      if(text){
        const payload={kind:"text",id:editingText.id,x:editingText.x,y:editingText.y,text,size:editingText.size||textSize,color:editingText.color||textColor,viewKey:currentViewKey};
        const idx=items.findIndex(it=>it.id===payload.id);
        if(idx>=0)items[idx]=payload;else items.push(payload);
        rememberNotes();
        sendRaw({type:editingText.isNew&&idx<0?"text_add":"text_update",id:payload.id,x:payload.x,y:payload.y,text:payload.text,size:payload.size,color:payload.color,viewKey:currentViewKey});
        redrawInk();
      }else if(editingText.id&&!editingText.isNew){
        items=items.filter(it=>it.id!==editingText.id);
        rememberNotes();
        sendRaw({type:"text_delete",id:editingText.id,viewKey:currentViewKey});
        redrawInk();
      }
    }
    composer.classList.remove("open");
    composerInput.blur();
    editingText=null;
  }

  function onDockPointerDown(){
    releaseStagePointers();
  }
  stage.addEventListener("pointerdown",ev=>{
    if(ev.target.closest(".reset-zoom"))return;
    navClickLock=false;
    const navHit=ev.target.closest(".nav-hit");
    const fromNav=Boolean(navHit);
    try{(fromNav?navHit:stage).setPointerCapture(ev.pointerId);}catch{}
    pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(pointers.size>=2)cancelPageSwipe();
    else beginPageSwipe(ev);
    if(mode==="browse"){
      if(pointers.size>=2){
        const pts=[...pointers.values()];
        const mid=stageMidpoint(pts);
        pinch={
          dist:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),
          zoom,panX,panY,
          anchorX:(mid.x-panX)/Math.max(0.001,zoom),
          anchorY:(mid.y-panY)/Math.max(0.001,zoom)
        };
        panDrag=null;
        cancelPageSwipe();
        return;
      }
      if(fromNav)return;
      if(zoom>1){
        panDrag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,panX,panY};
        cancelPageSwipe();
      }
      return;
    }
    if(fromNav)return;
    cancelPageSwipe();
    const pt=pagePoint(ev);
    if(!pt.inside)return;
    if(mode==="laser"){sendLaser(pt,true);return;}
    if(mode==="draw"){
      drawing=true;
      liveStroke={kind:"stroke",id:newId("s"),tool:drawTool,color:drawTool==="eraser"?"#111111":currentDrawColor(),width:A.toolWidth(drawTool),alpha:A.toolAlpha(drawTool),points:[pt],viewKey:currentViewKey};
      pendingPts=[];
      sendRaw({type:"draw_start",id:liveStroke.id,x:pt.x,y:pt.y,color:liveStroke.color,tool:liveStroke.tool,viewKey:currentViewKey});
      redrawInk();
      return;
    }
    if(mode==="annot"&&annotTool==="mask"){
      const hit=A.hitMask(items,pt.x,pt.y);
      if(hit){
        sendRaw({type:"mask_toggle",id:hit.id,viewKey:currentViewKey});
        hit.revealed=!hit.revealed;rememberNotes();redrawInk();
        return;
      }
      maskDrag={x:pt.x,y:pt.y};
      liveMask={kind:"mask",id:newId("m"),x:pt.x,y:pt.y,w:0.01,h:0.01,revealed:false};
      redrawInk();
      return;
    }
    if(mode==="annot"&&annotTool==="text"){
      const hit=A.hitText(items,pt.x,pt.y,pageFrame.clientWidth,pageFrame.clientHeight);
      if(hit){
        textDrag={id:hit.id,startX:pt.x,startY:pt.y,origX:hit.x,origY:hit.y,moved:false,item:hit,t:Date.now()};
      }else{
        openComposer(null,pt);
      }
    }
  });
  stage.addEventListener("pointermove",ev=>{
    if(pointers.has(ev.pointerId))pointers.set(ev.pointerId,{x:ev.clientX,y:ev.clientY});
    if(pointers.size>=2)cancelPageSwipe();
    if(mode==="browse"){
      if(pinch&&pointers.size>=2){
        const pts=[...pointers.values()];
        const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
        const mid=stageMidpoint(pts);
        zoom=Math.max(1,Math.min(4,pinch.zoom*(dist/Math.max(1,pinch.dist))));
        panX=mid.x-pinch.anchorX*zoom;
        panY=mid.y-pinch.anchorY*zoom;
        applyLocalZoom();sendZoom();
        return;
      }
      if(panDrag&&ev.pointerId===panDrag.id){
        panX=panDrag.panX+(ev.clientX-panDrag.x);
        panY=panDrag.panY+(ev.clientY-panDrag.y);
        applyLocalZoom();sendZoom();
      }
      return;
    }
    const pt=pagePoint(ev);
    if(mode==="laser"&&laser.on){sendLaser(pt,true);return;}
    if(drawing&&liveStroke){
      if(A.SHAPE_TOOLS[liveStroke.tool])liveStroke.points=[liveStroke.points[0],pt];
      else{
        const last=liveStroke.points[liveStroke.points.length-1];
        if(last&&Math.hypot(pt.x-last.x,pt.y-last.y)<0.0015)return;
        liveStroke.points.push(pt);
      }
      pendingPts.push(pt);redrawInk();scheduleFlush();
      return;
    }
    if(maskDrag&&liveMask){
      liveMask.x=Math.min(maskDrag.x,pt.x);liveMask.y=Math.min(maskDrag.y,pt.y);
      liveMask.w=Math.max(0.01,Math.abs(pt.x-maskDrag.x));liveMask.h=Math.max(0.01,Math.abs(pt.y-maskDrag.y));
      redrawInk();
      return;
    }
    if(textDrag){
      const dx=pt.x-textDrag.startX,dy=pt.y-textDrag.startY;
      if(Math.hypot(dx,dy)>0.012)textDrag.moved=true;
      if(textDrag.moved){
        textDrag.item.x=Math.max(0,Math.min(0.92,textDrag.origX+dx));
        textDrag.item.y=Math.max(0,Math.min(0.92,textDrag.origY+dy));
        redrawInk();
      }
    }
  });
  function endPointer(ev){
    if(ev.type==="pointercancel"){
      if(pageSwipe&&pageSwipe.pointerId===ev.pointerId)cancelPageSwipe();
    }else finishPageSwipe(ev);
    pointers.delete(ev.pointerId);
    releasePointerCaptureSafe(stage,ev.pointerId);
    stage.querySelectorAll(".nav-hit").forEach(hit=>releasePointerCaptureSafe(hit,ev.pointerId));
    if(pointers.size<2)pinch=null;
    if(panDrag&&ev.pointerId===panDrag.id)panDrag=null;
    if(mode==="laser"){laser.on=false;sendRaw({type:"laser",on:false,viewKey:currentViewKey});redrawInk();return;}
    if(drawing&&liveStroke){
      const pt=pagePoint(ev);
      if(A.SHAPE_TOOLS[liveStroke.tool])liveStroke.points=[liveStroke.points[0],pt];
      else liveStroke.points.push(pt);
      pendingPts.push(pt);flushMoves(true);
      sendRaw({type:"draw_end",id:liveStroke.id,x:pt.x,y:pt.y,viewKey:currentViewKey});
      items.push(liveStroke);liveStroke=null;drawing=false;pendingPts=[];rememberNotes();redrawInk();
      return;
    }
    if(maskDrag&&liveMask){
      if(liveMask.w>0.03&&liveMask.h>0.03){
        items.push(liveMask);
        sendRaw({type:"mask_add",id:liveMask.id,x:liveMask.x,y:liveMask.y,w:liveMask.w,h:liveMask.h,viewKey:currentViewKey});
        rememberNotes();
      }
      liveMask=null;maskDrag=null;redrawInk();
      return;
    }
    if(textDrag){
      if(textDrag.moved){
        rememberNotes();
        sendRaw({type:"text_move",id:textDrag.id,x:textDrag.item.x,y:textDrag.item.y,viewKey:currentViewKey});
      }else if(Date.now()-textDrag.t<450){
        openComposer(Object.assign({isNew:false},textDrag.item));
      }
      textDrag=null;
    }
  }
  stage.addEventListener("pointerup",endPointer);
  stage.addEventListener("pointercancel",endPointer);
  stage.addEventListener("dblclick",ev=>{
    if(mode!=="annot"||annotTool!=="text")return;
    const pt=pagePoint(ev);
    const hit=A.hitText(items,pt.x,pt.y,pageFrame.clientWidth,pageFrame.clientHeight);
    if(hit)openComposer(Object.assign({isNew:false},hit));
  });

  function onNavHit(action){
    if(navClickLock){navClickLock=false;return;}
    sendCmd(action);
  }
  $("stagePrev").addEventListener("click",()=>onNavHit("prev"));
  $("stageNext").addEventListener("click",()=>onNavHit("next"));
  $("pagerPrev").addEventListener("click",()=>sendCmd("prev"));
  $("pagerNext").addEventListener("click",()=>sendCmd("next"));
  resetZoomBtn.addEventListener("click",()=>resetZoom(true));
  $("dockScroll").addEventListener("pointerdown",onDockPointerDown);
  $("modeMore").addEventListener("pointerdown",onDockPointerDown);
  document.querySelector(".primary").addEventListener("pointerdown",onDockPointerDown);
  window.addEventListener("pointerup",ev=>{
    releasePointerCaptureSafe(stage,ev.pointerId);
    stage.querySelectorAll(".nav-hit").forEach(hit=>releasePointerCaptureSafe(hit,ev.pointerId));
  },true);
  window.addEventListener("pointercancel",ev=>{
    releasePointerCaptureSafe(stage,ev.pointerId);
    stage.querySelectorAll(".nav-hit").forEach(hit=>releasePointerCaptureSafe(hit,ev.pointerId));
  },true);
  $("dockScroll").addEventListener("click",ev=>{
    const btn=ev.target.closest("[data-tool]");
    if(btn)runDockTool(btn.getAttribute("data-tool"));
  });
  $("dockScroll").addEventListener("scroll",updateDockOverflow,{passive:true});
  $("moreActions").addEventListener("click",ev=>{
    const btn=ev.target.closest("[data-tool]");
    if(btn)runDockTool(btn.getAttribute("data-tool"));
  });
  $("modeMore").addEventListener("click",()=>{
    if(moreSheet.classList.contains("open"))closeMore();
    else openMore();
  });
  $("moreClose").addEventListener("click",closeMore);
  $("customizeDockBtn").addEventListener("click",()=>setDockEditing(!dockEditing));
  $("dockResetBtn").addEventListener("click",resetDock);
  $("dockDoneBtn").addEventListener("click",()=>setDockEditing(false));
  moreBackdrop.addEventListener("click",closeMore);

  document.querySelectorAll("[data-draw]").forEach(btn=>{
    btn.addEventListener("click",()=>setDrawTool(btn.getAttribute("data-draw")));
  });
  document.querySelectorAll("[data-annot]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      annotTool=btn.getAttribute("data-annot");
      document.querySelectorAll("[data-annot]").forEach(b=>b.classList.toggle("active",b===btn));
      $("sizeRow").style.display=annotTool==="text"?"flex":"none";
      $("annotSwatches").style.display=annotTool==="text"?"flex":"none";
    });
  });
  document.querySelectorAll("#drawSwatches .swatch").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const color=btn.getAttribute("data-color");
      if(drawTool==="highlighter")hiColor=color;else penColor=color;
      document.querySelectorAll("#drawSwatches .swatch").forEach(b=>b.classList.toggle("active",b.getAttribute("data-color")===(drawTool==="highlighter"?hiColor:penColor)));
    });
  });
  document.querySelectorAll("#annotSwatches .swatch").forEach(btn=>{
    btn.addEventListener("click",()=>{
      textColor=btn.getAttribute("data-color");
      document.querySelectorAll("#annotSwatches .swatch").forEach(b=>b.classList.toggle("active",b===btn));
    });
  });
  document.querySelectorAll("[data-size]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      textSize=btn.getAttribute("data-size");
      document.querySelectorAll("[data-size]").forEach(b=>b.classList.toggle("active",b===btn));
    });
  });
  function undo(){
    vib();
    document.querySelectorAll('[data-tool="undo"]').forEach(btn=>{
      btn.classList.add("is-flash");
      setTimeout(()=>btn.classList.remove("is-flash"),180);
    });
    if(liveStroke){liveStroke=null;drawing=false;pendingPts=[];}
    else items.pop();
    rememberNotes();
    sendRaw({type:"draw_undo",viewKey:currentViewKey});
    redrawInk();
  }
  $("drawUndoBtn").addEventListener("click",undo);
  $("annotUndoBtn").addEventListener("click",undo);
  $("composerSave").addEventListener("click",()=>closeComposer(true));
  $("composerCancel").addEventListener("click",()=>closeComposer(false));
  $("composerDelete").addEventListener("click",()=>{
    if(editingText&&editingText.id){
      items=items.filter(it=>it.id!==editingText.id);
      rememberNotes();
      sendRaw({type:"text_delete",id:editingText.id,viewKey:currentViewKey});
      redrawInk();
    }
    composer.classList.remove("open");editingText=null;
  });
  if(window.visualViewport){
    window.visualViewport.addEventListener("resize",placeComposer);
    window.visualViewport.addEventListener("scroll",placeComposer);
  }

  function updateBookmarkUi(){
    const marked=bookmarks.includes(currentDeckIndex);
    const bookmarkBtn=$("bookmarkBtn");
    if(bookmarkBtn){
      bookmarkBtn.textContent=marked?t("remoteBookmarked"):t("remoteDockBookmark");
      bookmarkBtn.classList.toggle("active",marked);
    }
    $("bookmarkFilterBtn").classList.toggle("active",bookmarkOnly);
    const item=currentDeckItem();
    const isBoard=item&&item.t==="b";
    $("toggleBoardBtn").style.display=isBoard?"":"none";
    $("deleteBoardBtn").style.display=isBoard?"":"none";
    updateDockState();
  }
  $("bookmarkFilterBtn").addEventListener("click",()=>{bookmarkOnly=!bookmarkOnly;buildThumbs();});
  $("toggleBoardBtn").addEventListener("click",()=>{
    const item=currentDeckItem();
    if(item&&item.t==="b")sendRaw({type:"board_theme",id:item.id,theme:item.theme==="black"?"white":"black"});
  });
  $("deleteBoardBtn").addEventListener("click",()=>{
    const item=currentDeckItem();
    if(item&&item.t==="b"){sendRaw({type:"board_delete",id:item.id});closeMore();}
  });

  async function renderThumb(card){
    const idx=Number(card.dataset.page);
    const item=deck[idx];
    const canvas=card.querySelector("canvas");
    if(!canvas||!item)return;
    if(item.t==="b"){
      canvas.width=160;canvas.height=Math.round(160/stageAspect);
      const ctx=canvas.getContext("2d");
      ctx.fillStyle=item.theme==="black"?"#1A1A18":"#FFFFFF";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      return;
    }
    if(canvas.dataset.busy==="1")return;
    canvas.dataset.busy="1";
    try{
      const doc=await ensurePdf();
      if(!doc)return;
      const page=await doc.getPage(item.i+1);
      const base=page.getViewport({scale:1});
      const vp=page.getViewport({scale:160/base.width});
      canvas.width=Math.floor(vp.width);canvas.height=Math.floor(vp.height);
      await page.render({canvasContext:canvas.getContext("2d",{alpha:false}),viewport:vp}).promise;
    }catch{}
    finally{canvas.dataset.busy="0";}
  }
  function buildThumbs(){
    thumbGrid.innerHTML="";
    if(thumbObserver)thumbObserver.disconnect();
    thumbObserver=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(entry.isIntersecting){renderThumb(entry.target);thumbObserver.unobserve(entry.target);}
      }
    },{root:thumbGrid,rootMargin:"160px 0px"});
    deck.forEach((item,idx)=>{
      if(bookmarkOnly&&!bookmarks.includes(idx))return;
      const btn=document.createElement("button");
      btn.type="button";
      btn.className="thumb-card"+(idx===currentDeckIndex?" active":"")+(bookmarks.includes(idx)?" bookmarked":"");
      btn.dataset.page=String(idx);
      const label=item.t==="b"?t("remoteBoardPage"):String(idx+1);
      btn.innerHTML='<div class="thumb-box" style="aspect-ratio:'+stageAspect.toFixed(4)+'"><canvas></canvas></div><div class="thumb-label">'+label+"</div>";
      btn.addEventListener("click",()=>{sendCmd("goto",{page:idx+1});closeMore();});
      thumbGrid.appendChild(btn);
      thumbObserver.observe(btn);
    });
    thumbsBuilt=true;
    updateBookmarkUi();
  }

  function applyDeck(nextDeck,nextBookmarks,gotoPage){
    if(Array.isArray(nextDeck)&&nextDeck.length)deck=nextDeck;
    if(Array.isArray(nextBookmarks))bookmarks=nextBookmarks;
    total=deck.length||total;
    if(pagerCur&&pagerCur.textContent!=="--")syncPageIndicator(currentDeckIndex+1,total);
    else{
      totPage.textContent=total>0?pad(total):"--";
      if(pagerTot)pagerTot.textContent=total>0?plainPage(total):"--";
    }
    if(thumbsBuilt&&moreSheet.classList.contains("open"))buildThumbs();
    updateBookmarkUi();
    if(gotoPage)sendCmd("goto",{page:gotoPage});
  }

  function applyRemote(d){
    const viewKey=d.viewKey||currentViewKey;
    if(d.type==="draw_sync"){
      pageNotes[viewKey]=A.normalizeItems(d);
      if(viewKey===currentViewKey)loadNotes(viewKey);
      return;
    }
    if(d.type==="draw_clear"){
      pageNotes[viewKey]=[];
      if(viewKey===currentViewKey){items=[];liveStroke=null;redrawInk();}
      return;
    }
    if(d.type==="draw_undo"){
      const bucket=pageNotes[viewKey]||[];
      bucket.pop();pageNotes[viewKey]=bucket;
      if(viewKey===currentViewKey){items=A.cloneItems(bucket);liveStroke=null;redrawInk();}
      return;
    }
    if(d.type==="draw_start"){
      liveStroke={kind:"stroke",id:d.id,tool:d.tool||"pen",color:d.color||"#E03A2B",width:d.width,alpha:d.alpha,viewKey,points:[{x:d.x,y:d.y}]};
      if(viewKey===currentViewKey)redrawInk();
      return;
    }
    if(d.type==="draw_move"&&liveStroke&&liveStroke.id===d.id&&Array.isArray(d.pts)){
      if(A.SHAPE_TOOLS[liveStroke.tool]){
        const last=d.pts[d.pts.length-1];
        liveStroke.points=[liveStroke.points[0],{x:last[0],y:last[1]}];
      }else for(const pt of d.pts)liveStroke.points.push({x:pt[0],y:pt[1]});
      if((liveStroke.viewKey||currentViewKey)===currentViewKey)redrawInk();
      return;
    }
    if(d.type==="draw_end"&&liveStroke&&liveStroke.id===d.id){
      if(Number.isFinite(d.x)&&Number.isFinite(d.y)){
        if(A.SHAPE_TOOLS[liveStroke.tool])liveStroke.points=[liveStroke.points[0],{x:d.x,y:d.y}];
        else liveStroke.points.push({x:d.x,y:d.y});
      }
      const key=liveStroke.viewKey||viewKey;
      const bucket=pageNotes[key]||[];
      bucket.push(liveStroke);pageNotes[key]=bucket;
      if(key===currentViewKey)items=A.cloneItems(bucket);
      liveStroke=null;redrawInk();
      return;
    }
    if(d.type==="text_add"||d.type==="text_update"){
      const bucket=pageNotes[viewKey]||[];
      const idx=bucket.findIndex(it=>it.id===d.item.id);
      if(idx>=0)bucket[idx]=d.item;else bucket.push(d.item);
      pageNotes[viewKey]=bucket;
      if(viewKey===currentViewKey){items=A.cloneItems(bucket);redrawInk();}
      return;
    }
    if(d.type==="text_move"){
      const bucket=pageNotes[viewKey]||[];
      const item=bucket.find(it=>it.id===d.id);
      if(item){item.x=d.x;item.y=d.y;}
      pageNotes[viewKey]=bucket;
      if(viewKey===currentViewKey){items=A.cloneItems(bucket);redrawInk();}
      return;
    }
    if(d.type==="text_delete"||d.type==="mask_delete"){
      pageNotes[viewKey]=(pageNotes[viewKey]||[]).filter(it=>it.id!==d.id);
      if(viewKey===currentViewKey){items=A.cloneItems(pageNotes[viewKey]);redrawInk();}
      return;
    }
    if(d.type==="mask_add"){
      const bucket=pageNotes[viewKey]||[];
      bucket.push(d.item);pageNotes[viewKey]=bucket;
      if(viewKey===currentViewKey){items=A.cloneItems(bucket);redrawInk();}
      return;
    }
    if(d.type==="mask_toggle"){
      const bucket=pageNotes[viewKey]||[];
      const item=bucket.find(it=>it.id===d.id);
      if(item)item.revealed=typeof d.revealed==="boolean"?d.revealed:!item.revealed;
      pageNotes[viewKey]=bucket;
      if(viewKey===currentViewKey){items=A.cloneItems(bucket);redrawInk();}
    }
  }

  let toastTimer=null,pdfSaveUrl="",pdfSaveBlob=null,pdfSaveName="",pdfSaveTimer=null,notesWait=null,pdfExporting=false;
  const toastEl=$("toast"),pdfSaveBar=$("pdfSaveBar"),pdfSaveBtn=$("pdfSaveBtn"),pdfSaveClose=$("pdfSaveClose");
  function showToast(msg){
    if(!toastEl)return;
    toastEl.textContent=msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastEl.classList.remove("show"),2200);
  }
  function hidePdfSaveBar(){
    if(pdfSaveBar){pdfSaveBar.classList.remove("show");pdfSaveBar.hidden=true;}
    if(pdfSaveUrl){try{URL.revokeObjectURL(pdfSaveUrl);}catch{}pdfSaveUrl="";}
    pdfSaveBlob=null;pdfSaveName="";
    clearTimeout(pdfSaveTimer);pdfSaveTimer=null;
  }
  function showPdfSaveBar(blob,filename){
    hidePdfSaveBar();
    pdfSaveBlob=blob;
    pdfSaveName=filename;
    pdfSaveUrl=URL.createObjectURL(blob);
    if(pdfSaveBar){pdfSaveBar.hidden=false;pdfSaveBar.classList.add("show");}
    pdfSaveTimer=setTimeout(hidePdfSaveBar,120000);
  }
  function triggerAnchorDownload(url,filename){
    const a=document.createElement("a");
    a.href=url;
    a.download=filename;
    a.rel="noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  async function openOrSharePdf(){
    if(!pdfSaveBlob||!pdfSaveUrl)return;
    const file=new File([pdfSaveBlob],pdfSaveName||"slides-notes.pdf",{type:"application/pdf"});
    try{
      if(navigator.canShare&&navigator.canShare({files:[file]})){
        await navigator.share({files:[file],title:pdfSaveName});
        return;
      }
    }catch(err){
      if(err&&err.name==="AbortError")return;
    }
    const opened=window.open(pdfSaveUrl,"_blank");
    if(!opened)triggerAnchorDownload(pdfSaveUrl,pdfSaveName);
  }
  if(pdfSaveBtn)pdfSaveBtn.addEventListener("click",()=>{openOrSharePdf();});
  if(pdfSaveClose)pdfSaveClose.addEventListener("click",hidePdfSaveBar);

  function applyNotesAll(notes){
    if(!notes||typeof notes!=="object")return;
    rememberNotes();
    for(const [viewKey,list] of Object.entries(notes)){
      pageNotes[viewKey]=A.normalizeItems({items:list});
    }
    if(!drawing)loadNotes(currentViewKey);
    else items=A.cloneItems(pageNotes[currentViewKey]||[]);
    if(notesWait){notesWait();notesWait=null;}
  }
  function requestAllNotes(){
    return new Promise(resolve=>{
      let done=false;
      const finish=()=>{if(done)return;done=true;notesWait=null;resolve();};
      notesWait=finish;
      if(!sendRaw({type:"notes_req"})){finish();return;}
      setTimeout(finish,900);
    });
  }
  function notesHaveInk(){
    rememberNotes();
    const hasNotes=Object.values(pageNotes).some(list=>Array.isArray(list)&&list.some(it=>it&&it.kind!=="mask"));
    const hasBoards=(deck||[]).some(item=>item&&item.t==="b");
    return hasNotes||hasBoards;
  }
  async function loadPdfLib(){
    if(window.PDFLib&&window.PDFLib.PDFDocument)return window.PDFLib;
    await new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
      script.onload=resolve;
      script.onerror=()=>reject(new Error("pdf-lib"));
      document.head.appendChild(script);
    });
    if(!window.PDFLib||!window.PDFLib.PDFDocument)throw new Error("pdf-lib");
    return window.PDFLib;
  }
  function renderNotesCanvas(list,aspect,darkBoard){
    const cssW=1800;
    const cssH=Math.max(1,Math.round(cssW/Math.max(0.2,aspect||1)));
    const dpr=2;
    const canvas=document.createElement("canvas");
    canvas.width=Math.round(cssW*dpr);
    canvas.height=Math.round(cssH*dpr);
    const ctx=canvas.getContext("2d");
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(A&&A.paintItems)A.paintItems(ctx,list||[],cssW,cssH,dpr,offscreen,{darkBoard:Boolean(darkBoard),skipMasks:true});
    return canvas;
  }
  function canvasToPngBytes(canvas){
    return new Promise((resolve,reject)=>{
      canvas.toBlob(async blob=>{
        if(!blob)return reject(new Error("png"));
        resolve(new Uint8Array(await blob.arrayBuffer()));
      },"image/png");
    });
  }
  function cropCanvas(src,sx,sy,sw,sh){
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(sw));
    canvas.height=Math.max(1,Math.round(sh));
    canvas.getContext("2d").drawImage(src,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
    return canvas;
  }
  function exportDeck(){
    if(Array.isArray(deck)&&deck.length)return deck;
    return A.defaultDeck(pdfCount||0);
  }
  function exportIndexForPdf(items,pdfIndex){
    return items.findIndex(item=>item.t==="p"&&item.i===pdfIndex);
  }
  function noteRecordPages(viewKey,items,count){
    const [mode,raw]=String(viewKey||"").split(":");
    if(mode==="board"){
      const idx=items.findIndex(item=>item.t==="b"&&item.id===raw);
      return idx>=0?[idx]:[];
    }
    const page=Math.max(0,Number(raw)||0);
    const lastPdf=Math.max(0,count-1);
    if(mode!=="spread"){
      const idx=exportIndexForPdf(items,Math.min(lastPdf,page));
      return idx>=0?[idx]:[];
    }
    const left=exportIndexForPdf(items,page);
    let rightPdf=page;
    if(!(page===0)&&!(page===lastPdf&&count%2===0))rightPdf=Math.min(lastPdf,page+1);
    const right=exportIndexForPdf(items,rightPdf);
    if(left<0)return [];
    if(right<0||right===left)return [left];
    return [left,right];
  }
  async function stampCanvasOnPage(pdfDoc,PDFLib,pageIndex,canvas){
    const page=pdfDoc.getPage(pageIndex);
    if(!page)return;
    const png=await pdfDoc.embedPng(await canvasToPngBytes(canvas));
    const size=page.getSize();
    page.drawImage(png,{x:0,y:0,width:size.width,height:size.height});
  }
  function filenameBase(){
    const title=(docTitle&&docTitle.textContent)||"slides";
    return String(title).replace(/\.pdf$/i,"").replace(/[\\/:*?"<>|]+/g,"_").slice(0,80)||"slides";
  }
  async function downloadAnnotatedPdf(){
    if(pdfExporting)return;
    pdfExporting=true;
    showToast(t("remoteDownloadNotesBusy"));
    try{
      rememberNotes();
      await requestAllNotes();
      rememberNotes();
      if(!pdfUrl)throw new Error("pdf");
      const base=filenameBase();
      if(!notesHaveInk()){
        const res=await fetch(pdfUrl);
        if(!res.ok)throw new Error("pdf");
        const blob=await res.blob();
        const name=base+".pdf";
        showPdfSaveBar(blob,name);
        triggerAnchorDownload(pdfSaveUrl,name);
        showToast(t("remoteDownloadNotesOrig"));
        sendCmd("download_notes");
        return;
      }
      const PDFLib=await loadPdfLib();
      const src=await fetch(pdfUrl);
      if(!src.ok)throw new Error("pdf");
      const srcDoc=await PDFLib.PDFDocument.load(await src.arrayBuffer());
      const pdfDocOut=await PDFLib.PDFDocument.create();
      const srcPages=srcDoc.getPages();
      const itemsDeck=exportDeck();
      const pageAspect=stageAspect>0?stageAspect:16/9;
      const sample=srcPages[0]?srcPages[0].getSize():{width:960,height:540};
      for(const item of itemsDeck){
        if(item.t==="b"){
          const page=pdfDocOut.addPage([sample.width,sample.height]);
          if(item.theme==="black")page.drawRectangle({x:0,y:0,width:sample.width,height:sample.height,color:PDFLib.rgb(0.102,0.102,0.094)});
          else page.drawRectangle({x:0,y:0,width:sample.width,height:sample.height,color:PDFLib.rgb(1,1,1)});
        }else{
          const [copied]=await pdfDocOut.copyPages(srcDoc,[item.i]);
          pdfDocOut.addPage(copied);
        }
      }
      const pdfPages=srcPages.length||pdfCount||0;
      for(const [viewKey,list] of Object.entries(pageNotes)){
        const exportable=(list||[]).filter(it=>it&&it.kind!=="mask");
        if(!exportable.length)continue;
        const pages=noteRecordPages(viewKey,itemsDeck,pdfPages).filter(idx=>idx>=0&&idx<pdfDocOut.getPageCount());
        if(!pages.length)continue;
        const spread=viewKey.startsWith("spread:")&&pages.length>1;
        const darkBoard=viewKey.startsWith("board:")&&itemsDeck[pages[0]]&&itemsDeck[pages[0]].theme==="black";
        const canvas=renderNotesCanvas(exportable,spread?pageAspect*2:pageAspect,darkBoard);
        if(!spread){
          await stampCanvasOnPage(pdfDocOut,PDFLib,pages[0],canvas);
        }else{
          const half=canvas.width/2;
          await stampCanvasOnPage(pdfDocOut,PDFLib,pages[0],cropCanvas(canvas,0,0,half,canvas.height));
          await stampCanvasOnPage(pdfDocOut,PDFLib,pages[1],cropCanvas(canvas,half,0,canvas.width-half,canvas.height));
        }
      }
      const bytes=await pdfDocOut.save();
      const blob=new Blob([bytes],{type:"application/pdf"});
      const name=base+"-notes.pdf";
      showPdfSaveBar(blob,name);
      triggerAnchorDownload(pdfSaveUrl,name);
      showToast(t("remoteDownloadNotesReady"));
      sendCmd("download_notes");
    }catch(err){
      console.error("annotated pdf export failed",err);
      showToast(t("remoteDownloadNotesFail"));
      sendCmd("download_notes");
    }finally{
      pdfExporting=false;
    }
  }

  function applyState(d){
    if(d.title){titleLocked=true;docTitle.textContent=d.title;}
    if(d.pdfUrl)pdfUrl=d.pdfUrl;
    if(Number(d.pdfCount)>0)pdfCount=Number(d.pdfCount);
    if(Array.isArray(d.deck)&&d.deck.length)deck=d.deck;
    else if(!deck.length&&pdfCount)deck=A.defaultDeck(pdfCount);
    if(Array.isArray(d.bookmarks))bookmarks=d.bookmarks;
    const page=Number(d.page)||1;
    currentDeckIndex=Math.max(0,page-1);
    const viewKey=typeof d.viewKey==="string"&&d.viewKey?d.viewKey:A.viewKeyForDeck(deck,currentDeckIndex,d.spread);
    spreadOn=Boolean(d.spread);
    visiblePdfPages=Array.isArray(d.pages)?d.pages.map(n=>Number(n)).filter(n=>Number.isInteger(n)&&n>=0):[];
    boardTheme=d.boardTheme||((currentDeckItem()&&currentDeckItem().t==="b")?currentDeckItem().theme:"");
    if(currentViewKey!==viewKey){rememberNotes();loadNotes(viewKey);renderedKey="";}
    else currentViewKey=viewKey;
    total=Number(d.total)||deck.length||0;
    syncPageIndicator(page,total);
    const aspect=Number(d.aspect);
    if(!pdfDoc&&Number.isFinite(aspect)&&aspect>0.2&&aspect<5)stageAspect=aspect;
    blackoutOn=Boolean(d.blackout);
    const blackoutBtn=$("blackoutBtn");
    if(blackoutBtn)blackoutBtn.classList.toggle("active",blackoutOn);
    updateDockState();
    setStatus("ok",d.blackout?"remoteBlackoutOn":"remoteSynced");
    layoutStage();
    updateBookmarkUi();
    if(thumbsBuilt&&moreSheet.classList.contains("open"))buildThumbs();
  }

  function connect(){
    clearTimeout(reconnTimer);
    if(ws&&ws.readyState<=1)return;
    const proto=location.protocol==="https:"?"wss:":"ws:";
    ws=new WebSocket(proto+"//"+location.host+"/_remote/ws?room="+encodeURIComponent(ROOM)+"&role=ctrl");
    setStatus("warn","remoteConnecting");
    ws.addEventListener("open",()=>{
      setStatus(hostCount>0?"ok":"warn",hostCount>0?"remoteSynced":"remoteWaitingHost");
      clearInterval(pingTimer);
      pingTimer=setInterval(()=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"ping"}));},25000);
    });
    ws.addEventListener("message",ev=>{
      let d;try{d=JSON.parse(ev.data);}catch{return;}
      if(d.type==="state")applyState(d);
      else if(d.type==="peers"){
        hostCount=Number(d.hosts)||0;
        if(hostCount>0)setStatus("ok","remoteSynced");
        else setStatus("warn","remoteHostGone");
      }else if(d.type==="deck_sync"){
        applyDeck(d.deck,d.bookmarks,d.goto);
      }else if(d.type==="bookmark_sync"){
        bookmarks=d.bookmarks||[];
        updateBookmarkUi();
        if(thumbsBuilt&&moreSheet.classList.contains("open"))buildThumbs();
      }else if(d.type==="notes_all"){
        applyNotesAll(d.notes);
      }else if(d.type==="zoom"&&mode!=="browse"){
        zoom=Number(d.scale)||1;
        if(Number.isFinite(Number(d.panX)))panX=Number(d.panX);
        if(Number.isFinite(Number(d.panY)))panY=Number(d.panY);
        applyLocalZoom();
      }else if(String(d.type||"").indexOf("draw_")===0||String(d.type||"").indexOf("text_")===0||String(d.type||"").indexOf("mask_")===0){
        applyRemote(d);
      }
    });
    ws.addEventListener("close",()=>{
      clearInterval(pingTimer);
      setStatus("err","remoteReconnect");
      reconnTimer=setTimeout(connect,2000);
    });
    ws.addEventListener("error",()=>{try{ws.close();}catch{}});
  }

  window.addEventListener("resize",()=>{layoutStage();updateDockOverflow();});
  async function keepAwake(){try{if(navigator.wakeLock)await navigator.wakeLock.request("screen");}catch{}}
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){keepAwake();if(!ws||ws.readyState>1)connect();layoutStage();}});
  keepAwake();
  connect();
  layoutStage();
})();
</script>
</body>
</html>`;
}
