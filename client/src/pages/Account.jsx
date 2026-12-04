import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import { money } from '../config';
import { useAuth } from '../context/AuthContext';
import { ProductGrid } from '../components/ProductCard';

export default function Account() {
  const { user, logout } = useAuth();
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') || 'orders';
  const navigate = useNavigate();

  return (
    <div className="container account">
      <div className="account-head">
        <div>
          <h1>Hi, {user.name.split(' ')[0]}</h1>
          <span className="muted">{user.email}</span>
        </div>
        <div className="row-gap">
          {user.isAdmin && <Link to="/admin" className="btn btn-outline">Admin panel</Link>}
          <button className="btn btn-outline" onClick={() => { logout(); navigate('/'); }}>Sign out</button>
        </div>
      </div>
      <div className="tabs">
        {['orders', 'wishlist', 'profile'].map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setSp({ tab: t })}>
            {t === 'orders' ? 'My orders' : t === 'wishlist' ? 'Wishlist' : 'Profile'}
          </button>
        ))}
      </div>
      {tab === 'orders' && <Orders />}
      {tab === 'wishlist' && <Wishlist />}
      {tab === 'profile' && <Profile />}
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => {
    api('/orders/mine').then(setOrders).catch(() => setOrders([]));
  }, []);
  if (!orders) return <p>Loading…</p>;
  if (orders.length === 0) return <div className="empty"><p>You haven't placed any orders yet.</p><Link to="/shop" className="btn">Start shopping</Link></div>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th /></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>#{o._id.slice(-8).toUpperCase()}</td>
              <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
              <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
              <td>{money(o.totalPrice)}</td>
              <td><span className={`status status-${o.status}`}>{o.status}</span></td>
              <td><Link to={`/order/${o._id}`} className="link">View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Wishlist() {
  const { wishlist } = useAuth();
  const [products, setProducts] = useState(null);
  useEffect(() => {
    api('/users/wishlist').then(setProducts).catch(() => setProducts([]));
  }, [wishlist.length]);
  if (!products) return <p>Loading…</p>;
  if (products.length === 0) return <div className="empty"><p>Your wishlist is empty. Tap the heart on any product to save it.</p><Link to="/shop" className="btn">Browse products</Link></div>;
  return <ProductGrid products={products} />;
}

function Profile() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: user.email, password: '' });
  const [msg, setMsg] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      const body = { name: form.name, email: form.email };
      if (form.password) body.password = form.password;
      await updateProfile(body);
      setForm({ ...form, password: '' });
      setMsg('Profile updated');
    } catch (err) {
      setMsg(err.message);
    }
  };
  return (
    <form className="box narrow" onSubmit={submit}>
      <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
      <label>New password (optional)<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
      <button className="btn">Save changes</button>
      {msg && <p className="small">{msg}</p>}
    </form>
  );
}
