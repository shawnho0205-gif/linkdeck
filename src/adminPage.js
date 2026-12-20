import { I18N, normalizeLang } from "./i18n.js";

export function renderAdminPage({ adminPath, authenticated, origin, maxUploadMb, defaultLang = "zh-TW" }) {
  const safeAdminPath = adminPath.replace(/[^a-zA-Z0-9_-]/g, "");
  const hostDisplay = origin.replace(/^https?:\/\//, "");
  const lang = normalizeLang(defaultLang);
  const t = I18N[lang];
  const i18nJson = JSON.stringify(I18N).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="description" content="${t.appName}">
<meta name="theme-color" content="#1E40AF">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="${t.appName}">
<link rel="manifest" href="/${safeAdminPath}/manifest.json">
<link rel="icon" type="image/png" sizes="192x192" href="/${safeAdminPath}/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/${safeAdminPath}/apple-touch-icon.png">
<title>${t.appName}</title>
<style>
:root{
  --bg:#F6F5F1;--surface:#FFF;--surface-subtle:#FAF9F6;--surface-hover:#F2F0EA;
  --border:#E5E3DC;--border-strong:#D1CEC4;
  --ink:#18181B;--ink-muted:#5C5B57;--ink-soft:#8A8882;
  --accent:#1E40AF;--accent-hover:#1D4ED8;--accent-soft:#EFF6FF;--accent-border:#BFDBFE;
  --success:#0F766E;--success-soft:#F0FDFA;
  --warn:#B45309;--warn-soft:#FFFBEB;--warn-border:#FDE68A;
  --danger:#B91C1C;--danger-soft:#FEF2F2;
  --radius-lg:16px;--radius-md:12px;--radius-sm:9px;
  --shadow-sm:0 1px 2px rgba(24,24,27,.04),0 1px 3px rgba(24,24,27,.02);
  --shadow-md:0 10px 30px rgba(24,24,27,.07);
  --font-sans:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC","PingFang TC","Apple SD Gothic Neo","Malgun Gothic","Microsoft JhengHei",sans-serif;
  --font-mono:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace;
}
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--ink);font-family:var(--font-sans);-webkit-font-smoothing:antialiased;line-height:1.45;overflow-x:hidden;min-height:100dvh}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer;-webkit-tap-highlight-color:transparent}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.hidden{display:none!important}

/* Lock Screen */
.lock-shell{min-height:100dvh;display:grid;place-items:center;padding:max(20px,env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left))}
.lock-card{width:100%;max-width:390px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);padding:28px 24px;box-shadow:var(--shadow-md)}
.brand-mark{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:16px;letter-spacing:-.01em;color:var(--ink);min-width:0;white-space:nowrap}
.brand-dot{width:10px;height:10px;border-radius:3px;background:var(--accent);flex-shrink:0}
.lock-card h1{margin:16px 0 6px;font-size:20px;font-weight:700}
.lock-card p{margin:0 0 18px;font-size:13.5px;color:var(--ink-muted)}
.password-wrap{position:relative;margin-bottom:14px}
.password-wrap input{width:100%;height:46px;padding:0 58px 0 14px;border:1px solid var(--border-strong);border-radius:var(--radius-md);background:var(--surface);font-size:16px;letter-spacing:.06em}
.password-wrap input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(30,64,175,.12)}
.toggle-pw{position:absolute;right:4px;top:50%;transform:translateY(-50%);background:transparent;border:none;color:var(--ink-soft);min-height:38px;padding:0 10px;border-radius:8px;font-size:13px;font-weight:500}
.error-box{padding:10px 12px;border-radius:var(--radius-sm);background:var(--danger-soft);border:1px solid #FECACA;color:var(--danger);font-size:13px;font-weight:500}
.warn-box{padding:9px 12px;border-radius:var(--radius-sm);background:var(--warn-soft);border:1px solid var(--warn-border);color:var(--warn);font-size:12.5px;font-weight:500;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}

/* Buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:0 16px;border-radius:var(--radius-md);border:1px solid transparent;font-size:14px;font-weight:600;transition:background-color .15s,border-color .15s,transform .08s;white-space:nowrap;text-decoration:none}
.btn:active:not(:disabled){transform:translateY(1px)}
.btn:disabled{opacity:.55;cursor:not-allowed}
.btn-primary{background:var(--accent);color:#FFF}
.btn-primary:hover:not(:disabled){background:var(--accent-hover)}
.btn-secondary{background:var(--surface);border-color:var(--border-strong);color:var(--ink)}
.btn-secondary:hover:not(:disabled){background:var(--surface-subtle)}
.btn-ghost{background:transparent;color:var(--ink-muted);min-height:38px;padding:0 10px;font-weight:500}
.btn-ghost:hover:not(:disabled){background:rgba(24,24,27,.05);color:var(--ink)}
.btn-danger-ghost{background:transparent;color:var(--danger);min-height:36px;padding:0 9px;font-size:13px;font-weight:500}
.btn-danger-ghost:hover:not(:disabled){background:var(--danger-soft)}
.btn-sm{min-height:36px;padding:0 11px;border-radius:var(--radius-sm);font-size:13px;font-weight:500}
.btn-full{width:100%;min-height:46px;font-size:15px}
.btn-warn{background:var(--warn);color:#FFF;min-height:32px;padding:0 10px;border-radius:8px;font-size:12px;font-weight:600;border:none}

/* Topbar */
.topbar{position:sticky;top:0;z-index:20;padding-top:env(safe-area-inset-top);background:rgba(246,245,241,.92);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--border)}
.topbar-inner{max-width:860px;margin:0 auto;padding:9px max(14px,env(safe-area-inset-right)) 9px max(14px,env(safe-area-inset-left));display:flex;align-items:center;justify-content:space-between;gap:8px}
.topbar-meta{display:flex;align-items:center;gap:10px;min-width:0}
.stat-pill{font-size:12px;color:var(--ink-muted);background:var(--surface);border:1px solid var(--border);border-radius:999px;padding:3px 10px;white-space:nowrap}
.topbar-actions{display:flex;align-items:center;gap:4px;flex-shrink:0}
.lang-select{height:36px;padding:0 8px;border:1px solid var(--border-strong);border-radius:8px;background:var(--surface);font-size:12px;font-weight:600;color:var(--ink-muted);cursor:pointer}

/* Main */
.container{max-width:860px;margin:0 auto;padding:14px max(14px,env(safe-area-inset-right)) max(48px,calc(28px + env(safe-area-inset-bottom))) max(14px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:14px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);box-shadow:var(--shadow-sm);padding:18px}

/* Tabs */
.tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--surface-subtle);border:1px solid var(--border);border-radius:var(--radius-md);padding:3px;margin-bottom:16px}
.tab-btn{border:none;background:transparent;border-radius:9px;min-height:44px;padding:6px 10px;font-size:14px;font-weight:600;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;gap:6px;transition:all .15s}
.tab-btn svg{width:16px;height:16px;flex-shrink:0}
.tab-btn.active{background:var(--surface);color:var(--ink);box-shadow:0 1px 3px rgba(24,24,27,.08)}

/* Form */
.form-grid{display:flex;flex-direction:column;gap:13px}
.field{display:flex;flex-direction:column;gap:6px;min-width:0}
.field-label{font-size:13px;font-weight:600;color:var(--ink);display:flex;align-items:center;justify-content:space-between;gap:8px}
.field-hint{font-size:12px;font-weight:400;color:var(--ink-soft)}
.input,.select{width:100%;height:44px;padding:0 12px;border:1px solid var(--border-strong);border-radius:var(--radius-md);background:var(--surface);font-size:16px;min-width:0}
.input:focus,.select:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px rgba(30,64,175,.12)}
.slug-group{display:flex;align-items:stretch;border:1px solid var(--border-strong);border-radius:var(--radius-md);overflow:hidden;background:var(--surface)}
.slug-group:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px rgba(30,64,175,.12)}
.slug-prefix{display:flex;align-items:center;padding:0 10px;background:var(--surface-subtle);border-right:1px solid var(--border);font-family:var(--font-mono);font-size:13px;color:var(--ink-muted);user-select:none;white-space:nowrap;max-width:42%;overflow:hidden;text-overflow:ellipsis}
.slug-input{flex:1;min-width:0;height:44px;border:none;padding:0 10px;font-family:var(--font-mono);font-size:16px;background:transparent}
.slug-input:focus{outline:none}
.slug-rand-btn{border:none;border-left:1px solid var(--border);background:var(--surface-subtle);color:var(--ink-muted);min-width:54px;padding:0 10px;font-size:13px;font-weight:500;white-space:nowrap}
.slug-rand-btn:hover{background:var(--surface-hover);color:var(--ink)}

/* Compact Pastel Mode Grids (Always Horizontal on iPhone & Desktop!) */
.mode-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.mode-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.mode-option{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2px;min-height:54px;padding:8px 6px;border:1.5px solid var(--border-strong);border-radius:var(--radius-md);cursor:pointer;transition:border-color .15s,box-shadow .15s,transform .08s}
.mode-option:active{transform:scale(.98)}
.mode-option input{position:absolute;opacity:0;pointer-events:none}
.mode-head{display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:13.5px;font-weight:700;color:var(--ink);white-space:nowrap}
.mode-head svg{width:15px;height:15px;flex-shrink:0}
.mode-sub{font-size:11px;color:var(--ink-muted);line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
/* Very subtle pastel tint per option */
.m-open{background:#F3FBF8;border-color:#D5ECE3}
.m-open .mode-head svg{color:#0F766E}
.m-dl{background:#FFFBF2;border-color:#F4E2B8}
.m-dl .mode-head svg{color:#B45309}
.m-flip{background:#F5F5FF;border-color:#DBDDFB}
.m-flip .mode-head svg{color:#4338CA}
.m-html{background:#F0F9FF;border-color:#CCE6FA}
.m-html .mode-head svg{color:#0369A1}
.mode-option.selected{border-color:var(--accent);box-shadow:0 0 0 1.5px rgba(30,64,175,.2)}
.mode-option.selected .mode-head{color:var(--accent)}

/* Inline Help & Info Button */
.help-link{border:1px solid var(--border);background:var(--surface-subtle);padding:3px 9px;border-radius:999px;font-size:12px;font-weight:600;color:var(--accent);display:inline-flex;align-items:center;gap:4px;min-height:30px}
.help-link:hover{background:var(--accent-soft);border-color:var(--accent-border)}
.help-panel{padding:9px 11px;border-radius:var(--radius-sm);background:var(--surface-subtle);border:1px solid var(--border);font-size:12px;color:var(--ink-muted);line-height:1.5}

/* TTL Chips */
.ttl-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;align-items:center}
.ttl-chip{border:1px solid var(--border-strong);background:var(--surface);color:var(--ink-muted);border-radius:10px;min-height:42px;padding:0 8px;font-size:13.5px;font-weight:600;transition:all .12s;text-align:center}
.ttl-chip:hover{border-color:var(--ink-muted);color:var(--ink)}
.ttl-chip.active{background:var(--ink);border-color:var(--ink);color:#FFF}
.ttl-custom-input{width:100%;height:42px;padding:0 8px;border:1px solid var(--border-strong);border-radius:10px;font-size:15px;text-align:center;background:var(--surface);min-width:0}
.ttl-custom-input:focus{outline:none;border-color:var(--accent)}

/* Compact Dropzone */
.detect-banner{padding:7px 11px;border-radius:var(--radius-sm);background:var(--accent-soft);border:1px solid var(--accent-border);color:var(--accent);font-size:12.5px;font-weight:500}
.dropzone{border:1.5px dashed var(--border-strong);border-radius:var(--radius-md);background:var(--surface-subtle);padding:14px 12px;text-align:center;cursor:pointer;transition:border-color .15s,background-color .15s}
.dropzone:hover,.dropzone.dragover{border-color:var(--accent);background:var(--accent-soft)}
.dropzone-title{font-size:14px;font-weight:600;color:var(--ink);margin-bottom:2px}
.dropzone-sub{font-size:11.5px;color:var(--ink-muted)}
.file-picked{margin-top:8px;display:inline-flex;align-items:center;gap:6px;padding:4px 11px;background:var(--surface);border:1px solid var(--border);border-radius:999px;font-size:12.5px;font-weight:500;max-width:100%}
.file-picked-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px}

/* Side-by-side Options Row */
.opts-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center}
.checkbox-label{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 10px;border-radius:10px;background:var(--surface-subtle);border:1px solid var(--border);font-size:13px;font-weight:500;color:var(--ink);cursor:pointer;user-select:none;white-space:nowrap;overflow:hidden}
.checkbox-label input{width:17px;height:17px;accent-color:var(--accent);flex-shrink:0}
.micro-hint{font-size:11.5px;color:var(--ink-soft);margin-top:-4px;padding-left:2px}
.pw-input-group{display:flex;align-items:stretch;border:1px solid var(--border-strong);border-radius:var(--radius-md);overflow:hidden;background:var(--surface)}
.pw-input-group:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px rgba(30,64,175,.12)}

/* Result Banner */
.result-banner{background:var(--success-soft);border:1px solid #99F6E4;border-radius:var(--radius-lg);padding:14px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.result-left{display:flex;align-items:center;gap:12px;min-width:0;flex:1}
.result-qr{width:76px;height:76px;flex-shrink:0;background:#FFF;border:1px solid #99F6E4;border-radius:10px;padding:4px;display:grid;place-items:center;cursor:pointer}
.result-qr svg{width:100%;height:100%;display:block}
.result-info{min-width:0;flex:1}
.result-label{font-size:12px;font-weight:600;color:var(--success);margin-bottom:2px}
.result-url{font-family:var(--font-mono);font-size:16px;font-weight:700;color:var(--ink);text-decoration:none;word-break:break-all}
.result-actions{display:flex;gap:6px;flex-wrap:wrap}

/* Compact Link List */
.list-header{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.list-header h2{margin:0;font-size:15.5px;font-weight:700}
.list-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.search-input{height:38px;width:180px;padding:0 11px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);font-size:15px;background:var(--surface)}
.search-input:focus{outline:none;border-color:var(--accent)}
.filter-pills{display:inline-flex;background:var(--surface-subtle);border:1px solid var(--border);border-radius:var(--radius-sm);padding:2px;gap:2px}
.filter-pill{border:none;background:transparent;min-height:34px;padding:0 11px;border-radius:6px;font-size:12.5px;font-weight:600;color:var(--ink-muted)}
.filter-pill.active{background:var(--surface);color:var(--ink);box-shadow:0 1px 2px rgba(24,24,27,.07)}
.filter-pill.danger{color:var(--danger)}
.filter-pill.danger:hover{background:var(--danger-soft)}

.link-list{display:flex;flex-direction:column;gap:7px}
.link-item{border:1px solid var(--border);border-radius:var(--radius-sm);padding:9px 12px;background:var(--surface);display:flex;align-items:center;justify-content:space-between;gap:10px;transition:border-color .15s}
.link-item:hover{border-color:var(--border-strong)}
.link-item.expired{background:var(--surface-subtle);opacity:.82}
.link-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:3px}
.link-top{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.link-slug{font-family:var(--font-mono);font-size:14px;font-weight:700;color:var(--accent);text-decoration:none;word-break:break-all}
.link-slug:hover{text-decoration:underline}
.badge{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;background:var(--surface-subtle);border:1px solid var(--border);color:var(--ink-muted);white-space:nowrap;line-height:1.45}
.badge-html{background:#F0F9FF;border-color:#CCE6FA;color:#0369A1}
.badge-open{background:#F3FBF8;border-color:#D5ECE3;color:#0F766E}
.badge-flip{background:#F5F5FF;border-color:#DBDDFB;color:#4338CA}
.badge-dl{background:#FFFBF2;border-color:#F4E2B8;color:#B45309}
.badge-lock{background:#F3E8FF;border-color:#D8B4FE;color:#6B21A8}
.badge-mask{background:#ECFEFF;border-color:#A5F3FC;color:#0E7490}
.badge-expired{background:var(--danger-soft);border-color:#FECACA;color:var(--danger)}
.link-sub-row{display:flex;align-items:center;gap:8px;min-width:0;font-size:12px;color:var(--ink-soft)}
.link-sub{color:var(--ink-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}
.link-meta{display:inline-flex;align-items:center;gap:8px;flex-shrink:0;white-space:nowrap;font-size:11.5px;color:var(--ink-soft)}
.link-actions{display:flex;align-items:center;gap:5px;flex-wrap:nowrap;justify-content:flex-end;flex-shrink:0}
.link-actions .btn-sm,.link-actions .btn-danger-ghost{min-height:32px;padding:0 9px;font-size:12.5px}
.empty-state{text-align:center;padding:28px 14px;color:var(--ink-soft);font-size:13.5px}

/* Modals */
.modal-backdrop{position:fixed;inset:0;z-index:50;background:rgba(24,24,27,.5);backdrop-filter:blur(3px);display:grid;place-items:center;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}
.modal{width:100%;max-width:460px;max-height:90dvh;overflow-y:auto;background:var(--surface);border-radius:var(--radius-lg);padding:20px;box-shadow:0 20px 60px rgba(24,24,27,.24)}
.modal h3{margin:0 0 12px;font-size:17px;font-weight:700}
.modal-body-pre{margin:0;white-space:pre-line;font-size:13.5px;line-height:1.65;color:var(--ink-muted)}
.modal-footer{margin-top:16px;display:flex;justify-content:flex-end;gap:8px}
.big-modal{width:100%;max-width:740px;background:#FFF;border-radius:22px;padding:28px 22px;text-align:center;box-shadow:0 24px 80px rgba(0,0,0,.28);max-height:90dvh;overflow-y:auto}
.big-modal-title{font-size:clamp(18px,3vw,26px);font-weight:700;color:var(--ink);margin:0 0 6px}
.big-modal-hint{font-size:13.5px;color:var(--ink-muted);margin-bottom:16px}
.big-modal-qr{width:min(250px,62vw);height:min(250px,62vw);margin:0 auto 16px;background:#FFF;border:1px solid var(--border);border-radius:16px;padding:10px}
.big-modal-qr svg{width:100%;height:100%;display:block}
.big-modal-url{font-family:var(--font-mono);font-size:clamp(20px,5vw,44px);font-weight:700;color:var(--ink);word-break:break-all;margin:0 0 18px}
.toast{position:fixed;bottom:max(20px,calc(12px + env(safe-area-inset-bottom)));left:50%;transform:translateX(-50%) translateY(16px);background:#18181B;color:#FFF;padding:9px 16px;border-radius:999px;font-size:13px;font-weight:500;box-shadow:0 10px 28px rgba(0,0,0,.22);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;z-index:80;max-width:calc(100vw - 32px);text-align:center}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

@media(max-width:680px){
  .stat-pill{display:none}
  .card{padding:14px}
  .search-input{width:100%}
  .list-controls{width:100%}
  .filter-pills{width:100%;display:grid;grid-template-columns:repeat(3,1fr)}
  .link-item{flex-direction:column;align-items:stretch;padding:9px 10px;gap:7px}
  .link-sub-row{flex-direction:column;align-items:flex-start;gap:2px}
  .link-sub{max-width:100%}
  .link-actions{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;width:100%}
  .link-actions .btn-sm,.link-actions .btn-danger-ghost{width:100%;min-height:38px;padding:0 3px;font-size:12px}
  .result-actions{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
  .result-actions .btn{width:100%}
}
</style>
</head>
<body>
  <section id="lockScreen" class="lock-shell ${authenticated ? "hidden" : ""}">
    <form id="loginForm" class="lock-card" autocomplete="off">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div class="brand-mark"><span class="brand-dot"></span><span data-i18n="appName">${t.appName}</span></div>
        <select id="lockLangSelect" class="lang-select" aria-label="Language">
          <option value="zh-TW">繁中</option><option value="en">EN</option><option value="ko">한국어</option>
        </select>
      </div>
      <h1 data-i18n="lockTitle">${t.lockTitle}</h1>
      <p data-i18n="lockDesc">${t.lockDesc}</p>
      <div id="loginError" class="error-box hidden" style="margin-bottom:12px;"></div>
      <div class="password-wrap">
        <input id="passwordInput" type="password" inputmode="text" data-i18n-ph="pwPlaceholder" placeholder="${t.pwPlaceholder}" required autofocus>
        <button id="togglePwBtn" type="button" class="toggle-pw" data-i18n="show">${t.show}</button>
      </div>
      <button id="loginSubmitBtn" type="submit" class="btn btn-primary btn-full" data-i18n="unlockBtn">${t.unlockBtn}</button>
    </form>
  </section>

  <div id="appShell" class="${authenticated ? "" : "hidden"}">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="topbar-meta">
          <span class="brand-mark"><span class="brand-dot"></span><span data-i18n="appName">${t.appName}</span></span>
          <span id="statPill" class="stat-pill" data-i18n="loading">${t.loading}</span>
        </div>
        <div class="topbar-actions">
          <select id="langSelect" class="lang-select" aria-label="Language">
            <option value="zh-TW">繁中</option><option value="en">EN</option><option value="ko">한국어</option>
          </select>
          <button id="installAppBtn" type="button" class="btn btn-secondary btn-sm hidden" data-i18n="installApp">${t.installApp}</button>
          <button id="logoutBtn" type="button" class="btn btn-ghost" data-i18n="logout">${t.logout}</button>
        </div>
      </div>
    </header>

    <main class="container">
      <section id="resultBanner" class="result-banner hidden" aria-live="polite">
        <div class="result-left">
          <div id="resultQr" class="result-qr" role="button" tabindex="0" aria-label="QR Code"></div>
          <div class="result-info">
            <div id="resultLabel" class="result-label"></div>
            <a id="resultUrl" class="result-url" href="#" target="_blank" rel="noopener"></a>
          </div>
        </div>
        <div class="result-actions">
          <button id="resultCopyBtn" type="button" class="btn btn-primary btn-sm" data-i18n="resultCopy">${t.resultCopy}</button>
          <button id="resultQrDlBtn" type="button" class="btn btn-secondary btn-sm" data-i18n="resultQrDl">${t.resultQrDl}</button>
          <button id="resultBigBtn" type="button" class="btn btn-secondary btn-sm" data-i18n="resultBig">${t.resultBig}</button>
          <a id="resultOpenBtn" class="btn btn-secondary btn-sm" href="#" target="_blank" rel="noopener" data-i18n="resultOpen">${t.resultOpen}</a>
        </div>
      </section>

      <section class="card">
        <div class="tabs" role="tablist">
          <button id="tabUrlBtn" type="button" class="tab-btn active" role="tab" aria-selected="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            <span data-i18n="tabUrl">${t.tabUrl}</span>
          </button>
          <button id="tabFileBtn" type="button" class="tab-btn" role="tab" aria-selected="false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <span data-i18n="tabFile">${t.tabFile}</span>
          </button>
        </div>

        <form id="urlForm" class="form-grid">
          <div class="field">
            <label class="field-label" for="rawUrlInput"><span data-i18n="urlFieldLabel">${t.urlFieldLabel}</span><span class="field-hint" data-i18n="urlFieldHint">${t.urlFieldHint}</span></label>
            <input id="rawUrlInput" class="input" type="url" placeholder="https://drive.google.com/file/d/..." required>
            <div id="urlDetectBanner" class="detect-banner hidden"></div>
          </div>
          <div class="field">
            <label class="field-label" for="urlSlugInput"><span data-i18n="slugLabel">${t.slugLabel}</span><span class="field-hint" data-i18n="slugHint">${t.slugHint}</span></label>
            <div class="slug-group">
              <span class="slug-prefix">${hostDisplay}/</span>
              <input id="urlSlugInput" class="slug-input" type="text" placeholder="ppt1" required maxlength="64" autocomplete="off">
              <button id="urlRandSlugBtn" type="button" class="slug-rand-btn" data-i18n="slugRand">${t.slugRand}</button>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="urlTitleInput"><span data-i18n="titleLabel">${t.titleLabel}</span><span class="field-hint" data-i18n="titleHint">${t.titleHint}</span></label>
            <input id="urlTitleInput" class="input" type="text" data-i18n-ph="titleUrlPh" placeholder="${t.titleUrlPh}" maxlength="100">
          </div>

          <div class="field">
            <div class="field-label">
              <span data-i18n="behaviorLabel">${t.behaviorLabel}</span>
              <button id="driveHelpBtn" type="button" class="help-link" aria-expanded="false">
                <span data-i18n="driveHelpBtn">${t.driveHelpBtn}</span>
              </button>
            </div>
            <div id="driveHelpPanel" class="help-panel hidden" data-i18n="driveHelpBody">${t.driveHelpBody}</div>
            <div class="mode-grid-2" id="urlModeGroup">
              <label class="mode-option m-open selected"><input type="radio" name="urlMode" value="open" checked>
                <span class="mode-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg><span data-i18n="modeOpen">${t.modeOpen}</span></span>
                <span class="mode-sub" data-i18n="modeOpenUrlSub">${t.modeOpenUrlSub}</span>
              </label>
              <label class="mode-option m-dl"><input type="radio" name="urlMode" value="download">
                <span class="mode-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span data-i18n="modeDl">${t.modeDl}</span></span>
                <span class="mode-sub" data-i18n="modeDlUrlSub">${t.modeDlUrlSub}</span>
              </label>
              <label class="mode-option m-flip"><input type="radio" name="urlMode" value="flipbook">
                <span class="mode-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><span data-i18n="modeFlip">${t.modeFlip}</span></span>
                <span class="mode-sub" data-i18n="modeFlipUrlSub">${t.modeFlipUrlSub}</span>
              </label>
              <label class="mode-option m-html"><input type="radio" name="urlMode" value="html">
                <span class="mode-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg><span data-i18n="modeHtml">${t.modeHtml}</span></span>
                <span class="mode-sub" data-i18n="modeHtmlUrlSub">${t.modeHtmlUrlSub}</span>
              </label>
            </div>
          </div>

          <div class="field">
            <span class="field-label" data-i18n="ttlLabel">${t.ttlLabel}</span>
            <div class="ttl-row" id="urlTtlRow">
              <button type="button" class="ttl-chip" data-days="1" data-i18n="ttl1">${t.ttl1}</button>
              <button type="button" class="ttl-chip active" data-days="3" data-i18n="ttl3">${t.ttl3}</button>
              <button type="button" class="ttl-chip" data-days="0" data-i18n="ttl0">${t.ttl0}</button>
              <input id="urlCustomDays" class="ttl-custom-input" type="number" min="1" max="3650" data-i18n-ph="ttlCustomPh" placeholder="${t.ttlCustomPh}">
            </div>
          </div>

          <div class="opts-row">
            <label class="checkbox-label"><input id="urlRequirePwInput" type="checkbox"><span data-i18n="requirePw">${t.requirePw}</span></label>
            <label class="checkbox-label"><input id="urlMaskInput" type="checkbox"><span data-i18n="maskUrlLabel">${t.maskUrlLabel}</span></label>
          </div>
          <div id="urlPwWrap" class="pw-input-group hidden">
            <input id="urlPwInput" class="slug-input" type="text" data-i18n-ph="pwLinkPh" placeholder="${t.pwLinkPh}" maxlength="64" autocomplete="off">
            <button id="urlRandPwBtn" type="button" class="slug-rand-btn" data-i18n="randPin">${t.randPin}</button>
          </div>
          <div id="urlMaskHint" class="micro-hint hidden" data-i18n="maskUrlHint">${t.maskUrlHint}</div>

          <div id="urlFormError" class="error-box hidden"></div>
          <button id="urlSubmitBtn" type="submit" class="btn btn-primary btn-full" data-i18n="createUrlBtn">${t.createUrlBtn}</button>
        </form>

        <form id="fileForm" class="form-grid hidden">
          <div class="field">
            <label class="field-label"><span data-i18n="fileFieldLabel">${t.fileFieldLabel}</span><span id="fileFieldHint" class="field-hint">${t.fileFieldHint.replace("{mb}", String(maxUploadMb))}</span></label>
            <div id="dropzone" class="dropzone" tabindex="0" role="button">
              <input id="fileInput" type="file" class="hidden">
              <div class="dropzone-title" data-i18n="dropTitle">${t.dropTitle}</div>
              <div class="dropzone-sub" data-i18n="dropSub">${t.dropSub}</div>
              <div id="filePickedBadge" class="file-picked hidden">
                <span id="filePickedName" class="file-picked-name"></span>
                <span id="filePickedSize" class="field-hint"></span>
              </div>
            </div>
            <div id="fileDetectBanner" class="detect-banner hidden"></div>
            <div id="nonPdfFlipWarn" class="warn-box hidden">
              <span data-i18n="nonPdfFlipWarn">${t.nonPdfFlipWarn}</span>
              <button id="switchToDlBtn" type="button" class="btn-warn" data-i18n="switchToDlBtn">${t.switchToDlBtn}</button>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="fileSlugInput"><span data-i18n="slugLabel">${t.slugLabel}</span><span class="field-hint" data-i18n="slugHint">${t.slugHint}</span></label>
            <div class="slug-group">
              <span class="slug-prefix">${hostDisplay}/</span>
              <input id="fileSlugInput" class="slug-input" type="text" placeholder="slides1" required maxlength="64" autocomplete="off">
              <button id="fileRandSlugBtn" type="button" class="slug-rand-btn" data-i18n="slugRand">${t.slugRand}</button>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="fileTitleInput"><span data-i18n="titleLabel">${t.titleLabel}</span><span class="field-hint" data-i18n="titleHint">${t.titleHint}</span></label>
            <input id="fileTitleInput" class="input" type="text" data-i18n-ph="titleFilePh" placeholder="${t.titleFilePh}" maxlength="100">
          </div>

          <div class="field">
            <div class="field-label">
              <span data-i18n="featureLabel">${t.featureLabel}</span>
              <button id="fileInfoBtn" type="button" class="help-link">
                <span data-i18n="infoBtn">${t.infoBtn}</span>
              </button>
            </div>
            <div class="mode-grid-3" id="fileModeGroup">
              <label class="mode-option m-open selected"><input type="radio" name="fileMode" value="open" checked>
                <span class="mode-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg><span data-i18n="modeOpen">${t.modeOpen}</span></span>
                <span class="mode-sub" data-i18n="modeOpenFileSub">${t.modeOpenFileSub}</span>
              </label>
              <label class="mode-option m-dl"><input type="radio" name="fileMode" value="download">
                <span class="mode-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg><span data-i18n="modeDl">${t.modeDl}</span></span>
                <span class="mode-sub" data-i18n="modeDlFileSub">${t.modeDlFileSub}</span>
              </label>
              <label class="mode-option m-flip"><input type="radio" name="fileMode" value="flipbook">
                <span class="mode-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg><span data-i18n="modeFlip">${t.modeFlip}</span></span>
                <span class="mode-sub" data-i18n="modeFlipFileSub">${t.modeFlipFileSub}</span>
              </label>
            </div>
          </div>

          <div class="field">
            <span class="field-label" data-i18n="ttlLabel">${t.ttlLabel}</span>
            <div class="ttl-row" id="fileTtlRow">
              <button type="button" class="ttl-chip" data-days="1" data-i18n="ttl1">${t.ttl1}</button>
              <button type="button" class="ttl-chip active" data-days="3" data-i18n="ttl3">${t.ttl3}</button>
              <button type="button" class="ttl-chip" data-days="0" data-i18n="ttl0">${t.ttl0}</button>
              <input id="fileCustomDays" class="ttl-custom-input" type="number" min="1" max="3650" data-i18n-ph="ttlCustomPh" placeholder="${t.ttlCustomPh}">
            </div>
          </div>

          <div class="opts-row">
            <label class="checkbox-label"><input id="fileRequirePwInput" type="checkbox"><span data-i18n="requirePw">${t.requirePw}</span></label>
            <label class="checkbox-label"><input id="fileMaskInput" type="checkbox" checked disabled><span data-i18n="maskUrlLabel">${t.maskUrlLabel}</span></label>
          </div>
          <div id="filePwWrap" class="pw-input-group hidden">
            <input id="filePwInput" class="slug-input" type="text" data-i18n-ph="pwLinkPh" placeholder="${t.pwLinkPh}" maxlength="64" autocomplete="off">
            <button id="fileRandPwBtn" type="button" class="slug-rand-btn" data-i18n="randPin">${t.randPin}</button>
          </div>

          <div id="fileFormError" class="error-box hidden"></div>
          <button id="fileSubmitBtn" type="submit" class="btn btn-primary btn-full" data-i18n="uploadFileBtn">${t.uploadFileBtn}</button>
        </form>
      </section>

      <section class="card">
        <div class="list-header">
          <h2 data-i18n="listTitle">${t.listTitle}</h2>
          <div class="list-controls">
            <input id="searchInput" class="search-input" type="search" data-i18n-ph="searchPh" placeholder="${t.searchPh}">
            <div class="filter-pills" id="filterPills">
              <button type="button" class="filter-pill active" data-filter="active" data-i18n="filterActive">${t.filterActive}</button>
              <button type="button" class="filter-pill" data-filter="expired" data-i18n="filterExpired">${t.filterExpired}</button>
              <button type="button" class="filter-pill danger" id="deleteAllBtn" data-i18n="deleteAllBtn">${t.deleteAllBtn}</button>
            </div>
          </div>
        </div>
        <div id="linkList" class="link-list"><div class="empty-state" data-i18n="loading">${t.loading}</div></div>
      </section>
    </main>
  </div>

  <div id="infoModalBackdrop" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="infoModalTitle">
    <div class="modal">
      <h3 id="infoModalTitle" data-i18n="infoModalTitle">${t.infoModalTitle}</h3>
      <p id="infoModalBody" class="modal-body-pre">${t.infoModalBody.replace("{mb}", String(maxUploadMb))}</p>
      <div class="modal-footer">
        <button id="infoModalCloseBtn" type="button" class="btn btn-primary btn-sm" data-i18n="gotIt">${t.gotIt}</button>
      </div>
    </div>
  </div>

  <div id="editModalBackdrop" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="editModalTitle">
    <form id="editForm" class="modal">
      <h3 id="editModalTitle">${t.editTitle}</h3>
      <input id="editSlugHidden" type="hidden">
      <div class="form-grid">
        <div class="field"><label class="field-label" for="editTitleInput" data-i18n="titleLabel">${t.titleLabel}</label><input id="editTitleInput" class="input" type="text" maxlength="100"></div>
        <div id="editUrlField" class="field"><label class="field-label" for="editUrlInput" data-i18n="editUrlLabel">${t.editUrlLabel}</label><input id="editUrlInput" class="input" type="url"></div>
        <div class="field"><label class="field-label" for="editModeSelect" data-i18n="editModeLabel">${t.editModeLabel}</label>
          <select id="editModeSelect" class="select">
            <option value="open" data-i18n="modeOpen">${t.modeOpen}</option>
            <option value="download" data-i18n="modeDl">${t.modeDl}</option>
            <option value="flipbook" data-i18n="modeFlip">${t.modeFlip}</option>
            <option value="html" data-i18n="modeHtml">${t.modeHtml}</option>
          </select>
        </div>
        <div class="field"><label class="field-label" for="editTtlSelect" data-i18n="editTtlLabel">${t.editTtlLabel}</label>
          <select id="editTtlSelect" class="select">
            <option value="keep" data-i18n="editTtlKeep">${t.editTtlKeep}</option>
            <option value="1" data-i18n="editTtl1">${t.editTtl1}</option>
            <option value="3" data-i18n="editTtl3">${t.editTtl3}</option>
            <option value="7" data-i18n="editTtl7">${t.editTtl7}</option>
            <option value="30" data-i18n="editTtl30">${t.editTtl30}</option>
            <option value="0" data-i18n="editTtl0">${t.editTtl0}</option>
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="editPasswordMode"><span data-i18n="editPwLabel">${t.editPwLabel}</span><span id="editPasswordStatus" class="field-hint"></span></label>
          <select id="editPasswordMode" class="select">
            <option value="keep" data-i18n="editPwKeep">${t.editPwKeep}</option>
            <option value="set" data-i18n="editPwSet">${t.editPwSet}</option>
            <option value="clear" data-i18n="editPwClear">${t.editPwClear}</option>
          </select>
          <div id="editPwWrap" class="pw-input-group hidden" style="margin-top:6px;">
            <input id="editPwInput" class="slug-input" type="text" data-i18n-ph="editPwNewPh" placeholder="${t.editPwNewPh}" maxlength="64" autocomplete="off">
            <button id="editRandPwBtn" type="button" class="slug-rand-btn" data-i18n="randPin">${t.randPin}</button>
          </div>
        </div>
        <div id="editMaskField" class="field">
          <label class="checkbox-label"><input id="editMaskInput" type="checkbox"><span data-i18n="maskUrlLabel">${t.maskUrlLabel}</span></label>
        </div>
        <div id="editError" class="error-box hidden"></div>
      </div>
      <div class="modal-footer">
        <button id="editCancelBtn" type="button" class="btn btn-secondary btn-sm" data-i18n="cancel">${t.cancel}</button>
        <button id="editSaveBtn" type="submit" class="btn btn-primary btn-sm" data-i18n="save">${t.save}</button>
      </div>
    </form>
  </div>

  <div id="bigModalBackdrop" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="big-modal">
      <div id="bigModalTitle" class="big-modal-title hidden"></div>
      <div id="bigModalHint" class="big-modal-hint"></div>
      <div id="bigModalQr" class="big-modal-qr"></div>
      <div id="bigModalUrl" class="big-modal-url"></div>
      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
        <button id="bigCopyBtn" type="button" class="btn btn-primary" data-i18n="bigCopy">${t.bigCopy}</button>
        <button id="bigQrDlBtn" type="button" class="btn btn-secondary" data-i18n="bigQrDl">${t.bigQrDl}</button>
        <button id="bigCloseBtn" type="button" class="btn btn-secondary" data-i18n="close">${t.close}</button>
      </div>
    </div>
  </div>

  <div id="iosInstallBackdrop" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="iosInstallTitle">
    <div class="modal">
      <h3 id="iosInstallTitle" data-i18n="iosTitle">${t.iosTitle}</h3>
      <p style="margin:0 0 12px;font-size:14px;color:var(--ink-muted);line-height:1.6;" data-i18n="iosDesc">${t.iosDesc}</p>
      <ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.8;color:var(--ink);">
        <li data-i18n="iosStep1">${t.iosStep1}</li>
        <li data-i18n="iosStep2">${t.iosStep2}</li>
      </ol>
      <div class="modal-footer">
        <button id="iosInstallCloseBtn" type="button" class="btn btn-primary btn-sm" data-i18n="gotIt">${t.gotIt}</button>
      </div>
    </div>
  </div>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
<script src="/${safeAdminPath}/qr.js"></script>
<script>
(()=>{
  const DICT=${i18nJson};
  const DEFAULT_LANG="${lang}";
  const ADMIN_BASE="/${safeAdminPath}",API_BASE=ADMIN_BASE+"/api",MAX_MB=${maxUploadMb},MAX_BYTES=MAX_MB*1024*1024,ORIGIN=location.origin,HOST_DISPLAY=location.host;
  const HOST_SAFE=HOST_DISPLAY.replace(/[^a-zA-Z0-9._-]/g,"_");
  let lang=(localStorage.getItem("app_lang")||DEFAULT_LANG);
  if(!DICT[lang])lang=DEFAULT_LANG;
  let links=[],currentFilter="active",urlTtlDays=3,fileTtlDays=3,pickedFile=null,toastTimer=null;
  const $=id=>document.getElementById(id);
  function tr(k,vars){
    let s=(DICT[lang]&&DICT[lang][k])||DICT["zh-TW"][k]||k;
    if(vars)for(const [vk,vv] of Object.entries(vars))s=s.replace("{"+vk+"}",String(vv));
    return s;
  }
  function applyLang(next){
    if(DICT[next])lang=next;
    try{localStorage.setItem("app_lang",lang);}catch{}
    document.documentElement.lang=lang;
    document.title=tr("appName");
    if($("langSelect"))$("langSelect").value=lang;
    if($("lockLangSelect"))$("lockLangSelect").value=lang;
    document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=tr(el.dataset.i18n);});
    document.querySelectorAll("[data-i18n-ph]").forEach(el=>{el.placeholder=tr(el.dataset.i18nPh);});
    if($("fileFieldHint"))$("fileFieldHint").textContent=tr("fileFieldHint",{mb:MAX_MB});
    if($("infoModalBody"))$("infoModalBody").textContent=tr("infoModalBody",{mb:MAX_MB});
    if(links.length)renderLinks();
  }
  $("langSelect").addEventListener("change",e=>applyLang(e.target.value));
  $("lockLangSelect").addEventListener("change",e=>applyLang(e.target.value));

  function showToast(m){const el=$("toast");el.textContent=m;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
  function showError(id,m){const el=$(id);el.textContent=m||"";el.classList.toggle("hidden",!m);}
  async function apiFetch(p,o={}){
    const headers=Object.assign({"X-Requested-With":"linkdeck-admin"},o.headers||{});
    let res;
    try{res=await fetch(API_BASE+p,Object.assign({},o,{headers}));}
    catch{throw new Error("Network error / file read interrupted");}
    let data={};try{data=await res.json();}catch{}
    if(res.status===401&&p!=="/login"){enterLockMode();throw new Error("Session expired");}
    if(!res.ok){const err=new Error(data.error||"Error ("+res.status+")");err.status=res.status;throw err;}
    return data;
  }
  function enterLockMode(){$("appShell").classList.add("hidden");$("lockScreen").classList.remove("hidden");$("passwordInput").value="";$("passwordInput").focus();}
  function enterAppMode(){$("lockScreen").classList.add("hidden");$("appShell").classList.remove("hidden");loadLinks();}
  $("togglePwBtn").addEventListener("click",()=>{const i=$("passwordInput"),p=i.type==="password";i.type=p?"text":"password";$("togglePwBtn").textContent=tr(p?"hide":"show");});
  $("loginForm").addEventListener("submit",async e=>{
    e.preventDefault();showError("loginError","");const b=$("loginSubmitBtn");b.disabled=true;b.textContent=tr("verifying");
    try{await apiFetch("/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:$("passwordInput").value})});enterAppMode();}
    catch(err){showError("loginError",err.message);$("passwordInput").select();}
    finally{b.disabled=false;b.textContent=tr("unlockBtn");}
  });
  $("logoutBtn").addEventListener("click",async()=>{try{await apiFetch("/logout",{method:"POST"});}catch{}enterLockMode();showToast(tr("toastLoggedOut"));});
  function switchTab(t){const u=t==="url";$("tabUrlBtn").classList.toggle("active",u);$("tabUrlBtn").setAttribute("aria-selected",String(u));$("tabFileBtn").classList.toggle("active",!u);$("tabFileBtn").setAttribute("aria-selected",String(!u));$("urlForm").classList.toggle("hidden",!u);$("fileForm").classList.toggle("hidden",u);}
  $("tabUrlBtn").addEventListener("click",()=>switchTab("url"));$("tabFileBtn").addEventListener("click",()=>switchTab("file"));
  $("driveHelpBtn").addEventListener("click",()=>{const p=$("driveHelpPanel"),h=p.classList.toggle("hidden");$("driveHelpBtn").setAttribute("aria-expanded",String(!h));});
  $("fileInfoBtn").addEventListener("click",()=>$("infoModalBackdrop").classList.remove("hidden"));
  $("infoModalCloseBtn").addEventListener("click",()=>$("infoModalBackdrop").classList.add("hidden"));
  $("infoModalBackdrop").addEventListener("click",e=>{if(e.target===$("infoModalBackdrop"))$("infoModalBackdrop").classList.add("hidden");});
  $("urlMaskInput").addEventListener("change",()=>$("urlMaskHint").classList.toggle("hidden",!$("urlMaskInput").checked));

  function isPickedPdf(){return Boolean(pickedFile&&(pickedFile.name.toLowerCase().endsWith(".pdf")||(pickedFile.type||"").toLowerCase().startsWith("application/pdf")));}
  function syncNonPdfWarn(){
    const m=document.querySelector('input[name="fileMode"]:checked')?.value;
    const bad=Boolean(pickedFile&&m==="flipbook"&&!isPickedPdf());
    $("nonPdfFlipWarn").classList.toggle("hidden",!bad);
    return bad;
  }
  function bindMode(id){
    const g=$(id);
    g.addEventListener("change",()=>{
      g.querySelectorAll(".mode-option").forEach(l=>l.classList.toggle("selected",l.querySelector("input").checked));
      if(id==="fileModeGroup")syncNonPdfWarn();
    });
  }
  bindMode("urlModeGroup");bindMode("fileModeGroup");
  function setRadio(id,n,v){
    $(id).querySelectorAll('input[name="'+n+'"]').forEach(i=>{i.checked=i.value===v;i.closest(".mode-option").classList.toggle("selected",i.checked);});
    if(id==="fileModeGroup")syncNonPdfWarn();
  }
  $("switchToDlBtn").addEventListener("click",()=>setRadio("fileModeGroup","fileMode","download"));

  function bindTtl(rId,cId,set){
    const r=$(rId),c=$(cId);
    r.querySelectorAll(".ttl-chip").forEach(ch=>ch.addEventListener("click",()=>{r.querySelectorAll(".ttl-chip").forEach(x=>x.classList.remove("active"));ch.classList.add("active");c.value="";set(Number(ch.dataset.days));}));
    c.addEventListener("input",()=>{const v=Number(c.value);if(v>0){r.querySelectorAll(".ttl-chip").forEach(x=>x.classList.remove("active"));set(Math.floor(v));}});
  }
  bindTtl("urlTtlRow","urlCustomDays",d=>{urlTtlDays=d;});bindTtl("fileTtlRow","fileCustomDays",d=>{fileTtlDays=d;});

  function genRand(){const ch="abcdefghjkmnpqrstuvwxyz23456789",a=new Uint8Array(5);crypto.getRandomValues(a);return Array.from(a,b=>ch[b%ch.length]).join("");}
  function cleanSlug(i){i.value=i.value.replace(/[ \t]+/g,"-").replace(/[^a-zA-Z0-9._-]/g,"").toLowerCase();}
  $("urlRandSlugBtn").addEventListener("click",()=>{$("urlSlugInput").value=genRand();});
  $("fileRandSlugBtn").addEventListener("click",()=>{$("fileSlugInput").value=genRand();});
  $("urlSlugInput").addEventListener("input",e=>cleanSlug(e.target));
  $("fileSlugInput").addEventListener("input",e=>cleanSlug(e.target));
  $("rawUrlInput").addEventListener("input",()=>{
    const v=$("rawUrlInput").value.trim(),b=$("urlDetectBanner");if(!v){b.classList.add("hidden");return;}
    try{
      const u=new URL(v),h=u.hostname.toLowerCase();
      if(h==="drive.google.com"||h==="drive.usercontent.google.com"){b.textContent=tr("detectDrive");b.classList.remove("hidden");}
      else if(h==="docs.google.com"&&u.pathname.includes("/presentation/")){b.textContent=tr("detectSlides");b.classList.remove("hidden");}
      else if(h==="docs.google.com"&&u.pathname.includes("/document/")){b.textContent=tr("detectDocs");b.classList.remove("hidden");}
      else if(h==="docs.google.com"&&u.pathname.includes("/spreadsheets/")){b.textContent=tr("detectSheets");b.classList.remove("hidden");}
      else b.classList.add("hidden");
    }catch{b.classList.add("hidden");}
  });
  function fmtBytes(n){if(n==null)return"";if(n<1024)return n+" B";if(n<1048576)return(n/1024).toFixed(1)+" KB";return(n/1048576).toFixed(2)+" MB";}
  async function handleFile(f){
    showError("fileFormError","");if(!f)return;
    if(f.size>MAX_BYTES){showError("fileFormError","File exceeds "+MAX_MB+" MB limit.");return;}
    try{const buf=await f.arrayBuffer();pickedFile=new File([buf],f.name,{type:f.type||"application/octet-stream"});}
    catch{pickedFile=f;}
    $("filePickedName").textContent=f.name;$("filePickedSize").textContent=fmtBytes(f.size);$("filePickedBadge").classList.remove("hidden");
    const lo=f.name.toLowerCase(),b=$("fileDetectBanner");
    if(lo.endsWith(".html")||lo.endsWith(".htm")){setRadio("fileModeGroup","fileMode","open");b.textContent=tr("detectHtml");b.classList.remove("hidden");}
    else if(lo.endsWith(".pdf")){setRadio("fileModeGroup","fileMode","flipbook");b.textContent=tr("detectPdf");b.classList.remove("hidden");}
    else if(/[.](png|jpe?g|gif|webp|svg)$/.test(lo)){setRadio("fileModeGroup","fileMode","open");b.textContent=tr("detectImg");b.classList.remove("hidden");}
    else{setRadio("fileModeGroup","fileMode","download");b.textContent=tr("detectOther");b.classList.remove("hidden");}
  }
  const dz=$("dropzone"),fi=$("fileInput");
  dz.addEventListener("click",()=>fi.click());
  dz.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fi.click();}});
  fi.addEventListener("change",()=>handleFile(fi.files[0]));
  dz.addEventListener("dragover",e=>{e.preventDefault();dz.classList.add("dragover");});
  dz.addEventListener("dragleave",()=>dz.classList.remove("dragover"));
  dz.addEventListener("drop",e=>{e.preventDefault();dz.classList.remove("dragover");if(e.dataTransfer.files[0])handleFile(e.dataTransfer.files[0]);});

  function genRandPin(){const a=new Uint32Array(1);crypto.getRandomValues(a);return String(a[0]%10000).padStart(4,"0");}
  function bindPwToggle(chkId,wrapId,inpId,randId){
    const chk=$(chkId),wrap=$(wrapId),inp=$(inpId);
    chk.addEventListener("change",()=>{wrap.classList.toggle("hidden",!chk.checked);inp.required=chk.checked;if(chk.checked)inp.focus();else inp.value="";});
    $(randId).addEventListener("click",()=>{inp.value=genRandPin();inp.focus();});
  }
  bindPwToggle("urlRequirePwInput","urlPwWrap","urlPwInput","urlRandPwBtn");
  bindPwToggle("fileRequirePwInput","filePwWrap","filePwInput","fileRandPwBtn");
  $("editRandPwBtn").addEventListener("click",()=>{$("editPwInput").value=genRandPin();$("editPwInput").focus();});
  $("editPasswordMode").addEventListener("change",()=>{
    const isSet=$("editPasswordMode").value==="set";
    $("editPwWrap").classList.toggle("hidden",!isSet);
    $("editPwInput").required=isSet;
    if(isSet)$("editPwInput").focus();
    else $("editPwInput").value="";
  });

  function renderQrInto(el,u){if(window.linkdeckQr){el.innerHTML=window.linkdeckQr.toSvg(u,{margin:2,fg:"#18181B",bg:"#FFFFFF",ecLevel:"M"});}}
  async function downloadQrFor(shortLabel,fullUrl,slug){
    if(!window.linkdeckQr)return;
    const safe=(slug||"link").replace(/[^a-zA-Z0-9._-]/g,"_");
    try{await window.linkdeckQr.downloadPng(fullUrl,{label:shortLabel,filename:HOST_SAFE+"-"+safe+"-qr.png",size:1024,ecLevel:"M"});showToast(tr("resultQrDl")+": "+safe);}
    catch{}
  }
  function showResult(l){
    const full=ORIGIN+"/"+l.slug,sd=HOST_DISPLAY+"/"+l.slug;
    $("resultLabel").textContent=(l.type==="file"?tr("resultCreatedFile"):tr("resultCreatedUrl"))+(l.mask_url?" · "+tr("badgeMask"):"")+(l.has_password?" · "+tr("badgeLock"):"")+" ("+(l.expires_at?fmtRem(l.expires_at):tr("remPermanent"))+")";
    $("resultUrl").textContent=full;$("resultUrl").href=full;$("resultOpenBtn").href=full;
    $("resultBanner").dataset.url=full;$("resultBanner").dataset.short=sd;$("resultBanner").dataset.slug=l.slug;$("resultBanner").dataset.hasPassword=l.has_password?"1":"0";$("resultBanner").dataset.title=l.title||"";
    renderQrInto($("resultQr"),full);
    $("resultBanner").classList.remove("hidden");$("resultBanner").scrollIntoView({behavior:"smooth",block:"nearest"});
  }
  async function copyText(t){try{await navigator.clipboard.writeText(t);}catch{const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();document.execCommand("copy");a.remove();}showToast(tr("toastCopied",{text:t}));}
  $("resultCopyBtn").addEventListener("click",()=>copyText($("resultBanner").dataset.url));
  $("resultQrDlBtn").addEventListener("click",()=>downloadQrFor($("resultBanner").dataset.short,$("resultBanner").dataset.url,$("resultBanner").dataset.slug));
  $("resultBigBtn").addEventListener("click",()=>openBig($("resultBanner").dataset.short,$("resultBanner").dataset.url,$("resultBanner").dataset.slug,$("resultBanner").dataset.hasPassword==="1",$("resultBanner").dataset.title));
  $("resultQr").addEventListener("click",()=>openBig($("resultBanner").dataset.short,$("resultBanner").dataset.url,$("resultBanner").dataset.slug,$("resultBanner").dataset.hasPassword==="1",$("resultBanner").dataset.title));

  function handleDuplicateSlug(inputEl){
    inputEl.scrollIntoView({behavior:"smooth",block:"center"});
    setTimeout(()=>{inputEl.focus();inputEl.select();alert(tr("slugDupAlert"));},120);
  }
  function isDuplicateActiveSlug(val){
    const s=val.trim().toLowerCase();
    return links.some(l=>l.slug===s&&!isExp(l));
  }

  $("urlForm").addEventListener("submit",async e=>{
    e.preventDefault();showError("urlFormError","");
    const needPw=$("urlRequirePwInput").checked,pw=needPw?$("urlPwInput").value.trim():"";
    if(needPw&&!pw){$("urlPwInput").focus();return;}
    if(isDuplicateActiveSlug($("urlSlugInput").value)){handleDuplicateSlug($("urlSlugInput"));return;}
    const b=$("urlSubmitBtn"),m=document.querySelector('input[name="urlMode"]:checked').value;b.disabled=true;b.textContent=tr("creating");
    try{
      const r=await apiFetch("/links",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"url",slug:$("urlSlugInput").value,url:$("rawUrlInput").value,mode:m,title:$("urlTitleInput").value.trim(),ttlDays:urlTtlDays,overwrite:false,password:pw,maskUrl:$("urlMaskInput").checked})});
      showResult(r.link);$("rawUrlInput").value="";$("urlSlugInput").value="";$("urlTitleInput").value="";$("urlRequirePwInput").checked=false;$("urlPwWrap").classList.add("hidden");$("urlPwInput").value="";$("urlPwInput").required=false;$("urlMaskInput").checked=false;$("urlMaskHint").classList.add("hidden");$("urlDetectBanner").classList.add("hidden");showToast(tr("toastCreated"));await loadLinks();
    }catch(err){
      if(err.status===409)handleDuplicateSlug($("urlSlugInput"));
      else showError("urlFormError",err.message);
    }finally{b.disabled=false;b.textContent=tr("createUrlBtn");}
  });
  $("fileForm").addEventListener("submit",async e=>{
    e.preventDefault();showError("fileFormError","");
    if(!pickedFile){showError("fileFormError",tr("dropTitle"));return;}
    if(syncNonPdfWarn()){showError("fileFormError",tr("nonPdfFlipWarn"));return;}
    const needPw=$("fileRequirePwInput").checked,pw=needPw?$("filePwInput").value.trim():"";
    if(needPw&&!pw){$("filePwInput").focus();return;}
    if(isDuplicateActiveSlug($("fileSlugInput").value)){handleDuplicateSlug($("fileSlugInput"));return;}
    const b=$("fileSubmitBtn"),m=document.querySelector('input[name="fileMode"]:checked').value;b.disabled=true;b.textContent=tr("uploading");
    try{
      const fd=new FormData();fd.append("file",pickedFile);fd.append("slug",$("fileSlugInput").value);fd.append("mode",m);fd.append("title",$("fileTitleInput").value.trim());fd.append("ttlDays",String(fileTtlDays));fd.append("overwrite","false");if(pw)fd.append("password",pw);
      const r=await apiFetch("/links",{method:"POST",body:fd});
      showResult(r.link);pickedFile=null;fi.value="";$("filePickedBadge").classList.add("hidden");$("fileDetectBanner").classList.add("hidden");$("nonPdfFlipWarn").classList.add("hidden");$("fileSlugInput").value="";$("fileTitleInput").value="";$("fileRequirePwInput").checked=false;$("filePwWrap").classList.add("hidden");$("filePwInput").value="";$("filePwInput").required=false;showToast(tr("toastUploaded"));await loadLinks();
    }catch(err){
      if(err.status===409)handleDuplicateSlug($("fileSlugInput"));
      else showError("fileFormError",err.message);
    }finally{b.disabled=false;b.textContent=tr("uploadFileBtn");}
  });

  function isExp(l){return l.expires_at!==null&&l.expires_at<=Date.now();}
  function fmtRem(ts){
    if(ts===null)return tr("remPermanent");
    const d=ts-Date.now();if(d<=0)return tr("remExpired");
    const h=Math.floor(d/36e5),days=Math.floor(h/24),rh=h%24;
    if(days>=1)return tr("remDays",{d:days,h:rh});
    return h>=1?tr("remHours",{h}):tr("remMins",{m:Math.max(1,Math.floor(d/6e4))});
  }
  function typeBadge(l){
    if(l.type==="file"){
      const n=(l.filename||"").toLowerCase();
      if(n.endsWith(".html")||n.endsWith(".htm")||(l.content_type||"").startsWith("text/html"))return{t:tr("badgeHtml"),c:"badge badge-html",isHtml:true};
      if(n.endsWith(".pdf"))return{t:tr("badgePdf"),c:"badge"};
      if(n.endsWith(".pptx")||n.endsWith(".ppt"))return{t:tr("badgeSlide"),c:"badge"};
      return{t:tr("badgeFile"),c:"badge"};
    }
    const o=l.original_url||"";
    if(o.includes("drive.google.com")||o.includes("docs.google.com"))return{t:tr("badgeCloud"),c:"badge"};
    return{t:tr("badgeUrl"),c:"badge"};
  }
  function esc(s){return String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
  function renderLinks(){
    const q=$("searchInput").value.trim().toLowerCase(),act=links.filter(l=>!isExp(l)).length;
    $("statPill").textContent=tr("statFmt",{total:links.length,active:act});
    const list=links.filter(l=>{const e=isExp(l);if(currentFilter==="active"&&e)return false;if(currentFilter==="expired"&&!e)return false;if(!q)return true;return[l.slug,l.title,l.filename,l.original_url].filter(Boolean).join(" ").toLowerCase().includes(q);});
    const el=$("linkList");
    if(!list.length){el.innerHTML='<div class="empty-state">'+esc(tr("emptyList"))+'</div>';return;}
    el.innerHTML=list.map(l=>{
      const e=isExp(l),tb=typeBadge(l),full=ORIGIN+"/"+l.slug,sd=HOST_DISPLAY+"/"+l.slug;
      let mt=tr("modeOpen"),mc="badge badge-open";
      if(l.mode==="download"){mt=tr("modeDl");mc="badge badge-dl";}
      else if(l.mode==="flipbook"){mt=tr("modeFlip");mc="badge badge-flip";}
      else if(l.mode==="html"||tb.isHtml){mt=tr("modeHtml");mc="badge badge-html";}
      const sub=l.type==="file"?(l.title?l.title+" · ":"")+(l.filename||"")+(l.file_size?" ("+fmtBytes(l.file_size)+")":""):(l.title?l.title+" · ":"")+(l.original_url||l.target_url||"");
      return '<article class="link-item '+(e?"expired":"")+'" data-slug="'+esc(l.slug)+'"><div class="link-main"><div class="link-top"><a class="link-slug" href="'+esc(full)+'" target="_blank" rel="noopener">'+esc(sd)+'</a><span class="'+tb.c+'">'+esc(tb.t)+'</span><span class="'+mc+'">'+esc(mt)+'</span>'+(l.mask_url?'<span class="badge badge-mask">'+esc(tr("badgeMask"))+'</span>':"")+(l.has_password?'<span class="badge badge-lock">'+esc(tr("badgeLock"))+'</span>':"")+(e?'<span class="badge badge-expired">'+esc(tr("badgeExpired"))+'</span>':"")+'</div><div class="link-sub-row"><div class="link-sub" title="'+esc(sub)+'">'+esc(sub)+'</div><div class="link-meta"><span>'+esc(fmtRem(l.expires_at))+'</span><span>'+esc(tr("clicksFmt",{n:l.clicks}))+'</span></div></div></div><div class="link-actions"><button type="button" class="btn btn-secondary btn-sm" data-act="copy">'+esc(tr("actCopy"))+'</button><button type="button" class="btn btn-secondary btn-sm" data-act="big">'+esc(tr("actBig"))+'</button><button type="button" class="btn btn-secondary btn-sm" data-act="renew">'+esc(tr("actRenew"))+'</button><button type="button" class="btn btn-secondary btn-sm" data-act="edit">'+esc(tr("actEdit"))+'</button><button type="button" class="btn btn-danger-ghost" data-act="delete">'+esc(tr("actDelete"))+'</button></div></article>';
    }).join("");
  }
  async function loadLinks(){try{const d=await apiFetch("/links");links=d.links||[];renderLinks();}catch(err){showToast(err.message);}}
  $("linkList").addEventListener("click",async e=>{
    const b=e.target.closest("button[data-act]");if(!b)return;
    const slug=b.closest(".link-item").dataset.slug,l=links.find(x=>x.slug===slug);if(!l)return;
    const act=b.dataset.act;
    if(act==="copy")copyText(ORIGIN+"/"+slug);
    else if(act==="big")openBig(HOST_DISPLAY+"/"+slug,ORIGIN+"/"+slug,slug,Boolean(l.has_password),l.title||"");
    else if(act==="renew"){b.disabled=true;try{await apiFetch("/links/"+encodeURIComponent(slug),{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({ttlDays:7})});showToast(tr("toastRenewed",{slug}));await loadLinks();}catch(err){showToast(err.message);}finally{b.disabled=false;}}
    else if(act==="edit")openEdit(l);
    else if(act==="delete"){if(!confirm(tr("deleteConfirm",{slug})))return;b.disabled=true;try{await apiFetch("/links/"+encodeURIComponent(slug),{method:"DELETE"});showToast(tr("toastDeleted",{slug}));await loadLinks();}catch(err){showToast(err.message);b.disabled=false;}}
  });
  $("searchInput").addEventListener("input",renderLinks);
  $("filterPills").addEventListener("click",async e=>{
    const p=e.target.closest(".filter-pill");if(!p)return;
    if(p.id==="deleteAllBtn"){
      if(!links.length){showToast(tr("emptyList"));return;}
      if(!confirm(tr("deleteAllConfirm")))return;
      p.disabled=true;
      try{const r=await apiFetch("/links",{method:"DELETE"});showToast(tr("toastDeletedAll",{n:r.deletedCount||0}));await loadLinks();}
      catch(err){showToast(err.message);}finally{p.disabled=false;}
      return;
    }
    currentFilter=p.dataset.filter;
    $("filterPills").querySelectorAll(".filter-pill[data-filter]").forEach(x=>x.classList.toggle("active",x===p));
    renderLinks();
  });

  function openEdit(l){
    showError("editError","");$("editSlugHidden").value=l.slug;$("editModalTitle").textContent=tr("editTitle")+" "+HOST_DISPLAY+"/"+l.slug;
    const canFlip=l.type==="url"||(l.type==="file"&&((l.filename||"").toLowerCase().endsWith(".pdf")||(l.content_type||"").toLowerCase().startsWith("application/pdf")));
    const flipOpt=$("editModeSelect").querySelector('option[value="flipbook"]');
    if(flipOpt){flipOpt.hidden=!canFlip;flipOpt.disabled=!canFlip;}
    const htmlOpt=$("editModeSelect").querySelector('option[value="html"]');
    if(htmlOpt){htmlOpt.hidden=l.type!=="url";htmlOpt.disabled=l.type!=="url";}
    $("editTitleInput").value=l.title||"";$("editModeSelect").value=l.mode;$("editTtlSelect").value="keep";
    $("editPasswordStatus").textContent=l.has_password?tr("editPwHas"):tr("editPwNone");
    $("editPasswordMode").value="keep";
    $("editPasswordMode").querySelector('option[value="clear"]').hidden=!l.has_password;
    $("editPwWrap").classList.add("hidden");$("editPwInput").value="";$("editPwInput").required=false;
    const u=l.type==="url";$("editUrlField").classList.toggle("hidden",!u);$("editUrlInput").value=u?(l.original_url||l.target_url||""):"";$("editUrlInput").required=u;
    $("editMaskField").classList.toggle("hidden",!u);$("editMaskInput").checked=Boolean(l.mask_url);
    $("editModalBackdrop").classList.remove("hidden");
  }
  function closeEdit(){$("editModalBackdrop").classList.add("hidden");}
  $("editCancelBtn").addEventListener("click",closeEdit);$("editModalBackdrop").addEventListener("click",e=>{if(e.target===$("editModalBackdrop"))closeEdit();});
  $("editForm").addEventListener("submit",async e=>{
    e.preventDefault();showError("editError","");
    const slug=$("editSlugHidden").value,tc=$("editTtlSelect").value,pm=$("editPasswordMode").value;
    const p={title:$("editTitleInput").value.trim(),mode:$("editModeSelect").value,passwordAction:pm};
    if(!$("editUrlField").classList.contains("hidden")){p.url=$("editUrlInput").value.trim();p.maskUrl=$("editMaskInput").checked;}
    if(tc!=="keep")p.ttlDays=Number(tc);
    if(pm==="set"){const np=$("editPwInput").value.trim();if(!np){$("editPwInput").focus();return;}p.password=np;}
    const b=$("editSaveBtn");b.disabled=true;
    try{await apiFetch("/links/"+encodeURIComponent(slug),{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(p)});closeEdit();showToast(tr("toastUpdated",{slug}));await loadLinks();}
    catch(err){showError("editError",err.message);}finally{b.disabled=false;}
  });
  function openBig(s,f,slug,hasPw,titleText){
    const tEl=$("bigModalTitle");
    tEl.textContent=titleText||"";tEl.classList.toggle("hidden",!titleText);
    $("bigModalHint").textContent=hasPw?tr("bigHintPw"):tr("bigHintFree");
    $("bigModalUrl").textContent=s;$("bigModalBackdrop").dataset.fullUrl=f;$("bigModalBackdrop").dataset.short=s;$("bigModalBackdrop").dataset.slug=slug||"";renderQrInto($("bigModalQr"),f);$("bigModalBackdrop").classList.remove("hidden");
  }
  $("bigCopyBtn").addEventListener("click",()=>copyText($("bigModalBackdrop").dataset.fullUrl));
  $("bigQrDlBtn").addEventListener("click",()=>downloadQrFor($("bigModalBackdrop").dataset.short,$("bigModalBackdrop").dataset.fullUrl,$("bigModalBackdrop").dataset.slug));
  $("bigCloseBtn").addEventListener("click",()=>$("bigModalBackdrop").classList.add("hidden"));
  $("bigModalBackdrop").addEventListener("click",e=>{if(e.target===$("bigModalBackdrop"))$("bigModalBackdrop").classList.add("hidden");});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeEdit();$("bigModalBackdrop").classList.add("hidden");$("iosInstallBackdrop").classList.add("hidden");$("infoModalBackdrop").classList.add("hidden");}});
  $("iosInstallCloseBtn").addEventListener("click",()=>$("iosInstallBackdrop").classList.add("hidden"));
  $("iosInstallBackdrop").addEventListener("click",e=>{if(e.target===$("iosInstallBackdrop"))$("iosInstallBackdrop").classList.add("hidden");});
  if("serviceWorker" in navigator){navigator.serviceWorker.register(ADMIN_BASE+"/sw.js",{scope:ADMIN_BASE+"/"}).catch(()=>{});}
  const installBtn=$("installAppBtn"),isStandalone=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
  const isIos=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  let deferredPrompt=null;
  if(!isStandalone){
    window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;installBtn.classList.remove("hidden");});
    window.addEventListener("appinstalled",()=>{deferredPrompt=null;installBtn.classList.add("hidden");});
    if(isIos)installBtn.classList.remove("hidden");
    installBtn.addEventListener("click",async()=>{
      if(deferredPrompt){deferredPrompt.prompt();try{await deferredPrompt.userChoice;}catch{}deferredPrompt=null;installBtn.classList.add("hidden");}
      else if(isIos){$("iosInstallBackdrop").classList.remove("hidden");}
    });
  }
  applyLang(lang);
  if(${authenticated ? "true" : "false"})loadLinks();
})();
</script>
</body>
</html>`;
}
