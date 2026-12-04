import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setBusy(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      navigate(sp.get('next') || '/account');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>Create account</h1>
        <p className="muted">Join for faster checkout, order tracking and a wishlist that follows you.</p>
        <label>Full name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label>Password<input type="password" required value={form.password} onChange={set('password')} autoComplete="new-password" /></label>
        <label>Confirm password<input type="password" required value={form.confirm} onChange={set('confirm')} autoComplete="new-password" /></label>
        {error && <p className="alert">{error}</p>}
        <button className="btn btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="small">Already have an account? <Link className="link" to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
