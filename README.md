# URBANDRIFT: Full-Stack Fashion E-commerce

A complete fashion store in the style of big high-street fashion sites. It has a mega-menu, category pages with filters, product pages, a slide-out bag, checkout, customer accounts and an admin panel.

**Stack:** React 18 + Vite + React Router · Node.js + Express · MongoDB + Mongoose · JWT auth

> The brand name **URBANDRIFT** is a placeholder. To use your own brand, change `BRAND` in `client/src/config.js` and the title in `client/index.html`.

---

## Features

**Storefront**
- Rotating promo bar, sticky header, Women/Men mega menu, search, mobile drawer menu
- Home page: hero, shop-by-category tiles, "New in" carousel, split banners, trending grid, sale banner
- Product listing: filter by category, size, colour and price; sort; pagination; filter chips; mobile filter drawer
- Product page: gallery that changes with the colour, size picker, quantity, wishlist, size guide, delivery accordion, reviews and ratings, related products
- Slide-out bag with a free-delivery progress bar, plus a full bag page
- Checkout with an Indian address form (PIN and mobile number validation). Payment is cash on delivery or a **demo** online payment
- Order confirmation, a status timeline and order cancellation (the stock goes back)
- Account: order history, wishlist, profile update

**Admin panel** (`/admin`)
- Dashboard: revenue, orders, products, customers, recent orders, low stock
- Products: search, add, edit and delete (sizes, colours, images, stock, sale price, featured, new arrival)
- Orders: filter by status and update it (shipped, delivered, cancelled; cancelling restocks the items)

**Backend**
- Prices and stock are always checked on the server; stock is reserved atomically when an order is placed
- JWT auth with bcrypt password hashing and admin-only routes
- Clean studio-style SVG product images are generated at `/img/...`, so the store looks complete with no photos. To use real photos, paste image URLs in the admin panel.

---

## Run locally

Requirements: **Node 18+** and **MongoDB**. You can use a local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
# 1. install everything
npm install            # installs concurrently (root)
npm run install-all    # installs server + client

# 2. configure the API
cp server/.env.example server/.env
#    edit MONGO_URI and JWT_SECRET

# 3. load sample products + demo users
npm run seed

# 4. start API (port 5000) and React (port 5173) together
npm run dev
```

Open http://localhost:5173

| Account | Email | Password |
|---|---|---|
| Admin | admin@urbandrift.dev | Admin@123 |
| Shopper | demo@urbandrift.dev | Demo@123 |

---

## Deploy

### Option A: single service (simplest), e.g. Render or Railway
1. Push the repo to GitHub.
2. Create a **Web Service** from the repo root:
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Env vars: `MONGO_URI` (Atlas connection string), `JWT_SECRET`
3. Run `npm run seed` once from the service shell (or locally against the Atlas URI).

Express serves the built React app and the API from the same URL.

### Option B: Docker
```bash
docker compose up --build
docker compose exec app node src/index.js   # (already running)
docker compose exec app npm run seed
```
Open http://localhost:5000

### Option C: split hosting (frontend on Vercel/Netlify, API on Render)
- API: deploy `server/` with `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL=https://your-frontend.vercel.app`
- Frontend: deploy `client/` with `VITE_API_URL=https://your-api.onrender.com`. Add a SPA rewrite of all routes to `/index.html`.

---

## API reference

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me` | user |
| GET | `/api/products?gender=&category=&q=&size=&color=&minPrice=&maxPrice=&sale=&featured=&newIn=&sort=&page=&limit=` | public |
| GET | `/api/products/facets?gender=` | public |
| GET | `/api/products/:slugOrId` | public |
| POST/PUT/DELETE | `/api/products[/:id]` | admin |
| POST | `/api/products/:id/reviews` | user |
| POST | `/api/orders` | user |
| GET | `/api/orders/mine`, `/api/orders/:id` | user |
| PUT | `/api/orders/:id/pay` (demo), `/api/orders/:id/cancel` | user |
| GET | `/api/orders` · PUT `/api/orders/:id/status` | admin |
| GET/POST | `/api/users/wishlist[/:productId]` · PUT `/api/users/profile` | user |
| GET | `/api/admin/stats` | admin |

---

## Project structure

```
urbandrift/
├── client/                React (Vite)
│   └── src/
│       ├── components/    Header (mega menu), CartDrawer, ProductCard, Footer…
│       ├── context/       AuthContext, CartContext
│       ├── pages/         Home, Shop, ProductPage, Bag, Checkout, OrderPage, Account…
│       │   └── admin/     Dashboard, AdminProducts, AdminOrders
│       ├── api.js         fetch wrapper with JWT
│       ├── config.js      brand name, categories, delivery threshold
│       └── styles.css
├── server/                Express API
│   └── src/
│       ├── models/        User, Product, Order
│       ├── routes/        auth, products, orders, users, admin, img
│       ├── middleware/    auth (JWT/admin), error handler
│       └── seed.js        43 sample products + demo users
├── Dockerfile
└── docker-compose.yml
```

## Going live: next steps
- **Payments:** replace the demo `PUT /api/orders/:id/pay` with Razorpay or Stripe. Create the payment order on the server, then verify the signature or webhook before you set `isPaid`.
- **Images:** add Cloudinary or S3 uploads to the admin product form.
- **Emails:** send order confirmations through Nodemailer or Resend.
