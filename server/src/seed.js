import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Product from './models/Product.js';
import User from './models/User.js';
import Order from './models/Order.js';
import { slugify } from './utils/http.js';

const C = {
  Black: '1a1a1a', Navy: '1f2a44', Olive: '556b2f', Rust: 'b5532c', Stone: 'cfc6b4', White: 'f4f4f2',
  Burgundy: '6d1f2a', Sky: '7fa7c9', Charcoal: '3b3b3b', Mustard: 'c9a227', Forest: '2f4f3a',
  Blush: 'd89aa6', Denim: '3d5a80', Tan: 'b08a5a',
};

const CATALOG = {
  women: {
    jackets: ['Everest Puffer Jacket', 'Arctic Longline Parka', 'Classic Biker Jacket', 'Quilted Bomber Jacket'],
    hoodies: ['Core Logo Hoodie', 'Vintage Zip Hoodie', 'Cropped Overhead Hoodie'],
    't-shirts': ['Essential Crew Tee', 'Graphic Boyfriend Tee', 'Ribbed Fitted Tee'],
    dresses: ['Wrap Midi Dress', 'Slip Maxi Dress', 'Jersey T-Shirt Dress'],
    jeans: ['High Rise Mom Jeans', 'Wide Leg Jeans', 'Skinny Stretch Jeans'],
    shoes: ['Court Leather Trainers', 'Chunky Sole Sneakers'],
    accessories: ['Logo Baseball Cap', 'Washed Twill Cap'],
  },
  men: {
    jackets: ['Windcheater Hooded Jacket', 'Mountain Puffer Jacket', 'Harrington Jacket', 'Sherpa Trucker Jacket'],
    hoodies: ['Core Logo Hoodie', 'Heritage Zip Hoodie', 'Loopback Overhead Hoodie'],
    't-shirts': ['Essential Crew Tee', 'Vintage Graphic Tee', 'Heavyweight Pocket Tee'],
    shirts: ['Oxford Button-Down Shirt', 'Brushed Check Shirt', 'Linen Camp Shirt'],
    jeans: ['Slim Tapered Jeans', 'Straight Fit Jeans', 'Relaxed Carpenter Jeans'],
    shoes: ['Runner Mesh Trainers', 'Leather Court Sneakers'],
    accessories: ['Logo Baseball Cap', 'Corduroy Cap'],
  },
};

const BASE_PRICE = { jackets: 5999, hoodies: 3499, 't-shirts': 1499, dresses: 3999, jeans: 3299, shirts: 2799, shoes: 4999, accessories: 1299 };
const PALETTES = {
  jackets: ['Black', 'Navy', 'Olive', 'Rust', 'Stone'], hoodies: ['Charcoal', 'Burgundy', 'Forest', 'Stone', 'Navy'],
  't-shirts': ['White', 'Black', 'Sky', 'Mustard', 'Blush'], dresses: ['Black', 'Blush', 'Burgundy', 'Olive'],
  shirts: ['Sky', 'White', 'Burgundy', 'Olive'], jeans: ['Denim', 'Black', 'Navy', 'Stone'],
  shoes: ['White', 'Black', 'Tan', 'Navy'], accessories: ['Black', 'Navy', 'Stone', 'Forest', 'Rust'],
};
const DESCRIPTIONS = {
  jackets: 'Built for cold commutes and weekend escapes. Water-resistant outer shell, warm lining and zipped pockets keep you covered when the weather turns.',
  hoodies: 'A heavyweight brushed-back fleece hoodie with a relaxed fit, ribbed cuffs and a signature embroidered chest logo.',
  't-shirts': 'Soft 100% organic cotton jersey in a classic fit. Pre-washed for minimal shrinkage and an easy, lived-in feel.',
  dresses: 'An easy, flattering silhouette cut from soft fabric that drapes beautifully. Dress it up or down.',
  shirts: 'A wardrobe staple in a regular fit with a button-down collar and curved hem. Wear it tucked or loose.',
  jeans: 'Comfort-stretch denim with classic five-pocket styling and a fit that holds its shape all day.',
  shoes: 'Cushioned footbed, grippy rubber sole and a clean low-profile upper made for all-day wear.',
  accessories: 'Six-panel cap in washed cotton twill with an adjustable strap and embroidered logo.',
};
const sizesFor = (gender, cat) => {
  if (cat === 'jeans') return ['28', '30', '32', '34', '36'];
  if (cat === 'shoes') return ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'];
  if (cat === 'accessories') return ['One Size'];
  return gender === 'women' ? ['XS', 'S', 'M', 'L', 'XL'] : ['S', 'M', 'L', 'XL', 'XXL'];
};

function buildProducts() {
  const products = [];
  let n = 0;
  for (const [gender, cats] of Object.entries(CATALOG)) {
    for (const [category, names] of Object.entries(cats)) {
      names.forEach((name, i) => {
        n += 1;
        const palette = PALETTES[category];
        const colors = [0, 1, 2].slice(0, 2 + (n % 2)).map((k) => {
          const cname = palette[(i + k + n) % palette.length];
          return { name: cname, hex: `#${C[cname]}` };
        });
        const price = BASE_PRICE[category] + i * 500;
        const onSale = n % 4 === 0;
        const hex = colors[0].hex.slice(1);
        products.push({
          name,
          slug: `${gender}-${slugify(name)}`,
          description: DESCRIPTIONS[category],
          price,
          compareAtPrice: onSale ? price + Math.round((price * 0.4) / 1000) * 1000 : 0,
          gender,
          category,
          images: [`/img/${category}/${hex}/1.svg`, `/img/${category}/${hex}/2.svg`],
          colors,
          sizes: sizesFor(gender, category),
          stock: n % 7 === 0 ? 3 : 10 + ((n * 7) % 30),
          tags: [category, gender, ...colors.map((c) => c.name.toLowerCase())],
          featured: n % 3 === 0,
          isNewArrival: n % 2 === 0,
          // stagger createdAt so "newest" sorting is stable
          createdAt: new Date(Date.now() - n * 3600 * 1000),
        });
      });
    }
  }
  return products;
}

async function run() {
  await connectDB();
  await Promise.all([Product.deleteMany({}), User.deleteMany({}), Order.deleteMany({})]);
  const products = await Product.insertMany(buildProducts());
  await User.create([
    { name: 'Store Admin', email: 'admin@urbandrift.dev', password: 'Admin@123', isAdmin: true },
    { name: 'Demo Shopper', email: 'demo@urbandrift.dev', password: 'Demo@123' },
  ]);
  console.log(`Seeded ${products.length} products and 2 users`);
  console.log('Admin login: admin@urbandrift.dev / Admin@123');
  console.log('Demo login:  demo@urbandrift.dev / Demo@123');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
