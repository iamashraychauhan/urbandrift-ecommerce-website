import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, img } from '../api';
import ProductCard, { ProductGrid } from '../components/ProductCard';

const TILES = [
  { title: 'Jackets', to: '/shop/men/jackets', image: '/img/jackets/556b2f/1.svg' },
  { title: 'Hoodies', to: '/shop/women/hoodies', image: '/img/hoodies/6d1f2a/1.svg' },
  { title: 'Dresses', to: '/shop/women/dresses', image: '/img/dresses/d89aa6/1.svg' },
  { title: 'Jeans', to: '/shop/men/jeans', image: '/img/jeans/3d5a80/1.svg' },
  { title: 'T-Shirts', to: '/shop/women/t-shirts', image: '/img/t-shirts/c9a227/1.svg' },
  { title: 'Trainers', to: '/shop/men/shoes', image: '/img/shoes/f4f4f2/1.svg' },
];

export default function Home() {
  const [newIn, setNewIn] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api('/products?newIn=true&limit=10'), api('/products?featured=true&limit=8')])
      .then(([a, b]) => {
        setNewIn(a.products);
        setFeatured(b.products);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Autumn / Winter collection</span>
            <h1>Built for<br />the cold.</h1>
            <p>Puffers, parkas and heavyweight fleece designed to keep you warm without slowing you down.</p>
            <div className="hero-ctas">
              <Link to="/shop/women/jackets" className="btn btn-accent">Shop Women</Link>
              <Link to="/shop/men/jackets" className="btn btn-light">Shop Men</Link>
            </div>
          </div>
          <div className="hero-art">
            <img src={img('/img/jackets/b5532c/1.svg')} alt="Orange puffer jacket" />
            <img src={img('/img/hoodies/1f2a44/2.svg')} alt="Navy hoodie" />
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Shop by category</h2>
        </div>
        <div className="tiles">
          {TILES.map((t) => (
            <Link to={t.to} key={t.title} className="tile">
              <img src={img(t.image)} alt="" loading="lazy" />
              <span>{t.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>New in</h2>
          <Link to="/shop?newIn=true" className="link">View all</Link>
        </div>
        <div className="scroller">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="card skeleton" />)
            : newIn.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      <section className="container split">
        <Link to="/shop/women" className="split-card dark">
          <img src={img('/img/dresses/1a1a1a/2.svg')} alt="" />
          <div>
            <span className="eyebrow">Women</span>
            <h3>Layer up in style</h3>
            <span className="btn btn-light">Shop now</span>
          </div>
        </Link>
        <Link to="/shop/men" className="split-card accent">
          <img src={img('/img/jackets/1a1a1a/1.svg')} alt="" />
          <div>
            <span className="eyebrow">Men</span>
            <h3>Outerwear essentials</h3>
            <span className="btn">Shop now</span>
          </div>
        </Link>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Trending now</h2>
          <Link to="/shop?featured=true" className="link">View all</Link>
        </div>
        <ProductGrid products={featured} loading={loading} />
      </section>

      <section className="sale-banner">
        <div className="container">
          <h2>Sale — up to 40% off</h2>
          <p>Selected jackets, hoodies and denim. While stocks last.</p>
          <Link to="/sale" className="btn btn-light">Shop the sale</Link>
        </div>
      </section>
    </div>
  );
}
