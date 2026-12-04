import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { img } from '../api';
import { money } from '../config';
import { CloseIcon } from './Icons';
import QtyStepper from './QtyStepper';

export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotal, toFree, count } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  const go = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <>
      <div className={`overlay ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />
      <aside className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open} aria-label="Shopping bag">
        <div className="drawer-head">
          <h3>Your bag ({count})</h3>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag"><CloseIcon /></button>
        </div>

        {items.length > 0 && (
          <div className="ship-progress">
            {toFree > 0 ? <p>Spend <b>{money(toFree)}</b> more for free delivery</p> : <p><b>You've unlocked free delivery</b></p>}
            <div className="bar"><span style={{ width: `${Math.min(100, (subtotal / (subtotal + toFree)) * 100)}%` }} /></div>
          </div>
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty">
              <p>Your bag is empty.</p>
              <button className="btn" onClick={() => go('/shop')}>Start shopping</button>
            </div>
          ) : (
            items.map((i) => (
              <div className="line-item" key={i.key}>
                <Link to={`/product/${i.slug}`} onClick={() => setOpen(false)}>
                  <img src={img(i.image)} alt={i.name} />
                </Link>
                <div className="li-info">
                  <Link to={`/product/${i.slug}`} onClick={() => setOpen(false)} className="li-name">{i.name}</Link>
                  <span className="muted">{i.color} · {i.size}</span>
                  <div className="li-row">
                    <QtyStepper value={i.qty} max={i.stock} onChange={(q) => setQty(i.key, q)} small />
                    <b>{money(i.price * i.qty)}</b>
                  </div>
                  <button className="link-btn" onClick={() => remove(i.key)}>Remove</button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-foot">
            <div className="row-between"><span>Subtotal</span><b>{money(subtotal)}</b></div>
            <button className="btn btn-block btn-accent" onClick={() => go('/checkout')}>Checkout securely</button>
            <button className="btn btn-block btn-outline" onClick={() => go('/bag')}>View bag</button>
          </div>
        )}
      </aside>
    </>
  );
}
