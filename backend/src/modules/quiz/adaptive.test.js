const assert = require('assert');
const adaptive = require('./adaptive');

function suite(name, fn) {
  console.log(`\n--- ${name} ---`);
  fn();
}

function test(name, fn) {
  try {
    fn();
    console.log(`  ok    ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    process.exitCode = 1;
  }
}

suite('difficultyFromLevel', () => {
  test('clamps below zero', () => {
    assert.strictEqual(adaptive.difficultyFromLevel(-2), 'easy');
  });
  test('clamps above max', () => {
    assert.strictEqual(adaptive.difficultyFromLevel(99), 'hard');
  });
  test('maps integers to labels', () => {
    assert.strictEqual(adaptive.difficultyFromLevel(0), 'easy');
    assert.strictEqual(adaptive.difficultyFromLevel(1), 'medium');
    assert.strictEqual(adaptive.difficultyFromLevel(2), 'hard');
  });
});

suite('levelFromDifficulty', () => {
  test('maps labels to indices', () => {
    assert.strictEqual(adaptive.levelFromDifficulty('easy'), 0);
    assert.strictEqual(adaptive.levelFromDifficulty('medium'), 1);
    assert.strictEqual(adaptive.levelFromDifficulty('hard'), 2);
  });
  test('falls back to medium for unknowns', () => {
    assert.strictEqual(adaptive.levelFromDifficulty('xx'), 1);
  });
});

suite('nextDifficulty (adaptive engine core)', () => {
  test('correct + streak >= 2 raises level by 1', () => {
    const next = adaptive.nextDifficulty(0, true, 2, 0.7);
    assert.strictEqual(next, 1);
  });
  test('correct + low streak raises gently', () => {
    const next = adaptive.nextDifficulty(1, true, 1, 0.6);
    assert.ok(next > 1 && next < 2, `expected between 1 and 2, got ${next}`);
  });
  test('wrong + losing streak drops level by 1', () => {
    const next = adaptive.nextDifficulty(2, false, -2, 0.4);
    assert.strictEqual(next, 1);
  });
  test('wrong + low accuracy drops sharply', () => {
    const next = adaptive.nextDifficulty(2, false, -3, 0.2);
    assert.strictEqual(next, 1);
  });
  test('never goes below 0 or above 2', () => {
    assert.strictEqual(adaptive.nextDifficulty(0, false, -5, 0.1), 0);
    assert.strictEqual(adaptive.nextDifficulty(2, true, 5, 0.95), 2);
  });
});

suite('scoreForQuestion (scoring engine)', () => {
  test('zero points for wrong answers', () => {
    assert.strictEqual(
      adaptive.scoreForQuestion({ correct: false, difficulty: 'hard', timeSpentSec: 5, timeLimitSec: 30 }),
      0
    );
  });
  test('hard correct earns more than easy correct', () => {
    const easy = adaptive.scoreForQuestion({ correct: true, difficulty: 'easy', timeSpentSec: 10, timeLimitSec: 30 });
    const hard = adaptive.scoreForQuestion({ correct: true, difficulty: 'hard', timeSpentSec: 10, timeLimitSec: 30 });
    assert.ok(hard > easy, `expected hard > easy, got ${hard} vs ${easy}`);
  });
  test('faster answers earn speed bonus', () => {
    const fast = adaptive.scoreForQuestion({ correct: true, difficulty: 'medium', timeSpentSec: 2, timeLimitSec: 30 });
    const slow = adaptive.scoreForQuestion({ correct: true, difficulty: 'medium', timeSpentSec: 28, timeLimitSec: 30 });
    assert.ok(fast > slow, `expected fast > slow, got ${fast} vs ${slow}`);
  });
});

if (process.exitCode) {
  console.log('\nSome tests FAILED.');
  process.exit(process.exitCode);
} else {
  console.log('\nAll adaptive engine tests passed.');
}
