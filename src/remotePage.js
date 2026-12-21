import { getDict, normalizeLang } from "./i18n.js";

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderRemotePage({ roomId, defaultLang = "zh-TW" }) {
  const lang = normalizeLang(defaultLang);
  const t = getDict(lang);
  const safeRoom = escapeHtml(roomId);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#F7F6F2">
<title>${escapeHtml(t.remoteTitle)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{
  --paper:#F7F6F2;--surface:#FFFFFF;--ink:#111111;--muted:#6B6964;
  --line:#E5E3DC;--cobalt:#1E40FF;--yellow:#F5C419;--vermilion:#E03A2B;
  --font:"Inter","Noto Sans TC","PingFang TC","Apple SD Gothic Neo",sans-serif;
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
.page-pill{
  font-family:var(--mono);font-size:18px;font-weight:500;letter-spacing:.08em;
  color:var(--ink);flex-shrink:0;white-space:nowrap;
}
.page-pill .tot{font-size:12px;color:var(--muted);font-weight:400}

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
        <div class="kicker">5G · SYNCED</div>
        <div id="docTitle" class="title">${escapeHtml(t.remoteTitle)}</div>
        <div id="statusText" class="sub">${escapeHtml(t.remoteConnecting)}</div>
      </div>
    </div>
    <div class="page-pill"><span id="curPage">--</span><span class="tot"> / <span id="totPage">--</span></span></div>
  </header>

  <section class="main-pad">
    <button id="nextBtn" type="button" class="btn btn-next" aria-label="${escapeHtml(t.fbNext)}">
      <span class="btn-big-label">NEXT →</span>
      <span class="btn-big-sub">${escapeHtml(t.remoteNextSub)}</span>
    </button>
    <button id="prevBtn" type="button" class="btn btn-prev" aria-label="${escapeHtml(t.fbPrev)}">
      <span class="btn-big-label">PREV</span>
      <span class="btn-big-sub">${escapeHtml(t.remotePrevSub)}</span>
    </button>
  </section>

  <form id="jumpRow" class="jump-row">
    <input id="jumpInput" class="jump-input" type="number" inputmode="numeric" min="1" placeholder="${escapeHtml(t.remoteJumpPh)}">
    <button type="submit" class="jump-go">${escapeHtml(t.remoteJumpGo)}</button>
  </form>

  <nav class="quick-grid" aria-label="${escapeHtml(t.remoteQuick)}">
    <button id="jumpToggleBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h10M4 17h16"/></svg>
      <span>${escapeHtml(t.remoteJump)}</span>
    </button>
    <button id="blackoutBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="12" rx="1"/><path d="M8 21h8"/></svg>
      <span>BLACKOUT</span>
    </button>
    <button id="firstBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg>
      <span>${escapeHtml(t.remoteFirst)}</span>
    </button>
    <button id="lastBtn" type="button" class="q-btn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>
      <span>${escapeHtml(t.remoteLast)}</span>
    </button>
  </nav>
</main>
<script>
(()=>{
  const ROOM=${JSON.stringify(roomId)};
  const I18N=${JSON.stringify({
    connecting: t.remoteConnecting,
    synced: t.remoteSynced,
    waitingHost: t.remoteWaitingHost,
    blackoutOn: t.remoteBlackoutOn,
    reconnect: t.remoteReconnect,
    hostGone: t.remoteHostGone
  }).replace(/</g, "\\u003c")};
  const $=id=>document.getElementById(id);
  const dot=$("dot"),docTitle=$("docTitle"),statusText=$("statusText");
  const curPage=$("curPage"),totPage=$("totPage"),blackoutBtn=$("blackoutBtn");
  const jumpRow=$("jumpRow"),jumpInput=$("jumpInput");
  let ws=null,pingTimer=null,reconnTimer=null,hostCount=0,total=0;

  function pad(n){const v=Number(n);return Number.isFinite(v)&&v>0?String(v).padStart(2,"0"):"--";}
  function vib(){try{if(navigator.vibrate)navigator.vibrate(12);}catch{}}
  function setStatus(kind,text){
    dot.className="dot"+(kind==="ok"?" ok":kind==="err"?" err":"");
    statusText.textContent=text;
  }
  function sendCmd(action,extra){
    vib();
    if(!ws||ws.readyState!==1){setStatus("err",I18N.reconnect);connect();return;}
    ws.send(JSON.stringify(Object.assign({type:"cmd",action},extra||{})));
  }

  function connect(){
    clearTimeout(reconnTimer);
    if(ws&&ws.readyState<=1)return;
    const proto=location.protocol==="https:"?"wss:":"ws:";
    ws=new WebSocket(proto+"//"+location.host+"/_remote/ws?room="+encodeURIComponent(ROOM)+"&role=ctrl");
    setStatus("warn",I18N.connecting);
    ws.addEventListener("open",()=>{
      setStatus(hostCount>0?"ok":"warn",hostCount>0?I18N.synced:I18N.waitingHost);
      clearInterval(pingTimer);
      pingTimer=setInterval(()=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:"ping"}));},25000);
    });
    ws.addEventListener("message",ev=>{
      let d;try{d=JSON.parse(ev.data);}catch{return;}
      if(d.type==="state"){
        if(d.title)docTitle.textContent=d.title;
        curPage.textContent=pad(d.page||1);
        total=Number(d.total)||0;
        totPage.textContent=total>0?pad(total):"--";
        if(total>0)jumpInput.max=String(total);
        const on=Boolean(d.blackout);
        blackoutBtn.classList.toggle("active",on);
        blackoutBtn.classList.toggle("active-yellow",on);
        setStatus("ok",on?I18N.blackoutOn:I18N.synced);
      }else if(d.type==="peers"){
        hostCount=Number(d.hosts)||0;
        if(hostCount>0)setStatus("ok",I18N.synced);
        else setStatus("warn",I18N.hostGone);
      }
    });
    ws.addEventListener("close",()=>{
      clearInterval(pingTimer);
      setStatus("err",I18N.reconnect);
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
