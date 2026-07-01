const test = require('node:test');
const assert = require('node:assert/strict');
const { mongoSanitize, escapeRegex } = require('../src/utils/sanitize');

test('mongoSanitize strips top-level $ operator keys from req.query', () => {
  const req = { body: {}, query: { role: { $ne: null } }, params: {} };
  mongoSanitize()(req, {}, () => {});
  assert.deepEqual(req.query, { role: {} });
});

test('mongoSanitize strips nested $ operator keys recursively', () => {
  const req = { body: { filter: { $or: [{ a: 1 }], nested: { $where: 'x', safe: 'y' } } }, query: {}, params: {} };
  mongoSanitize()(req, {}, () => {});
  assert.deepEqual(req.body, { filter: { nested: { safe: 'y' } } });
});

test('mongoSanitize strips dotted keys (path injection)', () => {
  const req = { body: { 'user.role': 'admin', name: 'ok' }, query: {}, params: {} };
  mongoSanitize()(req, {}, () => {});
  assert.deepEqual(req.body, { name: 'ok' });
});

test('mongoSanitize leaves arrays and plain values untouched', () => {
  const req = { body: { tags: ['a', 'b'], count: 3 }, query: {}, params: {} };
  mongoSanitize()(req, {}, () => {});
  assert.deepEqual(req.body, { tags: ['a', 'b'], count: 3 });
});

test('mongoSanitize calls next()', () => {
  const req = { body: {}, query: {}, params: {} };
  let called = false;
  mongoSanitize()(req, {}, () => { called = true; });
  assert.equal(called, true);
});

test('escapeRegex escapes regex metacharacters', () => {
  assert.equal(escapeRegex('a.b*c'), 'a\\.b\\*c');
  assert.equal(escapeRegex('(a+)+$'), '\\(a\\+\\)\\+\\$');
});

test('escapeRegex leaves plain text untouched', () => {
  assert.equal(escapeRegex('Acme Corp'), 'Acme Corp');
});
