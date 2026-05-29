const express = require('express');
const { protect } = require('../middleware/auth');
const Product = require('../models/Product');
const User = require('../models/User');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  await req.user.populate('cart.product');
  res.json(req.user.cart);
});

router.post('/add', protect, async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) {
    return res.status(400).json({ message: 'Product id required' });
  }

  const quantityToAdd = Number(quantity);
  if (Number.isNaN(quantityToAdd) || quantityToAdd < 1) {
    return res.status(400).json({ message: 'Quantity must be at least 1' });
  }

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const existingIndex = req.user.cart.findIndex((item) => item.product.toString() === productId);
    if (existingIndex >= 0) {
      req.user.cart[existingIndex].quantity += quantityToAdd;
    } else {
      req.user.cart.push({ product: productId, quantity: quantityToAdd });
    }

    await req.user.save();
    await req.user.populate('cart.product');
    res.json(req.user.cart);
  } catch (error) {
    res.status(500).json({ message: 'Could not add to cart' });
  }
});

router.post('/update', protect, async (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || quantity == null) {
    return res.status(400).json({ message: 'Product id and quantity required' });
  }

  const desiredQuantity = Number(quantity);
  if (Number.isNaN(desiredQuantity) || desiredQuantity < 1) {
    return res.status(400).json({ message: 'Quantity must be at least 1' });
  }

  const item = req.user.cart.find((item) => item.product.toString() === productId);
  if (!item) {
    return res.status(404).json({ message: 'Item not found in cart' });
  }

  item.quantity = Math.max(1, desiredQuantity);
  await req.user.save();
  await req.user.populate('cart.product');
  res.json(req.user.cart);
});

router.post('/remove', protect, async (req, res) => {
  const { productId } = req.body;
  req.user.cart = req.user.cart.filter((item) => item.product.toString() !== productId);
  await req.user.save();
  await req.user.populate('cart.product');
  res.json(req.user.cart);
});

router.post('/clear', protect, async (req, res) => {
  req.user.cart = [];
  await req.user.save();
  res.json({ message: 'Cart cleared' });
});

module.exports = router;
