import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BRAND, BRAND_TAGLINE, CATEGORIES, label } from '../config';
import { img } from '../api';
import { LIFESTYLE } from '../images';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { BagIcon, ChevronIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from './Icons';

const NAV = [
  { key: 'women', label: 'Women', to: '/shop/women', promo: LIFESTYLE.women, promoText: 'New season dresses' },
  { key: 'men', label: 'Men', to: '/shop/men', promo: LIFESTYLE.men, promoText: 'Outerwear edit' },
];

export default function Header() {
  const { user, wishlist } = useAuth();
  const { count, setOpen } = useCart();
  const [mega, setMega] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);

  useEffect(() => {
    setMega(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const submitSearch = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="header" onMouseLeave={() => setMega(null)}>
      <div className="header-inner container">
        <button className="icon-btn only-mobile" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
          <MenuIcon />
        </button>

        <Link to="/" className="logo" aria-label={`${BRAND} home`}>
          <span className="logo-word">{BRAND}</span>
          <span className="logo-tag">{BRAND_TAGLINE}</span>
        </Link>

        <nav className="main-nav only-desktop">
          {NAV.map((n) => (
            <NavLink key={n.key} to={n.to} className="nav-link" onMouseEnter={() => setMega(n.key)}>
              {n.label}
            </NavLink>
          ))}
          <NavLink to="/shop?newIn=true" className="nav-link" onMouseEnter={() => setMega(null)}>New In</NavLink>
          <NavLink to="/sale" className="nav-link sale" onMouseEnter={() => setMega(null)}>Sale</NavLink>
        </nav>

        <div className="header-actions">
          <button className="icon-btn" aria-label="Search" onClick={() => setSearchOpen((s) => !s)}>
            <SearchIcon />
          </button>
          <Link to={user ? '/account' : '/login'} className="icon-btn only-desktop" aria-label="Account">
            <UserIcon />
          </Link>
          <Link to={user ? '/account?tab=wishlist' : '/login'} className="icon-btn badge-wrap" aria-label="Wishlist">
            <HeartIcon />
            {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
          </Link>
          <button className="icon-btn badge-wrap" aria-label="Bag" onClick={() => setOpen(true)}>
            <BagIcon />
            {count > 0 && <span className="badge accent">{count}</span>}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form className="search-bar" onSubmit={submitSearch}>
          <div className="container search-inner">
            <SearchIcon />
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jackets, hoodies, jeans…" />
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
              <CloseIcon />
            </button>
          </div>
        </form>
      )}

      {mega && (
        <div className="mega only-desktop" onMouseEnter={() => setMega(mega)}>
          <div className="container mega-inner">
            {NAV.filter((n) => n.key === mega).map((n) => (
              <div key={n.key} className="mega-grid">
                <div>
                  <h4>Clothing & Footwear</h4>
                  <Link to={n.to}>Shop all {n.label}</Link>
                  {CATEGORIES[n.key].map((c) => (
                    <Link key={c} to={`/shop/${n.key}/${c}`}>{label(c)}</Link>
                  ))}
                </div>
                <div>
                  <h4>Featured</h4>
                  <Link to={`/shop/${n.key}?newIn=true`}>New In</Link>
                  <Link to={`/shop/${n.key}?featured=true`}>Bestsellers</Link>
                  <Link to={`/sale?gender=${n.key}`} className="sale">Sale</Link>
                  <Link to={`/shop/${n.key}?sort=price-asc`}>Under budget</Link>
                </div>
                <Link to={`/shop/${n.key}`} className="mega-promo">
                  <img src={img(n.promo)} alt="" />
                  <span>{n.promoText} →</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile drawer */}
      <div className={`overlay ${mobileOpen ? 'show' : ''}`} onClick={() => setMobileOpen(false)} />
      <aside className={`mobile-menu ${mobileOpen ? 'open' : ''}`} aria-hidden={!mobileOpen}>
        <div className="mobile-menu-head">
          <span className="logo-word">{BRAND}</span>
          <button className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu"><CloseIcon /></button>
        </div>
        {NAV.map((n) => (
          <div key={n.key} className="mm-section">
            <button className="mm-toggle" onClick={() => setMobileSection(mobileSection === n.key ? null : n.key)}>
              {n.label}
              <ChevronIcon style={{ transform: mobileSection === n.key ? 'rotate(180deg)' : 'none' }} />
            </button>
            {mobileSection === n.key && (
              <div className="mm-links">
                <Link to={n.to}>Shop all</Link>
                {CATEGORIES[n.key].map((c) => (
                  <Link key={c} to={`/shop/${n.key}/${c}`}>{label(c)}</Link>
                ))}
              </div>
            )}
          </div>
        ))}
        <Link className="mm-link" to="/shop?newIn=true">New In</Link>
        <Link className="mm-link sale" to="/sale">Sale</Link>
        <Link className="mm-link" to={user ? '/account' : '/login'}>{user ? 'My account' : 'Sign in / Register'}</Link>
        {user?.isAdmin && <Link className="mm-link" to="/admin">Admin</Link>}
      </aside>
    </header>
  );
}
