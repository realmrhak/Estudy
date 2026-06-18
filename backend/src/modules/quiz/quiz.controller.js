const { z } = require('zod');
const { collection } = require('../../config/db');
const { ok, asyncHandler, HttpError } = require('../../utils/http');
const adaptive = require('./adaptive');

const startSchema = z.object({
  categoryId: z.string().min(1),
  length: z.number().int().min(5).max(30).default(10),
  mode: z.enum(['adaptive', 'fixed']).default('adaptive'),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  timePerQuestionSec: z.number().int().min(10).max(120).default(30),
});

const answerSchema = z.object({
  attemptId: z.string().min(1),
  questionId: z.string().min(1),
  selectedIndex: z.number().int().min(0).max(20),
  timeSpentSec: z.number().min(0).max(600),
  focusLossEvents: z.number().int().min(0).max(50).default(0),
});

const skipSchema = z.object({
  attemptId: z.string().min(1),
  questionId: z.string().min(1),
});

function publicQuestion(q) {
  if (!q) return null;
  const { correctIndex, ...rest } = q;
  return rest;
}

const start = asyncHandler(async (req, res) => {
  const { categoryId, length, mode, difficulty, timePerQuestionSec } = req.body;
  const cat = await collection('categories').findById(categoryId);
  if (!cat) throw new HttpError(404, 'Category not found');

  const init = await adaptive.buildInitialQueue({
    userId: req.user._id,
    categoryId,
    length,
    mode,
    fixedDifficulty: difficulty,
  });

  const firstQ = await adaptive.pickQuestion({ categoryId, level: init.startLevel });
  if (!firstQ) throw new HttpError(400, 'No questions available in this category');

  const attempt = await collection('quizAttempts').insert({
    userId: req.user._id,
    categoryId,
    categoryName: cat.name,
    mode,
    fixedDifficulty: difficulty || null,
    plannedLength: length,
    timePerQuestionSec,
    status: 'in_progress',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    currentLevel: init.startLevel,
    correctStreak: 0,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    skippedCount: 0,
    focusLossEvents: 0,
    askedQuestionIds: [firstQ._id],
    responses: [],
  });

  ok(
    res,
    {
      attempt: {
        _id: attempt._id,
        plannedLength: attempt.plannedLength,
        timePerQuestionSec: attempt.timePerQuestionSec,
        category: { _id: cat._id, name: cat.name, color: cat.color, icon: cat.icon },
        index: 0,
        score: 0,
      },
      question: publicQuestion(firstQ),
    },
    201
  );
});

const answer = asyncHandler(async (req, res) => {
  const { attemptId, questionId, selectedIndex, timeSpentSec, focusLossEvents } = req.body;
  const attempts = collection('quizAttempts');
  const attempt = await attempts.findById(attemptId);
  if (!attempt) throw new HttpError(404, 'Attempt not found');
  if (attempt.userId !== req.user._id) throw new HttpError(403, 'Not your attempt');
  if (attempt.status !== 'in_progress') throw new HttpError(400, 'Attempt already completed');

  const question = await collection('questions').findById(questionId);
  if (!question) throw new HttpError(404, 'Question not found');
  if (!attempt.askedQuestionIds.includes(questionId))
    throw new HttpError(400, 'Question is not part of this attempt');
  if ((attempt.responses || []).find((r) => r.questionId === questionId))
    throw new HttpError(400, 'Question already answered');

  const correct = selectedIndex === question.correctIndex;
  const earned = adaptive.scoreForQuestion({
    correct,
    difficulty: question.difficulty,
    timeSpentSec,
    timeLimitSec: attempt.timePerQuestionSec,
  });

  const newStreak = correct ? Math.max(0, attempt.correctStreak) + 1 : Math.min(0, attempt.correctStreak) - 1;
  const perf = await adaptive.recentPerformance(req.user._id, attempt.categoryId);
  const newLevel = adaptive.nextDifficulty(attempt.currentLevel, correct, newStreak, perf.accuracy);

  const response = {
    questionId,
    categoryId: question.categoryId,
    difficulty: question.difficulty,
    selectedIndex,
    correctIndex: question.correctIndex,
    correct,
    earned,
    timeSpentSec,
    focusLossEvents: focusLossEvents || 0,
    answeredAt: new Date().toISOString(),
  };

  const responses = [...(attempt.responses || []), response];
  const askedIds = [...attempt.askedQuestionIds];
  let nextQuestion = null;
  let status = attempt.status;
  let finishedAt = attempt.finishedAt;

  const answeredCount = responses.length;
  if (answeredCount < attempt.plannedLength) {
    nextQuestion = await adaptive.pickQuestion({
      categoryId: attempt.categoryId,
      level: newLevel,
      excludeIds: askedIds,
    });
    if (nextQuestion) askedIds.push(nextQuestion._id);
    else {
      status = 'completed';
      finishedAt = new Date().toISOString();
    }
  } else {
    status = 'completed';
    finishedAt = new Date().toISOString();
  }

  const updated = await attempts.updateById(attemptId, {
    responses,
    askedQuestionIds: askedIds,
    currentLevel: newLevel,
    correctStreak: newStreak,
    score: attempt.score + earned,
    correctCount: attempt.correctCount + (correct ? 1 : 0),
    wrongCount: attempt.wrongCount + (correct ? 0 : 1),
    focusLossEvents: attempt.focusLossEvents + (focusLossEvents || 0),
    status,
    finishedAt,
  });

  if (status === 'completed') await awardCompletion(req.user, updated);

  ok(res, {
    correct,
    earned,
    correctIndex: question.correctIndex,
    explanation: question.explanation || '',
    score: updated.score,
    index: answeredCount,
    completed: status === 'completed',
    nextQuestion: publicQuestion(nextQuestion),
    summary: status === 'completed' ? buildSummary(updated) : null,
  });
});

const skip = asyncHandler(async (req, res) => {
  const { attemptId, questionId } = req.body;
  const attempts = collection('quizAttempts');
  const attempt = await attempts.findById(attemptId);
  if (!attempt) throw new HttpError(404, 'Attempt not found');
  if (attempt.userId !== req.user._id) throw new HttpError(403, 'Not your attempt');
  if (attempt.status !== 'in_progress') throw new HttpError(400, 'Attempt already completed');
  const question = await collection('questions').findById(questionId);
  if (!question) throw new HttpError(404, 'Question not found');

  const response = {
    questionId,
    categoryId: question.categoryId,
    difficulty: question.difficulty,
    selectedIndex: -1,
    correctIndex: question.correctIndex,
    correct: false,
    skipped: true,
    earned: 0,
    timeSpentSec: 0,
    answeredAt: new Date().toISOString(),
  };

  const responses = [...(attempt.responses || []), response];
  const askedIds = [...attempt.askedQuestionIds];
  const newLevel = Math.max(0, attempt.currentLevel - 0.3);
  let nextQuestion = null;
  let status = attempt.status;
  let finishedAt = attempt.finishedAt;
  if (responses.length < attempt.plannedLength) {
    nextQuestion = await adaptive.pickQuestion({
      categoryId: attempt.categoryId,
      level: newLevel,
      excludeIds: askedIds,
    });
    if (nextQuestion) askedIds.push(nextQuestion._id);
    else {
      status = 'completed';
      finishedAt = new Date().toISOString();
    }
  } else {
    status = 'completed';
    finishedAt = new Date().toISOString();
  }

  const updated = await attempts.updateById(attemptId, {
    responses,
    askedQuestionIds: askedIds,
    currentLevel: newLevel,
    skippedCount: attempt.skippedCount + 1,
    correctStreak: 0,
    status,
    finishedAt,
  });

  if (status === 'completed') await awardCompletion(req.user, updated);

  ok(res, {
    skipped: true,
    score: updated.score,
    index: responses.length,
    completed: status === 'completed',
    nextQuestion: publicQuestion(nextQuestion),
    summary: status === 'completed' ? buildSummary(updated) : null,
  });
});

const finish = asyncHandler(async (req, res) => {
  const attempts = collection('quizAttempts');
  const attempt = await attempts.findById(req.params.id);
  if (!attempt) throw new HttpError(404, 'Attempt not found');
  if (attempt.userId !== req.user._id) throw new HttpError(403, 'Not your attempt');
  if (attempt.status === 'completed') {
    return ok(res, { summary: buildSummary(attempt) });
  }
  const updated = await attempts.updateById(attempt._id, {
    status: 'completed',
    finishedAt: new Date().toISOString(),
  });
  await awardCompletion(req.user, updated);
  ok(res, { summary: buildSummary(updated) });
});

const getAttempt = asyncHandler(async (req, res) => {
  const attempt = await collection('quizAttempts').findById(req.params.id);
  if (!attempt) throw new HttpError(404, 'Attempt not found');
  if (attempt.userId !== req.user._id && req.user.role !== 'admin')
    throw new HttpError(403, 'Not allowed');
  ok(res, { attempt, summary: buildSummary(attempt) });
});

const myHistory = asyncHandler(async (req, res) => {
  const allAttempts = await collection('quizAttempts')
    .find({ userId: req.user._id, status: 'completed' });
  const list = allAttempts
    .sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt))
    .slice(0, 25)
    .map((a) => ({
      _id: a._id,
      categoryName: a.categoryName,
      score: a.score,
      correctCount: a.correctCount,
      wrongCount: a.wrongCount,
      skippedCount: a.skippedCount,
      plannedLength: a.plannedLength,
      mode: a.mode,
      finishedAt: a.finishedAt,
    }));
  ok(res, { attempts: list });
});

function buildSummary(attempt) {
  const total = attempt.plannedLength || (attempt.responses || []).length || 1;
  const accuracy = attempt.correctCount / Math.max(1, attempt.correctCount + attempt.wrongCount);
  const totalTime = (attempt.responses || []).reduce((s, r) => s + (r.timeSpentSec || 0), 0);
  const byDiff = {};
  (attempt.responses || []).forEach((r) => {
    const d = r.difficulty || 'medium';
    if (!byDiff[d]) byDiff[d] = { total: 0, correct: 0 };
    byDiff[d].total += 1;
    if (r.correct) byDiff[d].correct += 1;
  });
  return {
    attemptId: attempt._id,
    score: attempt.score,
    correctCount: attempt.correctCount,
    wrongCount: attempt.wrongCount,
    skippedCount: attempt.skippedCount,
    total,
    accuracy: Number((accuracy * 100).toFixed(1)),
    totalTimeSec: totalTime,
    byDifficulty: byDiff,
    finalLevel: attempt.currentLevel,
    flagged: (attempt.focusLossEvents || 0) >= 3,
  };
}

async function awardCompletion(user, attempt) {
  const users = collection('users');
  const fresh = await users.findById(user._id);
  if (!fresh) return;
  const newPoints = (fresh.points || 0) + (attempt.score || 0);
  let newStreak = fresh.streak || 0;
  if ((attempt.correctCount || 0) >= 5) newStreak += 1;
  await users.updateById(user._id, { points: newPoints, streak: newStreak });
}

module.exports = {
  start,
  answer,
  skip,
  finish,
  getAttempt,
  myHistory,
  startSchema,
  answerSchema,
  skipSchema,
};
