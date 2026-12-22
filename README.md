# LinkDeck（多功能短網址）

> Ultra-lightweight, zero-framework **Cloudflare Workers + D1 + KV** URL shortener, **3D PDF Flipbook presentation & e-book viewer**, **Google Drive HTML/PDF proxy**, and **classroom QR handout hub**.  
> 極致輕量、免月費的 Cloudflare Workers 多功能短網址系統：整合 **3D 翻頁簡報／電子書**、**Google 雲端 HTML/PDF 直開**、**檔案分享**與**課堂 QR 大字投影**。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020)](https://workers.cloudflare.com/)

---

## ✨ Features / 核心特色

- **📖 3D PDF Flipbook & E-Book Viewer（3D 翻頁簡報與電子書）**
  - Supports **both landscape slides & portrait books/theses** (auto two-page spread on wide screens with single/double toggle, memory-safe lazy rendering for 100+ page PDFs).
  - Fullscreen presentation mode, presenter remote / keyboard shortcuts (`←` `→` `Space` `PageUp/Down` `F` `G`), page jump, thumbnail drawer, zoom & pan, and original PDF download.
  - Viewer and phone remote UI in **繁體中文 / English / 한국어**, with `?lang=zh|en|ko`, saved preference, browser language detection, and a compact `繁 · EN · 한` switcher.
  - **Phone-to-desktop live drawing**: Pen, Highlighter, Eraser, Line, Arrow, and Rectangle on the phone remote stream normalized strokes over the existing `RemoteRoom` WebSocket onto a Retina-sharp overlay on the e-book viewer. Notes stay with each page/spread, and the viewer can download a PDF with those annotations baked in.
  - **Teaching annotation suite**: text notes (S/M/L/XL, CJK-safe), laser pointer, synced pinch-zoom, reveal masks, thumbnail jump with bookmarks, and insertable whiteboard/blackboard pages. The phone remote uses a two-tier toolbar; the desktop viewer stays minimal.
  - **Interactive PDF Hyperlinks & Video Lightbox**: clickable links inside PDFs; YouTube & MP4 links open directly in an in-page theater popup without leaving fullscreen.
- **☁️ Google Drive / Slides / Docs Integration（Google 雲端整合）**
  - Paste a public Google Drive PDF, Google Slides, or Google Docs link → turn it into a 3D flipbook (bypasses the 24 MB upload limit and auto-syncs cloud edits).
  - Paste a public Google Drive `.html` link → render it live as an interactive webpage (`Webpage / HTML` mode).
- **📦 Direct File Sharing（檔案上傳分享）**
  - Upload files up to **24 MB** into Cloudflare KV: HTML renders as a live webpage, PDF opens as a 3D flipbook or preview, PPTX/ZIP/general files trigger direct download.
- **📱 Classroom QR Projection & Mobile-First PWA（課堂 QR 大字投影與 PWA）**
  - Instant offline SVG QR code generation + high-res PNG export + big-screen projection modal with optional title.
  - Mobile-first UI (iPhone / iPad / Android), installable as a standalone PWA, with built-in **繁體中文 / English / 한국어** language switcher (`src/i18n.js`).
- **🔒 Privacy & Security（安全與自動清理）**
  - Custom secret admin path (`ADMIN_PATH`), PBKDF2-SHA256 optional per-link passwords, HMAC-SHA256 sessions, IP brute-force lockout, `noindex, nofollow` everywhere, and daily Cron cleanup of expired links & KV files.
- **💸 100% Free to Self-Host（零成本自架）**
  - Runs on Cloudflare Workers Free Tier. **No custom domain required** — works out of the box on free `*.workers.dev`.

---

## 🚀 5-Minute Free Deployment / 5 分鐘免費部署（免買網域）

### Prerequisites / 事前準備
- A free [Cloudflare](https://dash.cloudflare.com/) account
- [Node.js](https://nodejs.org/) 18+

### 1. Clone & install dependencies
```bash
git clone https://github.com/shawnho0205-gif/linkdeck.git
cd linkdeck
npm install
npx wrangler login
```

### 2. Create D1 Database & KV Namespace
```bash
npx wrangler d1 create linkdeck-db
npx wrangler kv namespace create FILES_KV
```
Copy the returned `database_id` and KV `id`.

### 3. Configure `wrangler.jsonc`
```bash
cp wrangler.jsonc.example wrangler.jsonc
```
Edit `wrangler.jsonc`:
- Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` and `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`.
- Keep the `REMOTE_ROOM` Durable Object binding so phone remotes can sync over WebSocket.
- Change `ADMIN_PATH` from `"admin"` to a private path only you know (e.g. `"my-desk-89"`).
- Optionally set `DEFAULT_LANG` to `"zh-TW"`, `"en"`, or `"ko"`.
- *(Optional)* If you own a domain on Cloudflare, uncomment `routes` and set `"workers_dev": false`.

### 4. Initialize Database & Set Secrets
```bash
npm run db:migrate:remote
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET
```
*(Tip: `SESSION_SECRET` should be a random string of at least 16 characters.)*

### 5. Deploy!
```bash
npm run deploy
```
Visit `https://<your-worker>.<your-subdomain>.workers.dev/<ADMIN_PATH>/` and unlock with your `ADMIN_PASSWORD`.

---

## 🛡️ Security Notes / 安全提醒

1. **Custom `ADMIN_PATH`**: When deploying on `*.workers.dev`, always change `ADMIN_PATH` to a non-guessable string.
2. **HTML Webpage Mode**: HTML files rendered directly execute JavaScript under your worker's origin. Only upload or proxy HTML files that you created or trust. (Admin session cookies are scoped to `Path=/<ADMIN_PATH>` with `HttpOnly` and `SameSite=Strict`.)
3. **Google Drive Sharing**: For cloud PDF flipbook or cloud HTML rendering, set the Google Drive file's general access to **"Anyone with the link (Viewer)"**.
4. **iOS App Lock (Optional)**: After adding LinkDeck to your iPhone Home Screen, long-press the app icon → **Require Face ID** (iOS 18+) for biometric protection on every open.

---

## 📁 Project Structure

```text
linkdeck/
├── migrations/
│   └── 0001_init.sql          # D1 schema (links + login_attempts)
├── src/
│   ├── worker.js              # Cloudflare Worker entrypoint (fetch & scheduled)
│   ├── adminPage.js           # Zero-framework responsive Admin UI
│   ├── flipbookPage.js        # 3D PDF Flipbook + hyperlink & video lightbox viewer
│   ├── remotePage.js          # Phone presenter remote with teaching annotation tools
│   ├── remoteRoom.js          # Durable Object WebSocket relay for remote sync
│   ├── annotateShared.js      # Shared canvas paint helpers for notes, shapes, masks, laser
│   ├── i18n.js                # Lightweight zh-TW / en / ko dictionary
│   ├── qr.js                  # Self-contained offline QR SVG & PNG generator
│   ├── pwa.js                 # Web App Manifest & Service Worker
│   └── pwaAssets.js           # Embedded PNG icons
├── wrangler.jsonc.example     # Deployment config template
├── .dev.vars.example          # Local development secrets template
├── LICENSE                    # MIT License
└── package.json
```

---

## 🙏 Open Source Credits

- [PDF.js](https://github.com/mozilla/pdf.js) (Apache-2.0 License) — client-side PDF rendering & annotation parsing
- [StPageFlip](https://github.com/Nodlik/StPageFlip) (MIT License) — realistic 3D page-curl engine

---

## 📄 License

[MIT License](LICENSE) © 2026 **Yangchi Lab**
