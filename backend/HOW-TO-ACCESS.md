# How to access the Mineen Arts backend

The backend is a small Node server in this folder. It has **no npm dependencies**, so you only need Node.js 18+ installed.

## 1. Start it

Open a terminal in this folder:

```bash
cd backend
npm start
```

You should see:

```
Mineen Arts backend running at http://localhost:3001
API: http://localhost:3001/api/health
```

Keep this window open while you use the site. To stop it, press `Ctrl + C`.

Use another port if 3001 is busy:

```bash
PORT=3002 npm start        # macOS / Linux
$env:PORT=3002; npm start  # Windows PowerShell
```

## 2. Open it in a browser

- API status: <http://localhost:3001/api/health> → `{"ok":true,"service":"mineen-arts","products":842}`
- All products: <http://localhost:3001/api/products>
- Filtered products: <http://localhost:3001/api/products?color=Maroon&limit=5>
- Categories: <http://localhost:3001/api/categories>
- Saved contacts: <http://localhost:3001/api/contacts>
- Saved newsletter emails: <http://localhost:3001/api/newsletter>
- Saved enquiries: <http://localhost:3001/api/enquiries>
- Saved users: <http://localhost:3001/api/users>

These are GET links, so you can click them directly. POST endpoints need a tool like `curl`, Postman, or the website itself.

## 3. Let the frontend use it

The frontend already points at `http://localhost:3001` (see `frontend/src/api.js`). Just run both at the same time:

```bash
# terminal 1
cd backend && npm start

# terminal 2
cd frontend && npm run dev
```

Then open <http://localhost:5173>. In the footer you will see **API online**. If the backend is stopped it shows **API offline**, and the site still works — forms simply skip saving.

If your backend runs somewhere else, set `VITE_API_URL` before building the frontend:

```bash
cd frontend
VITE_API_URL=https://your-api.example.com npm run build
```

## 4. What the website sends to the backend

| Website action | API call |
| --- | --- |
| Quick view / WhatsApp enquiry | `POST /api/enquiries` |
| Contact Us form | `POST /api/contact` |
| Newsletter subscribe | `POST /api/newsletter` |
| Login / Create account | `POST /api/auth/login` or `/api/auth/register` |

Saved records appear in `backend/data/store.json` and at the GET links above.

## 5. Try a POST request

```bash
curl -X POST http://localhost:3001/api/contact ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Ayesha\",\"email\":\"ayesha@example.com\",\"message\":\"Price for MA-0001?\"}"
```

On macOS/Linux use `\` instead of `^`.

## 6. Full stack in one URL (optional)

After building the frontend, the backend serves it too:

```bash
cd frontend && npm run build
cd ../backend && npm start
```

Open <http://localhost:3001> — you get the complete website and API from one server.

## Troubleshooting

- **Port already in use** → change `PORT` as shown above and rebuild the frontend with matching `VITE_API_URL`.
- **API offline in footer** → backend is not running, or it is on a different origin. Check the terminal for errors.
- **Nothing saved** → open the GET links above; if empty, check `data/store.json` permissions.
- **CORS errors** → the backend already sends `Access-Control-Allow-Origin: *`; make sure you are calling `/api/...` and not a typo.
