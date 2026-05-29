const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true, default: 'General' },
  price: { type: Number, required: true },
  image: { type: String, default: '/images/product-placeholder.jpg' },
  stock: { type: Number, default: 100 },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
