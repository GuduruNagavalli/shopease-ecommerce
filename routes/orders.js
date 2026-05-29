const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Order = require('../models/Order');
const User = require('../models/User');
const Coupon = require('../models/Coupon');

const router = express.Router();

router.post('/', protect, async (req, res) => {
  const { shippingAddress, paymentMethod = 'cod', couponCode } = req.body;
  if (!req.user.cart || req.user.cart.length === 0) {
    return res.status(400).json({ message: 'Cart is empty' });
  }

  const populatedUser = await req.user.populate('cart.product');
  const items = populatedUser.cart.map((item) => ({
    product: item.product._id,
    title: item.product.title,
    price: item.product.price,
    quantity: item.quantity,
  }));
  let total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const coupon = await Coupon.findOne({
      code: couponCode.trim().toUpperCase(),
      active: true,
      expiresAt: { $gte: new Date() },
    });

    if (!coupon) {
      return res.status(400).json({ message: 'Coupon is invalid or expired' });
    }

    if (total < coupon.minOrder) {
      return res.status(400).json({ message: `This coupon requires a minimum spend of ${coupon.minOrder}` });
    }

    appliedCoupon = coupon.code;
    discount = coupon.type === 'fixed' ? coupon.value : (total * coupon.value) / 100;
    total = Math.max(0, total - discount);
  }

  const order = await Order.create({
    user: req.user._id,
    items,
    total,
    discount,
    couponCode: appliedCoupon,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    shippingAddress: shippingAddress || 'Pickup in store',
  });

  req.user.cart = [];
  await req.user.save();

  res.status(201).json(order);
});

router.get('/mine', protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

router.get('/all', protect, authorize('admin'), async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

router.get('/:id', protect, async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  res.json(order);
});

module.exports = router;
