const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: String,
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  rating: { type: Number, default: 4.6 },
  averageRating: { type: Number, default: 4.6 },
  reviewCount: { type: Number, default: 0 },
  reviews: [reviewSchema],
  image: { type: String, default: 'https://via.placeholder.com/520x360?text=Product+Image' },
  category: { type: String, default: 'General' },
  stock: { type: Number, default: 100 },
}, { timestamps: true });

productSchema.methods.recalculateRating = function () {
  if (!this.reviews || this.reviews.length === 0) {
    this.reviewCount = 0;
    this.averageRating = this.rating || 4.6;
    return this;
  }

  this.reviewCount = this.reviews.length;
  this.averageRating = this.reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / this.reviewCount;
  return this;
};

module.exports = mongoose.model('Product', productSchema);
