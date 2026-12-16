const express = require('express');
const router = express.Router({ mergeParams: true }); // Accesses :categoryId if nested
const { body } = require('express-validator');
const feedbackRouter = require('./feedbackRoutes');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const Article = require('../models/Article');

// Hierarchical Routing: /api/v1/articles/:articleId/feedback
router.use('/:articleId/feedback', feedbackRouter);

// GET /api/v1/articles OR /api/v1/categories/:categoryId/articles
router.get('/', async (req, res) => {
  const filter = { status: 'approved' };
  if (req.params.categoryId) {
    filter.category = req.params.categoryId;
  }
  const articles = await Article.find(filter)
    .populate('category', 'name')
    .populate('contributor', 'name')
    .sort({ createdAt: -1 });
  res.json(articles);
});

// GET /api/v1/articles/pending (Admin review queue)
router.get('/pending', protect, authorizeRoles('Admin'), async (req, res) => {
  const pendingArticles = await Article.find({ status: 'pending' })
    .populate('category', 'name')
    .populate('contributor', 'name email');
  res.json(pendingArticles);
});

// POST /api/v1/articles (Resource Contributor submits article)
router.post(
  '/',
  protect,
  authorizeRoles('Resource Contributor', 'Admin'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('summary').isLength({ min: 10 }).withMessage('Summary must be at least 10 characters'),
    body('content').isLength({ min: 20 }).withMessage('Content must be at least 20 characters'),
    body('category').isMongoId().withMessage('Valid Category ID is required')
  ],
  validate,
  async (req, res) => {
    const article = await Article.create({
      ...req.body,
      contributor: req.user.id,
      status: req.user.role === 'Admin' ? 'approved' : 'pending'
    });
    res.status(201).json(article);
  }
);

// PUT /api/v1/articles/:id (Update article)
router.put('/:id', protect, authorizeRoles('Resource Contributor', 'Admin'), async (req, res) => {
  const updated = await Article.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
});

// PATCH /api/v1/articles/:id/review (Admin approves/rejects content)
router.patch(
  '/:id/review',
  protect,
  authorizeRoles('Admin'),
  [body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected')],
  validate,
  async (req, res) => {
    const reviewed = await Article.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status, adminRemarks: req.body.adminRemarks || '' },
      { new: true }
    );
    res.json(reviewed);
  }
);

// DELETE /api/v1/articles/:id
router.delete('/:id', protect, authorizeRoles('Resource Contributor', 'Admin'), async (req, res) => {
  await Article.findByIdAndDelete(req.params.id);
  res.json({ message: 'Article deleted successfully' });
});

module.exports = router;