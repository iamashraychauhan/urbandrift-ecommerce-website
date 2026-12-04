import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { money } from '../../config';

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/admin/stats').then(setS).catch((e) => setError(e.message));
  }, []);
  if (error) return <p className="alert">{error}</p>;
  if (!s) return <p>Loading…</p>;

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stat-grid">
        <div className="stat"><span>Revenue</span><b>{money(s.revenue)}</b></div>
        <div className="stat"><span>Orders</span><b>{s.orders}</b></div>
        <div className="stat"><span>Products</span><b>{s.products}</b></div>
        <div className="stat"><span>Customers</span><b>{s.users}</b></div>
      </div>
      <div className="two-col even">
        <div className="box">
          <h3>Recent orders</h3>
          {s.recentOrders.length === 0 && <p className="muted">No orders yet.</p>}
          {s.recentOrders.map((o) => (
            <div key={o._id} className="row-between list-row">
              <Link to={`/order/${o._id}`} className="link">#{o._id.slice(-8).toUpperCase()}</Link>
              <span>{o.user?.name}</span>
              <span>{money(o.totalPrice)}</span>
              <span className={`status status-${o.status}`}>{o.status}</span>
            </div>
          ))}
        </div>
        <div className="box">
          <h3>Low stock</h3>
          {s.lowStock.length === 0 && <p className="muted">All products are well stocked.</p>}
          {s.lowStock.map((p) => (
            <div key={p._id} className="row-between list-row">
              <Link to={`/product/${p.slug}`} className="link">{p.name}</Link>
              <b className={p.stock === 0 ? 'warn' : ''}>{p.stock} left</b>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
