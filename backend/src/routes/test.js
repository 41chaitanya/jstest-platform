const express = require('express');
const { requireAuth } = require('../middleware/auth');
const TestResult = require('../models/TestResult');
const questions = require('../data/questions');

const router = express.Router();

// ── Get questions (options only, no correct answers) ─────────────────────────
router.get('/questions', requireAuth, async (req, res) => {
  try {
    // Check if the student already submitted
    const existing = await TestResult.findOne({ student: req.user._id });
    if (existing) {
      return res.status(403).json({
        message: 'You have already submitted the test.',
        submitted: true,
      });
    }

    const safeQuestions = questions.map(({ id, section, type, difficulty, question, options }) => ({
      id,
      section,
      type,
      difficulty,
      question,
      options,
      totalOptions: options.length,
    }));

    res.json({ questions: safeQuestions, totalMarks: questions.length });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Submit test ───────────────────────────────────────────────────────────────
router.post('/submit', requireAuth, async (req, res) => {
  try {
    // Idempotency: prevent double submission
    const existing = await TestResult.findOne({ student: req.user._id });
    if (existing) {
      return res.status(403).json({
        message: 'Test already submitted.',
        submitted: true,
        result: {
          marksObtained: existing.marksObtained,
          totalMarks: existing.totalMarks,
        },
      });
    }

    const {
      answers, // [{ questionId, selectedOptions, status }]
      timeTakenSeconds,
      tabSwitchCount = 0,
      fullscreenExitCount = 0,
      copyPasteAttempts = 0,
      forcedZero = false,
      forcedZeroReason = '',
    } = req.body;

    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: 'answers must be an array' });
    }

    // If forcedZero, skip grading — student gets 0 for violating rules
    let marksObtained = 0;
    let gradedAnswers;

    if (forcedZero) {
      gradedAnswers = questions.map((q) => ({
        questionId: q.id,
        selectedOptions: [],
        status: 'unattempted',
        isCorrect: false,
        marksAwarded: 0,
      }));
    } else {
      // Grade the answers normally
      gradedAnswers = questions.map((q) => {
        const submission = answers.find((a) => a.questionId === q.id) || {};
        const selected = Array.isArray(submission.selectedOptions) ? submission.selectedOptions : [];
        const status = submission.status || 'unattempted';

        const correct = JSON.stringify([...selected].sort()) === JSON.stringify([...q.correctOptions].sort());
        const marksAwarded = correct ? 1 : 0;
        marksObtained += marksAwarded;

        return {
          questionId: q.id,
          selectedOptions: selected,
          status,
          isCorrect: correct,
          marksAwarded,
        };
      });
    }

    const result = await TestResult.create({
      student: req.user._id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      answers: gradedAnswers,
      totalMarks: questions.length,
      marksObtained,
      timeTakenSeconds: timeTakenSeconds || 0,
      tabSwitchCount,
      fullscreenExitCount,
      copyPasteAttempts,
      forcedZero,
      forcedZeroReason,
    });

    res.json({
      message: 'Test submitted successfully',
      marksObtained: result.marksObtained,
      totalMarks: result.totalMarks,
      timeTakenSeconds: result.timeTakenSeconds,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(403).json({ message: 'Test already submitted.' });
    }
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ── Get own result ────────────────────────────────────────────────────────────
router.get('/result', requireAuth, async (req, res) => {
  try {
    const result = await TestResult.findOne({ student: req.user._id }).lean();
    if (!result) {
      return res.status(404).json({ message: 'No result found. Test not submitted yet.' });
    }

    // Attach question text and student-visible fields only — no correct answers or explanations
    const enriched = result.answers.map((a) => {
      const q = questions.find((q) => q.id === a.questionId);
      return {
        questionId: a.questionId,
        selectedOptions: a.selectedOptions,
        status: a.status,
        isCorrect: a.isCorrect,
        marksAwarded: a.marksAwarded,
        question: q?.question,
        options: q?.options,
        section: q?.section,
        type: q?.type,
      };
    });

    res.json({
      marksObtained: result.marksObtained,
      totalMarks: result.totalMarks,
      timeTakenSeconds: result.timeTakenSeconds,
      submittedAt: result.submittedAt,
      forcedZero: result.forcedZero || false,
      forcedZeroReason: result.forcedZeroReason || '',
      answers: enriched,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
