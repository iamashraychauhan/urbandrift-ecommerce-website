import { Link, useNavigate } from 'react-router-dom';
import { img } from '../api';
import { money } from '../config';
import { useAuth } from '../context/AuthContext';
import { HeartIcon } from './Icons';

export default function ProductCard({ product }) {
  const { user, wishlist, toggleWishlist } = useAuth();
  const navigate = useNavigate();
  const saved = wishlist.includes(product._id);
  const onSale = product.compareAtPrice > product.price;
  const off = onSale ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  const onHeart = (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    toggleWishlist(product._id);
  };

  return (
    <Link to={`/product/${product.slug}`} className="card">
      <div className="card-media">
        <img src={img(product.images[0])} alt={product.name} loading="lazy" />
        {product.images[1] && <img className="alt" src={img(product.images[1])} alt="" loading="lazy" />}
        <div className="card-badges">
          {product.isNewArrival && <span className="tag">New</span>}
          {onSale && <span className="tag tag-sale">-{off}%</span>}
          {product.stock > 0 && product.stock < 5 && <span className="tag tag-low">Low stock</span>}
          {product.stock === 0 && <span className="tag tag-dark">Sold out</span>}
        </div>
        <button className={`heart ${saved ? 'on' : ''}`} onClick={onHeart} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}>
          <HeartIcon filled={saved} width={18} height={18} />
        </button>
      </div>
      <div className="card-body">
        <h3 className="card-title">{product.name}</h3>
        <div className="price">
          <span className={onSale ? 'now sale' : 'now'}>{money(product.price)}</span>
          {onSale && <s>{money(product.compareAtPrice)}</s>}
        </div>
        <div className="swatches">
          {product.colors?.map((c) => <span key={c.name} title={c.name} style={{ background: c.hex }} />)}
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products, loading, cols = 4 }) {
  if (loading) {
    return (
      <div className={`grid grid-${cols}`}>
        {Array.from({ length: cols * 2 }).map((_, i) => <div key={i} className="card skeleton" />)}
      </div>
    );
  }
  return (
    <div className={`grid grid-${cols}`}>
      {products.map((p) => <ProductCard key={p._id} product={p} />)}
    </div>
  );
}
