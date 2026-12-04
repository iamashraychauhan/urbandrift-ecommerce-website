// Change the brand in one place
export const BRAND = 'URBANDRIFT';
export const BRAND_TAGLINE = 'Est. 2026';

export const FREE_SHIPPING = 2999;
export const SHIPPING_FEE = 99;

export const CATEGORIES = {
  women: ['jackets', 'hoodies', 't-shirts', 'dresses', 'jeans', 'shoes', 'accessories'],
  men: ['jackets', 'hoodies', 't-shirts', 'shirts', 'jeans', 'shoes', 'accessories'],
};

export const label = (s = '') => (s === 't-shirts' ? 'T-Shirts' : s.charAt(0).toUpperCase() + s.slice(1));

export const money = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');

export const PROMOS = [
  `Free delivery on orders over ₹${FREE_SHIPPING.toLocaleString('en-IN')}`,
  'Up to 40% off selected styles — shop the sale',
  '30-day free returns on all orders',
];
