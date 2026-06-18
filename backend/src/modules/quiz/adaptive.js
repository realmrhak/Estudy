const { collection } = require('../../config/db');

const DIFF_LEVELS = ['easy', 'medium', 'hard'];

function clampDifficulty(level) {
  return Math.max(0, Math.min(DIFF_LEVELS.length - 1, level));
}

function difficultyFromLevel(level) {
  return DIFF_LEVELS[clampDifficulty(level)];
}

function levelFromDifficulty(diff) {
  const idx = DIFF_LEVELS.indexOf(diff);
  return idx === -1 ? 1 : idx;
}

async function recentPerformance(userId, categoryId, lookback = 25) {
  const allAttempts = await collection('quizAttempts')
    .find({ userId, status: 'completed' });
  const attempts = allAttempts
    .sort((a, b) => new Date(b.finishedAt) - new Date(a.finishedAt))
    .slice(0, 10);

  const all = [];
  for (const a of attempts) {
    for (const r of a.responses || []) {
      if (categoryId && r.categoryId !== categoryId) continue;
      all.push(r);
      if (all.length >= lookback) break;
    }
    if (all.length >= lookback) break;
  }
  if (all.length === 0) return { accuracy: 0.5, avgTime: 15, samples: 0 };
  const correct = all.filter((r) => r.correct).length;
  const accuracy = correct / all.length;
  const avgTime = all.reduce((sum, r) => sum + (r.timeSpentSec || 15), 0) / all.length;
  return { accuracy, avgTime, samples: all.length };
}

function nextDifficulty(currentLevel, lastCorrect, streak, accuracy) {
  let level = currentLevel;
  if (lastCorrect) {
    if (streak >= 2 || accuracy >= 0.8) level += 1;
    else level += 0.4;
  } else {
    if (streak <= -2 || accuracy <= 0.35) level -= 1;
    else level -= 0.5;
  }
  return clampDifficulty(level);
}

async function pickQuestion({ categoryId, level, excludeIds = [] }) {
  const targetDiff = difficultyFromLevel(Math.round(level));
  const all = await collection('questions').find({ categoryId, active: true });
  const pool = all.filter((q) => !excludeIds.includes(q._id));
  if (pool.length === 0) return null;

  const sameDiff = pool.filter((q) => q.difficulty === targetDiff);
  const candidates = sameDiff.length ? sameDiff : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

async function buildInitialQueue({ userId, categoryId, length = 10, mode = 'adaptive', fixedDifficulty }) {
  const perf = await recentPerformance(userId, categoryId);
  const startLevel =
    mode === 'fixed' && fixedDifficulty
      ? levelFromDifficulty(fixedDifficulty)
      : clampDifficulty(Math.round(perf.accuracy * 2));
  return { startLevel, performance: perf, length };
}

function scoreForQuestion({ correct, difficulty, timeSpentSec, timeLimitSec }) {
  if (!correct) return 0;
  const base = { easy: 50, medium: 100, hard: 150 }[difficulty] || 100;
  const speedRatio = Math.max(0, 1 - (timeSpentSec || 0) / Math.max(1, timeLimitSec));
  const speedBonus = Math.round(base * 0.4 * speedRatio);
  return base + speedBonus;
}

module.exports = {
  DIFF_LEVELS,
  difficultyFromLevel,
  levelFromDifficulty,
  nextDifficulty,
  pickQuestion,
  buildInitialQueue,
  scoreForQuestion,
  recentPerformance,
};
