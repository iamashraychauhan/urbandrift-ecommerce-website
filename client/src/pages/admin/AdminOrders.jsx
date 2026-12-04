import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { money } from '../../config';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  const load = () => api(`/orders${filter ? `?status=${filter}` : ''}`).then(setOrders).catch((e) => setError(e.message));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [filter]);

  const changeStatus = async (o, status) => {
    if (status === 'cancelled' && !window.confirm('Cancel this order and restock its items?')) return;
    try {
      const updated = await api(`/orders/${o._id}/status`, { method: 'PUT', body: { status } });
      setOrders((list) => list.map((x) => (x._id === o._id ? { ...updated, user: o.user } : x)));
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <div className="row-between">
        <h1>Orders</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="alert">{error}</p>}
      {!orders ? <p>Loading…</p> : orders.length === 0 ? <p className="muted">No orders found.</p> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td><Link to={`/order/${o._id}`} className="link">#{o._id.slice(-8).toUpperCase()}</Link></td>
                  <td>{o.user?.name}<br /><span className="muted small">{o.user?.email}</span></td>
                  <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                  <td>{money(o.totalPrice)}</td>
                  <td>{o.paymentMethod === 'cod' ? 'COD' : 'Online'} · {o.isPaid ? <span className="ok">Paid</span> : <span className="warn">Unpaid</span>}</td>
                  <td>
                    <select value={o.status} disabled={o.status === 'cancelled'} onChange={(e) => changeStatus(o, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
