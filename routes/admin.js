const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/summary', async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalOrders = await Order.countDocuments();
  const totalProducts = await Product.countDocuments();
  const salesAgg = await Order.aggregate([
    { $group: { _id: null, totalSales: { $sum: '$total' } } },
  ]);
  const totalSales = salesAgg[0]?.totalSales || 0;
  const dailySales = await Order.aggregate([
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$total' }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $limit: 10 },
  ]);

  res.json({ totalUsers, totalOrders, totalProducts, totalSales, dailySales });
});

router.post('/products', async (req, res) => {
  const { title, description, price, image, category, stock } = req.body;
  try {
    const product = await Product.create({
      title,
      description,
      price,
      image,
      category,
      stock,
    });
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: 'Product creation failed', error: error.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(400).json({ message: 'Product update failed' });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(400).json({ message: 'Product delete failed' });
  }
});

router.get('/orders', async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

router.put('/orders/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    order.status = status || order.status;
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: 'Unable to update order' });
  }
});

module.exports = router;
