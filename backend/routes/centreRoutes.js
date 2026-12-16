const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const CounsellingCentre = require('../models/CounsellingCentre');

// GET /api/v1/centres (Optional ?city=Mysuru filter)
router.get('/', async (req, res) => {
  const query = {};
  if (req.query.city) {
    query.city = { $regex: req.query.city, $options: 'i' };
  }
  const centres = await CounsellingCentre.find(query).sort({ createdAt: -1 });
  res.json(centres);
});

// POST /api/v1/centres (Admin adds verified counselling centre)
router.post(
  '/',
  protect,
  authorizeRoles('Admin'),
  [
    body('name').notEmpty().withMessage('Centre name is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('specialization').notEmpty().withMessage('Specialization is required'),
    body('contactNumber').notEmpty().withMessage('Contact number is required'),
    body('address').notEmpty().withMessage('Address is required')
  ],
  validate,
  async (req, res) => {
    const centre = await CounsellingCentre.create(req.body);
    res.status(201).json(centre);
  }
);

// PUT /api/v1/centres/:id
router.put('/:id', protect, authorizeRoles('Admin'), async (req, res) => {
  const updated = await CounsellingCentre.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

// DELETE /api/v1/centres/:id
router.delete('/:id', protect, authorizeRoles('Admin'), async (req, res) => {
  await CounsellingCentre.findByIdAndDelete(req.params.id);
  res.json({ message: 'Counselling centre deleted' });
});

module.exports = router;