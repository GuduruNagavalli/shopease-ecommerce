const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { createProduct, updateProduct, deleteProduct, getAdminOrders } = require('../controllers/adminController');

const router = express.Router();
router.use(protect, authorize('admin'));
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.get('/orders', getAdminOrders);

module.exports = router;
