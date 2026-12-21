import React from 'react';
import { Play, Info, Clapperboard } from 'lucide-react';
import CriticsMeter from '../components/CriticsMeter';
import { recommend } from '../recommendations';
import ContentRow from '../components/ContentRow';

export default function HomePage({allContent, history, ...actions}) {
  const picks = allContent.filter(t => t.critics_picks);
  const featured = picks.find(t => t.trending && t.backdrop_url) || picks[0] || allContent[0];
  const films = allContent.filter(t => t.film);
  const unfinished = films.filter(t => history[t._id] && !history[t._id].finished)
    .sort((a,b) => history[b._id].updated - history[a._id].updated);
  const rows = [
    ['Continue Watching', unfinished],
    ['Picked for You', recommend(allContent, actions.watchlist, history)],
    ['Watch Now · Feature Films', films.filter(t => t.content_type === 'Movie')],
    ['Watch Now · Short Films', films.filter(t => t.content_type === 'Short')],
    ["Critics' Picks", picks],
    ['Popular Picks', allContent.filter(t => t.trending)],
    ['Series', allContent.filter(t => t.content_type === 'Series')],
    ...['Action', 'Sci-Fi', 'Drama', 'Comedy', 'Thriller', 'Animation'].map(genre => [
      genre + ' Movies', allContent.filter(t => t.content_type === 'Movie' && t.genre.includes(genre)),
    ]),
  ];
  return (
    <main className="home-page">
      <div className="hero">
        <img className="hero__art" src={featured.backdrop_url || featured.poster_url}
          onError={e => {if (e.currentTarget.src !== featured.poster_url) e.currentTarget.src = featured.poster_url;}}
          alt="" fetchpriority="high" />
        <div className="hero__gradient" />
        <div className="hero__content">
          <div className="hero__eyebrow"><Clapperboard className="hero__icon" /> Critics’ Pick</div>
          <h1 className="hero__title">{featured.title}</h1>
          <p className="hero__metadata">{[featured.year, featured.duration, featured.genre].join('  ·  ')}</p>
          <p className="hero__synopsis">{featured.synopsis}</p>
          <CriticsMeter score={featured.critics_score} userScore={featured.imdb_rating} />
          <div className="hero__actions">
            {(featured.film || featured.trailer) && <button className="btn btn--primary" onClick={() => actions.onPlayDirect(featured)}>
              <Play size={20} fill="currentColor" /> {featured.film ? 'Play Now' : 'Watch Trailer'}
            </button>}
            <button className="btn btn--secondary" onClick={() => actions.onCardClick(featured._id)}>
              <Info size={20} /> More Info
            </button>
          </div>
        </div>
      </div>
      <div className="home-page__rows">
        {rows.map(([title,items]) => <ContentRow key={title} title={title} content={items} {...actions} history={history} />)}
      </div>
      <footer className="credits">Short films and artwork © Blender Foundation · <a href="https://studio.blender.org/films/" target="_blank" rel="noreferrer">Blender Studio</a>. Film credits and licenses are in More Info.</footer>
    </main>
  );
}
