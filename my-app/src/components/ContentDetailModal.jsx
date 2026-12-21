import React from 'react';
import { Play, Plus, Bookmark, X, ExternalLink } from 'lucide-react';
import CriticsMeter from './CriticsMeter';
import Overlay from './Overlay';

export default function ContentDetailModal({content, onClose, isAddedToWatchlist, onToggleWatchlist, onPlay, progress}) {
  const Icon = isAddedToWatchlist ? Bookmark : Plus;
  const {film, title, trailer, genre, director, year, duration, synopsis} = content;
  const art = content.backdrop_url || content.poster_url;
  const resume = progress && !progress.finished;
  const details = [
    ['Type', content.content_type],
    ['Available here', film ? 'Full film' : trailer ? 'Trailer' : 'Details only'],
    ['Metascore', content.meta_score != null && content.meta_score + '/100'],
    ['Video', film?.youtube ? 'YouTube player' : film && (film.hls ? 'Adaptive · up to 4K' : 'HD 720p')],
    ['Language', content.language], ['Publisher', film?.publisher],
    ['Subtitles', film?.tracks.map(track => track.label).join(', ')],
  ];
  return (
    <Overlay label={title} className="modal-overlay" onClose={onClose}>
      <div className="modal">
        <div className={'modal__header' + (content.backdrop_url ? '' : ' modal__header--poster')}
          style={{backgroundImage: art ? 'url("' + art + '")' : 'none'}}>
          <div className="modal__header-gradient" />
          <button className="modal__close-btn" onClick={onClose} aria-label="Close"><X /></button>
          <div className="modal__title-area">
            <h1 className="modal__title">{title}</h1>
            <div className="modal__meta">
              <span>{year}</span><span>{duration}</span>
              {content.critics_picks && <span className="modal__badge">Critics’ Pick</span>}
            </div>
            <div className="modal__actions">
              {(film || trailer) && <button className="btn btn--primary" onClick={onPlay}>
                <Play size={19} fill="currentColor" /> {film ? (resume ? 'Resume' : 'Watch film') : 'Watch Trailer'}
              </button>}
              <button className={'btn btn--watchlist ' + (isAddedToWatchlist ? 'btn--watchlist-remove' : 'btn--watchlist-add')}
                onClick={onToggleWatchlist}>
                <Icon size={19} />{isAddedToWatchlist ? 'Remove from List' : 'Add to List'}
              </button>
            </div>
          </div>
        </div>
        <div className="modal__body">
          <section>
            <CriticsMeter score={content.critics_score} userScore={content.imdb_rating} />
            <p className="modal__synopsis">{synopsis}</p>
            <div className="modal__details">
              {director && <p><strong>{content.content_type === 'Series' ? 'Creator' : 'Director'}</strong> {director}</p>}
              {!!content.cast?.length && <p><strong>Cast</strong> {content.cast.join(', ')}</p>}
              <p><strong>Genre</strong> {genre}</p>
            </div>
            {!film && <p className="credit">Scores come from the Critics catalog. IMDb ratings and Metascores reflect the original import and may change.</p>}
            {film?.license && <p className="credit">© Blender Foundation · <a href={film.source} target="_blank" rel="noreferrer">{film.attribution}</a>
              {' · '}<a href={'https://creativecommons.org/licenses/by/' + film.license + '/'} target="_blank" rel="noreferrer">CC BY {film.license}</a></p>}
          </section>
          <aside className="tech-specs modal__tech-specs">
            <h3 className="tech-specs__title">Details</h3>
            <ul className="tech-specs__list">
              {details.filter(([,v]) => v).map(([k,v]) => <li key={k} className="tech-specs__item">
                <span>{k}</span><span className="tech-specs__value">{v}</span>
              </li>)}
            </ul>
            <a className="tech-specs__cta" href={film ? film.watch : 'https://www.justwatch.com/in/search?q=' + encodeURIComponent(title)}
              target="_blank" rel="noreferrer">{film?.youtube ? 'Watch on YouTube' : film ? 'Watch on Blender' : 'Where to watch in India'} <ExternalLink size={16}/></a>
          </aside>
        </div>
      </div>
    </Overlay>
  );
}
