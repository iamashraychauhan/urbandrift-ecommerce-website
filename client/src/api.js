import { PHOTOS, photoFor } from './images';

const PHOTOS_OF = (cat) => PHOTOS[cat] || PHOTOS['t-shirts'];

const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
// VITE_DEMO=true forces the in-browser demo store; otherwise it switches on by itself
// when no Express API answers (e.g. a static Netlify deploy).
let demo = import.meta.env.VITE_DEMO === 'true';
let mockModule;
const mock = async (path, opts) => {
  mockModule = mockModule || (await import('./mock/server.js'));
  return mockModule.mockApi(path, opts);
};
export const isDemo = () => demo;

export async function api(path, { method = 'GET', body } = {}) {
  if (demo) return mock(path, { method, body });

  const token = localStorage.getItem('ud_token');
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && !token.startsWith('demo.') ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    demo = true; // API offline
    return mock(path, { method, body });
  }
  const isJson = (res.headers.get('content-type') || '').includes('application/json');
  // No API behind this host (static hosting returns HTML/404) or the database is down
  if (!isJson || res.status === 503 || (res.status >= 500 && path.startsWith('/products'))) {
    demo = true;
    return mock(path, { method, body });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
}

// Old generated paths (/img/<category>/<hex>/<n>.svg) are mapped to real photos,
// so products already saved in MongoDB show photography too.
export const img = (src) => {
  if (!src) return src;
  const m = src.match(/^\/img\/([^/]+)\/([0-9a-fA-F]{6})\/(\d)\.svg$/);
  if (m) return photoFor(m[1], `${m[2]}-${m[3]}`);
  return src;
};

// Images for the selected colour: each colour gets its own pair of photos
export const colorImages = (product, hex) => {
  const first = product?.images?.[0] || '';
  if (hex && first.startsWith('/img/')) {
    const [, , cat] = first.split('/');
    const h = hex.replace('#', '');
    return [`/img/${cat}/${h}/1.svg`, `/img/${cat}/${h}/2.svg`];
  }
  const idx = product?.colors?.findIndex((c) => c.hex?.toLowerCase() === hex?.toLowerCase()) ?? -1;
  if (idx > 0 && product.category && first.includes('images.unsplash.com')) {
    const base = PHOTOS_OF(product.category).findIndex((id) => first.includes(id));
    const list = PHOTOS_OF(product.category);
    const start = (Math.max(0, base) + idx * 2) % list.length;
    return [photoFor(product.category, start), photoFor(product.category, start + 1)];
  }
  return product?.images || [];
};

export const qs = (obj) =>
  new URLSearchParams(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
