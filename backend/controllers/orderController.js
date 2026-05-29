const Order = require('../models/Order');

const createOrder = async (req, res, next) => {
  await req.user.populate('cart.product');

  if (!req.user.cart.length) {
    res.status(400);
    return next(new Error('Cart is empty'));
  }

  const items = req.user.cart.map((item) => ({
    product: item.product._id,
    title: item.product.title,
    price: item.product.price,
    quantity: item.quantity,
  }));

  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const order = await Order.create({
    user: req.user._id,
    items,
    total,
    shippingAddress: req.body.shippingAddress || 'Pickup in store',
  });

  req.user.cart = [];
  await req.user.save();

  res.status(201).json(order);
};

const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

const getAllOrders = async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
};

const updateOrderStatus = async (req, res, next) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    return next(new Error('Order not found'));
  }
  order.status = status || order.status;
  await order.save();
  res.json(order);
};

module.exports = { createOrder, getMyOrders, getAllOrders, updateOrderStatus };
