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
  const safeRoom = escapeHtml(roomId);
  const i18nBundle = getViewerI18nBundle();
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#F7F6F2">
<title>${escapeHtml(t.remoteTitle)}</title>
<script>${viewerLangBootScript(lang)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Noto+Sans+KR:wght@400;500;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">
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
  height:100dvh;display:flex;flex-direction:column;gap:14px;
  padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));
  max-width:440px;margin:0 auto;
}
.top{
  background:var(--surface);border:1px solid var(--line);border-radius:2px;
  padding:14px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-shrink:0;
}
.status-wrap{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.dot{width:7px;height:7px;border-radius:999px;background:var(--yellow);flex-shrink:0}
.dot.ok{background:var(--cobalt)}
.dot.err{background:var(--vermilion)}
.meta{min-width:0}
.kicker{font-family:var(--mono);font-size:10px;letter-spacing:.16em;color:var(--muted);text-transform:uppercase}
.title{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.sub{font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:3px;letter-spacing:.04em}
.top-side{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0}
.page-pill{
  font-family:var(--mono);font-size:18px;font-weight:500;letter-spacing:.08em;
  color:var(--ink);flex-shrink:0;white-space:nowrap;
}
.page-pill .tot{font-size:12px;color:var(--muted);font-weight:400}
.lang-switch{
  display:inline-flex;align-items:center;gap:0;padding:2px 3px;
  border-radius:2px;background:var(--surface);border:1px solid var(--line);
}
.lang-switch button{
  appearance:none;border:none;background:transparent;color:var(--muted);
  font-family:var(--mono);font-size:10px;font-weight:500;letter-spacing:.08em;
  line-height:1;padding:5px 6px;cursor:pointer;
}
.lang-switch button:hover{color:var(--ink)}
.lang-switch button.active{color:var(--cobalt);font-weight:700;text-decoration:underline;text-underline-offset:3px}
.lang-sep{color:var(--muted);opacity:.45;font-family:var(--mono);font-size:10px;padding:0 1px}

.main-pad{flex:1;display:flex;flex-direction:column;gap:10px;min-height:0}
.btn{
  border:1px solid var(--line);border-radius:2px;font:inherit;color:var(--ink);cursor:pointer;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;
  background:var(--surface);
  transition:transform .08s ease,background-color .12s ease,border-color .12s ease,color .12s ease;
}
.btn:active{transform:scale(.985)}
.btn:disabled{opacity:.38;transform:none}
.btn-next{
  flex:1.7;background:var(--ink);border-color:var(--ink);color:#FFFFFF;
}
.btn-next:active{background:#000}
.btn-prev{flex:1}
.btn-prev:active{background:var(--paper)}
.btn-big-label{font-size:26px;font-weight:650;letter-spacing:.08em}
.btn-big-sub{font-family:var(--mono);font-size:11px;letter-spacing:.18em;opacity:.72}
.btn svg{width:28px;height:28px}

.quick-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;flex-shrink:0}
.q-btn{
  height:58px;border-radius:2px;border:1px solid var(--line);background:var(--surface);
  color:var(--ink);font:inherit;font-size:11px;font-weight:600;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;
}
.q-btn:active{background:var(--paper)}
.q-btn.active{background:var(--ink);border-color:var(--ink);color:#FFFFFF}
.q-btn.active-yellow{background:var(--yellow);border-color:var(--yellow);color:var(--ink)}
.q-btn svg{width:16px;height:16px}

.jump-row{
  display:none;gap:8px;background:var(--surface);border:1px solid var(--line);
  border-radius:2px;padding:8px;flex-shrink:0;
}
.jump-row.open{display:flex}
.jump-input{
  flex:1;height:42px;border-radius:2px;border:1px solid var(--line);background:var(--surface);
  color:var(--ink);font-family:var(--mono);font-size:16px;text-align:center;padding:0 10px;
}
.jump-input:focus{outline:none;border-color:var(--cobalt);box-shadow:0 0 0 3px rgba(30,64,255,.12)}
.jump-go{
  height:42px;padding:0 16px;border-radius:2px;border:none;background:var(--ink);
  color:#FFF;font:inherit;font-size:13px;font-weight:600;cursor:pointer;
}

.draw-ui{display:none;flex:1;flex-direction:column;gap:10px;min-height:0}
.shell.drawing .main-pad,
.shell.drawing .jump-row,
.shell.drawing .quick-grid{display:none}
.shell.drawing .draw-ui{display:flex}
.pad-wrap{
  flex:1;min-height:0;display:grid;place-items:center;
  background:var(--surface);border:1px solid var(--line);border-radius:2px;padding:8px;
}
.pad-stage{
  position:relative;width:100%;max-height:100%;
  background:#FFFFFF;border:1px solid var(--line);
  touch-action:none;
}
.pad-stage canvas{
  display:block;width:100%;height:100%;
  touch-action:none;cursor:crosshair;
}
.tool-row,.swatch-row,.draw-actions,.draw-nav{
  display:flex;gap:8px;flex-shrink:0;
}
.tool-btn,.draw-act,.nav-mini{
  flex:1;height:42px;border-radius:2px;border:1px solid var(--line);background:var(--surface);
  color:var(--ink);font:inherit;font-size:12px;font-weight:600;cursor:pointer;
}
.tool-btn.active,.draw-act.active{background:var(--ink);border-color:var(--ink);color:#FFFFFF}
.swatch-row{justify-content:space-between;align-items:center;padding:2px 2px}
.swatch-row.is-eraser{opacity:.38;pointer-events:none}
.swatch{
  width:34px;height:34px;border-radius:999px;border:1px solid var(--line);
  background:var(--swatch);padding:0;cursor:pointer;flex:0 0 auto;
}
.swatch.active{box-shadow:0 0 0 2px #FFFFFF,0 0 0 3px var(--ink)}
.draw-nav .nav-mini{height:46px;font-size:13px}
@media (orientation:landscape) and (max-height:520px){
  .shell{max-width:none;gap:8px;padding:8px 10px}
  .shell.drawing{
    display:grid;
    grid-template-columns:minmax(0,1fr) minmax(220px,34vw);
    grid-template-rows:auto minmax(0,1fr);
    gap:8px;
  }
  .shell.drawing .top{grid-column:1 / -1;padding:8px 10px}
  .shell.drawing .kicker,.shell.drawing .sub{display:none}
  .shell.drawing .draw-ui{
    grid-column:1 / -1;
    display:grid;
    grid-template-columns:minmax(0,1fr) minmax(220px,34vw);
    grid-template-rows:auto auto auto auto;
    gap:8px;
    min-height:0;
  }
  .shell.drawing .pad-wrap{grid-row:1 / -1;padding:6px}
  .tool-btn,.draw-act,.nav-mini,.draw-nav .nav-mini{height:34px;font-size:11px}
  .swatch{width:28px;height:28px}
}
</style>
</head>
<body>
<main class="shell" id="shell">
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
        <button type="button" data-lang="zh-TW" aria-pressed="${lang === "zh-TW" ? "true" : "false"}">繁</button>
        <span class="lang-sep" aria-hidden="true">·</span>
        <button type="button" data-lang="en" aria-pressed="${lang === "en" ? "true" : "false"}">EN</button>
        <span class="lang-sep" aria-hidden="true">·</span>
        <button type="button" data-lang="ko" aria-pressed="${lang === "ko" ? "true" : "false"}">한</button>
      </div>
    </div>
  </header>

  <section class="main-pad">
    <button id="nextBtn" type="button" class="btn btn-next" data-i18n-aria="fbNext" aria-label="${escapeHtml(t.fbNext)}">
      <span class="btn-big-label" data-i18n="remoteNext">${escapeHtml(t.remoteNext)}</span>
      <span class="btn-big-sub" data-i18n="remoteNextSub">${escapeHtml(t.remoteNextSub)}</span>
    </button>
    <button id="prevBtn" type="button" class="btn btn-prev" data-i18n-aria="fbPrev" aria-label="${escapeHtml(t.fbPrev)}">
      <span class="btn-big-label" data-i18n="remotePrev">${escapeHtml(t.remotePrev)}</span>
      <span class="btn-big-sub" data-i18n="remotePrevSub">${escapeHtml(t.remotePrevSub)}</span>
    </button>
  </section>

  <form id="jumpRow" class="jump-row">
    <input id="jumpInput" class="jump-input" type="number" inputmode="numeric" min="1" data-i18n-ph="remoteJumpPh" placeholder="${escapeHtml(t.remoteJumpPh)}">
    <button type="submit" class="jump-go" data-i18n="remoteJumpGo">${escapeHtml(t.remoteJumpGo)}</button>
  </form>

  <nav class="quick-grid" data-i18n-aria="remoteQuick" aria-label="${escapeHtml(t.remoteQuick)}">
    <button id="jumpToggleBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h10M4 17h16"/></svg>
      <span data-i18n="remoteJump">${escapeHtml(t.remoteJump)}</span>
    </button>
    <button id="drawToggleBtn" type="button" class="q-btn" data-i18n-aria="remoteDraw" aria-label="${escapeHtml(t.remoteDraw)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>
      <span data-i18n="remoteDraw">${escapeHtml(t.remoteDraw)}</span>
    </button>
    <button id="blackoutBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="12" rx="1"/><path d="M8 21h8"/></svg>
      <span data-i18n="remoteBlackout">${escapeHtml(t.remoteBlackout)}</span>
    </button>
    <button id="firstBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg>
      <span data-i18n="remoteFirst">${escapeHtml(t.remoteFirst)}</span>
    </button>
    <button id="lastBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>
      <span data-i18n="remoteLast">${escapeHtml(t.remoteLast)}</span>
    </button>
  </nav>

  <section id="drawUi" class="draw-ui" data-i18n-aria="remoteDrawPad" aria-label="${escapeHtml(t.remoteDrawPad)}">
    <div class="pad-wrap">
      <div id="padStage" class="pad-stage">
        <canvas id="padCanvas" data-i18n-aria="remoteDrawPad" aria-label="${escapeHtml(t.remoteDrawPad)}"></canvas>
      </div>
    </div>
    <div class="tool-row" role="group" data-i18n-aria="remoteDrawTools" aria-label="${escapeHtml(t.remoteDrawTools)}">
      <button id="penToolBtn" type="button" class="tool-btn active" data-tool="pen" data-i18n="remotePen">${escapeHtml(t.remotePen)}</button>
      <button id="hiToolBtn" type="button" class="tool-btn" data-tool="highlighter" data-i18n="remoteHighlighter">${escapeHtml(t.remoteHighlighter)}</button>
      <button id="eraserToolBtn" type="button" class="tool-btn" data-tool="eraser" data-i18n="remoteEraser">${escapeHtml(t.remoteEraser)}</button>
    </div>
    <div id="swatchRow" class="swatch-row" role="group" data-i18n-aria="remoteDrawColors" aria-label="${escapeHtml(t.remoteDrawColors)}">
      <button type="button" class="swatch active" data-color="#E03A2B" style="--swatch:#E03A2B" data-i18n-aria="remoteColorVermilion" aria-label="${escapeHtml(t.remoteColorVermilion)}"></button>
      <button type="button" class="swatch" data-color="#1E40FF" style="--swatch:#1E40FF" data-i18n-aria="remoteColorCobalt" aria-label="${escapeHtml(t.remoteColorCobalt)}"></button>
      <button type="button" class="swatch" data-color="#F5C419" style="--swatch:#F5C419" data-i18n-aria="remoteColorYellow" aria-label="${escapeHtml(t.remoteColorYellow)}"></button>
      <button type="button" class="swatch" data-color="#16A34A" style="--swatch:#16A34A" data-i18n-aria="remoteColorGreen" aria-label="${escapeHtml(t.remoteColorGreen)}"></button>
      <button type="button" class="swatch" data-color="#111111" style="--swatch:#111111" data-i18n-aria="remoteColorInk" aria-label="${escapeHtml(t.remoteColorInk)}"></button>
    </div>
    <div class="draw-actions">
      <button id="undoBtn" type="button" class="draw-act" data-i18n="remoteUndo">${escapeHtml(t.remoteUndo)}</button>
      <button id="clearBtn" type="button" class="draw-act" data-i18n="remoteClear">${escapeHtml(t.remoteClear)}</button>
      <button id="exitDrawBtn" type="button" class="draw-act" data-i18n="remoteExitDraw">${escapeHtml(t.remoteExitDraw)}</button>
    </div>
    <div class="draw-nav">
      <button id="drawPrevBtn" type="button" class="nav-mini" data-i18n="remotePrev">${escapeHtml(t.remotePrev)}</button>
      <button id="drawNextBtn" type="button" class="nav-mini" data-i18n="remoteNext">${escapeHtml(t.remoteNext)}</button>
    </div>
  </section>
</main>
<script>
(()=>{
  const ROOM=${JSON.stringify(roomId)};
  const LANG_KEY=${JSON.stringify(VIEWER_LANG_KEY)};
  const I18N_BUNDLE=${JSON.stringify(i18nBundle).replace(/</g, "\\u003c")};
  const SERVER_LANG=${JSON.stringify(lang)};
  const $=id=>document.getElementById(id);
  const shell=$("shell"),dot=$("dot"),docTitle=$("docTitle"),statusText=$("statusText");
  const curPage=$("curPage"),totPage=$("totPage"),blackoutBtn=$("blackoutBtn");
  const jumpRow=$("jumpRow"),jumpInput=$("jumpInput");
  const padStage=$("padStage"),padCanvas=$("padCanvas"),swatchRow=$("swatchRow");
  let ws=null,pingTimer=null,reconnTimer=null,hostCount=0,total=0;
  let uiLang=SERVER_LANG;
  let lastStatusKey="remoteConnecting";
  let titleLocked=false;
  let lastPage=null;
  let lastViewKey="";
  let currentViewKey="single:0";
  let stageAspect=16/9;
  let pageNotes={};
  let drawMode=false;
  let drawTool="pen";
  let penColor="#E03A2B";
  let hiColor="#F5C419";
  let hiPrimed=false;
  let strokes=[];
  let liveStroke=null;
  let drawing=false;
  let pendingPts=[];
  let flushTimer=null;
  let lastFlush=0;
  const offscreen=document.createElement("canvas");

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
  }
  document.querySelectorAll(".lang-switch [data-lang]").forEach(btn=>{
    btn.addEventListener("click",()=>applyLang(btn.getAttribute("data-lang"),true));
  });
  applyLang(resolveClientLang(),false);

  function pad(n){const v=Number(n);return Number.isFinite(v)&&v>0?String(v).padStart(2,"0"):"--";}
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
  function currentColor(){return drawTool==="highlighter"?hiColor:penColor;}
  function toolWidth(tool){return tool==="highlighter"?0.022:tool==="eraser"?0.034:0.0045;}
  function toolAlpha(tool){return tool==="highlighter"?0.35:1;}
  function newStrokeId(){return "s"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}

  function layoutPad(){
    const wrap=padStage.parentElement;
    const maxW=Math.max(80,wrap.clientWidth-16);
    const maxH=Math.max(80,wrap.clientHeight-16);
    let w=maxW,h=w/stageAspect;
    if(h>maxH){h=maxH;w=h*stageAspect;}
    padStage.style.width=Math.floor(w)+"px";
    padStage.style.height=Math.floor(h)+"px";
    padStage.style.aspectRatio=String(stageAspect);
    resizePadCanvas();
  }
  function resizePadCanvas(){
    const rect=padStage.getBoundingClientRect();
    const dpr=Math.min(window.devicePixelRatio||1,2.5);
    const cssW=Math.max(1,rect.width),cssH=Math.max(1,rect.height);
    padCanvas.style.width=cssW+"px";
    padCanvas.style.height=cssH+"px";
    const pw=Math.max(1,Math.round(cssW*dpr)),ph=Math.max(1,Math.round(cssH*dpr));
    if(padCanvas.width!==pw||padCanvas.height!==ph){padCanvas.width=pw;padCanvas.height=ph;}
    redrawPad();
  }
  function strokeWidthPx(stroke,cssW){
    return Math.max(1.25,(Number(stroke.width)||toolWidth(stroke.tool))*cssW);
  }
  function traceStroke(ctx,pts,cssW,cssH){
    if(!pts.length)return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x*cssW,pts[0].y*cssH);
    if(pts.length===1){
      ctx.lineTo(pts[0].x*cssW+0.01,pts[0].y*cssH);
    }else{
      for(let i=1;i<pts.length-1;i++){
        const mx=((pts[i].x+pts[i+1].x)/2)*cssW;
        const my=((pts[i].y+pts[i+1].y)/2)*cssH;
        ctx.quadraticCurveTo(pts[i].x*cssW,pts[i].y*cssH,mx,my);
      }
      const last=pts[pts.length-1];
      ctx.lineTo(last.x*cssW,last.y*cssH);
    }
    ctx.stroke();
  }
  function paintStroke(targetCtx,stroke,cssW,cssH,dpr){
    const tool=stroke.tool==="highlighter"?"highlighter":stroke.tool==="eraser"?"eraser":"pen";
    if(tool==="highlighter"){
      offscreen.width=targetCtx.canvas.width;
      offscreen.height=targetCtx.canvas.height;
      const octx=offscreen.getContext("2d");
      octx.setTransform(dpr,0,0,dpr,0,0);
      octx.clearRect(0,0,cssW,cssH);
      octx.lineCap="round";octx.lineJoin="round";
      octx.strokeStyle=stroke.color;octx.globalAlpha=1;
      octx.lineWidth=strokeWidthPx(stroke,cssW);
      traceStroke(octx,stroke.points,cssW,cssH);
      targetCtx.save();
      targetCtx.setTransform(1,0,0,1,0,0);
      targetCtx.globalCompositeOperation="source-over";
      targetCtx.globalAlpha=0.35;
      targetCtx.drawImage(offscreen,0,0);
      targetCtx.restore();
      targetCtx.setTransform(dpr,0,0,dpr,0,0);
      return;
    }
    targetCtx.save();
    targetCtx.lineCap="round";targetCtx.lineJoin="round";
    targetCtx.lineWidth=strokeWidthPx(stroke,cssW);
    if(tool==="eraser"){
      targetCtx.globalCompositeOperation="destination-out";
      targetCtx.strokeStyle="rgba(17,17,17,1)";
      targetCtx.globalAlpha=1;
    }else{
      targetCtx.globalCompositeOperation="source-over";
      targetCtx.strokeStyle=stroke.color;
      targetCtx.globalAlpha=1;
    }
    traceStroke(targetCtx,stroke.points,cssW,cssH);
    targetCtx.restore();
  }
  function redrawPad(){
    const ctx=padCanvas.getContext("2d");
    const dpr=Math.min(window.devicePixelRatio||1,2.5);
    const cssW=padCanvas.width/dpr,cssH=padCanvas.height/dpr;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,padCanvas.width,padCanvas.height);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    for(const stroke of strokes)paintStroke(ctx,stroke,cssW,cssH,dpr);
    if(liveStroke)paintStroke(ctx,liveStroke,cssW,cssH,dpr);
  }
  function cloneStrokes(list){
    return (list||[]).map(s=>({id:s.id,tool:s.tool,color:s.color,width:s.width,alpha:s.alpha,viewKey:s.viewKey,points:(s.points||[]).map(p=>({x:p.x,y:p.y}))}));
  }
  function rememberCurrentNotes(){
    if(currentViewKey)pageNotes[currentViewKey]=cloneStrokes(strokes);
  }
  function loadNotesForView(viewKey){
    currentViewKey=viewKey||currentViewKey;
    strokes=cloneStrokes(pageNotes[currentViewKey]||[]);
    liveStroke=null;pendingPts=[];drawing=false;
    redrawPad();
  }
  function clearLocalDrawings(){
    strokes=[];liveStroke=null;pendingPts=[];drawing=false;
    if(currentViewKey)pageNotes[currentViewKey]=[];
    redrawPad();
  }
  function syncToolUi(){
    document.querySelectorAll(".tool-btn").forEach(btn=>{
      btn.classList.toggle("active",btn.getAttribute("data-tool")===drawTool);
    });
    swatchRow.classList.toggle("is-eraser",drawTool==="eraser");
    const color=currentColor();
    document.querySelectorAll(".swatch").forEach(btn=>{
      btn.classList.toggle("active",btn.getAttribute("data-color")===color);
    });
  }
  function setDrawMode(on){
    drawMode=Boolean(on);
    shell.classList.toggle("drawing",drawMode);
    $("drawToggleBtn").classList.toggle("active",drawMode);
    if(drawMode){layoutPad();syncToolUi();}
  }
  function normPoint(ev){
    const rect=padCanvas.getBoundingClientRect();
    const x=rect.width? (ev.clientX-rect.left)/rect.width : 0;
    const y=rect.height? (ev.clientY-rect.top)/rect.height : 0;
    return {x:Math.max(0,Math.min(1,x)),y:Math.max(0,Math.min(1,y))};
  }
  function flushMoves(force){
    if(!liveStroke||!pendingPts.length)return;
    const now=Date.now();
    if(!force && now-lastFlush<20)return;
    const pts=pendingPts.splice(0,pendingPts.length).map(p=>[p.x,p.y]);
    lastFlush=now;
    sendRaw({type:"draw_move",id:liveStroke.id,pts,viewKey:liveStroke.viewKey||currentViewKey});
  }
  function scheduleFlush(){
    if(flushTimer)return;
    flushTimer=setTimeout(()=>{flushTimer=null;flushMoves(true);},20);
  }

  padCanvas.addEventListener("pointerdown",ev=>{
    if(!drawMode)return;
    ev.preventDefault();
    padCanvas.setPointerCapture(ev.pointerId);
    const pt=normPoint(ev);
    drawing=true;
    liveStroke={
      id:newStrokeId(),
      tool:drawTool,
      color:drawTool==="eraser"?"#111111":currentColor(),
      width:toolWidth(drawTool),
      alpha:toolAlpha(drawTool),
      points:[pt]
    };
    pendingPts=[];
    liveStroke.viewKey=currentViewKey;
    sendRaw({type:"draw_start",id:liveStroke.id,x:pt.x,y:pt.y,color:liveStroke.color,tool:liveStroke.tool,width:liveStroke.width,alpha:liveStroke.alpha,viewKey:currentViewKey});
    redrawPad();
  });
  padCanvas.addEventListener("pointermove",ev=>{
    if(!drawing||!liveStroke)return;
    ev.preventDefault();
    const pt=normPoint(ev);
    const last=liveStroke.points[liveStroke.points.length-1];
    if(last && Math.hypot(pt.x-last.x,pt.y-last.y)<0.0015)return;
    liveStroke.points.push(pt);
    pendingPts.push(pt);
    redrawPad();
    scheduleFlush();
  });
  function endStroke(ev){
    if(!drawing||!liveStroke)return;
    if(ev)ev.preventDefault();
    const pt=ev?normPoint(ev):liveStroke.points[liveStroke.points.length-1];
    if(pt){
      const last=liveStroke.points[liveStroke.points.length-1];
      if(!last||last.x!==pt.x||last.y!==pt.y){liveStroke.points.push(pt);pendingPts.push(pt);}
    }
    flushMoves(true);
    sendRaw({type:"draw_end",id:liveStroke.id,x:pt?pt.x:undefined,y:pt?pt.y:undefined,viewKey:liveStroke.viewKey||currentViewKey});
    strokes.push(liveStroke);
    liveStroke=null;drawing=false;pendingPts=[];
    rememberCurrentNotes();
    redrawPad();
  }
  padCanvas.addEventListener("pointerup",endStroke);
  padCanvas.addEventListener("pointercancel",endStroke);

  document.querySelectorAll(".tool-btn").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const next=btn.getAttribute("data-tool");
      if(next==="highlighter" && !hiPrimed){hiColor="#F5C419";hiPrimed=true;}
      drawTool=next==="highlighter"||next==="eraser"?next:"pen";
      syncToolUi();
    });
  });
  document.querySelectorAll(".swatch").forEach(btn=>{
    btn.addEventListener("click",()=>{
      const color=btn.getAttribute("data-color");
      if(drawTool==="highlighter")hiColor=color;
      else {drawTool="pen";penColor=color;}
      syncToolUi();
    });
  });
  $("undoBtn").addEventListener("click",()=>{
    vib();
    if(liveStroke){liveStroke=null;drawing=false;pendingPts=[];}
    else strokes.pop();
    rememberCurrentNotes();
    sendRaw({type:"draw_undo",viewKey:currentViewKey});
    redrawPad();
  });
  $("clearBtn").addEventListener("click",()=>{
    vib();
    clearLocalDrawings();
    sendRaw({type:"draw_clear",viewKey:currentViewKey});
  });
  $("exitDrawBtn").addEventListener("click",()=>setDrawMode(false));
  $("drawToggleBtn").addEventListener("click",()=>setDrawMode(!drawMode));
  $("drawPrevBtn").addEventListener("click",()=>sendCmd("prev"));
  $("drawNextBtn").addEventListener("click",()=>sendCmd("next"));
  window.addEventListener("resize",()=>{if(drawMode)layoutPad();});

  function applyRemoteDraw(d){
    const viewKey=d.viewKey||currentViewKey;
    if(d.type==="draw_sync"){
      pageNotes[viewKey]=cloneStrokes(d.strokes||[]);
      if(viewKey===currentViewKey)loadNotesForView(viewKey);
      return;
    }
    if(d.type==="draw_clear"){
      pageNotes[viewKey]=[];
      if(viewKey===currentViewKey)clearLocalDrawings();
      return;
    }
    if(d.type==="draw_undo"){
      if(viewKey===currentViewKey){strokes.pop();liveStroke=null;rememberCurrentNotes();redrawPad();}
      else if(pageNotes[viewKey])pageNotes[viewKey].pop();
      return;
    }
    if(d.type==="draw_start"){
      liveStroke={id:d.id,tool:d.tool||"pen",color:d.color||"#E03A2B",width:d.width,alpha:d.alpha,viewKey,points:[{x:d.x,y:d.y}]};
      if(viewKey===currentViewKey)redrawPad();
      return;
    }
    if(d.type==="draw_move" && liveStroke && liveStroke.id===d.id && Array.isArray(d.pts)){
      for(const pt of d.pts)liveStroke.points.push({x:pt[0],y:pt[1]});
      if((liveStroke.viewKey||currentViewKey)===currentViewKey)redrawPad();
      return;
    }
    if(d.type==="draw_end" && liveStroke && liveStroke.id===d.id){
      if(Number.isFinite(d.x)&&Number.isFinite(d.y))liveStroke.points.push({x:d.x,y:d.y});
      const key=liveStroke.viewKey||viewKey;
      const bucket=pageNotes[key]||[];
      bucket.push(liveStroke);
      pageNotes[key]=bucket;
      if(key===currentViewKey)strokes=cloneStrokes(bucket);
      liveStroke=null;
      redrawPad();
    }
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
      if(d.type==="state"){
        if(d.title){titleLocked=true;docTitle.textContent=d.title;}
        const page=Number(d.page)||1;
        const viewKey=typeof d.viewKey==="string"&&d.viewKey?d.viewKey:("single:"+(page-1));
        if(lastViewKey && lastViewKey!==viewKey){
          rememberCurrentNotes();
          loadNotesForView(viewKey);
        }else{
          currentViewKey=viewKey;
        }
        lastViewKey=viewKey;
        lastPage=page;
        curPage.textContent=pad(page);
        total=Number(d.total)||0;
        totPage.textContent=total>0?pad(total):"--";
        if(total>0)jumpInput.max=String(total);
        const aspect=Number(d.aspect);
        if(Number.isFinite(aspect)&&aspect>0.2&&aspect<5){
          stageAspect=aspect;
          if(drawMode)layoutPad();
        }
        const on=Boolean(d.blackout);
        blackoutBtn.classList.toggle("active",on);
        blackoutBtn.classList.toggle("active-yellow",on);
        setStatus("ok",on?"remoteBlackoutOn":"remoteSynced");
      }else if(d.type==="peers"){
        hostCount=Number(d.hosts)||0;
        if(hostCount>0)setStatus("ok","remoteSynced");
        else setStatus("warn","remoteHostGone");
      }else if(String(d.type||"").indexOf("draw_")===0){
        applyRemoteDraw(d);
      }
    });
    ws.addEventListener("close",()=>{
      clearInterval(pingTimer);
      setStatus("err","remoteReconnect");
      reconnTimer=setTimeout(connect,2000);
    });
    ws.addEventListener("error",()=>{try{ws.close();}catch{}});
  }

  $("nextBtn").addEventListener("click",()=>sendCmd("next"));
  $("prevBtn").addEventListener("click",()=>sendCmd("prev"));
  $("firstBtn").addEventListener("click",()=>sendCmd("first"));
  $("lastBtn").addEventListener("click",()=>sendCmd("last"));
  blackoutBtn.addEventListener("click",()=>sendCmd("blackout"));
  $("jumpToggleBtn").addEventListener("click",()=>{
    const open=jumpRow.classList.toggle("open");
    if(open){jumpInput.value=curPage.textContent==="--"?"":String(parseInt(curPage.textContent,10)||"");jumpInput.focus();jumpInput.select();}
  });
  jumpRow.addEventListener("submit",e=>{
    e.preventDefault();
    const n=parseInt(jumpInput.value,10);
    if(Number.isFinite(n)&&n>=1){
      sendCmd("goto",{page:n});
      jumpRow.classList.remove("open");
      jumpInput.blur();
    }
  });

  async function keepAwake(){try{if(navigator.wakeLock)await navigator.wakeLock.request("screen");}catch{}}
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){keepAwake();if(!ws||ws.readyState>1)connect();if(drawMode)layoutPad();}});
  keepAwake();
  connect();
})();
</script>
</body>
</html>`;
}
