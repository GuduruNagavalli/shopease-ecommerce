const Product = require('../models/Product');
const User = require('../models/User');

const getCart = async (req, res) => {
  await req.user.populate('cart.product');
  res.json(req.user.cart);
};

const addToCart = async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) {
    res.status(400);
    return next(new Error('Product ID is required'));
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    return next(new Error('Product not found'));
  }

  const existingItem = req.user.cart.find((item) => item.product.toString() === productId);
  if (existingItem) {
    existingItem.quantity += Number(quantity);
  } else {
    req.user.cart.push({ product: productId, quantity: Number(quantity) });
  }

  await req.user.save();
  await req.user.populate('cart.product');
  res.json(req.user.cart);
};

const updateCartItem = async (req, res, next) => {
  const { productId, quantity } = req.body;
  if (!productId || quantity == null) {
    res.status(400);
    return next(new Error('Product ID and quantity are required'));
  }

  const item = req.user.cart.find((item) => item.product.toString() === productId);
  if (!item) {
    res.status(404);
    return next(new Error('Item not found in cart'));
  }

  item.quantity = Math.max(1, Number(quantity));
  await req.user.save();
  await req.user.populate('cart.product');
  res.json(req.user.cart);
};

const removeCartItem = async (req, res, next) => {
  const { productId } = req.body;
  if (!productId) {
    res.status(400);
    return next(new Error('Product ID is required'));
  }

  req.user.cart = req.user.cart.filter((item) => item.product.toString() !== productId);
  await req.user.save();
  await req.user.populate('cart.product');
  res.json(req.user.cart);
};

const clearCart = async (req, res) => {
  req.user.cart = [];
  await req.user.save();
  res.json({ message: 'Cart cleared' });
};

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
