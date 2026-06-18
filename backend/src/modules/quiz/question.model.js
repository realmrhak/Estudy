const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [String],
      required: true,
    },
    correctIndex: {
      type: Number,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: true,
    },
    explanation: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Cover the most common query: "active questions in category X by difficulty".
questionSchema.index({ categoryId: 1, active: 1, difficulty: 1 });
// Text search is used by the admin question search box.
questionSchema.index({ text: 'text' });

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
