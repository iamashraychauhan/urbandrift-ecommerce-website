import { useEffect, useState } from 'react';
import { PROMOS } from '../config';

export default function PromoBar() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % PROMOS.length), 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="promo-bar">
      <span key={i} className="promo-text">{PROMOS[i]}</span>
    </div>
  );
}
