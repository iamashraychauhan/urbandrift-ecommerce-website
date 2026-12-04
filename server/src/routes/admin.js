import { Router } from 'express';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { protect, admin } from '../middleware/auth.js';
import { ah } from '../utils/http.js';

const router = Router();

router.get(
  '/stats',
  protect,
  admin,
  ah(async (req, res) => {
    const [users, products, orders, revenueAgg, byStatus, lowStock, recentOrders] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Product.find({ stock: { $lt: 5 } }).select('name slug stock').sort({ stock: 1 }).limit(10),
      Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({
      users,
      products,
      orders,
      revenue: revenueAgg[0]?.total || 0,
      byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
      lowStock,
      recentOrders,
    });
  })
);

export default router;
