// Fit an inverse-document-frequency vocabulary on this catalog. Build each
// viewer's taste vector from saved titles and the fraction of each film seen.
export function recommend(catalog, watchlist, history, limit = 8) {
  const saved = new Set(watchlist);
  const frequency = new Map();
  const profile = new Map();
  const entries = catalog.map(title => {
    const tokens = new Set([
      ...title.genre.split(',').map(s => 'genre/' + s.trim().toLowerCase()),
      ...[title.director, ...(title.cast || [])].filter(Boolean).map(s => 'person/' + s.toLowerCase()),
      ...(title.language ? ['language/' + title.language] : []),
    ]);
    for (const key of tokens) frequency.set(key, (frequency.get(key) || 0) + 1);
    return {title, tokens};
  });
  const weight = token => 1 + Math.log((catalog.length + 1) / (frequency.get(token) + 1));
  for (const {title, tokens} of entries) {
    const viewed = history[title._id];
    const fraction = viewed?.duration > 0 ? Math.min(1, viewed.seconds / viewed.duration) : 0;
    const interest = Number(saved.has(title._id)) + 2 * fraction;
    if (!interest) continue;
    for (const key of tokens) profile.set(key, (profile.get(key) || 0) + interest * weight(key) / Math.sqrt(tokens.size));
  }
  if (!profile.size) return [];
  return entries.filter(({title}) => title.film && !saved.has(title._id) && !history[title._id])
    .map(({title, tokens}) => {
      let dot = 0, norm = 0;
      for (const key of tokens) {
        dot += (profile.get(key) || 0) * weight(key);
        norm += weight(key) ** 2;
      }
      return {title, score: dot / Math.sqrt(norm)};
    })
    .filter(item => item.score > 0).sort((a,b) => b.score - a.score)
    .slice(0, limit).map(item => item.title);
}
