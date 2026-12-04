import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, img } from '../api';
import { money } from '../config';

const STEPS = ['processing', 'shipped', 'delivered'];

export default function OrderPage() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api(`/orders/${id}`).then(setOrder).catch((e) => setError(e.message));
  }, [id]);

  const act = async (path) => {
    setBusy(true);
    try {
      setOrder(await api(`/orders/${id}/${path}`, { method: 'PUT' }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (error && !order) return <div className="container page-msg"><h2>{error}</h2><Link to="/account" className="btn">My orders</Link></div>;
  if (!order) return <div className="container page-msg">Loading…</div>;

  const stepIdx = STEPS.indexOf(order.status);
  const a = order.shippingAddress;

  return (
    <div className="container order-page">
      {sp.get('placed') && (
        <div className="success-banner">
          <h2>Thank you, your order is confirmed!</h2>
          <p>We'll send updates as your order makes its way to you.</p>
        </div>
      )}
      <div className="order-head">
        <div>
          <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
          <span className="muted">Placed on {new Date(order.createdAt).toLocaleString('en-IN')}</span>
        </div>
        <span className={`status status-${order.status}`}>{order.status}</span>
      </div>

      {order.status !== 'cancelled' && (
        <div className="timeline">
          {STEPS.map((s, i) => (
            <div key={s} className={`step ${i <= stepIdx ? 'done' : ''}`}>
              <span className="dot" />
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}

      <div className="two-col">
        <div className="box">
          <h3>Items</h3>
          {order.items.map((i, idx) => (
            <div key={idx} className="mini-item">
              <img src={img(i.image)} alt="" />
              <div>
                <Link to={`/product/${i.slug}`}>{i.name}</Link>
                <span className="muted small">{i.color} · {i.size} · Qty {i.qty}</span>
              </div>
              <b>{money(i.price * i.qty)}</b>
            </div>
          ))}
        </div>
        <aside className="summary">
          <h3>Delivery to</h3>
          <p>{a.fullName}<br />{a.line1}{a.line2 && <>, {a.line2}</>}<br />{a.city}, {a.state} {a.postalCode}<br />{a.phone}</p>
          <h3>Payment</h3>
          <p>
            {order.paymentMethod === 'cod' ? 'Cash on delivery' : 'Online (demo)'} —{' '}
            {order.isPaid ? <b className="ok">Paid</b> : <b className="warn">Not paid</b>}
          </p>
          <div className="row-between"><span>Subtotal</span><span>{money(order.itemsPrice)}</span></div>
          <div className="row-between"><span>Delivery</span><span>{order.shippingPrice ? money(order.shippingPrice) : 'Free'}</span></div>
          <div className="row-between total"><span>Total</span><span>{money(order.totalPrice)}</span></div>
          {error && <p className="alert">{error}</p>}
          {order.paymentMethod === 'online' && !order.isPaid && order.status !== 'cancelled' && (
            <button className="btn btn-accent btn-block" disabled={busy} onClick={() => act('pay')}>Pay now (demo)</button>
          )}
          {['pending', 'processing'].includes(order.status) && (
            <button className="btn btn-outline btn-block" disabled={busy} onClick={() => window.confirm('Cancel this order?') && act('cancel')}>Cancel order</button>
          )}
        </aside>
      </div>
    </div>
  );
}
