const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const articleRouter = require('./articleRoutes');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const Category = require('../models/Category');

// Hierarchical Routing: /api/v1/categories/:categoryId/articles
router.use('/:categoryId/articles', articleRouter);

// GET /api/v1/categories
router.get('/', async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});

// POST /api/v1/categories (Admin creates category)
router.post(
  '/',
  protect,
  authorizeRoles('Admin'),
  [
    body('name').notEmpty().withMessage('Category name is required'),
    body('description').notEmpty().withMessage('Description is required')
  ],
  validate,
  async (req, res) => {
    try {
      const category = await Category.create(req.body);
      res.status(201).json(category);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

// DELETE /api/v1/categories/:id
router.delete('/:id', protect, authorizeRoles('Admin'), async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Category deleted' });
});

module.exports = router;