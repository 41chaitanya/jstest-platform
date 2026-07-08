const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: Number, required: true },
    selectedOptions: { type: [Number], default: [] }, // indices of selected options
    status: {
      type: String,
      enum: ['unattempted', 'attempted', 'skipped', 'marked', 'submitted'],
      default: 'unattempted',
    },
    isCorrect: { type: Boolean, default: false },
    marksAwarded: { type: Number, default: 0 },
  },
  { _id: false }
);

const testResultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String },
    studentEmail: { type: String },
    answers: [answerSchema],
    totalMarks: { type: Number, default: 25 },  // 1 mark each question
    marksObtained: { type: Number, default: 0 },
    timeTakenSeconds: { type: Number, default: 0 }, // seconds spent
    timeLimitSeconds: { type: Number, default: 3600 }, // 60 min default
    submittedAt: { type: Date, default: Date.now },
    // Anti-cheat flags
    tabSwitchCount: { type: Number, default: 0 },
    fullscreenExitCount: { type: Number, default: 0 },
    copyPasteAttempts: { type: Number, default: 0 },
    forcedZero: { type: Boolean, default: false },
    forcedZeroReason: { type: String, default: '' },
  },
  { timestamps: true }
);

// Prevent multiple attempts: one result per student
testResultSchema.index({ student: 1 }, { unique: true });

module.exports = mongoose.model('TestResult', testResultSchema);
