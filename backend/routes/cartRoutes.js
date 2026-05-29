const express = require('express');
const { protect } = require('../middleware/auth');
const { getCart, addToCart, updateCartItem, removeCartItem, clearCart } = require('../controllers/cartController');

const router = express.Router();
router.use(protect);
router.get('/', getCart);
router.post('/add', addToCart);
router.post('/update', updateCartItem);
router.post('/remove', removeCartItem);
router.post('/clear', clearCart);

module.exports = router;
