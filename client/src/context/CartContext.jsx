import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { FREE_SHIPPING, SHIPPING_FEE } from '../config';

const CartCtx = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ud_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => localStorage.setItem('ud_cart', JSON.stringify(items)), [items]);

  // item: { product, slug, name, image, price, size, color, qty, stock }
  const add = (item) => {
    const key = `${item.product}|${item.size}|${item.color}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + item.qty, item.stock || 99) } : i));
      }
      return [...prev, { ...item, key }];
    });
    setOpen(true);
  };

  const setQty = (key, qty) =>
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, i.stock || 99)) } : i)));
  const remove = (key) => setItems((prev) => prev.filter((i) => i.key !== key));
  const clear = () => setItems([]);

  const totals = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
    return { count, subtotal, shipping, total: subtotal + shipping, toFree: Math.max(0, FREE_SHIPPING - subtotal) };
  }, [items]);

  return (
    <CartCtx.Provider value={{ items, add, setQty, remove, clear, open, setOpen, ...totals }}>
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => useContext(CartCtx);
