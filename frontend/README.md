# Mineen Arts — Frontend

React + Vite + CSS + JavaScript storefront. Runs on its own; the backend is optional.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173. On Windows, double-click `start-chrome.bat` to start the dev server and open Chrome automatically.

```bash
npm run build
npm run preview
```

The build lands in `dist/`. Double-click `dist/index.html` to open the built site in Chrome without any server (relative assets + a classic deferred script make `file://` work). The source `index.html` redirects to the built site when opened from disk.

## Pages

Hash routes work on both the dev server and `file://`:

| Route | Page |
| --- | --- |
| `#/` | Home — hero, styles, featured products, story, socials |
| `#/categories` | 8 design categories and 13 colour categories |
| `#/collection` | All 842 products with search, filters, sort, wishlist and load-more |
| `#/about` | Our story and values |
| `#/contact` | Contact cards, enquiry form and FAQ |

Product cards, quick view, wishlist, enquiry bag, login/create-account modal, **logout button** (navbar + footer), newsletter, WhatsApp enquiry, toast notifications, scroll progress and animations are all here. The theme toggle in the navbar switches between light and dark themes and remembers your choice. Layouts are responsive from small phones (320px) to large desktops, with touch-friendly controls and reduced-motion support.

The footer shows an **API online / API offline** badge. With the backend running (`cd ../backend && npm start`) the site saves enquiries, contacts, newsletter signups and accounts. Without it, the site still works with WhatsApp fallbacks.

## Files

```
frontend/
├── index.html
├── package.json
├── vite.config.js        # relative base + file:// compatibility
├── start-chrome.bat
├── src/
│   ├── App.jsx           # router, pages, components, app logic
│   ├── api.js            # backend client with silent fallbacks
│   ├── styles.css        # theme, layout, animations, responsive rules
│   ├── main.jsx
│   └── data/products.js  # 842 products, colours, designs
└── public/
    ├── favicon.svg
    └── images/           # 842 rebranded product photos
```

## Configuration

- `src/App.jsx` — set `WHATSAPP_NUMBER` and social links.
- `src/api.js` — `VITE_API_URL` overrides the default API origin (`http://localhost:3001`).
- `public/images/` — replace photos with the same filenames to update products.

The frontend falls back to local/WhatsApp behaviour if the backend is offline, so it never breaks.
