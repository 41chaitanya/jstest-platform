const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const TestResult = require('../models/TestResult');
const User = require('../models/User');

const router = express.Router();

// All admin routes require auth + admin role
router.use(requireAuth, requireAdmin);

// ── Get all test results ──────────────────────────────────────────────────────
router.get('/results', async (req, res) => {
  try {
    const results = await TestResult.find()
      .populate('student', 'name email avatar')
      .sort({ submittedAt: -1 })
      .lean();

    res.json({ results, total: results.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Get single student result ─────────────────────────────────────────────────
router.get('/results/:studentId', async (req, res) => {
  try {
    const result = await TestResult.findOne({ student: req.params.studentId })
      .populate('student', 'name email avatar')
      .lean();

    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Get all users ─────────────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-__v').sort({ createdAt: -1 }).lean();
    res.json({ users, total: users.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Stats summary ─────────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalSubmissions = await TestResult.countDocuments();
    const results = await TestResult.find().select('marksObtained totalMarks').lean();

    const avg =
      results.length > 0
        ? results.reduce((sum, r) => sum + r.marksObtained, 0) / results.length
        : 0;

    const passed = results.filter((r) => r.marksObtained >= r.totalMarks * 0.6).length;

    res.json({
      totalStudents,
      totalSubmissions,
      averageScore: Math.round(avg * 100) / 100,
      passRate: results.length > 0 ? Math.round((passed / results.length) * 100) : 0,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
