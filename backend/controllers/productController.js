const Product = require('../models/Product');

const getProducts = async (req, res, next) => {
  const { search, category } = req.query;
  const filter = {};

  if (category) {
    filter.category = category;
  }

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json(products);
};

const getCategories = async (req, res) => {
  const categories = await Product.distinct('category');
  res.json(categories);
};

const getProductById = async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    return next(new Error('Product not found'));
  }
  res.json(product);
};

module.exports = { getProducts, getCategories, getProductById };
