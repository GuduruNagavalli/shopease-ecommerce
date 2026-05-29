const express = require('express');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.get('/categories', async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load categories' });
  }
});

router.get('/:id/related', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    }).limit(4);

    res.json(related);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load related products' });
  }
});

router.get('/:id/reviews', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).select('reviews averageRating reviewCount');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ reviews: product.reviews || [], averageRating: product.averageRating, reviewCount: product.reviewCount });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load reviews' });
  }
});

router.post('/:id/reviews', protect, async (req, res) => {
  const { rating, comment } = req.body;
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    product.reviews = product.reviews || [];
    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment: comment?.trim() || '',
    });
    product.recalculateRating();
    await product.save();

    res.status(201).json({
      reviews: product.reviews,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
    });
  } catch (error) {
    res.status(500).json({ message: 'Unable to save review' });
  }
});

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};

    if (category) {
      filter.category = category;
    }
    if (search) {
      const regex = new RegExp(escapeRegExp(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { category: regex }];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Product fetch error:', error);
    res.status(500).json({ message: 'Unable to fetch products' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load product' });
  }
});

module.exports = router;
