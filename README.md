# Data Collectors Ltd website

Company website for **Data Collectors Ltd**, Jinja, Uganda: mobile apps, web apps, business management systems, and data, survey, transcription and MEL services.

- **Live:** https://datcollectors.org
- **Hosting:** Cloudflare Pages (project `datacollectors-ltd`), deployed automatically on every push to `main`

## How it is built
- `src/page.html` is the whole website: one self-contained HTML file (styles, scripts, logo and globe data inline; fonts from Google Fonts).
- `src/index.tsx` is a small [Hono](https://hono.dev) app that serves the page and the API:
  - `GET /` serves the website
  - `GET /download` and `GET /dl` count a download and redirect to the Saye Katale APK
  - `GET /api/downloads/stats` and `POST /api/downloads/track` read and update the download count (KV namespace `DOWNLOADS_KV`)
  - `POST /api/contact` receives contact form briefs (logged only; see `EMAIL_SETUP.md` to send email)
- `public/static/` holds older images and the logo PNG.

## Edit and deploy
```bash
npm ci
npm run build                 # builds dist/_worker.js
npx wrangler pages dev dist   # local preview at http://localhost:8788
git push origin main          # Cloudflare Pages builds and deploys
```
Build command `npm run build`, output directory `dist`.
