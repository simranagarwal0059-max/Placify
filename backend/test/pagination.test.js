const test = require('node:test');
const assert = require('node:assert/strict');
const { getPagination, buildPaginationMeta } = require('../src/utils/pagination');

test('getPagination defaults to page 1 with the default limit', () => {
  assert.deepEqual(getPagination({}), { page: 1, limit: 20, skip: 0 });
});

test('getPagination computes skip from page and limit', () => {
  assert.deepEqual(getPagination({ page: '3', limit: '10' }), { page: 3, limit: 10, skip: 20 });
});

test('getPagination clamps limit to the configured maximum', () => {
  const { limit } = getPagination({ limit: '99999' });
  assert.equal(limit, 100);
});

test('getPagination clamps a negative page to 1', () => {
  const { page } = getPagination({ page: '-5' });
  assert.equal(page, 1);
});

test('getPagination treats limit=0 as unspecified and falls back to the default', () => {
  const { limit } = getPagination({ limit: '0' });
  assert.equal(limit, 20);
});

test('getPagination ignores garbage input and falls back to defaults', () => {
  const { page, limit } = getPagination({ page: 'abc', limit: 'xyz' });
  assert.equal(page, 1);
  assert.equal(limit, 20);
});

test('buildPaginationMeta computes total pages, rounding up', () => {
  assert.deepEqual(buildPaginationMeta(1, 20, 45), { page: 1, limit: 20, total: 45, pages: 3 });
});

test('buildPaginationMeta returns at least 1 page when total is 0', () => {
  assert.equal(buildPaginationMeta(1, 20, 0).pages, 1);
});
