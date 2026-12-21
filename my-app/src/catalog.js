import snapshot from './data/catalog.json' with {type: 'json'};
import films from './data/films.json' with {type: 'json'};

import features from './data/features.json' with {type: 'json'};

const featureFilms = features.map(({youtube, publisher, ...title}) => ({
  ...title, content_type: 'Movie', duration: 'Feature film',
  poster_url: 'https://i.ytimg.com/vi/' + youtube + '/hqdefault.jpg',
  film: {youtube, publisher, watch: 'https://www.youtube.com/watch?v=' + youtube, tracks: []},
}));

export function catalog(rows = snapshot) {
  if (!Array.isArray(rows) || !rows.length) throw new Error('Empty catalog');
  const seen = new Set();
  const titles = rows.map(t => {
    if (!t || !/^[a-f0-9]{24}$/i.test(t._id) || seen.has(t._id) ||
        typeof t.title !== 'string' || !t.title.trim() || !t.genre || !t.year) {
      throw new Error('Invalid catalog');
    }
    seen.add(t._id);
    const poster = t.poster_url?.replace('._V1.jpg', '._V1_QL80_UX480_.jpg');
    return {
      _id: t._id, title: t.title, year: t.year, genre: t.genre, director: t.director,
      cast: Array.isArray(t.cast) ? t.cast : [], duration: t.duration, synopsis: t.synopsis,
      imdb_rating: t.imdb_rating, meta_score: t.meta_score, critics_score: t.critics_score,
      critics_picks: t.critics_picks, trending: t.trending, content_type: t.content_type,
      poster_url: /^https:\/\/(m\.media-amazon\.com|image\.tmdb\.org)\//.test(poster) ? poster : null,
      backdrop_url: t.title === 'The Shawshank Redemption' && t.year === 1994
        ? 'https://image.tmdb.org/t/p/w1280/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg' : null,
      trailer: /^[\w-]{11}$/.test(t.trailer_youtube_id) ? t.trailer_youtube_id : null,
    };
  });
  // Only the reviewed film manifest may supply playable streams.
  return [...titles, ...featureFilms, ...films];
}

export function search(titles, query, filters) {
  const clean = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, '');
  const term = clean(query);
  return titles.filter(t =>
    [t.title, t.genre, t.year, t.director, ...(t.cast || [])].some(s => clean(String(s || '')).includes(term)) &&
    (!filters.score || t.critics_score >= filters.score) &&
    (!filters.full || !!t.film) &&
    (!filters.genre || t.genre.split(',').some(value => value.trim() === filters.genre)) &&
    (!filters.type || t.content_type === filters.type) &&
    (!filters.year || t.year >= filters.year)
  );
}
