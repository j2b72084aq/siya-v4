import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReviewSystemPrompt, normalizeStage, turnState, cleanHistory, validSummary } from '../netlify/lib/prompts.mjs';

test('unknown stage falls back to middle school', () => {
  assert.equal(normalizeStage('x'), 'middle');
  assert.equal(normalizeStage('adult'), 'adult');
});

test('adult learners get at most one question, university two', () => {
  const one = [{ role: 'assistant', content: 'q' }, { role: 'user', content: 'a' }];
  assert.equal(turnState('adult', [], false).mustComplete, false);
  assert.equal(turnState('adult', one, false).mustComplete, true);
  assert.equal(turnState('university', one, false).mustComplete, false);
  assert.equal(turnState('university', [...one, ...one], false).mustComplete, true);
  assert.equal(turnState('primary', [...one, ...one], false).mustComplete, false);
  assert.equal(turnState('primary', [], true).mustComplete, true);
});

test('system prompt reflects stage style and length', () => {
  const p = buildReviewSystemPrompt('primary', turnState('primary', [], false));
  assert.match(p, /小学阶段/);
  assert.match(p, /避免使用“元认知”/);
  const a = buildReviewSystemPrompt('adult', turnState('adult', [], false));
  assert.match(a, /30—60 字/);
  assert.match(a, /快速复盘模式/);
  assert.doesNotMatch(buildReviewSystemPrompt('middle', turnState('middle', [], false)), /快速复盘模式/);
});

test('history is sanitized', () => {
  const h = cleanHistory([{ role: 'system', content: 'x' }, { role: 'user', content: 'hi' }, { role: 'assistant', content: '' }]);
  assert.deepEqual(h, [{ role: 'user', content: 'hi' }]);
});

test('summary validation requires evidence', () => {
  const s = { errors: ['a'], detail: 'd', evidence: 'e', action: 'a', actionDetail: 'b', reminder: 'r', correct: 'c' };
  assert.ok(validSummary(s));
  assert.ok(!validSummary({ ...s, evidence: '' }));
});
