import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, qs } from '../api';
import { label, money } from '../config';
import { ProductGrid } from '../components/ProductCard';
import { CloseIcon } from '../components/Icons';

const SORTS = [
  ['newest', 'Newest'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['rating', 'Top rated'],
];

export default function Shop({ mode }) {
  const params = useParams();
  const [sp, setSp] = useSearchParams();
  const gender = params.gender || sp.get('gender') || '';
  const category = params.category || '';
  const q = mode === 'search' ? sp.get('q') || '' : '';

  const [data, setData] = useState({ products: [], total: 0, pages: 1, page: 1 });
  const [facets, setFacets] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const get = (k) => sp.get(k) || '';
  const getList = (k) => (sp.get(k) ? sp.get(k).split(',') : []);

  const query = useMemo(
    () =>
      qs({
        gender,
        category: category || get('cat'),
        q,
        size: get('size'),
        color: get('color'),
        minPrice: get('minPrice'),
        maxPrice: get('maxPrice'),
        sale: mode === 'sale' ? 'true' : get('sale'),
        featured: get('featured'),
        newIn: get('newIn'),
        sort: get('sort') || 'newest',
        page: get('page') || 1,
        limit: 12,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gender, category, q, mode, sp.toString()]
  );

  useEffect(() => {
    setLoading(true);
    setError('');
    api(`/products?${query}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [query]);

  useEffect(() => {
    api(`/products/facets?${qs({ gender })}`).then(setFacets).catch(() => {});
  }, [gender]);

  const update = (changes) => {
    const next = new URLSearchParams(sp);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setSp(next);
  };
  const toggleIn = (key, value) => {
    const cur = getList(key);
    const next = cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value];
    update({ [key]: next.join(',') });
  };

  let title = 'All products';
  if (mode === 'sale') title = gender ? `${label(gender)}'s sale` : 'Sale';
  else if (mode === 'search') title = `Results for "${q}"`;
  else if (category) title = `${label(gender)}'s ${label(category)}`;
  else if (gender) title = `${label(gender)}'s clothing`;
  if (get('newIn') && mode !== 'search') title = `New in${gender ? ` — ${label(gender)}` : ''}`;
  if (get('featured')) title = `Bestsellers${gender ? ` — ${label(gender)}` : ''}`;

  const activeChips = [
    ...getList('cat').map((v) => ['cat', v, label(v)]),
    ...getList('size').map((v) => ['size', v, v]),
    ...getList('color').map((v) => ['color', v, v]),
    ...(get('minPrice') || get('maxPrice') ? [['price', '', `${money(get('minPrice') || 0)} – ${get('maxPrice') ? money(get('maxPrice')) : 'max'}`]] : []),
  ];

  const page = Number(get('page') || 1);

  return (
    <div className="container shop">
      <nav className="crumbs">
        <Link to="/">Home</Link>
        {gender && <> / <Link to={`/shop/${gender}`}>{label(gender)}</Link></>}
        {category && <> / <span>{label(category)}</span></>}
        {mode === 'sale' && <> / <span>Sale</span></>}
      </nav>

      <div className="shop-head">
        <div>
          <h1>{title}</h1>
          <span className="muted">{loading ? 'Loading…' : `${data.total} ${data.total === 1 ? 'item' : 'items'}`}</span>
        </div>
        <div className="shop-tools">
          <button className="btn btn-outline only-mobile" onClick={() => setFiltersOpen(true)}>Filter</button>
          <select value={get('sort') || 'newest'} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort by">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      {activeChips.length > 0 && (
        <div className="chips">
          {activeChips.map(([k, v, l]) => (
            <button key={k + v} className="chip" onClick={() => (k === 'price' ? update({ minPrice: '', maxPrice: '' }) : toggleIn(k, v))}>
              {l} <CloseIcon width={14} height={14} />
            </button>
          ))}
          <button className="link-btn" onClick={() => setSp(new URLSearchParams(q ? { q } : {}))}>Clear all</button>
        </div>
      )}

      <div className="shop-body">
        <div className={`overlay only-mobile ${filtersOpen ? 'show' : ''}`} onClick={() => setFiltersOpen(false)} />
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <div className="filters-head only-mobile">
            <h3>Filter</h3>
            <button className="icon-btn" onClick={() => setFiltersOpen(false)}><CloseIcon /></button>
          </div>
          {facets && (
            <>
              {!category && (
                <FilterGroup title="Category">
                  {facets.categories.map((c) => (
                    <label key={c} className="check">
                      <input type="checkbox" checked={getList('cat').includes(c)} onChange={() => toggleIn('cat', c)} />
                      {label(c)}
                    </label>
                  ))}
                </FilterGroup>
              )}
              <FilterGroup title="Size">
                <div className="size-grid">
                  {facets.sizes.map((s) => (
                    <button key={s} className={`size-pill ${getList('size').includes(s) ? 'on' : ''}`} onClick={() => toggleIn('size', s)}>{s}</button>
                  ))}
                </div>
              </FilterGroup>
              <FilterGroup title="Colour">
                <div className="color-list">
                  {facets.colors.map((c) => (
                    <button key={c.name} className={`color-opt ${getList('color').includes(c.name) ? 'on' : ''}`} onClick={() => toggleIn('color', c.name)}>
                      <span style={{ background: c.hex }} /> {c.name}
                    </button>
                  ))}
                </div>
              </FilterGroup>
              <FilterGroup title="Price">
                <PriceFilter min={get('minPrice')} max={get('maxPrice')} onApply={(minPrice, maxPrice) => update({ minPrice, maxPrice })} />
              </FilterGroup>
            </>
          )}
          <button className="btn btn-block only-mobile" onClick={() => setFiltersOpen(false)}>Show {data.total} items</button>
        </aside>

        <div className="shop-results">
          {error && <p className="alert">{error}</p>}
          {!loading && !error && data.products.length === 0 ? (
            <div className="empty">
              <p>No products match your selection.</p>
              <button className="btn" onClick={() => setSp(new URLSearchParams())}>Clear filters</button>
            </div>
          ) : (
            <ProductGrid products={data.products} loading={loading} cols={3} />
          )}
          {data.pages > 1 && (
            <div className="pagination">
              <button disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>‹ Prev</button>
              {Array.from({ length: data.pages }).map((_, i) => (
                <button key={i} className={page === i + 1 ? 'on' : ''} onClick={() => update({ page: String(i + 1) })}>{i + 1}</button>
              ))}
              <button disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next ›</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="filter-group">
      <button className="filter-title" onClick={() => setOpen(!open)}>
        {title} <span>{open ? '−' : '+'}</span>
      </button>
      {open && <div className="filter-body">{children}</div>}
    </div>
  );
}

function PriceFilter({ min, max, onApply }) {
  const [a, setA] = useState(min);
  const [b, setB] = useState(max);
  useEffect(() => {
    setA(min);
    setB(max);
  }, [min, max]);
  return (
    <form className="price-filter" onSubmit={(e) => { e.preventDefault(); onApply(a, b); }}>
      <input type="number" min="0" placeholder="Min ₹" value={a} onChange={(e) => setA(e.target.value)} />
      <span>–</span>
      <input type="number" min="0" placeholder="Max ₹" value={b} onChange={(e) => setB(e.target.value)} />
      <button className="btn btn-sm">Go</button>
    </form>
  );
}
