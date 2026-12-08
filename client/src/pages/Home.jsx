import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { LIFESTYLE, photoFor } from '../images';
import ProductCard, { ProductGrid } from '../components/ProductCard';

const SLIDES = [
  {
    eyebrow: 'Autumn / Winter 26',
    title: ['Built for', 'the cold.'],
    text: 'Puffers, parkas and heavyweight fleece designed to keep you warm without slowing you down.',
    image: LIFESTYLE.heroWomen,
  },
  {
    eyebrow: 'The outerwear edit',
    title: ['Street ready.', 'Season proof.'],
    text: 'Technical shells, sherpa truckers and everyday layers made for city miles.',
    image: LIFESTYLE.heroMen,
  },
];

const TILES = [
  { title: 'Jackets', to: '/shop/men/jackets', cat: 'jackets', seed: 0 },
  { title: 'Hoodies', to: '/shop/women/hoodies', cat: 'hoodies', seed: 0 },
  { title: 'Dresses', to: '/shop/women/dresses', cat: 'dresses', seed: 0 },
  { title: 'Jeans', to: '/shop/men/jeans', cat: 'jeans', seed: 0 },
  { title: 'T-Shirts', to: '/shop/women/t-shirts', cat: 't-shirts', seed: 0 },
  { title: 'Trainers', to: '/shop/men/shoes', cat: 'shoes', seed: 0 },
];

const MARQUEE = ['Free delivery over ₹2,999', 'New drops every Friday', '30-day free returns', 'Members get 10% off', 'Organic cotton essentials'];

export default function Home() {
  const [newIn, setNewIn] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    Promise.all([api('/products?newIn=true&limit=10'), api('/products?featured=true&limit=8')])
      .then(([a, b]) => {
        setNewIn(a.products);
        setFeatured(b.products);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="home">
      <section className="hero">
        {SLIDES.map((s, i) => (
          <div key={i} className={`hero-slide ${i === slide ? 'on' : ''}`} aria-hidden={i !== slide}>
            <img src={s.image} alt="" className="hero-bg" fetchpriority={i === 0 ? 'high' : 'low'} />
            <div className="hero-shade" />
            <div className="container hero-inner">
              <div className="hero-copy">
                <span className="eyebrow">{s.eyebrow}</span>
                <h1>{s.title[0]}<br /><em>{s.title[1]}</em></h1>
                <p>{s.text}</p>
                <div className="hero-ctas">
                  <Link to="/shop/women" className="btn btn-accent">Shop Women</Link>
                  <Link to="/shop/men" className="btn btn-light">Shop Men</Link>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className="hero-dots container">
          {SLIDES.map((_, i) => (
            <button key={i} className={i === slide ? 'on' : ''} onClick={() => setSlide(i)} aria-label={`Slide ${i + 1}`} />
          ))}
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE].map((m, i) => <span key={i}>{m}<b>✦</b></span>)}
        </div>
      </div>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Find your fit</span>
            <h2>Shop by category</h2>
          </div>
          <Link to="/shop" className="link">Shop all</Link>
        </div>
        <div className="tiles">
          {TILES.map((t) => (
            <Link to={t.to} key={t.title} className="tile">
              <img src={photoFor(t.cat, t.seed, 600)} alt={t.title} loading="lazy" />
              <span>{t.title}<i>→</i></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Just landed</span>
            <h2>New in</h2>
          </div>
          <Link to="/shop?newIn=true" className="link">View all</Link>
        </div>
        <div className="scroller">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="card skeleton" />)
            : newIn.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      </section>

      <section className="container split">
        <Link to="/shop/women" className="split-card">
          <img src={LIFESTYLE.women} alt="Women's collection" loading="lazy" />
          <div>
            <span className="eyebrow">Women</span>
            <h3>Layer up<br />in style</h3>
            <span className="btn btn-light">Shop women</span>
          </div>
        </Link>
        <Link to="/shop/men" className="split-card">
          <img src={LIFESTYLE.men} alt="Men's collection" loading="lazy" />
          <div>
            <span className="eyebrow">Men</span>
            <h3>Outerwear<br />essentials</h3>
            <span className="btn btn-light">Shop men</span>
          </div>
        </Link>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">Most wanted</span>
            <h2>Trending now</h2>
          </div>
          <Link to="/shop?featured=true" className="link">View all</Link>
        </div>
        <ProductGrid products={featured} loading={loading} />
      </section>

      <section className="sale-banner">
        <img src={LIFESTYLE.rack} alt="" loading="lazy" />
        <div className="container">
          <span className="eyebrow">Limited time</span>
          <h2>Sale — up to 40% off</h2>
          <p>Selected jackets, hoodies and denim. While stocks last.</p>
          <Link to="/sale" className="btn btn-accent">Shop the sale</Link>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <div>
            <span className="eyebrow">#WearUrbandrift</span>
            <h2>Seen on the street</h2>
          </div>
        </div>
        <div className="lookbook">
          {[LIFESTYLE.street1, LIFESTYLE.street2, LIFESTYLE.street3, LIFESTYLE.street4].map((src, i) => (
            <Link to={i % 2 ? '/shop/men' : '/shop/women'} key={i} className="look">
              <img src={src} alt="Street style look" loading="lazy" />
              <span>Shop the look</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
