import { useEffect, useState } from 'react';
import { api, img, qs } from '../../api';
import { CATEGORIES, label, money } from '../../config';

const EMPTY = {
  name: '', description: '', price: '', compareAtPrice: '', gender: 'women', category: 'jackets',
  sizes: 'XS, S, M, L, XL', colors: 'Black:#1a1a1a', images: '', stock: 10, featured: false, isNewArrival: true,
};

const toForm = (p) => ({
  ...p,
  sizes: p.sizes.join(', '),
  colors: p.colors.map((c) => `${c.name}:${c.hex}`).join(', '),
  images: p.images.join('\n'),
  compareAtPrice: p.compareAtPrice || '',
});

const fromForm = (f) => {
  const colors = f.colors.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [name, hex = '#333333'] = s.split(':').map((x) => x.trim());
    return { name, hex };
  });
  let images = f.images.split('\n').map((s) => s.trim()).filter(Boolean);
  if (images.length === 0) {
    const hex = (colors[0]?.hex || '#333333').replace('#', '');
    images = [`/img/${f.category}/${hex}/1.svg`, `/img/${f.category}/${hex}/2.svg`];
  }
  return {
    name: f.name,
    description: f.description,
    price: Number(f.price),
    compareAtPrice: Number(f.compareAtPrice) || 0,
    gender: f.gender,
    category: f.category,
    sizes: f.sizes.split(',').map((s) => s.trim()).filter(Boolean),
    colors,
    images,
    stock: Number(f.stock),
    featured: !!f.featured,
    isNewArrival: !!f.isNewArrival,
  };
};

export default function AdminProducts() {
  const [data, setData] = useState({ products: [], pages: 1 });
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | product
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => api(`/products?${qs({ page, limit: 20, q, sort: 'name' })}`).then(setData).catch((e) => setError(e.message));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [page]);

  const openNew = () => { setForm(EMPTY); setEditing('new'); setError(''); };
  const openEdit = (p) => { setForm(toForm(p)); setEditing(p); setError(''); };

  const save = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const body = fromForm(form);
      if (editing === 'new') await api('/products', { method: 'POST', body });
      else await api(`/products/${editing._id}`, { method: 'PUT', body });
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const del = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    await api(`/products/${p._id}`, { method: 'DELETE' });
    load();
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const allCats = [...new Set([...CATEGORIES.women, ...CATEGORIES.men])];

  return (
    <>
      <div className="row-between">
        <h1>Products</h1>
        <button className="btn btn-accent" onClick={openNew}>+ Add product</button>
      </div>
      <form className="admin-search" onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }}>
        <input placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-sm">Search</button>
      </form>
      {error && !editing && <p className="alert">{error}</p>}

      <div className="table-wrap">
        <table className="table">
          <thead><tr><th /><th>Name</th><th>Gender</th><th>Category</th><th>Price</th><th>Stock</th><th /></tr></thead>
          <tbody>
            {data.products.map((p) => (
              <tr key={p._id}>
                <td><img className="thumb" src={img(p.images[0])} alt="" /></td>
                <td>{p.name}</td>
                <td>{label(p.gender)}</td>
                <td>{label(p.category)}</td>
                <td>{money(p.price)}{p.compareAtPrice > p.price && <span className="tag tag-sale sm">sale</span>}</td>
                <td className={p.stock < 5 ? 'warn' : ''}>{p.stock}</td>
                <td className="actions">
                  <button className="link-btn" onClick={() => openEdit(p)}>Edit</button>
                  <button className="link-btn danger" onClick={() => del(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.pages > 1 && (
        <div className="pagination">
          {Array.from({ length: data.pages }).map((_, i) => (
            <button key={i} className={page === i + 1 ? 'on' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>
          ))}
        </div>
      )}

      {editing && (
        <div className="modal-wrap" onClick={() => setEditing(null)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h2>{editing === 'new' ? 'Add product' : 'Edit product'}</h2>
            <div className="form-grid">
              <label className="span-2">Name<input required value={form.name} onChange={set('name')} /></label>
              <label className="span-2">Description<textarea rows="3" value={form.description} onChange={set('description')} /></label>
              <label>Price (₹)<input type="number" required min="0" value={form.price} onChange={set('price')} /></label>
              <label>Compare-at price (₹, for sale)<input type="number" min="0" value={form.compareAtPrice} onChange={set('compareAtPrice')} /></label>
              <label>Gender
                <select value={form.gender} onChange={set('gender')}>
                  <option value="women">Women</option><option value="men">Men</option><option value="unisex">Unisex</option>
                </select>
              </label>
              <label>Category
                <select value={form.category} onChange={set('category')}>
                  {allCats.map((c) => <option key={c} value={c}>{label(c)}</option>)}
                </select>
              </label>
              <label>Sizes (comma separated)<input value={form.sizes} onChange={set('sizes')} /></label>
              <label>Stock<input type="number" min="0" value={form.stock} onChange={set('stock')} /></label>
              <label className="span-2">Colours (Name:#hex, comma separated)<input value={form.colors} onChange={set('colors')} /></label>
              <label className="span-2">Image URLs (one per line — leave empty to auto-generate)
                <textarea rows="3" value={form.images} onChange={set('images')} placeholder="https://…" />
              </label>
              <label className="check"><input type="checkbox" checked={!!form.featured} onChange={set('featured')} /> Featured / bestseller</label>
              <label className="check"><input type="checkbox" checked={!!form.isNewArrival} onChange={set('isNewArrival')} /> New arrival</label>
            </div>
            {error && <p className="alert">{error}</p>}
            <div className="row-gap end">
              <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
              <button className="btn btn-accent">Save product</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
