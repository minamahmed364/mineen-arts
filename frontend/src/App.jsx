import React, { useEffect, useMemo, useState } from 'react'
import { products, colors, designs } from './data/products.js'
import { API_BASE, logEnquiry, logContact, logNewsletter, syncAuth } from './api.js'

/* ------------------------------------------------------------------ */
/* Config – replace these with your real profiles / phone number        */
/* ------------------------------------------------------------------ */
const WHATSAPP_NUMBER = '923001234567'
const SOCIALS = [
  { name: 'Instagram', icon: 'fa-brands fa-instagram', handle: '@mineenarts', url: 'https://instagram.com/', color: '#dd2a7b' },
  { name: 'Facebook', icon: 'fa-brands fa-facebook-f', handle: 'Mineen Arts', url: 'https://facebook.com/', color: '#1877f2' },
  { name: 'TikTok', icon: 'fa-brands fa-tiktok', handle: '@mineenarts', url: 'https://tiktok.com/', color: '#111111' },
  { name: 'YouTube', icon: 'fa-brands fa-youtube', handle: 'Mineen Arts', url: 'https://youtube.com/', color: '#ff0000' },
  { name: 'WhatsApp', icon: 'fa-brands fa-whatsapp', handle: 'Chat with us', url: `https://wa.me/${WHATSAPP_NUMBER}`, color: '#25d366' },
]

const COLOR_HEX = {
  Beige: '#d8c3a5', Black: '#2b2b2b', Blue: '#3b6ea5', Green: '#4f8a5b', Grey: '#9aa0a6',
  Maroon: '#7b2140', Mustard: '#c9a227', Orange: '#d9792b', Pink: '#e88aa2', Purple: '#8b6bb5',
  Red: '#c0392b', Teal: '#2d8f8a', White: '#f5f5f5', Yellow: '#e3c44e', Multi: '#a06a8a',
}

const DESIGN_ICONS = {
  Embroidered: 'fa-star', Printed: 'fa-print', Lawn: 'fa-leaf', Fabric: 'fa-scroll',
  Festive: 'fa-gem', 'Daily Wear': 'fa-sun', 'Digital Print': 'fa-palette', 'Party Wear': 'fa-crown',
}

const HERO_IMAGES = [products[70]?.image, products[330]?.image, products[610]?.image].filter(Boolean)

/* ------------------------------------------------------------------ */
/* Tiny hash router - works on the dev server and from file://          */
/* ------------------------------------------------------------------ */
function currentRoute() {
  return window.location.hash.replace(/^#/, '') || '/'
}
function navigate(path) {
  if (currentRoute() === path) window.scrollTo({ top: 0, behavior: 'smooth' })
  else window.location.hash = path
}
function useRoute() {
  const [path, setPath] = useState(currentRoute)
  useEffect(() => {
    const onChange = () => setPath(currentRoute())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function useStoredState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved ? JSON.parse(saved) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ }
  }, [key, value])
  return [value, setValue]
}

function CountUp({ to, suffix = '' }) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let raf
    const start = performance.now()
    const tick = (now) => {
      const p = Math.max(0, Math.min((now - start) / 1400, 1))
      setValue(Math.round(to * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{value}{suffix}</>
}

function BackendStatus() {
  const [state, setState] = useState('checking')
  useEffect(() => {
    const check = () => fetch(`${API_BASE}/api/health`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(() => setState('online'))
      .catch(() => setState('offline'))
    check()
    const timer = setInterval(check, 30000)
    return () => clearInterval(timer)
  }, [])
  return (
    <a className={`backend-status ${state}`} href={`${API_BASE}/api/health`} target="_blank" rel="noreferrer" title={state === 'online' ? 'Backend API is online' : 'Backend is offline - start it with: cd backend && npm start'}>
      <i className="fa-solid fa-circle" /> API {state}
    </a>
  )
}

function ScrollProgress() {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setWidth(max > 0 ? (window.scrollY / max) * 100 : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <div className="scroll-progress" style={{ width: `${width}%` }} />
}

function useReveal(route) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.is-visible)')
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }),
      { threshold: 0.12 }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [route])
}

function Modal({ children, onClose, className = '', label }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }} role="presentation">
      <div className={`modal-card ${className}`} role="dialog" aria-modal="true" aria-label={label}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><i className="fa-solid fa-xmark" /></button>
        {children}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Announcement + Navbar                                               */
/* ------------------------------------------------------------------ */
function AnnouncementBar() {
  const items = ['FREE SIZE IN EVERY DESIGN', 'HANDCRAFTED WITH LOVE', 'NEW COLLECTIONS EVERY WEEK', 'STITCHED TO IMPRESS']
  return (
    <div className="announce">
      <div className="announce-track">
        {[0, 1].map((dup) => (
          <div className="announce-group" key={dup} aria-hidden={dup === 1}>
            {items.map((t) => <span key={t}>{t}<i className="fa-solid fa-gem" /></span>)}
          </div>
        ))}
      </div>
    </div>
  )
}

function Navbar({ cartCount, wishCount, user, route, theme, onToggleTheme, onLogin, onLogout, onWishlist, onCart }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="nav-inner">
        <a className="brand" href="#/" onClick={() => setOpen(false)} aria-label="Mineen Arts home">
          <span className="brand-icon"><i className="fa-solid fa-crown" /></span>
          <span className="brand-text">Mineen<span>Arts</span><small>stitched with love</small></span>
        </a>
        <ul className={`nav-links ${open ? 'open' : ''}`}>
          {[
            ['/', 'Home'], ['/categories', 'Categories'], ['/collection', 'Collection'],
            ['/about', 'Our Story'], ['/contact', 'Contact Us'],
          ].map(([path, label]) => (
            <li key={path}><a href={`#${path}`} className={route === path ? 'active' : ''} onClick={() => setOpen(false)}>{label}</a></li>
          ))}
        </ul>
        <div className="nav-actions">
          <button className="icon-btn theme-toggle" onClick={onToggleTheme} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}>
            <i className={theme === 'light' ? 'fa-regular fa-moon' : 'fa-solid fa-sun'} />
          </button>
          <button className="icon-btn" onClick={onWishlist} aria-label="Wishlist" title="Wishlist">
            <i className="fa-regular fa-heart" />{wishCount > 0 && <span className="count">{wishCount}</span>}
          </button>
          <button className="icon-btn" onClick={onCart} aria-label="Enquiry bag" title="Enquiry bag">
            <i className="fa-solid fa-bag-shopping" />{cartCount > 0 && <span className="count">{cartCount}</span>}
          </button>
          {user && <button className="icon-btn logout-btn" onClick={onLogout} aria-label="Log out" title="Log out"><i className="fa-solid fa-right-from-bracket" /></button>}
          <button className="btn btn-small" onClick={onLogin}>
            <i className="fa-regular fa-user" /> {user ? user.name.split(' ')[0] : 'Login'}
          </button>
          <button className={`hamburger ${open ? 'toggle' : ''}`} onClick={() => setOpen(!open)} aria-label="Toggle menu">
            <span /><span /><span />
          </button>
        </div>
      </div>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
function Hero() {
  return (
    <header id="home" className="hero">
      <div className="hero-blob one" /><div className="hero-blob two" />
      <i className="fa-solid fa-sparkles hero-sparkle s1" /><i className="fa-solid fa-star hero-sparkle s2" />
      <i className="fa-solid fa-sparkles hero-sparkle s3" /><i className="fa-solid fa-star hero-sparkle s4" />
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="eyebrow"><i className="fa-solid fa-sparkles" /> Handcrafted Stitched Collection</div>
          <h1>Elegance,<br /><em>stitched</em><br />just for you.</h1>
          <p>Beautiful, ready-to-wear stitched outfits for girls — thoughtful details, graceful prints and a fit that celebrates everyone. Every single design comes in one easy <strong>free size.</strong></p>
          <div className="hero-buttons">
            <a className="btn btn-primary" href="#/collection">Shop the collection <i className="fa-solid fa-arrow-right" /></a>
            <a className="btn btn-ghost" href="#/about">Our story <i className="fa-solid fa-arrow-up-right-from-square" /></a>
          </div>
          <div className="hero-stats">
            <div><strong><CountUp to={842} suffix="+" /></strong><span>Unique Designs</span></div>
            <div><strong>08</strong><span>Style Categories</span></div>
            <div><strong>FREE</strong><span>Size · Always</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-frame main"><img src={HERO_IMAGES[0]} alt="Mineen Arts stitched outfit" /></div>
          <div className="hero-frame side top"><img src={HERO_IMAGES[1]} alt="Mineen Arts design" /></div>
          <div className="hero-frame side bottom"><img src={HERO_IMAGES[2]} alt="Mineen Arts design" /></div>
          <div className="float-badge"><i className="fa-solid fa-scissors" /><span><strong>FREE SIZE</strong><small>One fit, every body</small></span></div>
          <div className="float-note"><i className="fa-solid fa-heart" /> Made with care, worn with joy</div>
        </div>
      </div>
      <a className="scroll-hint" href="#/categories"><span>Explore the collection</span><i className="fa-solid fa-chevron-down" /></a>
    </header>
  )
}

/* ------------------------------------------------------------------ */
/* Design categories                                                   */
/* ------------------------------------------------------------------ */
function DesignCategories() {
  return (
    <section id="designs" className="section designs-section">
      <div className="container">
        <div className="section-head reveal">
          <div>
            <span className="kicker">Shop by style</span>
            <h2>Find your <em>perfect</em> look</h2>
          </div>
          <p>From everyday comfort to festive sparkle — there's a Mineen Arts design for every mood.</p>
        </div>
        <div className="design-grid">
          {designs.map((d, i) => {
            const p = products.find((x) => x.design === d)
            return (
              <button key={d} className="design-card reveal" style={{ '--d': `${i * 60}ms` }} onClick={() => navigate(`/collection?design=${encodeURIComponent(d)}`)}>
                <div className="design-img"><img src={p.image} alt={`${d} by Mineen Arts`} loading="lazy" /></div>
                <span className="design-icon"><i className={`fa-solid ${DESIGN_ICONS[d] || 'fa-star'}`} /></span>
                <h3>{d}</h3>
                <span className="design-count">{products.filter((x) => x.design === d).length} designs</span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Product card + collection                                           */
/* ------------------------------------------------------------------ */
function ProductCard({ product, wished, onWish, onView, onEnquire, index }) {
  return (
    <article className="product-card" style={{ '--i': `${Math.min(index, 11) * 45}ms` }}>
      <div className="product-img">
        <img src={product.image} alt={product.name} loading="lazy" />
        <div className="product-overlay">
          <button onClick={() => onView(product)}><i className="fa-regular fa-eye" /> Quick View</button>
        </div>
        <button className={`wish-btn ${wished ? 'active' : ''}`} onClick={() => onWish(product.id)} aria-label="Toggle wishlist">
          <i className={wished ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
        </button>
        {product.badge && <span className={`product-badge ${product.badge === 'Bestseller' ? 'best' : ''}`}>{product.badge}</span>}
        <span className="size-ribbon"><i className="fa-solid fa-scissors" /> FREE SIZE</span>
      </div>
      <div className="product-body">
        <div className="product-meta"><span>{product.sku}</span><span className="dot-color" style={{ background: COLOR_HEX[product.color] || '#ccc' }} /> {product.color}</div>
        <h3>{product.name}</h3>
        <div className="product-tags"><span><i className="fa-solid fa-palette" /> {product.design}</span><span className="free-tag"><i className="fa-solid fa-check" /> One size fits all</span></div>
        <div className="product-actions">
          <button className="btn btn-outline" onClick={() => onView(product)}>View Details</button>
          <button className="round-enquire" onClick={() => onEnquire(product)} aria-label="Enquire on WhatsApp" title="Enquire on WhatsApp"><i className="fa-brands fa-whatsapp" /></button>
        </div>
      </div>
    </article>
  )
}

function Collection({ onView, onEnquire, wishlist, onWish, wishOnly, setWishOnly, presetDesign, presetColor }) {
  const [query, setQuery] = useState('')
  const [color, setColor] = useState('All')
  const [design, setDesign] = useState('All')
  const [sort, setSort] = useState('featured')
  const [visible, setVisible] = useState(24)

  useEffect(() => { if (presetDesign) setDesign(presetDesign) }, [presetDesign])
  useEffect(() => { if (presetColor) setColor(presetColor) }, [presetColor])

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const q = query.trim().toLowerCase()
      const matchQuery = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.color.toLowerCase().includes(q) || p.design.toLowerCase().includes(q)
      return matchQuery && (color === 'All' || p.color === color) && (design === 'All' || p.design === design) && (!wishOnly || wishlist.includes(p.id))
    })
    if (sort === 'newest') list = [...list].reverse()
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'color') list = [...list].sort((a, b) => a.color.localeCompare(b.color))
    return list
  }, [query, color, design, sort, wishOnly, wishlist])

  useEffect(() => { setVisible(24) }, [query, color, design, sort, wishOnly])
  const shown = filtered.slice(0, visible)
  const activeFilters = color !== 'All' || design !== 'All' || query !== '' || wishOnly

  return (
    <section id="collection" className="section collection-section">
      <div className="container">
        <div className="section-head center reveal">
          <div>
            <span className="kicker">The collection</span>
            <h2>Made to be <em>loved</em></h2>
            <p>Browse all {products.length} Mineen Arts designs. Filter by colour and style — every outfit is a comfortable <strong>free size.</strong></p>
          </div>
        </div>

        <div className="filter-panel reveal">
          <div className="filter-row top">
            <label className="search-box"><i className="fa-solid fa-magnifying-glass" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search designs, colours, SKU..." aria-label="Search designs" /></label>
            <div className="select-wrap"><i className="fa-solid fa-arrow-down-wide-short" /><select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              <option value="featured">Featured</option><option value="newest">Newest first</option><option value="name">Name A–Z</option><option value="color">Colour A–Z</option>
            </select></div>
            <button className={`wish-filter ${wishOnly ? 'active' : ''}`} onClick={() => setWishOnly(!wishOnly)}><i className={wishOnly ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} /> Saved</button>
          </div>
          <div className="filter-row">
            <span className="filter-label">Colour</span>
            <div className="chips">
              <button className={`chip ${color === 'All' ? 'active' : ''}`} onClick={() => setColor('All')}>All colours</button>
              {colors.map((c) => (
                <button key={c} className={`chip ${color === c ? 'active' : ''}`} onClick={() => setColor(c)}>
                  <span className="chip-dot" style={{ background: COLOR_HEX[c] || '#ccc' }} />{c}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-row">
            <span className="filter-label">Design</span>
            <div className="chips">
              <button className={`chip ${design === 'All' ? 'active' : ''}`} onClick={() => setDesign('All')}>All designs</button>
              {designs.map((d) => <button key={d} className={`chip ${design === d ? 'active' : ''}`} onClick={() => setDesign(d)}>{d}</button>)}
            </div>
          </div>
          <div className="filter-summary">
            <span>Showing <strong>{shown.length}</strong> of <strong>{filtered.length}</strong> designs</span>
            {activeFilters && <button className="clear-btn" onClick={() => { setQuery(''); setColor('All'); setDesign('All'); setWishOnly(false) }}><i className="fa-solid fa-rotate-left" /> Clear filters</button>}
          </div>
        </div>

        {shown.length ? (
          <>
            <div className="product-grid">
              {shown.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} wished={wishlist.includes(p.id)} onWish={onWish} onView={onView} onEnquire={onEnquire} />
              ))}
            </div>
            {visible < filtered.length && (
              <div className="load-more-wrap"><button className="btn btn-primary" onClick={() => setVisible((v) => v + 24)}>Load more designs <i className="fa-solid fa-chevron-down" /></button><span>{filtered.length - shown.length} remaining</span></div>
            )}
          </>
        ) : (
          <div className="empty-state"><i className="fa-regular fa-heart" /><h3>No designs found</h3><p>Try a different colour, design or search term.</p><button className="btn btn-outline" onClick={() => { setQuery(''); setColor('All'); setDesign('All'); setWishOnly(false) }}>Reset filters</button></div>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Quick view / Wishlist / Cart / Auth                                 */
/* ------------------------------------------------------------------ */
function QuickView({ product, onClose, onWish, wished, onEnquire }) {
  return (
    <Modal onClose={onClose} className="quick-view" label="Product details">
      <div className="quick-grid">
        <div className="quick-img"><img src={product.image} alt={product.name} /></div>
        <div className="quick-info">
          <span className="kicker">{product.sku} · Mineen Arts Original</span>
          <h2>{product.name}</h2>
          <p className="quick-desc">A beautifully stitched outfit from the Mineen Arts collection, crafted with attention to every detail. Perfect for everyday elegance, gatherings and gifting.</p>
          <div className="quick-specs">
            <div><span>Colour</span><strong><i className="fa-solid fa-circle" style={{ color: COLOR_HEX[product.color] }} /> {product.color}</strong></div>
            <div><span>Design</span><strong>{product.design}</strong></div>
            <div><span>Size</span><strong className="free-size">FREE SIZE · One size fits all</strong></div>
            <div><span>Availability</span><strong className="in-stock">In stock · Ready to dispatch</strong></div>
          </div>
          <div className="care-note"><i className="fa-solid fa-shirt" /> Hand wash preferred · Do not bleach mild detergent · Soak all items separately</div>
          <div className="quick-actions">
            <button className="btn btn-primary" onClick={() => onEnquire(product)}><i className="fa-brands fa-whatsapp" /> Enquire on WhatsApp</button>
            <button className={`btn btn-outline ${wished ? 'active' : ''}`} onClick={() => onWish(product.id)}><i className={wished ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} /> {wished ? 'Saved' : 'Save'}</button>
          </div>
          <p className="disclaimer"><i className="fa-solid fa-circle-info" /> Price and ordering details are shared on enquiry. All designs are free size.</p>
        </div>
      </div>
    </Modal>
  )
}

function WishlistModal({ items, onClose, onView, onRemove, onEnquire }) {
  return (
    <Modal onClose={onClose} className="list-modal" label="Saved designs">
      <div className="list-head"><span className="kicker">Your favourites</span><h2>Saved designs <span>({items.length})</span></h2></div>
      {items.length ? (
        <div className="list-items">
          {items.map((p) => (
            <div className="list-item" key={p.id}>
              <img src={p.image} alt={p.name} loading="lazy" />
              <div><h4>{p.name}</h4><p>{p.color} · {p.design} · <strong>FREE SIZE</strong></p></div>
              <button className="mini-btn" onClick={() => onView(p)}><i className="fa-regular fa-eye" /></button>
              <button className="mini-btn whatsapp" onClick={() => onEnquire(p)}><i className="fa-brands fa-whatsapp" /></button>
              <button className="mini-btn danger" onClick={() => onRemove(p.id)}><i className="fa-solid fa-trash" /></button>
            </div>
          ))}
        </div>
      ) : <div className="empty-state small"><i className="fa-regular fa-heart" /><p>No saved designs yet. Tap the heart on any product to save it here.</p></div>}
    </Modal>
  )
}

function CartDrawer({ items, onClose, onRemove, onEnquire }) {
  return (
    <div className="drawer-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Enquiry bag">
        <div className="drawer-head"><div><span className="kicker">Your picks</span><h2>Enquiry bag</h2></div><button className="modal-close static" onClick={onClose} aria-label="Close"><i className="fa-solid fa-xmark" /></button></div>
        {items.length ? (
          <>
            <div className="list-items drawer-items">
              {items.map((p) => (
                <div className="list-item" key={p.id}>
                  <img src={p.image} alt={p.name} loading="lazy" />
                  <div><h4>{p.name}</h4><p>{p.color} · <strong>FREE SIZE</strong></p></div>
                  <button className="mini-btn danger" onClick={() => onRemove(p.id)}><i className="fa-solid fa-trash" /></button>
                </div>
              ))}
            </div>
            <div className="drawer-foot">
              <p><i className="fa-solid fa-circle-info" /> Send your selected designs to our team on WhatsApp — we'll share price, availability and delivery details.</p>
              <button className="btn btn-primary full" onClick={() => onEnquire(null, items)}><i className="fa-brands fa-whatsapp" /> Send enquiry on WhatsApp</button>
            </div>
          </>
        ) : (
          <div className="empty-state small"><i className="fa-solid fa-bag-shopping" /><p>Your bag is empty. Add designs with the WhatsApp button on any product.</p></div>
        )}
      </aside>
    </div>
  )
}

function AuthModal({ onClose, onLogin, showToast }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', remember: true })
  const [errors, setErrors] = useState({})
  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (mode === 'register' && form.name.trim().length < 2) err.name = 'Please enter your name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) err.email = 'Enter a valid email address'
    if (form.password.length < 6) err.password = 'Password must be at least 6 characters'
    if (mode === 'register' && form.confirm !== form.password) err.confirm = 'Passwords do not match'
    setErrors(err)
    if (Object.keys(err).length) return
    onLogin({ name: mode === 'register' ? form.name.trim() : form.email.split('@')[0], email: form.email, password: form.password, remember: form.remember }, mode)
    showToast(mode === 'register' ? 'Account created — welcome to Mineen Arts!' : 'Welcome back to Mineen Arts!')
  }

  return (
    <Modal onClose={onClose} className="auth-modal" label="Login or create account">
      <div className="auth-art">
        <span className="auth-crown"><i className="fa-solid fa-crown" /></span>
        <h2>Welcome to<br /><em>Mineen Arts</em></h2>
        <p>Sign in to save your favourite designs and keep your enquiry bag close.</p>
        <div className="auth-perks"><span><i className="fa-solid fa-heart" /> Save favourites</span><span><i className="fa-brands fa-whatsapp" /> Quick enquiries</span><span><i className="fa-solid fa-scissors" /> Free size, always</span></div>
      </div>
      <div className="auth-form-side">
        <div className="auth-tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setErrors({}) }}>Login</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setErrors({}) }}>Create Account</button>
        </div>
        <form onSubmit={submit} noValidate>
          {mode === 'register' && (
            <label className="field"><span>Full name</span><i className="fa-regular fa-user" /><input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" />{errors.name && <small>{errors.name}</small>}</label>
          )}
          <label className="field"><span>Email address</span><i className="fa-regular fa-envelope" /><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" />{errors.email && <small>{errors.email}</small>}</label>
          <label className="field"><span>Password</span><i className="fa-solid fa-lock" /><input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} placeholder="6+ characters" />{errors.password && <small>{errors.password}</small>}</label>
          {mode === 'register' && (
            <label className="field"><span>Confirm password</span><i className="fa-solid fa-lock" /><input type="password" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} placeholder="Repeat password" />{errors.confirm && <small>{errors.confirm}</small>}</label>
          )}
          <div className="auth-row"><label className="remember"><input type="checkbox" checked={form.remember} onChange={(e) => set('remember', e.target.checked)} /> Remember me</label><button type="button" className="link-btn" onClick={() => showToast('Password reset will be emailed to you soon.')}>Forgot password?</button></div>
          <button className="btn btn-primary full" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'} <i className="fa-solid fa-arrow-right" /></button>
        </form>
        <p className="auth-hint"><i className="fa-solid fa-circle-info" /> This is a demo storefront — any valid email with a 6+ character password works.</p>
      </div>
    </Modal>
  )
}

/* ------------------------------------------------------------------ */
/* Story, socials, footer                                              */
/* ------------------------------------------------------------------ */
function Story() {
  return (
    <section id="story" className="section story-section">
      <div className="container story-inner">
        <div className="story-visual reveal">
          <img src={products[120]?.image || products[0].image} alt="Mineen Arts stitched collection" loading="lazy" />
          <div className="story-stamp"><i className="fa-solid fa-scissors" /><strong>100%</strong><span>Handcrafted</span></div>
        </div>
        <div className="story-copy reveal">
          <span className="kicker">Our story</span>
          <h2>Stitched with <em>heart,</em><br />worn with confidence</h2>
          <p>Mineen Arts began with a simple idea: every girl deserves clothing that feels as special as she is. We bring you thoughtfully designed stitched outfits that blend comfortable cuts with delicate detailing.</p>
          <p>From the first sketch to the final stitch, each piece is made with care. And because beauty should never be complicated, every design in our collection comes in a single, flattering <strong>free size.</strong></p>
          <div className="story-features">
            <div><i className="fa-solid fa-scissors" /><span><strong>Free Size</strong>One easy fit for all</span></div>
            <div><i className="fa-solid fa-heart" /><span><strong>Made With Love</strong>Care in every stitch</span></div>
            <div><i className="fa-solid fa-star" /><span><strong>842+ Designs</strong>Something for every mood</span></div>
          </div>
          <a href="#/collection" className="btn btn-primary">Explore all designs <i className="fa-solid fa-arrow-right" /></a>
        </div>
      </div>
    </section>
  )
}

function SocialSection() {
  return (
    <section id="social" className="section social-section">
      <div className="container">
        <div className="section-head center reveal"><div><span className="kicker">Stay connected</span><h2>Follow the <em>Mineen</em> journey</h2><p>New designs, styling ideas and behind-the-scenes moments — find us on your favourite platform.</p></div></div>
        <div className="social-grid">
          {SOCIALS.map((s, i) => (
            <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="social-card reveal" style={{ '--d': `${i * 70}ms`, '--sc': s.color }}>
              <i className={s.icon} /><h3>{s.name}</h3><span>{s.handle}</span><i className="fa-solid fa-arrow-up-right arrow" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer({ user, onLogin, onLogout, onNewsletter }) {
  const [email, setEmail] = useState('')
  return (
    <footer className="footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <button className="brand light" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><span className="brand-icon"><i className="fa-solid fa-crown" /></span><span className="brand-text">Mineen<span>Arts</span><small>stitched with love</small></span></button>
          <p>Thoughtfully stitched clothes for girls. Beautiful designs, comfortable fits and one simple size for everyone — <strong>free size.</strong></p>
          <div className="footer-socials">{SOCIALS.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noreferrer" aria-label={s.name}><i className={s.icon} /></a>)}</div>
        </div>
        <div className="footer-links"><h4>Explore</h4><a href="#/">Home</a><a href="#/categories">Categories</a><a href="#/collection">Collection</a><a href="#/about">Our Story</a><a href="#/contact">Contact Us</a></div>
        <div className="footer-links"><h4>Help</h4><button onClick={user ? onLogout : onLogin}>{user ? `Log out (${user.name.split(' ')[0]})` : 'My Account'}</button><a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">Contact on WhatsApp</a><a href="#/contact">Size Guide · Free Size</a><a href="#/contact">Care Instructions</a></div>
        <div className="newsletter"><h4>Join the Mineen circle</h4><p>Get first look at new designs and collections.</p><form onSubmit={(e) => { e.preventDefault(); if (email) { onNewsletter(email); setEmail('') } }}><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" required aria-label="Email for newsletter" /><button type="submit" aria-label="Subscribe"><i className="fa-solid fa-arrow-right" /></button></form><small>Only good news. No spam, ever.</small></div>
      </div>
      <div className="container footer-bottom"><span>© {new Date().getFullYear()} Mineen Arts. All rights reserved.</span><span>Made with <i className="fa-solid fa-heart" /> for every girl who loves to feel beautiful.</span><BackendStatus /></div>
    </footer>
  )
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */
function HomePage({ onView, onEnquire, wishlist, onWish }) {
  const featured = products.slice(0, 8)
  return (
    <>
      <Hero />
      <DesignCategories />
      <section className="section featured-section">
        <div className="container">
          <div className="section-head reveal">
            <div><span className="kicker">Just arrived</span><h2>Loved by <em>everyone</em></h2></div>
            <p>A little preview of the 842+ handcrafted designs waiting for you — all in one easy free size.</p>
          </div>
          <div className="product-grid">
            {featured.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} wished={wishlist.includes(p.id)} onWish={onWish} onView={onView} onEnquire={onEnquire} />
            ))}
          </div>
          <div className="center-btn"><a className="btn btn-primary" href="#/collection">See the full collection <i className="fa-solid fa-arrow-right" /></a></div>
        </div>
      </section>
      <Story />
      <SocialSection />
    </>
  )
}

function CategoriesPage() {
  return (
    <div className="page">
      <div className="page-hero">
        <div className="container">
          <span className="kicker">Browse by style</span>
          <h1>Find your <em>perfect</em> look</h1>
          <p>Explore our designs by stitching style or by colour. Every category is free size and ready to enquire.</p>
        </div>
      </div>
      <section className="section category-page-section">
        <div className="container">
          <div className="section-head reveal"><div><span className="kicker">Style categories</span><h2>Shop by <em>design</em></h2></div><p>Eight beautiful style families, from everyday comfort to festive sparkle.</p></div>
          <div className="design-grid">
            {designs.map((d, i) => {
              const p = products.find((x) => x.design === d)
              return (
                <a key={d} href={`#/collection?design=${encodeURIComponent(d)}`} className="design-card reveal" style={{ '--d': `${i * 60}ms` }}>
                  <div className="design-img"><img src={p.image} alt={`${d} by Mineen Arts`} loading="lazy" /></div>
                  <span className="design-icon"><i className={`fa-solid ${DESIGN_ICONS[d] || 'fa-star'}`} /></span>
                  <h3>{d}</h3>
                  <span className="design-count">{products.filter((x) => x.design === d).length} designs</span>
                </a>
              )
            })}
          </div>
          <div className="section-head reveal" style={{ marginTop: '80px' }}><div><span className="kicker">Colour stories</span><h2>Shop by <em>colour</em></h2></div><p>Pick the shade you love and we'll show you every design in it.</p></div>
          <div className="colour-grid">
            {colors.map((c) => (
              <a key={c} href={`#/collection?color=${encodeURIComponent(c)}`} className="colour-card reveal" style={{ '--cc': COLOR_HEX[c] || '#ccc' }}>
                <span className="colour-dot" /><strong>{c}</strong><small>{products.filter((p) => p.color === c).length} designs</small>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function AboutPage() {
  return (
    <div className="page">
      <div className="page-hero about-hero">
        <div className="container"><span className="kicker">Our story</span><h1>Stitched with <em>heart</em></h1><p>Beautiful clothes, thoughtful details and one simple fit for every girl.</p></div>
      </div>
      <Story />
      <section className="section values-section">
        <div className="container values-grid">
          {[
            ['fa-scissors', 'Free Size', 'One flattering fit for every body — no size charts, no guesswork.'],
            ['fa-heart', 'Made With Love', 'Care in every stitch, from the first sketch to the final finish.'],
            ['fa-gem', '842+ Designs', 'A collection for every mood, occasion and colour you love.'],
            ['fa-comments', 'Easy Enquiry', 'Just send us a message on WhatsApp and we will guide you.'],
          ].map(([icon, title, text]) => (
            <div className="value-card reveal" key={title}><i className={`fa-solid ${icon}`} /><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>
      <SocialSection />
    </div>
  )
}

function ContactPage({ showToast }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const submit = (e) => {
    e.preventDefault()
    const msg = `Hello Mineen Arts!\n\nName: ${form.name}\nEmail: ${form.email}\n\n${form.message}\n\nPlease share price and delivery details. Thank you!`
    logContact({ name: form.name, email: form.email, message: form.message })
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
    showToast('Your message is ready in WhatsApp!')
  }
  return (
    <div className="page">
      <div className="page-hero contact-hero">
        <div className="container"><span className="kicker">We're here for you</span><h1>Let's <em>talk</em></h1><p>Questions about a design, an order or a bulk enquiry? Drop us a message — we reply on WhatsApp.</p></div>
      </div>
      <section className="section contact-section">
        <div className="container contact-grid">
          <div className="contact-info reveal">
            <h2>Contact <em>details</em></h2>
            <p>Reach out any time. We'll get back to you as soon as we can.</p>
            <div className="contact-cards">
              <a className="contact-card whatsapp" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer"><i className="fa-brands fa-whatsapp" /><span><strong>WhatsApp</strong><small>Chat with us · fastest reply</small></span><i className="fa-solid fa-arrow-up-right" /></a>
              <a className="contact-card instagram" href="https://instagram.com/" target="_blank" rel="noreferrer"><i className="fa-brands fa-instagram" /><span><strong>Instagram</strong><small>@mineenarts · new designs daily</small></span><i className="fa-solid fa-arrow-up-right" /></a>
              <a className="contact-card facebook" href="https://facebook.com/" target="_blank" rel="noreferrer"><i className="fa-brands fa-facebook-f" /><span><strong>Facebook</strong><small>Mineen Arts · follow along</small></span><i className="fa-solid fa-arrow-up-right" /></a>
              <a className="contact-card email" href="#/collection"><i className="fa-solid fa-shirt" /><span><strong>Free Size Help</strong><small>Every design · one easy fit</small></span><i className="fa-solid fa-arrow-up-right" /></a>
            </div>
            <div className="contact-note"><i className="fa-solid fa-circle-info" /> Prices and delivery details are shared on enquiry. All designs are free size.</div>
          </div>
          <form className="contact-form reveal" onSubmit={submit}>
            <span className="kicker">Send an enquiry</span>
            <h2>Write to <em>us</em></h2>
            <label className="field"><span>Your name</span><i className="fa-regular fa-user" /><input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" required /></label>
            <label className="field"><span>Email address</span><i className="fa-regular fa-envelope" /><input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" required /></label>
            <label className="field"><span>Your message</span><i className="fa-regular fa-comment" /><textarea value={form.message} onChange={(e) => set('message', e.target.value)} placeholder="Tell us which design you like..." rows="5" required /></label>
            <button className="btn btn-primary full" type="submit"><i className="fa-brands fa-whatsapp" /> Send via WhatsApp</button>
          </form>
        </div>
      </section>
      <section className="section faq-section">
        <div className="container">
          <div className="section-head center reveal"><div><span className="kicker">Good to know</span><h2>Frequently asked <em>questions</em></h2></div></div>
          <div className="faq-list">
            {[
              ['What size are the outfits?', 'Every single design is a universal free size — one comfortable fit for everyone.'],
              ['How do I know the price?', 'Message us on WhatsApp with the design name or SKU and we will share price, availability and delivery details.'],
              ['Can I save my favourite designs?', 'Yes. Tap the heart on any design to save it to your wishlist, and use the bag to enquire about several at once.'],
              ['Do you ship everywhere?', 'Yes — share your city on WhatsApp and our team will confirm delivery options and timings.'],
            ].map(([q, a]) => (
              <details className="faq-item" key={q}><summary>{q}<i className="fa-solid fa-chevron-down" /></summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */
export default function App() {
  const route = useRoute()
  useReveal(route)
  const [path, query = ''] = route.split('?')
  const params = new URLSearchParams(query)
  const presetDesign = params.get('design') || ''
  const presetColor = params.get('color') || ''
  const [user, setUser] = useStoredState('mineen_user', null)
  const [wishlist, setWishlist] = useStoredState('mineen_wishlist', [])
  const [cart, setCart] = useStoredState('mineen_cart', [])
  const [quick, setQuick] = useState(null)
  const [showWish, setShowWish] = useState(false)
  const [showCart, setShowCart] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [wishOnly, setWishOnly] = useState(false)
  const [theme, setTheme] = useStoredState('mineen_theme', 'light')
  const [toast, setToast] = useState(null)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [path])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#150d13' : '#7b2140')
  }, [theme])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    document.body.style.overflow = (quick || showWish || showCart || showAuth) ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [quick, showWish, showCart, showAuth])

  const notify = (msg) => setToast(msg)
  const toggleWish = (id) => {
    const has = wishlist.includes(id)
    setWishlist((w) => has ? w.filter((x) => x !== id) : [...w, id])
    notify(has ? 'Removed from saved designs' : 'Saved to your favourites')
  }
  const enquire = (product, itemList) => {
    const items = itemList || (product ? [product] : [])
    const lines = items.map((p) => `• ${p.name} (${p.sku}) — ${p.color}, ${p.design}, FREE SIZE`)
    const msg = `Hello Mineen Arts! I'm interested in:\n${lines.join('\n')}\n\nPlease share price and delivery details. Thank you!`
    logEnquiry({ items: items.map((p) => ({ id: p.id, sku: p.sku, name: p.name })), message: msg })
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
    if (product && !cart.includes(product.id)) setCart((c) => [...c, product.id])
  }
  const login = (u, mode = 'login') => {
    syncAuth({ name: u.name, email: u.email, password: u.password || 'demo1234' }, mode)
    setUser(u); setShowAuth(false)
  }
  const logout = () => {
    setUser(null)
    setShowAuth(false)
    notify('You have been logged out. See you soon!')
  }

  const wishItems = products.filter((p) => wishlist.includes(p.id))
  const cartItems = products.filter((p) => cart.includes(p.id))

  return (
    <>
      <ScrollProgress />
      <AnnouncementBar />
      <Navbar cartCount={cart.length} wishCount={wishlist.length} user={user} route={path} theme={theme} onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))} onLogin={() => setShowAuth(true)} onLogout={logout} onWishlist={() => setShowWish(true)} onCart={() => setShowCart(true)} />
      <main className="page-in" key={path}>
        {path === '/categories' ? <CategoriesPage /> :
         path === '/collection' ? (
           <Collection key={`${presetDesign}|${presetColor}`} onView={setQuick} onEnquire={enquire} wishlist={wishlist} onWish={toggleWish} wishOnly={wishOnly} setWishOnly={setWishOnly} presetDesign={presetDesign} presetColor={presetColor} />
         ) : path === '/about' ? <AboutPage /> :
         path === '/contact' ? <ContactPage showToast={notify} /> :
         <HomePage onView={setQuick} onEnquire={enquire} wishlist={wishlist} onWish={toggleWish} />}
      </main>
      <Footer user={user} onLogin={() => setShowAuth(true)} onLogout={logout} onNewsletter={(email) => { logNewsletter(email); notify('Thanks for joining the Mineen circle!') }} />

      {quick && <QuickView product={quick} onClose={() => setQuick(null)} onWish={toggleWish} wished={wishlist.includes(quick.id)} onEnquire={enquire} />}
      {showWish && <WishlistModal items={wishItems} onClose={() => setShowWish(false)} onView={(p) => { setShowWish(false); setQuick(p) }} onRemove={toggleWish} onEnquire={enquire} />}
      {showCart && <CartDrawer items={cartItems} onClose={() => setShowCart(false)} onRemove={(id) => setCart((c) => c.filter((x) => x !== id))} onEnquire={enquire} />}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={login} showToast={notify} />}

      {toast && <div className="toast"><i className="fa-solid fa-circle-check" /> {toast}</div>}
      <a className="fab-whatsapp" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><i className="fa-brands fa-whatsapp" /></a>
      <button className={`to-top ${showTop ? 'show' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top"><i className="fa-solid fa-chevron-up" /></button>
    </>
  )
}
