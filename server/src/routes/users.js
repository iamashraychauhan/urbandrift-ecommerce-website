import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { ah, httpError } from '../utils/http.js';

const router = Router();

router.get(
  '/wishlist',
  protect,
  ah(async (req, res) => {
    const user = await User.findById(req.user._id).populate('wishlist', '-reviews');
    res.json(user.wishlist.filter(Boolean));
  })
);

// Toggle a product in the wishlist
router.post(
  '/wishlist/:productId',
  protect,
  ah(async (req, res) => {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) throw httpError(400, 'Invalid product');
    const user = await User.findById(req.user._id);
    const idx = user.wishlist.findIndex((id) => id.equals(productId));
    if (idx > -1) user.wishlist.splice(idx, 1);
    else user.wishlist.push(productId);
    await user.save();
    res.json({ wishlist: user.wishlist });
  })
);

router.put(
  '/profile',
  protect,
  ah(async (req, res) => {
    const user = await User.findById(req.user._id);
    const { name, email, password } = req.body;
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;
    await user.save();
    res.json(user);
  })
);

export default router;
