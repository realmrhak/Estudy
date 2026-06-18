const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    difficulty: {
      type: String,
      required: true,
    },
    selectedIndex: {
      type: Number,
      required: true,
    },
    correctIndex: {
      type: Number,
      required: true,
    },
    correct: {
      type: Boolean,
      required: true,
    },
    earned: {
      type: Number,
      required: true,
    },
    timeSpentSec: {
      type: Number,
      required: true,
    },
    focusLossEvents: {
      type: Number,
      default: 0,
    },
    answeredAt: {
      type: Date,
      default: Date.now,
    },
    skipped: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    categoryName: {
      type: String,
      required: true,
    },
    mode: {
      type: String,
      enum: ['adaptive', 'fixed'],
      default: 'adaptive',
    },
    fixedDifficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard', null],
      default: null,
    },
    plannedLength: {
      type: Number,
      required: true,
    },
    timePerQuestionSec: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    finishedAt: {
      type: Date,
      default: null,
    },
    currentLevel: {
      type: Number,
      default: 0,
    },
    correctStreak: {
      type: Number,
      default: 0,
    },
    score: {
      type: Number,
      default: 0,
    },
    correctCount: {
      type: Number,
      default: 0,
    },
    wrongCount: {
      type: Number,
      default: 0,
    },
    skippedCount: {
      type: Number,
      default: 0,
    },
    focusLossEvents: {
      type: Number,
      default: 0,
    },
    askedQuestionIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
      },
    ],
    responses: [responseSchema],
  },
  {
    timestamps: true,
  }
);

// Cover the hot reads: user's history, leaderboard aggregation.
quizAttemptSchema.index({ userId: 1, status: 1, finishedAt: -1 });
quizAttemptSchema.index({ categoryId: 1, status: 1 });
quizAttemptSchema.index({ status: 1, finishedAt: -1 });

const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);

module.exports = QuizAttempt;
