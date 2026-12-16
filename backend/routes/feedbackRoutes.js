const express = require('express');
const router = express.Router({ mergeParams: true }); // Accesses :articleId
const { body } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const Feedback = require('../models/Feedback');

// GET /api/v1/articles/:articleId/feedback
router.get('/', async (req, res) => {
  const feedbacks = await Feedback.find({ article: req.params.articleId })
    .populate('user', 'name role')
    .sort({ createdAt: -1 });
  res.json(feedbacks);
});

// POST /api/v1/articles/:articleId/feedback
router.post(
  '/',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').notEmpty().withMessage('Feedback comment is required')
  ],
  validate,
  async (req, res) => {
    const feedback = await Feedback.create({
      article: req.params.articleId,
      user: req.user.id,
      rating: req.body.rating,
      comment: req.body.comment
    });
    res.status(201).json(feedback);
  }
);

module.exports = router;