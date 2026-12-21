// Usage: npm run verify -- https://critics-core.vercel.app [--media]
// Public GETs only. No database credentials or writes.
const assert = require('node:assert/strict');
const snapshot = require('../../my-app/src/data/catalog.json');
const shorts = require('../../my-app/src/data/films.json');
const features = require('../../my-app/src/data/features.json').map(title => ({
  ...title, poster_url:'https://i.ytimg.com/vi/' + title.youtube + '/hqdefault.jpg'
}));
const args = process.argv.slice(2);
const base = args.find(s => !s.startsWith('--')) || 'http://127.0.0.1:3001';
const request = (url, options) => fetch(url, { signal: AbortSignal.timeout(60000), ...options });

async function api(path) {
  const res = await request(new URL('/api/' + path, base));
  assert.equal(res.status, 200, path + ' returned ' + res.status);
  assert.match(res.headers.get('content-type'), /application\/json/);
  return res.json();
}

async function checkMedia(item) {
  const poster = await request(item.poster_url, {method:'HEAD'});
  assert.ok(poster.ok && poster.headers.get('content-type')?.startsWith('image/'), 'poster');
  if (item.film) {
    const res = await request(item.film.mp4, {headers:{ Range:'bytes=0-1023' }});
    await res.body?.cancel();
    assert.ok(res.status === 206 && res.headers.get('content-type')?.startsWith('video/'), 'MP4 byte range');
    if (item.film.hls) {
      const manifest = await request(item.film.hls);
      assert.ok(manifest.ok && (await manifest.text()).startsWith('#EXTM3U'), 'HLS');
    }
  } else {
    const url = new URL('https://www.youtube.com/oembed');
    url.searchParams.set('url','https://www.youtube.com/watch?v=' + (item.youtube || item.trailer_youtube_id));
    url.searchParams.set('format','json');
    const r = await request(url);
    assert.ok(r.ok, 'YouTube embed availability');
    const metadata = await r.json();
    assert.ok(metadata.title, 'YouTube title');
    if (item.publisher) assert.equal(metadata.author_name, item.publisher);
  }
}

async function verify() {
  assert.equal((await api('health')).database, 'connected');
  const rows = await api('content');
  assert.ok(Array.isArray(rows) && rows.length);
  const ids = new Set(rows.map(r => r._id));
  assert.equal(ids.size, rows.length);
  for (const row of rows) {
    assert.ok(!row.hls_stream_url && row.title && row.genre && row.year, 'Invalid public metadata');
  }
  const missing = snapshot.filter(t => !ids.has(t._id));
  assert.equal(missing.length, 0, missing.length + ' saved catalog IDs missing. Check database selection or refresh the snapshot.');
  assert.equal((await api('content/' + rows[0]._id)).title, rows[0].title);
  console.log('Database connected, %d titles, stable IDs and detail route verified.', rows.length);
  if (!args.includes('--media')) return;
  const items = [...snapshot, ...features, ...shorts];
  let failed = 0;
  for (let i=0; i<items.length; i+=4) {
    await Promise.all(items.slice(i,i+4).map(async item => {
      try { await checkMedia(item); }
      catch (err) { failed++; console.error(item.title, err.message); }
    }));
  }
  console.log('%d/%d snapshot media checks passed.',items.length - failed,items.length);
  if (failed) process.exitCode = 1;
}
verify().catch(err => {console.error(err.message); process.exitCode=1;});
