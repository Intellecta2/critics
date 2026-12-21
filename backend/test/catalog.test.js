const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');
const Content = require('../models/Content');
const server = app.listen(0, '127.0.0.1');
after(() => server.close());
const request = (path, options) => fetch('http://127.0.0.1:' + server.address().port + '/api/' + path, options);

test('unavailable Atlas fails quickly and preserves the CORS origin', async () => {
  const origin = 'https://critics-core.vercel.app';
  const r = await request('content', { headers: { Origin: origin } });
  assert.equal(r.status, 503);
  assert.equal(r.headers.get('access-control-allow-origin'), origin);
  assert.equal((await request('health')).status, 503);
});
test('catalog writes are disabled', async () => {
  assert.equal((await request('content', { method: 'POST' })).status, 405);
});
test('healthy catalog, corrected trailer and invalid detail IDs', async t => {
  t.mock.method(app.locals, 'ready', () => true);
  const [oldId, newId] = Object.entries(require('../trailer-replacements.json'))[0];
  const row = { _id: '1'.repeat(24), title: 'Film', trailer_youtube_id: oldId };
  t.mock.method(Content, 'find', (_, fields) => {
    assert.doesNotMatch(fields, /hls_stream_url/);
    return {sort(){return this},lean(){return this},maxTimeMS:async()=>[row]};
  });
  assert.equal((await request('health')).status, 200);
  assert.equal((await request('content/bad')).status, 404);
  const r = await request('content', {headers:{Origin:'https://example.com'}});
  assert.equal(r.headers.get('access-control-allow-origin'), null);
  assert.equal((await r.json())[0].trailer_youtube_id, newId);
});
