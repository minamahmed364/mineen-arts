# Mineen Arts — Stitched Clothes for Girls

A responsive, multi-page storefront for 842 handcrafted designs in one universal **FREE SIZE**. The code is split into two independent folders:

```
mineen-arts/
├── frontend/    # React + Vite storefront (UI, pages, images, build)
└── backend/     # Node REST API (products, enquiries, contacts, accounts)
```

## Quick start

**Frontend only** (works without a backend):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. On Windows you can also double-click `frontend/start-chrome.bat`. For a production build: `npm run build` (output in `frontend/dist`). You can then double-click `frontend/dist/index.html` — it runs directly in Chrome.

**Backend** (optional, enables saving data):

```bash
cd backend
npm start
```

API runs at http://localhost:3001 and also serves the built frontend at http://localhost:3001 (after `npm run build`).

See [`frontend/README.md`](frontend/README.md) and [`backend/README.md`](backend/README.md) for full details.

## Before going live

1. Replace `WHATSAPP_NUMBER` and the placeholder social URLs in `frontend/src/App.jsx`.
2. Replace the old image panels with clean, unwatermarked photos in `frontend/public/images/` if available.
3. Add real prices to `frontend/src/data/products.js` / `backend/products.json` if needed.
"# mineen-arts" 
