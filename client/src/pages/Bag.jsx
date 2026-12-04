import { Link } from 'react-router-dom';
import { img } from '../api';
import { money } from '../config';
import { useCart } from '../context/CartContext';
import QtyStepper from '../components/QtyStepper';

export default function Bag() {
  const { items, setQty, remove, subtotal, shipping, total, toFree, count } = useCart();

  if (items.length === 0) {
    return (
      <div className="container page-msg">
        <h1>Your bag is empty</h1>
        <p className="muted">Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="btn">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="container bag-page">
      <h1>Your bag <span className="muted">({count})</span></h1>
      <div className="two-col">
        <div className="bag-items">
          {items.map((i) => (
            <div className="line-item big" key={i.key}>
              <Link to={`/product/${i.slug}`}><img src={img(i.image)} alt={i.name} /></Link>
              <div className="li-info">
                <Link to={`/product/${i.slug}`} className="li-name">{i.name}</Link>
                <span className="muted">Colour: {i.color} · Size: {i.size}</span>
                <span>{money(i.price)}</span>
                <div className="li-row">
                  <QtyStepper value={i.qty} max={i.stock} onChange={(q) => setQty(i.key, q)} />
                  <b>{money(i.price * i.qty)}</b>
                </div>
                <button className="link-btn" onClick={() => remove(i.key)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Order summary</h3>
          <div className="row-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="row-between"><span>Delivery</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          {toFree > 0 && <p className="small muted">Add {money(toFree)} more for free delivery.</p>}
          <div className="row-between total"><span>Total</span><span>{money(total)}</span></div>
          <Link to="/checkout" className="btn btn-accent btn-block">Checkout securely</Link>
          <Link to="/shop" className="btn btn-outline btn-block">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
