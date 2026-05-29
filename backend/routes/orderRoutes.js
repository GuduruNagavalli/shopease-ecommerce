const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { createOrder, getMyOrders, getAllOrders, updateOrderStatus } = require('../controllers/orderController');

const router = express.Router();
router.post('/', protect, createOrder);
router.get('/mine', protect, getMyOrders);
router.get('/all', protect, authorize('admin'), getAllOrders);
router.put('/:id/status', protect, authorize('admin'), updateOrderStatus);

module.exports = router;
