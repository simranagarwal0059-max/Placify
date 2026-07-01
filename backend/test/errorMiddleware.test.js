const test = require('node:test');
const assert = require('node:assert/strict');
const { errorHandler } = require('../src/middleware/error.middleware');

const mockRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (payload) => { res.body = payload; return res; };
  return res;
};

test('errorHandler maps Mongoose CastError to 400', () => {
  const res = mockRes();
  const err = { name: 'CastError', message: 'Cast to ObjectId failed' };
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test('errorHandler maps duplicate-key errors to 409', () => {
  const res = mockRes();
  const err = { code: 11000, message: 'duplicate key' };
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 409);
});

test('errorHandler maps ValidationError to 400 with a joined message', () => {
  const res = mockRes();
  const err = {
    name: 'ValidationError',
    errors: { email: { message: 'Invalid email address' }, name: { message: 'Name is required' } },
  };
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /Invalid email address/);
  assert.match(res.body.message, /Name is required/);
});

test('errorHandler maps oversized-upload MulterError to 400', () => {
  const res = mockRes();
  const err = { name: 'MulterError', code: 'LIMIT_FILE_SIZE', message: 'File too large' };
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /5MB/);
});

test('errorHandler defaults unrecognized errors to 500 and never leaks the raw message in production', () => {
  const originalEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const res = mockRes();
    const err = { message: 'a database connection string leaked here' };
    errorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 500);
    assert.equal(res.body.message, 'Server error');
    assert.equal(res.body.stack, undefined);
  } finally {
    process.env.NODE_ENV = originalEnv;
  }
});

test('errorHandler respects an explicit err.statusCode (e.g. multer fileFilter rejection)', () => {
  const res = mockRes();
  const err = { statusCode: 400, message: 'Unsupported file type' };
  errorHandler(err, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, 'Unsupported file type');
});
