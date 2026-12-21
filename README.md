# SocialDown

Paste a social media link → preview it → download the media.
Flask backend + plain HTML/CSS/JS frontend, split into two folders (no build step).

```
frontend/               ← the page the user sees (static, no build)
  index.html              frontend page
  script.js               frontend logic (i18n EN/AR, theme, parsing UI)
  style.css               styles
  socialdown-logo.png     logo / favicon
  socialdown-share.png    Open Graph share image

backend/                ← the server (Flask API + serves frontend/)
  app.py                  Flask backend
  config.json             RapidAPI credentials
  requirements.txt        Python deps
  .env.example            all environment overrides

CNAME                   custom domain (GitHub Pages)
Dockerfile / Procfile   container + PaaS entrypoints
README.md               this file
```

Frontend and backend are separate, but they still run as one app: `backend/app.py`
serves `frontend/` as static files (point `FRONTEND_DIR` somewhere else if you
move the folder). No build step, no bundler — edit and refresh.

---

## Quick start (local)

```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
cd backend
python app.py                      # http://127.0.0.1:8080
```

(or `python backend/app.py` from the project root — both work.)

## Quick start (production)

```bash
gunicorn -w 2 --threads 4 --chdir backend -b 0.0.0.0:8080 app:app
```

Docker:

```bash
docker build -t socialdown .
docker run -p 8080:8080 --env-file .env socialdown
```

---

## Configuration

`config.json` holds the RapidAPI credentials. Every key can be overridden by an
environment variable, which wins:

| Env var | Default | Purpose |
|---|---|---|
| `RAPIDAPI_KEY` | value from `config.json` | RapidAPI key |
| `RAPIDAPI_HOST` | `social-download-all-in-one.p.rapidapi.com` | RapidAPI host header |
| `RAPIDAPI_URL` | `.../v1/social/autolink` | parser endpoint |
| `PORT` | `8080` | listening port |
| `FRONTEND_DIR` | `../frontend` (sibling of `backend/`) | where `index.html` + assets live |
| `ALLOWED_ORIGINS` | `socialdown.cc.cd`, `yyrxx.github.io`, localhost | comma separated CORS origins, or `*` |
| `TRUST_PROXY` | `0` | set `1` behind nginx so the real client IP is used |
| `RATE_PARSE` | `20` | `/api/parse` requests per 60s per IP |
| `RATE_DOWNLOAD` | `30` | `/api/download` + `/api/stream` per 60s per IP |
| `MAX_CONCURRENT_DOWNLOADS` | `8` | parallel upstream downloads |
| `EXTRA_ALLOWED_HOSTS` | – | extra media CDN domains (comma separated) |

> The key lives in `config.json` so the app works out of the box. If this folder
> ever goes into a public repo, move the key to an env var and rotate it.

---

## API

### `GET /api/health`
```json
{ "success": true, "service": "SocialDown", "configured": true, "version": "1.1.0" }
```

### `POST /api/parse`
```json
{ "url": "https://www.tiktok.com/@user/video/123" }
```
```json
{
  "success": true,
  "title": "...",
  "thumbnail": "https://...",
  "media": [
    {
      "type": "video",
      "url": "https://cdn.../video.mp4",
      "proxy_url": "/api/stream?url=...",
      "quality": "HD",
      "extension": "mp4",
      "filename": "SocialDown_video_HD"
    }
  ],
  "download_url": "https://cdn.../video.mp4",
  "stream_url": "/api/stream?url=...",
  "filename": "SocialDown_video_HD"
}
```

### `GET /api/download?url=<media_url>&filename=<name>`
Streams the file to the browser with `Content-Disposition: attachment`.

### `GET /api/stream?url=<media_url>`
Inline proxy for the `<video>` preview (forwards `Range`, so seeking works).

Errors always come back as `{"success": false, "error": "..."}` with a real HTTP status:
`400` bad input, `404` nothing found, `413` body too large, `422` provider refused,
`429` rate limited (includes `Retry-After`), `502` upstream/auth failure, `503` not
configured or busy, `504` upstream timeout.

---

## Fixes in this version (1.1.0)

1. **Home page 404** — Flask pointed at `static/` while the page lived in `frontend/`. Now everything is flat and served from the app folder.
2. **CORS blocked every request** — the frontend called one host while CORS only allowed two others. Frontend now calls its own origin (`API_BASE = ""`), and CORS origins come from `ALLOWED_ORIGINS`.
3. **No rate limit** — `/api/parse` and `/api/download` now have per-IP sliding windows (`429` + `Retry-After`), plus a concurrency cap on downloads.
4. **Broken CDN downloads** — upstream redirects were refused (`allow_redirects=False`), so TikTok/Instagram links died with 502. Redirects are now followed hop by hop with the host allow-list re-checked every hop (no SSRF).
5. **Video preview wouldn't play** — hotlinking a CDN URL from the browser is often blocked. Added `/api/stream` (Range-aware) and the preview uses it.
6. **Junk in the package** — removed `.local/`, `.cache/`, `__pycache__/`.
7. **Empty docs** — real `README.md`, plus `Dockerfile`, `Procfile`, `.env.example`, `.gitignore`.
8. **Hardening** — request body cap (64 KB), `nosniff`/`X-Frame-Options`/`Referrer-Policy` headers, filename sanitising (no header injection), private-host input rejection, JSON error handler.

---

## Notes

- Only save content you own or have permission to download.
- Supported platforms depend on the RapidAPI provider; availability changes over time.
- Keep `-w`/`--threads` modest on small instances; each download holds one upstream connection.

---

## تشغيل سريع (بالعربي)

```bash
pip install -r backend/requirements.txt
cd backend
python app.py
```

افتح `http://127.0.0.1:8080`.

- الواجهة كلها في `frontend/` (html + css + js + الصور).
- السيرفر كله في `backend/` (Flask + config.json).
- `backend/app.py` هو اللي بيخدم مجلد `frontend/` — لو نقلت المجلد حط مساره في `FRONTEND_DIR`.

للنشر على سيرفر: `gunicorn -w 2 --threads 4 --chdir backend -b 0.0.0.0:8080 app:app`
أو `docker build -t socialdown . && docker run -p 8080:8080 socialdown`.
