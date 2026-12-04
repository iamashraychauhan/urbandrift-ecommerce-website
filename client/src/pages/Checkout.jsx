import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, img } from '../api';
import { money } from '../config';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const STATES = ['Andhra Pradesh', 'Delhi', 'Goa', 'Gujarat', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'West Bengal', 'Other'];

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, shipping, total, clear } = useCart();
  const navigate = useNavigate();
  const [addr, setAddr] = useState(() => {
    const blank = { fullName: user?.name || '', phone: '', line1: '', line2: '', city: '', state: 'Maharashtra', postalCode: '', country: 'India' };
    try {
      return { ...blank, ...(JSON.parse(localStorage.getItem('ud_addr')) || {}) };
    } catch {
      return blank;
    }
  });
  const [payment, setPayment] = useState('cod');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container page-msg">
        <h1>Your bag is empty</h1>
        <Link to="/shop" className="btn">Continue shopping</Link>
      </div>
    );
  }

  const set = (k) => (e) => setAddr({ ...addr, [k]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(addr.postalCode)) return setError('Please enter a valid 6-digit PIN code');
    if (!/^[6-9]\d{9}$/.test(addr.phone.replace(/\D/g, '').slice(-10))) return setError('Please enter a valid 10-digit mobile number');
    setBusy(true);
    setError('');
    try {
      localStorage.setItem('ud_addr', JSON.stringify(addr));
      const order = await api('/orders', {
        method: 'POST',
        body: {
          items: items.map(({ product, size, color, qty }) => ({ product, size, color, qty })),
          shippingAddress: addr,
          paymentMethod: payment,
        },
      });
      if (payment === 'online') await api(`/orders/${order._id}/pay`, { method: 'PUT' });
      clear();
      navigate(`/order/${order._id}?placed=1`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="container checkout">
      <h1>Checkout</h1>
      <form className="two-col" onSubmit={placeOrder}>
        <div>
          <section className="box">
            <h3>1. Delivery address</h3>
            <div className="form-grid">
              <label className="span-2">Full name<input required value={addr.fullName} onChange={set('fullName')} /></label>
              <label className="span-2">Mobile number<input required inputMode="tel" value={addr.phone} onChange={set('phone')} placeholder="10-digit mobile" /></label>
              <label className="span-2">Address line 1<input required value={addr.line1} onChange={set('line1')} placeholder="House no., building, street" /></label>
              <label className="span-2">Address line 2 (optional)<input value={addr.line2} onChange={set('line2')} placeholder="Area, landmark" /></label>
              <label>City<input required value={addr.city} onChange={set('city')} /></label>
              <label>PIN code<input required inputMode="numeric" maxLength={6} value={addr.postalCode} onChange={set('postalCode')} /></label>
              <label className="span-2">State
                <select value={addr.state} onChange={set('state')}>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
              </label>
            </div>
          </section>

          <section className="box">
            <h3>2. Payment</h3>
            <label className={`pay-opt ${payment === 'cod' ? 'on' : ''}`}>
              <input type="radio" name="pay" checked={payment === 'cod'} onChange={() => setPayment('cod')} />
              <div><b>Cash on delivery</b><span className="muted small">Pay when your order arrives</span></div>
            </label>
            <label className={`pay-opt ${payment === 'online' ? 'on' : ''}`}>
              <input type="radio" name="pay" checked={payment === 'online'} onChange={() => setPayment('online')} />
              <div><b>Pay online (demo)</b><span className="muted small">Simulated payment — no card details needed. Connect Razorpay or Stripe for live payments.</span></div>
            </label>
          </section>
        </div>

        <aside className="summary">
          <h3>Order summary</h3>
          <div className="mini-items">
            {items.map((i) => (
              <div key={i.key} className="mini-item">
                <img src={img(i.image)} alt="" />
                <div><span>{i.name}</span><span className="muted small">{i.color} · {i.size} · Qty {i.qty}</span></div>
                <b>{money(i.price * i.qty)}</b>
              </div>
            ))}
          </div>
          <div className="row-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="row-between"><span>Delivery</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
          <div className="row-between total"><span>Total</span><span>{money(total)}</span></div>
          {error && <p className="alert">{error}</p>}
          <button className="btn btn-accent btn-block" disabled={busy}>{busy ? 'Placing order…' : `Place order · ${money(total)}`}</button>
        </aside>
      </form>
    </div>
  );
}
