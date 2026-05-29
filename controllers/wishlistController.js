const Product = require('../models/Product');

const getWishlist = async (req, res) => {
  await req.user.populate('wishlist');
  res.json(req.user.wishlist);
};

const addToWishlist = async (req, res, next) => {
  const { productId } = req.body;
  if (!productId) {
    res.status(400);
    return next(new Error('Product ID is required'));
  }

  const product = await Product.findById(productId);
  if (!product) {
    res.status(404);
    return next(new Error('Product not found'));
  }

  const exists = req.user.wishlist.some((item) => item.toString() === productId);
  if (!exists) {
    req.user.wishlist.push(productId);
    await req.user.save();
  }

  await req.user.populate('wishlist');
  res.json(req.user.wishlist);
};

const removeFromWishlist = async (req, res, next) => {
  const { productId } = req.body;
  if (!productId) {
    res.status(400);
    return next(new Error('Product ID is required'));
  }

  req.user.wishlist = req.user.wishlist.filter((item) => item.toString() !== productId);
  await req.user.save();
  await req.user.populate('wishlist');
  res.json(req.user.wishlist);
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
