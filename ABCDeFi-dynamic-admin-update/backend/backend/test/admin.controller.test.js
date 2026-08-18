const test = require('node:test');
const assert = require('node:assert/strict');

test('admin auth middleware rejects missing bearer token', () => {
  const auth = require('../middleware/authMiddleware');
  let status = 0;
  const req = { headers: {} };
  const res = { status(code) { status = code; return this; }, json() { return this; } };
  auth(req, res, () => { throw new Error('next must not be called'); });
  assert.equal(status, 401);
});
