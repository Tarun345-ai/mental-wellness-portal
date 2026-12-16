const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const MoodCheckIn = require('../models/MoodCheckIn');
const Article = require('../models/Article');
const CounsellingCentre = require('../models/CounsellingCentre');

// POST /api/v1/check-in
router.post(
  '/',
  protect,
  [
    body('stressLevel').isInt({ min: 1, max: 5 }).withMessage('Stress level must be between 1 and 5'),
    body('stressorTag').notEmpty().withMessage('Stressor topic is required')
  ],
  validate,
  async (req, res) => {
    const { stressLevel, stressorTag } = req.body;

    const log = await MoodCheckIn.create({
      user: req.user.id,
      stressLevel,
      stressorTag
    });

    const recommendedArticles = await Article.find({
      status: 'approved',
      $or: [
        { title: { $regex: stressorTag, $options: 'i' } },
        { summary: { $regex: stressorTag, $options: 'i' } }
      ]
    })
      .populate('category', 'name')
      .limit(3);

    // Escalate verified counselling centres if high distress (4 or 5) is reported
    const urgentSupport = stressLevel >= 4
      ? await CounsellingCentre.find({ verifiedByAdmin: true }).limit(3)
      : [];

    res.status(201).json({
      checkIn: log,
      triageStatus: stressLevel >= 4 ? 'HIGH_DISTRESS_SUPPORT_TRIGGERED' : 'SELF_CARE_RECOMMENDED',
      guidanceMessage: stressLevel >= 4
        ? 'Your stress level is elevated. Below are verified counselling centres and supportive guides.'
        : 'Great job checking in! Here are personalized wellness resources based on your current focus.',
      recommendedArticles,
      urgentSupport
    });
  }
);

// GET /api/v1/check-in/history
router.get('/history', protect, async (req, res) => {
  const history = await MoodCheckIn.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(history);
});

module.exports = router;