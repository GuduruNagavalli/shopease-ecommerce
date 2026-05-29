const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Coupon = require('../models/Coupon');

const router = express.Router();

router.get('/verify', protect, async (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res.status(400).json({ message: 'Coupon code is required' });
  }

  const coupon = await Coupon.findOne({
    code: code.trim().toUpperCase(),
    active: true,
    expiresAt: { $gte: new Date() },
  });

  if (!coupon) {
    return res.status(404).json({ message: 'Coupon is invalid or expired' });
  }

  res.json(coupon);
});

router.post('/create', protect, authorize('admin'), async (req, res) => {
  const { code, type, value, minOrder, expiresAt, active } = req.body;
  if (!code || !type || typeof value !== 'number') {
    return res.status(400).json({ message: 'Coupon code, type and value are required' });
  }

  try {
    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      type,
      value,
      minOrder: Number(minOrder) || 0,
      expiresAt: expiresAt ? new Date(expiresAt) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      active: active !== false,
    });

    res.status(201).json(coupon);
  } catch (error) {
    res.status(400).json({ message: 'Unable to create coupon', error: error.message });
  }
});

module.exports = router;
