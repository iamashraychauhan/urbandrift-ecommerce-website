import { Router } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';
import { ah, httpError } from '../utils/http.js';

const router = Router();

export const FREE_SHIPPING_THRESHOLD = 2999;
export const SHIPPING_FEE = 99;

const canView = (order, user) => user.isAdmin || order.user._id?.equals?.(user._id) || order.user.equals?.(user._id);

// Place an order. Prices and stock always come from the database, never from the client.
router.post(
  '/',
  protect,
  ah(async (req, res) => {
    const { items, shippingAddress, paymentMethod = 'cod' } = req.body;
    if (!Array.isArray(items) || items.length === 0) throw httpError(400, 'Your bag is empty');
    if (!shippingAddress) throw httpError(400, 'Delivery address is required');

    const products = await Product.find({ _id: { $in: items.map((i) => i.product) } });
    const byId = new Map(products.map((p) => [p._id.toString(), p]));
    const qtyByProduct = new Map();

    const orderItems = items.map((i) => {
      const p = byId.get(String(i.product));
      if (!p) throw httpError(400, 'An item in your bag is no longer available');
      const qty = Math.max(1, parseInt(i.qty) || 1);
      if (p.sizes.length && !p.sizes.includes(i.size)) throw httpError(400, `Please choose a valid size for ${p.name}`);
      qtyByProduct.set(p._id.toString(), (qtyByProduct.get(p._id.toString()) || 0) + qty);
      return { product: p._id, name: p.name, slug: p.slug, image: p.images[0], price: p.price, size: i.size, color: i.color, qty };
    });

    for (const [id, qty] of qtyByProduct) {
      const p = byId.get(id);
      if (p.stock < qty) throw httpError(400, `Only ${p.stock} left of ${p.name}`);
    }

    // Reserve stock atomically; roll back if any item sells out mid-checkout
    const reserved = [];
    for (const [id, qty] of qtyByProduct) {
      const r = await Product.updateOne({ _id: id, stock: { $gte: qty } }, { $inc: { stock: -qty } });
      if (r.modifiedCount !== 1) {
        await Promise.all(reserved.map(([rid, rq]) => Product.updateOne({ _id: rid }, { $inc: { stock: rq } })));
        throw httpError(409, `${byId.get(id).name} just sold out, please update your bag`);
      }
      reserved.push([id, qty]);
    }

    const itemsPrice = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
    const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice: itemsPrice + shippingPrice,
      status: paymentMethod === 'cod' ? 'processing' : 'pending',
    });
    res.status(201).json(order);
  })
);

router.get(
  '/mine',
  protect,
  ah(async (req, res) => {
    res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
  })
);

// Admin: all orders
router.get(
  '/',
  protect,
  admin,
  ah(async (req, res) => {
    const filter = req.query.status ? { status: req.query.status } : {};
    res.json(await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }));
  })
);

router.get(
  '/:id',
  protect,
  ah(async (req, res) => {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order || !canView(order, req.user)) throw httpError(404, 'Order not found');
    res.json(order);
  })
);

// Demo payment: marks the order as paid. Swap this for Razorpay/Stripe verification in production.
router.put(
  '/:id/pay',
  protect,
  ah(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order || !order.user.equals(req.user._id)) throw httpError(404, 'Order not found');
    if (order.isPaid) throw httpError(400, 'Order is already paid');
    if (order.status === 'cancelled') throw httpError(400, 'Order was cancelled');
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult = { id: `DEMO-${Date.now()}`, status: 'succeeded' };
    order.status = 'processing';
    await order.save();
    res.json(order);
  })
);

const restock = (order) =>
  Promise.all(order.items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.qty } })));

router.put(
  '/:id/cancel',
  protect,
  ah(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order || !(order.user.equals(req.user._id) || req.user.isAdmin)) throw httpError(404, 'Order not found');
    if (!['pending', 'processing'].includes(order.status)) throw httpError(400, 'This order can no longer be cancelled');
    order.status = 'cancelled';
    await order.save();
    await restock(order);
    res.json(order);
  })
);

router.put(
  '/:id/status',
  protect,
  admin,
  ah(async (req, res) => {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) throw httpError(404, 'Order not found');
    if (order.status === 'cancelled') throw httpError(400, 'Cancelled orders cannot be changed');
    order.status = status;
    if (status === 'delivered' && order.paymentMethod === 'cod' && !order.isPaid) {
      order.isPaid = true;
      order.paidAt = new Date();
    }
    await order.save();
    if (status === 'cancelled') await restock(order);
    res.json(order);
  })
);

export default router;
