# Mineen Arts — Backend

Zero-dependency Node.js REST API. No `npm install` needed — only Node 18+.

**New here?** See [HOW-TO-ACCESS.md](HOW-TO-ACCESS.md) for a step-by-step guide.

## Run

```bash
npm start
```

Runs at **http://localhost:3001**. Set a different port with `PORT=3002 npm start`.

After running `npm run build` in `frontend/`, this server also serves the built site at http://localhost:3001.

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Status and product count |
| GET | `/api/products?search=&color=&design=&sort=&limit=&offset=` | Filtered, paginated catalogue |
| GET | `/api/products/:id` | Single product |
| GET | `/api/categories` | Colours and designs with counts |
| POST | `/api/enquiries` | Save a product enquiry |
| POST | `/api/contact` | Save a Contact Us message |
| POST | `/api/newsletter` | Subscribe an email (de-duplicated) |
| POST | `/api/auth/register` / `/api/auth/login` | Demo accounts (hashed passwords, token returned) |
| GET | `/api/enquiries`, `/api/contacts`, `/api/newsletter`, `/api/users` | Review saved data |

All responses are JSON with permissive CORS headers. Invalid JSON or oversized payloads return `400`.

## Files

```
backend/
├── package.json
├── server.js           # HTTP server + routes + static file serving
├── products.json       # API copy of the 842-product catalogue
└── data/store.json     # saved enquiries, contacts, newsletter, users
```

`products.json` is a snapshot of `frontend/src/data/products.js`. If you edit the catalogue, regenerate it (or update both files). Data is written to `data/store.json` as JSON — delete entries there to clear saved messages.

Example requests:

```bash
curl http://localhost:3001/api/health
curl "http://localhost:3001/api/products?color=Maroon&limit=5"
curl -X POST http://localhost:3001/api/contact \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Ayesha\",\"email\":\"a@example.com\",\"message\":\"Price for MA-0001?\"}"
```
