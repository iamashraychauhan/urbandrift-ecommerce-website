// In-browser demo backend.
// Used automatically when the Express API is not reachable (e.g. static hosting on Netlify),
// so the whole store — catalogue, login, wishlist, checkout, orders, admin — still works.
// Data lives in localStorage for each visitor. Connect the real API with VITE_API_URL.
import { productPhotos } from '../images';

const DB_KEY = 'ud_demo_db_v2';

const C = {
  Black: '1a1a1a', Navy: '1f2a44', Olive: '556b2f', Rust: 'b5532c', Stone: 'cfc6b4', White: 'f4f4f2',
  Burgundy: '6d1f2a', Sky: '7fa7c9', Charcoal: '3b3b3b', Mustard: 'c9a227', Forest: '2f4f3a',
  Blush: 'd89aa6', Denim: '3d5a80', Tan: 'b08a5a',
};
const CATALOG = {
  women: {
    jackets: ['Everest Puffer Jacket', 'Arctic Longline Parka', 'Classic Biker Jacket', 'Quilted Bomber Jacket'],
    hoodies: ['Core Logo Hoodie', 'Vintage Zip Hoodie', 'Cropped Overhead Hoodie'],
    't-shirts': ['Essential Crew Tee', 'Graphic Boyfriend Tee', 'Ribbed Fitted Tee'],
    dresses: ['Wrap Midi Dress', 'Slip Maxi Dress', 'Jersey T-Shirt Dress'],
    jeans: ['High Rise Mom Jeans', 'Wide Leg Jeans', 'Skinny Stretch Jeans'],
    shoes: ['Court Leather Trainers', 'Chunky Sole Sneakers'],
    accessories: ['Logo Baseball Cap', 'Washed Twill Cap'],
  },
  men: {
    jackets: ['Windcheater Hooded Jacket', 'Mountain Puffer Jacket', 'Harrington Jacket', 'Sherpa Trucker Jacket'],
    hoodies: ['Core Logo Hoodie', 'Heritage Zip Hoodie', 'Loopback Overhead Hoodie'],
    't-shirts': ['Essential Crew Tee', 'Vintage Graphic Tee', 'Heavyweight Pocket Tee'],
    shirts: ['Oxford Button-Down Shirt', 'Brushed Check Shirt', 'Linen Camp Shirt'],
    jeans: ['Slim Tapered Jeans', 'Straight Fit Jeans', 'Relaxed Carpenter Jeans'],
    shoes: ['Runner Mesh Trainers', 'Leather Court Sneakers'],
    accessories: ['Logo Baseball Cap', 'Corduroy Cap'],
  },
};
const BASE_PRICE = { jackets: 5999, hoodies: 3499, 't-shirts': 1499, dresses: 3999, jeans: 3299, shirts: 2799, shoes: 4999, accessories: 1299 };
const PALETTES = {
  jackets: ['Black', 'Navy', 'Olive', 'Rust', 'Stone'], hoodies: ['Charcoal', 'Burgundy', 'Forest', 'Stone', 'Navy'],
  't-shirts': ['White', 'Black', 'Sky', 'Mustard', 'Blush'], dresses: ['Black', 'Blush', 'Burgundy', 'Olive'],
  shirts: ['Sky', 'White', 'Burgundy', 'Olive'], jeans: ['Denim', 'Black', 'Navy', 'Stone'],
  shoes: ['White', 'Black', 'Tan', 'Navy'], accessories: ['Black', 'Navy', 'Stone', 'Forest', 'Rust'],
};
const DESCRIPTIONS = {
  jackets: 'Built for cold commutes and weekend escapes. Water-resistant outer shell, warm lining and zipped pockets keep you covered when the weather turns.',
  hoodies: 'A heavyweight brushed-back fleece hoodie with a relaxed fit, ribbed cuffs and a signature embroidered chest logo.',
  't-shirts': 'Soft 100% organic cotton jersey in a classic fit. Pre-washed for minimal shrinkage and an easy, lived-in feel.',
  dresses: 'An easy, flattering silhouette cut from soft fabric that drapes beautifully. Dress it up or down.',
  shirts: 'A wardrobe staple in a regular fit with a button-down collar and curved hem. Wear it tucked or loose.',
  jeans: 'Comfort-stretch denim with classic five-pocket styling and a fit that holds its shape all day.',
  shoes: 'Cushioned footbed, grippy rubber sole and a clean low-profile upper made for all-day wear.',
  accessories: 'Six-panel cap in washed cotton twill with an adjustable strap and embroidered logo.',
};
const sizesFor = (gender, cat) => {
  if (cat === 'jeans') return ['28', '30', '32', '34', '36'];
  if (cat === 'shoes') return ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'];
  if (cat === 'accessories') return ['One Size'];
  return gender === 'women' ? ['XS', 'S', 'M', 'L', 'XL'] : ['S', 'M', 'L', 'XL', 'XXL'];
};
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const id = () => (Date.now().toString(16) + Math.random().toString(16).slice(2)).slice(0, 24).padEnd(24, '0');

function buildProducts() {
  const products = [];
  const catIndex = {};
  let n = 0;
  for (const [gender, cats] of Object.entries(CATALOG)) {
    for (const [category, names] of Object.entries(cats)) {
      names.forEach((name, i) => {
        n += 1;
        const k = (catIndex[category] = (catIndex[category] ?? -1) + 1);
        const palette = PALETTES[category];
        const colors = [0, 1, 2].slice(0, 2 + (n % 2)).map((j) => {
          const cname = palette[(i + j + n) % palette.length];
          return { name: cname, hex: `#${C[cname]}` };
        });
        const price = BASE_PRICE[category] + i * 500;
        const onSale = n % 4 === 0;
        const rating = 3.8 + ((n * 7) % 12) / 10;
        products.push({
          _id: `p${String(n).padStart(23, '0')}`,
          name,
          slug: `${gender}-${slugify(name)}`,
          description: DESCRIPTIONS[category],
          price,
          compareAtPrice: onSale ? price + Math.round((price * 0.4) / 1000) * 1000 : 0,
          gender,
          category,
          images: productPhotos(category, k),
          colors,
          sizes: sizesFor(gender, category),
          stock: n % 7 === 0 ? 3 : 10 + ((n * 7) % 30),
          tags: [category, gender, ...colors.map((c) => c.name.toLowerCase())],
          featured: n % 3 === 0,
          isNewArrival: n % 2 === 0,
          rating: Math.min(5, Number(rating.toFixed(1))),
          numReviews: 4 + ((n * 13) % 60),
          reviews: [],
          createdAt: new Date(Date.now() - n * 3600 * 1000).toISOString(),
        });
      });
    }
  }
  return products;
}

function freshDb() {
  return {
    products: buildProducts(),
    users: [
      { _id: 'u_admin', name: 'Store Admin', email: 'admin@urbandrift.dev', password: 'Admin@123', isAdmin: true, wishlist: [] },
      { _id: 'u_demo', name: 'Demo Shopper', email: 'demo@urbandrift.dev', password: 'Demo@123', isAdmin: false, wishlist: [] },
    ],
    orders: [],
  };
}

let db;
function load() {
  if (db) return db;
  try {
    db = JSON.parse(localStorage.getItem(DB_KEY)) || freshDb();
  } catch {
    db = freshDb();
  }
  return db;
}
const save = () => {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* storage full or blocked — keep in memory */
  }
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => {
  throw new HttpError(status, message);
};
const publicUser = (u) => u && { _id: u._id, name: u.name, email: u.email, isAdmin: !!u.isAdmin, wishlist: u.wishlist };
const noReviews = ({ reviews, ...p }) => p;
const list = (v) => String(v).split(',').map((s) => s.trim()).filter(Boolean);

function currentUser(required = true) {
  const token = localStorage.getItem('ud_token') || '';
  const user = load().users.find((u) => `demo.${u._id}` === token);
  if (!user && required) fail(401, 'Please sign in to continue');
  return user;
}
const requireAdmin = () => {
  const u = currentUser();
  if (!u.isAdmin) fail(403, 'Admin access only');
  return u;
};
const findProduct = (key) => load().products.find((p) => p._id === key || p.slug === key);

function queryProducts(sp) {
  const g = (k) => sp.get(k) || '';
  let items = load().products.slice();
  if (g('gender')) items = items.filter((p) => p.gender === g('gender') || p.gender === 'unisex');
  if (g('category')) items = items.filter((p) => list(g('category')).includes(p.category));
  if (g('size')) items = items.filter((p) => p.sizes.some((s) => list(g('size')).includes(s)));
  if (g('color')) items = items.filter((p) => p.colors.some((c) => list(g('color')).includes(c.name)));
  if (g('minPrice')) items = items.filter((p) => p.price >= Number(g('minPrice')));
  if (g('maxPrice')) items = items.filter((p) => p.price <= Number(g('maxPrice')));
  if (g('sale') === 'true') items = items.filter((p) => p.compareAtPrice > p.price);
  if (g('featured') === 'true') items = items.filter((p) => p.featured);
  if (g('newIn') === 'true') items = items.filter((p) => p.isNewArrival);
  if (g('exclude')) items = items.filter((p) => p._id !== g('exclude'));
  if (g('q')) {
    const q = g('q').toLowerCase();
    items = items.filter((p) => [p.name, p.category, p.description, ...p.tags].join(' ').toLowerCase().includes(q));
  }
  const sorters = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating || b.numReviews - a.numReviews,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  items.sort(sorters[g('sort')] || sorters.newest);
  const page = Math.max(1, parseInt(g('page')) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(g('limit')) || 12));
  return {
    products: items.slice((page - 1) * limit, page * limit).map(noReviews),
    page,
    pages: Math.max(1, Math.ceil(items.length / limit)),
    total: items.length,
  };
}

function facets(gender) {
  const items = load().products.filter((p) => !gender || p.gender === gender || p.gender === 'unisex');
  const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const sizes = [...new Set(items.flatMap((p) => p.sizes))].sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    if (ia > -1 && ib > -1) return ia - ib;
    if (ia > -1) return -1;
    if (ib > -1) return 1;
    return a.localeCompare(b, undefined, { numeric: true });
  });
  const colors = new Map();
  items.forEach((p) => p.colors.forEach((c) => colors.set(c.name, c.hex)));
  const prices = items.map((p) => p.price);
  return {
    categories: [...new Set(items.map((p) => p.category))].sort(),
    sizes,
    colors: [...colors].sort().map(([name, hex]) => ({ name, hex })),
    price: prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: 0, max: 0 },
  };
}

const withUser = (o) => {
  const u = load().users.find((x) => x._id === o.user);
  return { ...o, user: u ? { _id: u._id, name: u.name, email: u.email } : { _id: o.user, name: 'Customer' } };
};
const restock = (o) => o.items.forEach((i) => { const p = findProduct(i.product); if (p) p.stock += i.qty; });

export async function mockApi(path, { method = 'GET', body } = {}) {
  await new Promise((r) => setTimeout(r, 120)); // feel like a network call
  load();
  const url = new URL(path, 'http://demo');
  const parts = url.pathname.split('/').filter(Boolean);
  const [a, b, c] = parts;
  const M = method.toUpperCase();

  // ---------- products ----------
  if (a === 'products') {
    if (!b && M === 'GET') return queryProducts(url.searchParams);
    if (b === 'facets') return facets(url.searchParams.get('gender'));
    if (!b && M === 'POST') {
      requireAdmin();
      const p = { reviews: [], rating: 0, numReviews: 0, images: [], colors: [], sizes: [], tags: [], stock: 0, ...body, _id: id(), createdAt: new Date().toISOString() };
      p.slug = p.slug || `${slugify(p.name)}-${Math.random().toString(36).slice(2, 6)}`;
      db.products.unshift(p);
      save();
      return p;
    }
    if (b && c === 'reviews' && M === 'POST') {
      const u = currentUser();
      const p = findProduct(b) || fail(404, 'Product not found');
      const rating = Number(body?.rating);
      const comment = String(body?.comment || '').trim();
      if (!(rating >= 1 && rating <= 5) || !comment) fail(400, 'Please give a rating and a comment');
      if (p.reviews.some((r) => r.user === u._id)) fail(400, 'You have already reviewed this product');
      p.reviews.push({ _id: id(), user: u._id, name: u.name, rating, comment, createdAt: new Date().toISOString() });
      p.numReviews = p.reviews.length;
      p.rating = p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length;
      save();
      return p;
    }
    if (b && M === 'GET') return findProduct(b) || fail(404, 'Product not found');
    if (b && M === 'PUT') {
      requireAdmin();
      const p = findProduct(b) || fail(404, 'Product not found');
      Object.assign(p, body);
      save();
      return p;
    }
    if (b && M === 'DELETE') {
      requireAdmin();
      db.products = db.products.filter((p) => p._id !== b);
      save();
      return { message: 'Product deleted' };
    }
  }

  // ---------- auth ----------
  if (a === 'auth') {
    if (b === 'login') {
      const u = db.users.find((x) => x.email === String(body?.email || '').toLowerCase() && x.password === body?.password);
      if (!u) fail(401, 'Incorrect email or password');
      return { user: publicUser(u), token: `demo.${u._id}` };
    }
    if (b === 'register') {
      const { name, email, password } = body || {};
      if (!name || !email || !password) fail(400, 'Name, email and password are required');
      if (db.users.some((x) => x.email === email.toLowerCase())) fail(400, 'An account with this email already exists');
      const u = { _id: id(), name, email: email.toLowerCase(), password, isAdmin: false, wishlist: [] };
      db.users.push(u);
      save();
      return { user: publicUser(u), token: `demo.${u._id}` };
    }
    if (b === 'me') return publicUser(currentUser());
  }

  // ---------- users ----------
  if (a === 'users') {
    const u = currentUser();
    if (b === 'wishlist' && !c) return u.wishlist.map((pid) => findProduct(pid)).filter(Boolean).map(noReviews);
    if (b === 'wishlist' && c) {
      u.wishlist = u.wishlist.includes(c) ? u.wishlist.filter((x) => x !== c) : [...u.wishlist, c];
      save();
      return { wishlist: u.wishlist };
    }
    if (b === 'profile') {
      if (body?.name) u.name = body.name;
      if (body?.email) u.email = body.email.toLowerCase();
      if (body?.password) u.password = body.password;
      save();
      return publicUser(u);
    }
  }

  // ---------- orders ----------
  if (a === 'orders') {
    const u = currentUser();
    if (!b && M === 'POST') {
      const { items, shippingAddress, paymentMethod = 'cod' } = body || {};
      if (!items?.length) fail(400, 'Your bag is empty');
      if (!shippingAddress) fail(400, 'Delivery address is required');
      const orderItems = items.map((i) => {
        const p = findProduct(i.product) || fail(400, 'An item in your bag is no longer available');
        const qty = Math.max(1, parseInt(i.qty) || 1);
        if (p.stock < qty) fail(400, `Only ${p.stock} left of ${p.name}`);
        return { product: p._id, name: p.name, slug: p.slug, image: p.images[0], price: p.price, size: i.size, color: i.color, qty };
      });
      orderItems.forEach((i) => (findProduct(i.product).stock -= i.qty));
      const itemsPrice = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
      const shippingPrice = itemsPrice >= 2999 ? 0 : 99;
      const order = {
        _id: id(), user: u._id, items: orderItems, shippingAddress, paymentMethod, itemsPrice, shippingPrice,
        totalPrice: itemsPrice + shippingPrice, isPaid: false, status: paymentMethod === 'cod' ? 'processing' : 'pending',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      };
      db.orders.unshift(order);
      save();
      return withUser(order);
    }
    if (b === 'mine') return db.orders.filter((o) => o.user === u._id).map(withUser);
    if (!b && M === 'GET') {
      requireAdmin();
      const s = url.searchParams.get('status');
      return db.orders.filter((o) => !s || o.status === s).map(withUser);
    }
    const o = db.orders.find((x) => x._id === b);
    if (!o || !(u.isAdmin || o.user === u._id)) fail(404, 'Order not found');
    if (!c) return withUser(o);
    if (c === 'pay') {
      if (o.isPaid) fail(400, 'Order is already paid');
      Object.assign(o, { isPaid: true, paidAt: new Date().toISOString(), status: 'processing', paymentResult: { id: `DEMO-${Date.now()}`, status: 'succeeded' } });
    } else if (c === 'cancel') {
      if (!['pending', 'processing'].includes(o.status)) fail(400, 'This order can no longer be cancelled');
      o.status = 'cancelled';
      restock(o);
    } else if (c === 'status') {
      requireAdmin();
      if (o.status === 'cancelled') fail(400, 'Cancelled orders cannot be changed');
      o.status = body.status;
      if (o.status === 'delivered' && o.paymentMethod === 'cod') Object.assign(o, { isPaid: true, paidAt: new Date().toISOString() });
      if (o.status === 'cancelled') restock(o);
    }
    o.updatedAt = new Date().toISOString();
    save();
    return withUser(o);
  }

  // ---------- admin ----------
  if (a === 'admin' && b === 'stats') {
    requireAdmin();
    const live = db.orders.filter((o) => o.status !== 'cancelled');
    const byStatus = {};
    db.orders.forEach((o) => (byStatus[o.status] = (byStatus[o.status] || 0) + 1));
    return {
      users: db.users.length,
      products: db.products.length,
      orders: db.orders.length,
      revenue: live.reduce((s, o) => s + o.totalPrice, 0),
      byStatus,
      lowStock: db.products.filter((p) => p.stock < 5).sort((x, y) => x.stock - y.stock).slice(0, 10).map(({ _id, name, slug, stock }) => ({ _id, name, slug, stock })),
      recentOrders: db.orders.slice(0, 5).map(withUser),
    };
  }

  fail(404, 'Not found');
}
