const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export async function api(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('ud_token');
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
}

// Resolve generated image paths against the API host when the client is deployed separately
export const img = (src) => (src && src.startsWith('/img/') ? `${BASE}${src}` : src);

// Image for a given product colour (generated images can be recoloured on the fly)
export const colorImages = (product, hex) => {
  const first = product?.images?.[0] || '';
  if (hex && first.startsWith('/img/')) {
    const [, , cat] = first.split('/');
    const h = hex.replace('#', '');
    return [`/img/${cat}/${h}/1.svg`, `/img/${cat}/${h}/2.svg`];
  }
  return product?.images || [];
};

export const qs = (obj) =>
  new URLSearchParams(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
