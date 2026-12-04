import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';
import { ah, httpError, escapeRegex } from '../utils/http.js';

const router = Router();

const EDITABLE = [
  'name', 'slug', 'description', 'price', 'compareAtPrice', 'gender', 'category', 'images',
  'colors', 'sizes', 'stock', 'tags', 'featured', 'isNewArrival',
];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const list = (v) => String(v).split(',').map((s) => s.trim()).filter(Boolean);

// GET /api/products?gender=&category=&q=&size=&color=&minPrice=&maxPrice=&sale=&featured=&newIn=&sort=&page=&limit=
router.get(
  '/',
  ah(async (req, res) => {
    const { gender, category, q, size, color, minPrice, maxPrice, sale, featured, newIn, sort } = req.query;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit) || 12));

    const filter = {};
    if (gender) filter.gender = { $in: [gender, 'unisex'] };
    if (category) filter.category = { $in: list(category) };
    if (size) filter.sizes = { $in: list(size) };
    if (color) filter['colors.name'] = { $in: list(color) };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (sale === 'true') filter.$expr = { $gt: ['$compareAtPrice', '$price'] };
    if (featured === 'true') filter.featured = true;
    if (newIn === 'true') filter.isNewArrival = true;
    if (req.query.exclude && mongoose.isValidObjectId(req.query.exclude)) filter._id = { $ne: req.query.exclude };
    if (q) {
      const re = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ name: re }, { tags: re }, { category: re }, { description: re }];
    }

    const sorts = {
      newest: { createdAt: -1, _id: 1 },
      'price-asc': { price: 1, _id: 1 },
      'price-desc': { price: -1, _id: 1 },
      rating: { rating: -1, numReviews: -1, _id: 1 },
      name: { name: 1 },
    };

    const [total, products] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter)
        .select('-reviews')
        .sort(sorts[sort] || sorts.newest)
        .skip((page - 1) * limit)
        .limit(limit),
    ]);
    res.json({ products, page, pages: Math.max(1, Math.ceil(total / limit)), total });
  })
);

// GET /api/products/facets?gender=  -> filter options for the listing sidebar
router.get(
  '/facets',
  ah(async (req, res) => {
    const match = req.query.gender ? { gender: { $in: [req.query.gender, 'unisex'] } } : {};
    const [categories, sizes, colors, priceRange] = await Promise.all([
      Product.distinct('category', match),
      Product.distinct('sizes', match),
      Product.aggregate([
        { $match: match },
        { $unwind: '$colors' },
        { $group: { _id: '$colors.name', hex: { $first: '$colors.hex' } } },
        { $sort: { _id: 1 } },
      ]),
      Product.aggregate([{ $match: match }, { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } }]),
    ]);
    const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
    sizes.sort((a, b) => {
      const ia = sizeOrder.indexOf(a), ib = sizeOrder.indexOf(b);
      if (ia > -1 && ib > -1) return ia - ib;
      if (ia > -1) return -1;
      if (ib > -1) return 1;
      return a.localeCompare(b, undefined, { numeric: true });
    });
    res.json({
      categories: categories.sort(),
      sizes,
      colors: colors.map((c) => ({ name: c._id, hex: c.hex })),
      price: priceRange[0] ? { min: priceRange[0].min, max: priceRange[0].max } : { min: 0, max: 0 },
    });
  })
);

// GET /api/products/:slugOrId
router.get(
  '/:slug',
  ah(async (req, res) => {
    const { slug } = req.params;
    const product = mongoose.isValidObjectId(slug)
      ? await Product.findById(slug)
      : await Product.findOne({ slug });
    if (!product) throw httpError(404, 'Product not found');
    res.json(product);
  })
);

router.post(
  '/',
  protect,
  admin,
  ah(async (req, res) => {
    const product = await Product.create(pick(req.body));
    res.status(201).json(product);
  })
);

router.put(
  '/:id',
  protect,
  admin,
  ah(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) throw httpError(404, 'Product not found');
    Object.assign(product, pick(req.body));
    await product.save();
    res.json(product);
  })
);

router.delete(
  '/:id',
  protect,
  admin,
  ah(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) throw httpError(404, 'Product not found');
    res.json({ message: 'Product deleted' });
  })
);

router.post(
  '/:id/reviews',
  protect,
  ah(async (req, res) => {
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || '').trim();
    if (!(rating >= 1 && rating <= 5) || !comment) throw httpError(400, 'Please give a rating and a comment');

    const product = await Product.findById(req.params.id);
    if (!product) throw httpError(404, 'Product not found');
    if (product.reviews.some((r) => r.user.equals(req.user._id)))
      throw httpError(400, 'You have already reviewed this product');

    product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment });
    product.numReviews = product.reviews.length;
    product.rating = product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length;
    await product.save();
    res.status(201).json(product);
  })
);

export default router;
