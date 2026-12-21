import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalog, search} from '../src/catalog.js';

const titles = catalog();
test('verified titles and films with no placeholder streams', () => {
  assert.equal(titles.filter(t=>t.trailer).length,60);
  assert.equal(titles.filter(t=>t.film).length,12);
  assert.equal(new Set(titles.map(t=>t._id)).size,titles.length);
  for (const title of titles) {
    assert.ok(title.poster_url);
    assert.ok(title.trailer || title.film);
    if (title.film?.youtube) assert.match(title.film.youtube, /^[\w-]{11}$/);
    else if (title.film) assert.equal(new URL(title.film.mp4).hostname, 'video.blender.org');
    assert.ok(!title.hls_stream_url);
  }
});
test('discards demo data and rejects invalid responses', () => {
  for (const data of [[], '<html>', {}, [{title:'Dummy'}]]) assert.throws(()=>catalog(data));
  const row = catalog([{...titles[0],film:{mp4:'https://invalid'},hls_stream_url:'demo'}])[0];
  assert.ok(!row.film && !row.hls_stream_url);
});
test('filters combine type, score, release year, cast and director', () => {
  assert.ok(search(titles,'Timothee',{year:2024}).some(t => t.title==='Dune: Part Two'));
  assert.ok(search(titles,'Christopher Nolan',{score:90}).every(t => t.critics_score >= 90));
  assert.equal(search(titles,'',{type:'Short'}).length,7);
  assert.equal(search(titles,'',{type:'Series'}).length,5);
  assert.equal(search(titles,'Andy Goralczyk',{type:'Short'})[0].title,'Spring');
});

import {recommend} from '../src/recommendations.js';
test('recommendations respond to interests and exclude saved or watched films', () => {
  assert.deepEqual(recommend(titles, [], {}), []);
  assert.equal(recommend(titles, ['dosti'], {})[0]._id, 'aarti');
  const fromHistory = recommend(titles, [], {'life-in-a-day':{seconds:1500,duration:5400}});
  assert.equal(fromHistory[0]._id,'life-in-a-day-2020');
  assert.ok(fromHistory.every(t => t.film && t._id !== 'life-in-a-day'));
  assert.equal(search(titles,'',{full:true,genre:'Musical'})[0]._id,'dosti');
});
