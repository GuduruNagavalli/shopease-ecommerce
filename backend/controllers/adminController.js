const Product = require('../models/Product');
const Order = require('../models/Order');

const createProduct = async (req, res, next) => {
  const { title, description, price, category, image, stock } = req.body;
  if (!title || !description || !price || !category) {
    res.status(400);
    return next(new Error('All product fields are required')); }

  const product = await Product.create({ title, description, price, category, image, stock });
  res.status(201).json(product);
};

const updateProduct = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    return next(new Error('Product not found'));
  }

  const updates = ['title', 'description', 'price', 'category', 'image', 'stock'];
  updates.forEach((field) => {
    if (req.body[field] != null) {
      product[field] = req.body[field];
    }
  });

  await product.save();
  res.json(product);
};

const deleteProduct = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    return next(new Error('Product not found'));
  }

  await product.remove();
  res.json({ message: 'Product deleted successfully' });
};

const getAdminOrders = async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
};

module.exports = { createProduct, updateProduct, deleteProduct, getAdminOrders };
