import { Fragment, useEffect, useState } from 'react';

// ---- Data (admin-managed in the real build) ----
const CATEGORIES = ['Goat Mutton', 'Sheep Mutton', 'Curry Cut', 'Boneless', 'Biryani Cut', 'Chops'];
const CATEGORY_IMAGES = [
  'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=85',
  'https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=600&q=85',
  'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=85',
  'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=600&q=85',
  'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=85',
  'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=85',
];
const PRODUCTS = [
  { id: 1, name: 'Goat Curry Cut', ppk: 900, tags: ['Goat Mutton', 'Curry Cut'], meat: 'Goat', desc: 'Medium pieces with bone, cut for everyday curries.' },
  { id: 2, name: 'Goat Biryani Cut', ppk: 950, tags: ['Goat Mutton', 'Biryani Cut'], meat: 'Goat', desc: 'Larger pieces that hold up in slow-cooked dum biryani.' },
  { id: 3, name: 'Goat Boneless', ppk: 1250, tags: ['Goat Mutton', 'Boneless'], meat: 'Goat', desc: 'Lean boneless meat for kebabs, keema and stir-fries.' },
  { id: 4, name: 'Goat Chops', ppk: 1100, tags: ['Goat Mutton', 'Chops'], meat: 'Goat', desc: 'Rib chops, ready to marinate and grill.' },
  { id: 5, name: 'Sheep Curry Cut', ppk: 850, tags: ['Sheep Mutton', 'Curry Cut'], meat: 'Sheep', desc: 'Rich, tender sheep mutton cut for curries.' },
];
const WEIGHTS = [500, 1000, 1500, 2000];
const CUTS = ['Curry cut', 'Biryani cut', 'Small pieces', 'Medium pieces', 'Large pieces'];
const PREPS = ['With bone', 'Boneless'];
const SLOTS = ['Today, 5–7 PM', 'Tomorrow, 8–10 AM', 'Tomorrow, 5–7 PM'];
const CODES = { MUTTON10: 10 };
const HERO_IMAGE = 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=1400&q=90';
const PROFILE_IMAGE_SRC = 'https://scontent.cdninstagram.com/v/t51.75761-19/504884681_18408314836101015_6250173938132491471_n.jpg?stp=dst-jpg_s150x150_tt6&_nc_cat=108&ig_cache_key=GMntFx6XJ7jKQ2ZBAM_cyvYUFL1WbvEnAQAB1501500j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4zNzMuQzMifQ%3D%3D&_nc_ohc=99O0cFFNof4Q7kNvwG912dx&_nc_oc=Adq_2yDD4ouoHEIpU2ExWwrUn_yHScytZdxgQbH1DWToFeCXdscTVx2D95Afn1L4vxWVsISBs4JkU9UIX3QC-eug&_nc_zt=24&_nc_ht=scontent.cdninstagram.com&_nc_gid=EP4-VAMZaPKUbxe2EQUnKQ&_nc_ss=79789&_nc_ct=FQQ1Ciw8FQIVAgAAAA&oh=00_AQVjP_7FDMBtne0JF6TgYHyzh9wyXfcF-IJn-fJqCiKBbA&oe=6B247420';

const TICKER = ['Cut to order', 'Packed fresh daily', 'Hygienically handled', 'Mangaluru', 'Kasaragod', 'Free delivery above ₹800'];

// Word-by-word masked reveal for headings (plays when scrolled into view)
const Split = ({ text, as: Tag = 'h2', className = '' }) => (
  <Tag className={('split ' + className).trim()} data-reveal="split" aria-label={text}>
    {text.split(' ').map((w, i) => (
      <Fragment key={w + i}>
        <span className="w" aria-hidden="true"><span style={{ '--i': i }}>{w}</span></span>{' '}
      </Fragment>
    ))}
  </Tag>
);

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const wlabel = (g) => (g >= 1000 ? g / 1000 + ' kg' : g + ' g');
const lineTotal = (i) => (i.ppk * i.weight * i.qty) / 1000;
const checkPin = (pin) => {
  if (!/^\d{6}$/.test(pin)) return null;
  if (pin.startsWith('5750')) return { ok: true, area: 'Mangaluru' };
  if (pin.startsWith('6711')) return { ok: true, area: 'Kasaragod' };
  return { ok: false };
};

const Icon = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ICONS = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  bag: 'M6 7h12l1 14H5L6 7zM9 7a3 3 0 0 1 6 0',
};

const Img = ({ src, alt, tall }) => (
  <div className={'img' + (tall ? ' tall' : '')}>
    <img src={src} alt={alt} loading={tall ? 'eager' : 'lazy'} decoding="async" />
  </div>
);

function Pin({ onResult }) {
  const [pin, setPin] = useState('');
  const r = checkPin(pin);
  return (
    <div className="pin">
      <input inputMode="numeric" maxLength={6} placeholder="Enter PIN code" value={pin}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setPin(v); onResult?.(checkPin(v)); }} />
      {r && (r.ok
        ? <p className="note ok">Delivery available in {r.area}. Free above ₹800, otherwise ₹40. Minimum order ₹400.</p>
        : <p className="note">We don’t deliver here yet. We serve Mangaluru and Kasaragod.</p>)}
    </div>
  );
}

function Home({ go }) {
  const [cat, setCat] = useState(null);
  const list = cat ? PRODUCTS.filter((p) => p.tags.includes(cat)) : PRODUCTS;
  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <Img src={HERO_IMAGE} alt="Freshly prepared meat on a wooden board" tall />
          <span className="hero-badge"><i />Cut to order · Packed fresh</span>
        </div>
        <div className="wrap hero-copy">
          <p className="eyebrow">Fresh cuts · Local delivery</p>
          <h1 className="hero-title" aria-label="Mutton, without compromise.">
            {['MUTTON,', 'WITHOUT', 'COMPROMISE.'].map((l, i) => (
              <span className="ln" key={l} aria-hidden="true"><span style={{ '--i': i }}>{l}</span></span>
            ))}
          </h1>
          <p className="hero-sub">Quality mutton. Convenient ordering. Delivered to your doorstep.</p>
          <button className="btn" onClick={() => document.getElementById('shop').scrollIntoView({ behavior: 'smooth' })}>SHOP NOW</button>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[0, 1].map((k) => (
            <span key={k}>{TICKER.map((t) => <Fragment key={t}><b>{t}</b><i>✦</i></Fragment>)}</span>
          ))}
        </div>
      </div>

      <section className="wrap" id="categories">
        <Split text="Categories" />
        <div className="cats">
          {CATEGORIES.map((c, i) => (
            <button key={c} className={'cat' + (cat === c ? ' on' : '')} data-reveal="up" style={{ '--d': i * 70 + 'ms' }} onClick={() => setCat(cat === c ? null : c)}>
              <Img src={CATEGORY_IMAGES[i]} alt={`${c} selection`} /><b>{c}</b>
            </button>
          ))}
        </div>
      </section>

      <section className="wrap" id="shop">
        <Split key={cat || 'best'} text={cat || 'Bestsellers'} />
        <div className="grid">
          {list.map((p, i) => (
            <article key={p.id} className="card" data-reveal="up" style={{ '--d': (i % 3) * 110 + 'ms' }}>
              <Img src={CATEGORY_IMAGES[(p.id - 1) % CATEGORY_IMAGES.length]} alt={p.name} />
              <h3>{p.name}</h3>
              <p className="muted">{p.desc}</p>
              <p><b>From {inr(p.ppk / 2)}</b> <span className="muted">· {inr(p.ppk)} / kg</span></p>
              <button className="btn ghost" onClick={() => go('product', p.id)}>View product</button>
            </article>
          ))}
        </div>
      </section>

      <div className="scroll-text" aria-hidden="true">
        <p className="st-row st-a">FRESH · HYGIENIC · CUT TO ORDER · FRESH · HYGIENIC · CUT TO ORDER · FRESH · HYGIENIC ·</p>
        <p className="st-row st-b">MANGALURU · KASARAGOD · MUTTON HUB · MANGALURU · KASARAGOD · MUTTON HUB · MANGALURU ·</p>
      </div>

      <section className="wrap why" data-reveal="scale">
        <Split text="Why MUTTON HUB?" />
        <ul>
          {[['Quality.', 'Selected mutton, cut to order.'], ['Fresh.', 'Packed on the day of delivery.'], ['Hygienic.', 'Handled and packed with care.'], ['Convenient.', 'Order on your phone, choose a slot.']].map(([b, t], i) => (
            <li key={b} data-reveal="left" style={{ '--d': 250 + i * 120 + 'ms' }}><span className="why-n">0{i + 1}</span><b>{b}</b> {t}</li>
          ))}
        </ul>
      </section>

      <section className="wrap" id="delivery" data-reveal="up">
        <Split text="Delivery" />
        <p className="muted">We deliver in Mangaluru and Kasaragod. Check your area.</p>
        <Pin />
      </section>
    </>
  );
}

function Product({ id, addToCart, go }) {
  const p = PRODUCTS.find((x) => x.id === id);
  const [weight, setWeight] = useState(1000);
  const [cut, setCut] = useState(p.tags.includes('Biryani Cut') ? 'Biryani cut' : 'Curry cut');
  const [prep, setPrep] = useState(p.tags.includes('Boneless') ? 'Boneless' : 'With bone');
  const [note, setNote] = useState('');
  const price = (p.ppk * weight) / 1000;
  const Opt = ({ list, val, set, fmt = (x) => x }) => (
    <div className="chips">{list.map((o) => <button key={o} className={'chip' + (val === o ? ' on' : '')} onClick={() => set(o)}>{fmt(o)}</button>)}</div>
  );
  return (
    <div className="wrap">
      <button className="link" onClick={() => go('home')}>← Back</button>
      <div className="pimg" data-reveal="clip"><Img src={CATEGORY_IMAGES[(p.id - 1) % CATEGORY_IMAGES.length]} alt={p.name} tall /></div>
      <Split as="h1" className="pname" text={p.name} />
      <p className="muted">{p.desc}</p>
      <p className="muted">{inr(p.ppk)} / kg · {p.meat} mutton</p>

      <h3>Weight</h3>
      <Opt list={WEIGHTS} val={weight} set={setWeight} fmt={wlabel} />
      <h3>Cut</h3>
      <Opt list={CUTS} val={cut} set={setCut} />
      <h3>Preparation</h3>
      <Opt list={PREPS} val={prep} set={setPrep} />
      <h3>Cutting instructions</h3>
      <textarea rows="2" placeholder="Optional. For example, extra small pieces." value={note} onChange={(e) => setNote(e.target.value)} />
      <p className="note">Final packed weight may vary slightly after cutting. You are billed for the actual weight.</p>
      <h3>Check delivery</h3>
      <Pin />

      <div className="buybar">
        <div><span className="muted">Total</span><div className="price">{inr(price)}</div></div>
        <button className="btn" onClick={() => { addToCart({ pid: p.id, name: p.name, ppk: p.ppk, weight, cut, prep, note, qty: 1 }); go('cart'); }}>Add to cart</button>
      </div>
    </div>
  );
}

function Cart({ cart, setCart, go }) {
  const [code, setCode] = useState('');
  const [disc, setDisc] = useState(0);
  const [f, setF] = useState({ name: '', phone: '', address: '', pin: '', slot: SLOTS[0], note: '', pay: 'UPI' });
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const sub = cart.reduce((s, i) => s + lineTotal(i), 0);
  const discount = (sub * disc) / 100;
  const delivery = sub - discount >= 800 || !cart.length ? 0 : 40;
  const total = sub - discount + delivery;
  const pinR = checkPin(f.pin);
  const valid = f.name && /^\d{10}$/.test(f.phone) && f.address && pinR?.ok && sub >= 400;
  const upd = (idx, d) => setCart(cart.map((i, n) => (n === idx ? { ...i, qty: Math.max(1, i.qty + d) } : i)));

  if (done) return (
    <div className="wrap center">
      <h1>Order placed</h1>
      <p className="muted">Order {done} is confirmed. We’ll confirm the final weight and bill on WhatsApp before delivery.</p>
      <button className="btn" onClick={() => { setCart([]); go('home'); }}>Continue shopping</button>
    </div>
  );
  if (!cart.length) return (
    <div className="wrap center"><h1>Your cart is empty</h1><button className="btn" onClick={() => go('home')}>Shop mutton</button></div>
  );
  return (
    <div className="wrap">
      <Split as="h1" text="Cart" />
      {cart.map((i, n) => (
        <div className="line" key={n}>
          <div className="thumb">
            <img src={CATEGORY_IMAGES[(i.pid - 1) % CATEGORY_IMAGES.length]} alt="" loading="lazy" />
          </div>
          <div className="grow">
            <b>{i.name}</b>
            <p className="muted">{wlabel(i.weight)} · {i.cut} · {i.prep}</p>
            {i.note && <p className="muted">“{i.note}”</p>}
            <div className="qty">
              <button onClick={() => upd(n, -1)} aria-label="Decrease">−</button><span>{i.qty}</span><button onClick={() => upd(n, 1)} aria-label="Increase">+</button>
              <button className="link" onClick={() => setCart(cart.filter((_, k) => k !== n))}>Remove</button>
            </div>
          </div>
          <b>{inr(lineTotal(i))}</b>
        </div>
      ))}

      <h3>Discount code</h3>
      <div className="row">
        <input placeholder="Try MUTTON10" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button className="btn ghost" onClick={() => setDisc(CODES[code] || 0)}>Apply</button>
      </div>
      {code && disc === 0 && <p className="note">Code not valid.</p>}

      <h3>Delivery details</h3>
      <input placeholder="Full name" value={f.name} onChange={set('name')} />
      <input placeholder="Mobile number" inputMode="numeric" maxLength={10} value={f.phone} onChange={set('phone')} />
      <textarea rows="2" placeholder="Delivery address" value={f.address} onChange={set('address')} />
      <input placeholder="PIN code" inputMode="numeric" maxLength={6} value={f.pin} onChange={set('pin')} />
      {pinR && <p className="note">{pinR.ok ? `Delivery available in ${pinR.area}.` : 'We don’t deliver to this PIN code yet.'}</p>}
      <select value={f.slot} onChange={set('slot')}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select>
      <textarea rows="2" placeholder="Special instructions (optional)" value={f.note} onChange={set('note')} />

      <h3>Payment</h3>
      {['UPI', 'Google Pay / PhonePe', 'Debit or credit card', 'Net banking', 'Cash on delivery'].map((m) => (
        <label className="radio" key={m}><input type="radio" name="pay" checked={f.pay === m} onChange={() => setF({ ...f, pay: m })} />{m}</label>
      ))}
      <p className="note">Demo only. The real build uses a payment gateway such as Razorpay.</p>

      <div className="sum">
        <p><span>Subtotal</span><span>{inr(sub)}</span></p>
        {disc > 0 && <p><span>Discount ({disc}%)</span><span>−{inr(discount)}</span></p>}
        <p><span>Delivery</span><span>{delivery ? inr(delivery) : 'Free'}</span></p>
        <p className="tot"><span>Total</span><span>{inr(total)}</span></p>
        {sub < 400 && <p className="note">Minimum order is ₹400.</p>}
      </div>
      <button className="btn full" disabled={!valid} onClick={() => setDone('MH' + Math.floor(1000 + Math.random() * 9000))}>
        {f.pay === 'Cash on delivery' ? 'Place order' : 'Pay ' + inr(total)}
      </button>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState({ name: 'home', id: null });
  const [cart, setCart] = useState([]);
  const [instagramOpen, setInstagramOpen] = useState(false);
  const [profileImageFailed, setProfileImageFailed] = useState(false);
  const go = (name, id = null) => { setView({ name, id }); window.scrollTo(0, 0); };
  const count = cart.reduce((s, i) => s + i.qty, 0);

  // Scroll-triggered reveals: anything with data-reveal gets data-shown when it enters the viewport.
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.setAttribute('data-shown', ''); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    const scan = () => document.querySelectorAll('[data-reveal]:not([data-shown])').forEach((el) => {
      if (reduce) el.setAttribute('data-shown', ''); else io.observe(el);
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('root'), { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);

  // Scroll position -> CSS vars for parallax, progress bar and compact header.
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--sy', y.toFixed(1));
      root.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : '0');
      root.classList.toggle('scrolled', y > 12);
      document.querySelectorAll('.scroll-text').forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--stp', (r.top + r.height / 2 - window.innerHeight / 2).toFixed(1));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Video mode: open the site with ?demo (or ?demo=90 for px/second) and it scrolls itself smoothly.
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('demo');
    if (param === null) return undefined;
    const speed = Number(param) || 110;
    let raf = 0;
    let pos = window.scrollY;
    let last = 0;
    const stop = () => cancelAnimationFrame(raf);
    const step = (now) => {
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      pos += (speed * dt) / 1000;
      window.scrollTo({ top: pos, behavior: 'instant' });
      if (pos < document.documentElement.scrollHeight - window.innerHeight) raf = requestAnimationFrame(step);
    };
    const t = setTimeout(() => { raf = requestAnimationFrame(step); }, 3000);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    return () => { clearTimeout(t); stop(); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); };
  }, []);

  useEffect(() => {
    if (!instagramOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setInstagramOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [instagramOpen]);

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <header>
        <div className="bar">
          <button className="logo" onClick={() => go('home')}>MUTTON HUB</button>
          <nav>
            <button className="link hide-m" onClick={() => go('home')}>Shop</button>
            <button className="link hide-m" onClick={() => go('home')}>Categories</button>
            <button aria-label="Search"><Icon d={ICONS.search} /></button>
            <button aria-label="Account"><Icon d={ICONS.user} /></button>
            <button aria-label="Cart" className="cartbtn" onClick={() => go('cart')}><Icon d={ICONS.bag} />{count > 0 && <i>{count}</i>}</button>
          </nav>
        </div>
      </header>
      <main>
        {view.name === 'home' && <Home go={go} />}
        {view.name === 'product' && <Product key={view.id} id={view.id} go={go} addToCart={(i) => setCart([...cart, i])} />}
        {view.name === 'cart' && <Cart cart={cart} setCart={setCart} go={go} />}
      </main>
      <a
        className={'whatsapp-float' + (view.name === 'product' ? ' product-view' : '')}
        href="https://wa.me/919567207968"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Mutton Hub on WhatsApp at +91 95672 07968"
      >
        <span className="whatsapp-icon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.5-4.7A8.5 8.5 0 1 1 20.5 11.7Z" />
            <path d="M9 8.5c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.4.7 1.1 1.4 1.8 1.8.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.7-.1l1.6.8c.3.1.4.3.4.5 0 .4-.2 1.2-.7 1.6-.5.5-1.2.7-1.9.6-1.1-.2-2.5-.9-3.8-2.1-1.2-1.1-2-2.5-2.2-3.5-.2-.9.1-1.6.6-2.2Z" />
          </svg>
        </span>
        <span className="whatsapp-copy">
          <small>NEED A HAND?</small>
          <b>Chat on WhatsApp</b>
          <em>+91 95672 07968</em>
        </span>
      </a>
      <button className={'instagram-float' + (view.name === 'product' ? ' product-view' : '')} onClick={() => setInstagramOpen(true)} aria-label="View @thewahabzabir on Instagram">
        <span className="instagram-float-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle className="instagram-dot" cx="17.5" cy="6.5" r="1" />
          </svg>
        </span>
        <span className="instagram-float-copy">
          <small>FOLLOW ALONG</small>
          <b>Instagram</b>
          <em>@thewahabzabir · 9.7K+</em>
        </span>
      </button>
      {instagramOpen && (
        <div className="instagram-overlay" onClick={(event) => {
          if (event.target === event.currentTarget) setInstagramOpen(false);
        }}>
          <section className="instagram-modal" role="dialog" aria-modal="true" aria-labelledby="instagram-title">
            <div className="instagram-modal-heading">
              <h2 id="instagram-title">We’re on <span>Instagram</span></h2>
              <button className="instagram-close" onClick={() => setInstagramOpen(false)} aria-label="Close Instagram profile">×</button>
            </div>
            <div className="instagram-profile">
              <div className="instagram-handle">
                <span className="instagram-brand-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle className="instagram-dot" cx="17.5" cy="6.5" r="1" />
                  </svg>
                </span>
                <b>@thewahabzabir</b>
              </div>
              <div className="instagram-profile-main">
                <div className="instagram-avatar">
                  {profileImageFailed
                    ? 'WZ'
                    : <img src={PROFILE_IMAGE_SRC} alt="Wahab Zabir’s Instagram profile picture" onError={() => setProfileImageFailed(true)} />}
                </div>
                <div className="instagram-stats">
                  <div><b>9,784</b><span>followers</span></div>
                  <div><b>737</b><span>following</span></div>
                </div>
              </div>
              <div className="instagram-bio">
                <b>Wahab Zabir</b>
                <p>“Ideas are easy. Execution is everything.”</p>
                <p className="instagram-private-note">This account is private. Follow on Instagram to request access to posts.</p>
              </div>
              <a className="instagram-follow" href="https://www.instagram.com/thewahabzabir/" target="_blank" rel="noopener noreferrer">
                View profile on Instagram
              </a>
            </div>
          </section>
        </div>
      )}
      <footer>
        <div className="wrap footer-main">
          <div className="footer-brand" data-reveal="up">
            <button className="logo" onClick={() => go('home')}>MUTTON HUB<span>.</span></button>
            <p>Fresh cuts, thoughtfully prepared and delivered to your doorstep.</p>
            <span className="footer-location">Serving Mangaluru &amp; Kasaragod</span>
          </div>
          <div className="footer-links" data-reveal="up" style={{ '--d': '120ms' }}>
            <h2>Explore</h2>
            <a href="#shop">Shop bestsellers</a>
            <a href="#categories">Browse categories</a>
            <button className="instagram-footer-trigger" onClick={() => setInstagramOpen(true)}>Instagram · @thewahabzabir</button>
          </div>
          <div className="footer-links" data-reveal="up" style={{ '--d': '240ms' }}>
            <h2>Here to help</h2>
            <a href="#delivery">Delivery information</a>
            <a href="#delivery">Check your PIN code</a>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="wrap">
            <span>© {new Date().getFullYear()} MUTTON HUB</span>
            <span>Good food starts with good cuts.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
