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

.quick-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;flex-shrink:0}
.q-btn{
  height:58px;border-radius:2px;border:1px solid var(--line);background:var(--surface);
  color:var(--ink);font:inherit;font-size:12px;font-weight:600;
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
</style>
</head>
<body>
<main class="shell">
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
</main>
<script>
(()=>{
  const ROOM=${JSON.stringify(roomId)};
  const LANG_KEY=${JSON.stringify(VIEWER_LANG_KEY)};
  const I18N_BUNDLE=${JSON.stringify(i18nBundle).replace(/</g, "\\u003c")};
  const SERVER_LANG=${JSON.stringify(lang)};
  const $=id=>document.getElementById(id);
  const dot=$("dot"),docTitle=$("docTitle"),statusText=$("statusText");
  const curPage=$("curPage"),totPage=$("totPage"),blackoutBtn=$("blackoutBtn");
  const jumpRow=$("jumpRow"),jumpInput=$("jumpInput");
  let ws=null,pingTimer=null,reconnTimer=null,hostCount=0,total=0;
  let uiLang=SERVER_LANG;
  let lastStatusKey="remoteConnecting";
  let titleLocked=false;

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
  function sendCmd(action,extra){
    vib();
    if(!ws||ws.readyState!==1){setStatus("err","remoteReconnect");connect();return;}
    ws.send(JSON.stringify(Object.assign({type:"cmd",action},extra||{})));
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
        curPage.textContent=pad(d.page||1);
        total=Number(d.total)||0;
        totPage.textContent=total>0?pad(total):"--";
        if(total>0)jumpInput.max=String(total);
        const on=Boolean(d.blackout);
        blackoutBtn.classList.toggle("active",on);
        blackoutBtn.classList.toggle("active-yellow",on);
        setStatus("ok",on?"remoteBlackoutOn":"remoteSynced");
      }else if(d.type==="peers"){
        hostCount=Number(d.hosts)||0;
        if(hostCount>0)setStatus("ok","remoteSynced");
        else setStatus("warn","remoteHostGone");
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
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){keepAwake();if(!ws||ws.readyState>1)connect();}});
  keepAwake();
  connect();
})();
</script>
</body>
</html>`;
}
