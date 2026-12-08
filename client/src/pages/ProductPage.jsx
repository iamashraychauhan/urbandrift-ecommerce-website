import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, colorImages, img } from '../api';
import { FREE_SHIPPING, label, money } from '../config';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { HeartIcon, Stars, TruckIcon, ReturnIcon } from '../components/Icons';
import QtyStepper from '../components/QtyStepper';
import { ProductGrid } from '../components/ProductCard';

export default function ProductPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, wishlist, toggleWishlist } = useAuth();
  const { add } = useCart();

  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [color, setColor] = useState(null);
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [sizeError, setSizeError] = useState(false);
  const [related, setRelated] = useState([]);
  const [openPanel, setOpenPanel] = useState('details');

  const load = () =>
    api(`/products/${slug}`)
      .then((p) => {
        setProduct(p);
        setColor((c) => (c && p.colors.some((x) => x.name === c.name) ? c : p.colors[0] || null));
        setSize(p.sizes.length === 1 ? p.sizes[0] : '');
        return p;
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    setProduct(null);
    setColor(null);
    setActive(0);
    setQty(1);
    load().then((p) => {
      if (!p) return;
      api(`/products?gender=${p.gender}&category=${p.category}&exclude=${p._id}&limit=4`)
        .then((d) => setRelated(d.products))
        .catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (error) return <div className="container page-msg"><h2>Product not found</h2><Link className="btn" to="/shop">Back to shop</Link></div>;
  if (!product) return <div className="container pdp"><div className="pdp-gallery skeleton" style={{ aspectRatio: '3/4' }} /></div>;

  const images = colorImages(product, color?.hex);
  const onSale = product.compareAtPrice > product.price;
  const saved = wishlist.includes(product._id);
  const soldOut = product.stock === 0;

  const addToBag = () => {
    if (!size) {
      setSizeError(true);
      return;
    }
    add({
      product: product._id,
      slug: product.slug,
      name: product.name,
      image: images[0],
      price: product.price,
      size,
      color: color?.name || '',
      qty,
      stock: product.stock,
    });
  };

  return (
    <div className="container">
      <nav className="crumbs">
        <Link to="/">Home</Link> / <Link to={`/shop/${product.gender}`}>{label(product.gender)}</Link> /{' '}
        <Link to={`/shop/${product.gender}/${product.category}`}>{label(product.category)}</Link> / <span>{product.name}</span>
      </nav>

      <div className="pdp">
        <div className="pdp-gallery">
          <div className="thumbs">
            {images.map((src, i) => (
              <button key={src} className={i === active ? 'on' : ''} onClick={() => setActive(i)}>
                <img src={img(src)} alt="" />
              </button>
            ))}
          </div>
          <div className="pdp-main-img">
            <img key={images[active] || images[0]} className="fade-in" src={img(images[active] || images[0])} alt={product.name} />
            {onSale && <span className="tag tag-sale big">Sale</span>}
          </div>
        </div>

        <div className="pdp-info">
          <h1>{product.name}</h1>
          {product.numReviews > 0 && (
            <a href="#reviews" className="rating-line"><Stars value={product.rating} /> {product.rating.toFixed(1)} ({product.numReviews})</a>
          )}
          <div className="price big">
            <span className={onSale ? 'now sale' : 'now'}>{money(product.price)}</span>
            {onSale && <s>{money(product.compareAtPrice)}</s>}
            {onSale && <span className="save">Save {money(product.compareAtPrice - product.price)}</span>}
          </div>
          <p className="muted small">Inclusive of all taxes</p>

          {product.colors.length > 0 && (
            <div className="opt">
              <div className="opt-label">Colour: <b>{color?.name}</b></div>
              <div className="color-swatches">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    title={c.name}
                    className={color?.name === c.name ? 'on' : ''}
                    style={{ background: c.hex }}
                    onClick={() => { setColor(c); setActive(0); }}
                    aria-label={c.name}
                  />
                ))}
              </div>
            </div>
          )}

          {product.sizes.length > 0 && (
            <div className="opt">
              <div className="opt-label">
                Size: <b>{size || 'Select a size'}</b>
                <a href="#size-guide" className="link small" onClick={(e) => { e.preventDefault(); setOpenPanel('size'); }}>Size guide</a>
              </div>
              <div className="size-grid">
                {product.sizes.map((s) => (
                  <button key={s} className={`size-pill ${size === s ? 'on' : ''}`} onClick={() => { setSize(s); setSizeError(false); }}>{s}</button>
                ))}
              </div>
              {sizeError && <p className="error-text">Please select a size</p>}
            </div>
          )}

          <div className="buy-row">
            <QtyStepper value={qty} max={Math.max(1, product.stock)} onChange={setQty} />
            <button className="btn btn-accent grow" disabled={soldOut} onClick={addToBag}>
              {soldOut ? 'Sold out' : 'Add to bag'}
            </button>
            <button
              className={`icon-btn square ${saved ? 'on' : ''}`}
              aria-label="Save to wishlist"
              onClick={() => (user ? toggleWishlist(product._id) : navigate('/login'))}
            >
              <HeartIcon filled={saved} />
            </button>
          </div>
          {product.stock > 0 && product.stock < 5 && <p className="low-stock">Hurry — only {product.stock} left</p>}

          <ul className="perks">
            <li><TruckIcon /> Free delivery on orders over {money(FREE_SHIPPING)}</li>
            <li><ReturnIcon /> Free returns within 30 days</li>
          </ul>

          <div className="accordion">
            <Panel id="details" open={openPanel} setOpen={setOpenPanel} title="Product details">
              <p>{product.description}</p>
              <ul className="bullets">
                <li>Category: {label(product.category)}</li>
                <li>Available colours: {product.colors.map((c) => c.name).join(', ')}</li>
                <li>Product code: {product._id.slice(-8).toUpperCase()}</li>
              </ul>
            </Panel>
            <Panel id="size" open={openPanel} setOpen={setOpenPanel} title="Size & fit">
              <p>True to size. If you're between sizes, size up for a relaxed fit.</p>
              <table className="size-table">
                <thead><tr><th>Size</th><th>XS</th><th>S</th><th>M</th><th>L</th><th>XL</th><th>XXL</th></tr></thead>
                <tbody><tr><td>Chest (in)</td><td>32</td><td>35</td><td>38</td><td>41</td><td>44</td><td>47</td></tr></tbody>
              </table>
            </Panel>
            <Panel id="delivery" open={openPanel} setOpen={setOpenPanel} title="Delivery & returns">
              <p>Standard delivery in 3–5 working days, free over {money(FREE_SHIPPING)}. Returns are free within 30 days of delivery.</p>
            </Panel>
          </div>
        </div>
      </div>

      <Reviews product={product} onAdded={load} />

      {related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>You may also like</h2></div>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

function Panel({ id, open, setOpen, title, children }) {
  const isOpen = open === id;
  return (
    <div className="panel">
      <button className="panel-title" onClick={() => setOpen(isOpen ? null : id)}>
        {title} <span>{isOpen ? '−' : '+'}</span>
      </button>
      {isOpen && <div className="panel-body">{children}</div>}
    </div>
  );
}

function Reviews({ product, onAdded }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      await api(`/products/${product._id}/reviews`, { method: 'POST', body: { rating, comment } });
      setComment('');
      setMsg('Thanks for your review!');
      onAdded();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section reviews" id="reviews">
      <div className="section-head">
        <h2>Reviews {product.numReviews > 0 && <small>({product.numReviews})</small>}</h2>
      </div>
      <div className="reviews-grid">
        <div>
          {product.reviews.length === 0 && <p className="muted">No reviews yet. Be the first to review this product.</p>}
          {product.reviews.map((r) => (
            <div key={r._id} className="review">
              <Stars value={r.rating} />
              <p>{r.comment}</p>
              <span className="muted small">{r.name} · {new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
            </div>
          ))}
        </div>
        <div className="review-form">
          {user ? (
            <form onSubmit={submit}>
              <h4>Write a review</h4>
              <label>Rating
                <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                </select>
              </label>
              <label>Comment
                <textarea rows="4" required value={comment} onChange={(e) => setComment(e.target.value)} />
              </label>
              <button className="btn" disabled={busy}>{busy ? 'Posting…' : 'Post review'}</button>
              {msg && <p className="small">{msg}</p>}
            </form>
          ) : (
            <p><Link to="/login" className="link">Sign in</Link> to write a review.</p>
          )}
        </div>
      </div>
    </section>
  );
}
