import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function request(path, options) {
  return fetch(new URL(path, BASE_URL), options);
}

test('health endpoint reports an available storage mode', async () => {
  const response = await request('/api/health');
  assert.ok([200, 503].includes(response.status));
  const body = await response.json();
  assert.equal(typeof body.ok, 'boolean');
  assert.ok(['postgres', 'mongodb', 'local-file'].includes(body.storage));
});

test('run history endpoint returns a runs array', async () => {
  const response = await request('/api/runs');
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(Array.isArray(body.runs));
});

test('run endpoint rejects malformed JSON', async () => {
  const response = await request('/api/runs', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{invalid-json',
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /invalid json/i);
});

test('run endpoint rejects missing required candidate fields', async () => {
  const response = await request('/api/runs', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Test Candidate' }),
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /target role and stack are required/i);
});
