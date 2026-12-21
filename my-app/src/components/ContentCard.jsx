import React, { useState } from 'react';
import { Play, Star, Bookmark, Plus } from 'lucide-react';
import { getScoreColorClass } from './CriticsMeter';

export default function ContentCard({content, onClick, isAdded, onToggleWatchlist, onPlayDirect, progress}) {
  const [failed, setFailed] = useState(false);
  const {title, _id, film, trailer, critics_score: score, poster_url: poster} = content;
  const resume = progress && !progress.finished;
  const play = film ? (resume ? 'Resume' : 'Play') : 'Trailer';
  return (
    <div className={'content-card' + (film ? ' content-card--film' : '')}>
      <button className="card-detail" aria-label={'View details for ' + title} onClick={() => onClick(_id)}>
        {poster && !failed ? <img className="content-card__poster" src={poster} alt="" loading="lazy" onError={() => setFailed(true)}/> :
          <span className="content-card__poster missing-art">{title}</span>}
        {isAdded && <Bookmark className="content-card__bookmark" />}
        {film && <span className="film-label">{title}<small>{content.duration} · Full film</small></span>}
        {resume && <progress value={progress.seconds} max={progress.duration} aria-label="Watched"/>}
      </button>
      <div className="content-card__overlay">
        <div className="content-card__info">
          <h3 className="content-card__title">{title}</h3>
          <div className="content-card__meta">
            {Number.isFinite(score) ? <span className={'content-card__score ' + getScoreColorClass(score)}>
              <Star size={16} fill="currentColor" />{score}%
            </span> : <span>{content.duration}</span>}
            <span className="content-card__year">{content.year}</span>
          </div>
          <div className="content-card__actions">
            {(film || trailer) && <button className="content-card__play-btn" onClick={() => onPlayDirect(content)}
              aria-label={play + ' ' + title}><Play size={15} fill="currentColor" />{play}</button>}
            <button className={'content-card__watchlist-btn ' + (isAdded ? 'content-card__watchlist-btn--added' : '')}
              onClick={() => onToggleWatchlist(_id)} aria-label={(isAdded ? 'Remove from My List ' : 'Add to My List ') + title}>
              {isAdded ? <Bookmark size={17} fill="currentColor"/> : <Plus size={17}/>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
