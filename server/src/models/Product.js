import mongoose from 'mongoose';
import { slugify } from '../utils/http.js';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, unique: true, index: true },
    description: { type: String, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 }, // original price when on sale
    gender: { type: String, enum: ['women', 'men', 'unisex'], required: true },
    category: { type: String, required: true, lowercase: true, trim: true },
    images: [String],
    colors: [{ _id: false, name: String, hex: String }],
    sizes: [String],
    stock: { type: Number, default: 0, min: 0 },
    tags: [String],
    featured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

productSchema.pre('validate', function () {
  if (!this.slug && this.name) {
    this.slug = `${slugify(this.name)}-${Math.random().toString(36).slice(2, 6)}`;
  }
});

export default mongoose.model('Product', productSchema);
