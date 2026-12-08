/* Mineen Arts backend - zero external dependencies.
   Run from backend/: npm start   (or: node server.js)
   Optional: PORT=3002 npm run server                                */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// Static site lives in the sibling frontend/ folder.
const ROOT = path.resolve(__dirname, '..', 'frontend')
const PORT = Number(process.env.PORT || 3001)
const DB_FILE = path.join(__dirname, 'data', 'store.json')
const PRODUCTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8'))
const COLORS = ['Beige', 'Black', 'Blue', 'Green', 'Grey', 'Maroon', 'Mustard', 'Orange', 'Pink', 'Purple', 'Red', 'Teal', 'Yellow']
const DESIGNS = ['Daily Wear', 'Digital Print', 'Embroidered', 'Fabric', 'Festive', 'Lawn', 'Party Wear', 'Printed']

const emptyStore = () => ({ enquiries: [], contacts: [], newsletter: [], users: [] })
function loadStore() {
  try { return { ...emptyStore(), ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) } }
  catch { return emptyStore() }
}
let store = loadStore()
function saveStore() {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true })
  fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2))
}

const hash = (password, salt) => crypto.createHash('sha256').update(`${salt}:${password}`).digest('hex')
const uid = () => crypto.randomBytes(8).toString('hex')
const tokenFor = (email) => Buffer.from(JSON.stringify({ email, iat: Date.now() })).toString('base64url')

function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  })
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > 1_000_000) { reject(new Error('Payload too large')); req.destroy() }
    })
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}) } catch { reject(new Error('Invalid JSON')) }
    })
    req.on('error', reject)
  })
}

function filteredProducts(q) {
  const search = (q.get('search') || '').toLowerCase().trim()
  const color = q.get('color') || 'All'
  const design = q.get('design') || 'All'
  const sort = q.get('sort') || 'featured'
  const limit = Math.min(Number(q.get('limit') || 24), 200)
  const offset = Math.max(Number(q.get('offset') || 0), 0)
  let list = PRODUCTS.filter((p) =>
    (!search || `${p.name} ${p.sku} ${p.color} ${p.design}`.toLowerCase().includes(search)) &&
    (color === 'All' || p.color === color) &&
    (design === 'All' || p.design === design))
  if (sort === 'newest') list = [...list].reverse()
  if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
  if (sort === 'color') list = [...list].sort((a, b) => a.color.localeCompare(b.color))
  return { total: list.length, offset, limit, products: list.slice(offset, offset + limit) }
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
}

function serveStatic(urlPath, res) {
  const clean = decodeURIComponent(urlPath.split('?')[0]).replace(/^\/+/, '')
  const candidates = [
    path.join(ROOT, 'dist', clean),
    path.join(ROOT, 'public', clean),
    path.join(ROOT, clean),
  ]
  if (!clean) candidates.unshift(path.join(ROOT, 'dist', 'index.html'))
  for (const file of candidates) {
    if (file.startsWith(ROOT) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' })
      fs.createReadStream(file).pipe(res)
      return
    }
  }
  send(res, 404, { error: 'Not found' })
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  const p = url.pathname

  if (req.method === 'OPTIONS') { send(res, 204, {}); return }

  try {
    if (p.startsWith('/api/')) {
      if (req.method === 'GET' && p === '/api/health') return send(res, 200, { ok: true, service: 'mineen-arts', products: PRODUCTS.length })
      if (req.method === 'GET' && p === '/api/products') return send(res, 200, filteredProducts(url.searchParams))
      if (req.method === 'GET' && p.startsWith('/api/products/')) {
        const id = Number(p.split('/').pop())
        const product = PRODUCTS.find((x) => x.id === id)
        return product ? send(res, 200, product) : send(res, 404, { error: 'Product not found' })
      }
      if (req.method === 'GET' && p === '/api/categories') {
        return send(res, 200, {
          colors: COLORS.map((name) => ({ name, count: PRODUCTS.filter((x) => x.color === name).length })),
          designs: DESIGNS.map((name) => ({ name, count: PRODUCTS.filter((x) => x.design === name).length })),
        })
      }

      if (req.method === 'POST') {
        const body = await readBody(req)
        if (p === '/api/enquiries') {
          if (!body.message || !String(body.message).trim()) return send(res, 400, { error: 'Message is required' })
          const item = { id: uid(), ...body, message: String(body.message).trim(), createdAt: new Date().toISOString() }
          store.enquiries.unshift(item); saveStore()
          return send(res, 201, { ok: true, id: item.id })
        }
        if (p === '/api/contact') {
          if (!body.name || !body.email || !body.message) return send(res, 400, { error: 'Name, email and message are required' })
          const item = { id: uid(), name: String(body.name).trim(), email: String(body.email).trim(), message: String(body.message).trim(), createdAt: new Date().toISOString() }
          store.contacts.unshift(item); saveStore()
          return send(res, 201, { ok: true, id: item.id })
        }
        if (p === '/api/newsletter') {
          const email = String(body.email || '').trim().toLowerCase()
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Valid email is required' })
          if (!store.newsletter.some((x) => x.email === email)) {
            store.newsletter.unshift({ email, createdAt: new Date().toISOString() }); saveStore()
          }
          return send(res, 201, { ok: true })
        }
        if (p === '/api/auth/register' || p === '/api/auth/login') {
          const email = String(body.email || '').trim().toLowerCase()
          const password = String(body.password || '')
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'Valid email is required' })
          if (password.length < 6) return send(res, 400, { error: 'Password must be at least 6 characters' })
          if (p.endsWith('register')) {
            if (store.users.some((u) => u.email === email)) return send(res, 409, { error: 'Account already exists' })
            const salt = crypto.randomBytes(8).toString('hex')
            const user = { id: uid(), name: String(body.name || email.split('@')[0]).trim(), email, salt, passwordHash: hash(password, salt), createdAt: new Date().toISOString() }
            store.users.push(user); saveStore()
            return send(res, 201, { ok: true, token: tokenFor(email), user: { name: user.name, email } })
          }
          const user = store.users.find((u) => u.email === email)
          if (!user || user.passwordHash !== hash(password, user.salt)) return send(res, 401, { error: 'Invalid email or password' })
          return send(res, 200, { ok: true, token: tokenFor(email), user: { name: user.name, email } })
        }
      }

      if (req.method === 'GET' && ['/api/enquiries', '/api/contacts', '/api/newsletter', '/api/users'].includes(p)) {
        const key = p.split('/').pop()
        return send(res, 200, { [key]: store[key] })
      }
      return send(res, 404, { error: 'Endpoint not found' })
    }

    return serveStatic(p, res)
  } catch (err) {
    return send(res, 400, { error: err.message || 'Bad request' })
  }
})

server.listen(PORT, () => {
  console.log(`Mineen Arts backend running at http://localhost:${PORT}`)
  console.log(`API: http://localhost:${PORT}/api/health`)
})
