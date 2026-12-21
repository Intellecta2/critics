const router = require('express').Router();
const Content = require('../models/Content');

// Metadata only. Legacy stream URLs point at unrelated demo videos.
const correctedTrailers = require('../trailer-replacements.json');
function present(title) {
  const id = title.trailer_youtube_id;
  if (Object.hasOwn(correctedTrailers, id)) title.trailer_youtube_id = correctedTrailers[id];
  return title;
}

const fields = 'title year synopsis poster_url genre director cast duration certificate content_type critics_picks trending imdb_rating meta_score critics_score trailer_youtube_id';

router.get('/', async (req, res, next) => {
  try {
    const titles = await Content.find({}, fields).sort({ _id: 1 }).lean().maxTimeMS(5000);
    if (!titles.length) return res.status(503).json({ error: 'Empty catalog' });
    res.set('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600').json(titles.map(present));
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = req.params.id;
    const title = /^[0-9a-f]{24}$/i.test(id) && await Content.findById(id, fields).lean().maxTimeMS(5000);
    if (!title) return res.status(404).json({ error: 'Title not found' });
    res.json(present(title));
  } catch (err) { next(err); }
});

module.exports = router;
