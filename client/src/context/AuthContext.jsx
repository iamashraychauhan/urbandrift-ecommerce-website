import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api';

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ud_user') || 'null');
    } catch {
      return null;
    }
  });
  const [wishlist, setWishlist] = useState([]);

  const persist = (u, token) => {
    if (token) localStorage.setItem('ud_token', token);
    localStorage.setItem('ud_user', JSON.stringify(u));
    setUser(u);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('ud_token');
    localStorage.removeItem('ud_user');
    setUser(null);
    setWishlist([]);
  }, []);

  // Refresh the profile and wishlist whenever a user signs in
  useEffect(() => {
    if (!user?._id) return;
    api('/auth/me')
      .then((u) => persist(u))
      .catch((e) => e.status === 401 && logout());
    api('/users/wishlist')
      .then((items) => setWishlist(items.map((p) => p._id)))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const login = async (email, password) => {
    const { user: u, token } = await api('/auth/login', { method: 'POST', body: { email, password } });
    persist(u, token);
    return u;
  };

  const register = async (name, email, password) => {
    const { user: u, token } = await api('/auth/register', { method: 'POST', body: { name, email, password } });
    persist(u, token);
    return u;
  };

  const updateProfile = async (body) => {
    const u = await api('/users/profile', { method: 'PUT', body });
    persist(u);
    return u;
  };

  const toggleWishlist = async (productId) => {
    const { wishlist: ids } = await api(`/users/wishlist/${productId}`, { method: 'POST' });
    setWishlist(ids);
  };

  return (
    <AuthCtx.Provider value={{ user, login, register, logout, updateProfile, wishlist, toggleWishlist }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
