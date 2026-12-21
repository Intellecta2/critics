import React from 'react';
import { Bookmark } from 'lucide-react';
import ContentCard from '../components/ContentCard';

const MyListPage = ({ onCardClick, watchlist, allContent, sync, setPage, onToggleWatchlist, onPlayDirect, history }) => {
  // Map watchlist IDs to full content objects
  const watchlistContent = watchlist
    .map((id) => allContent.find((c) => c._id === id))
    .filter(Boolean);

  return (
    <main className="page-container">
      <h1 className="page-title">My Watch List</h1>
      <p className="page-subtitle">{sync === 'guest' ? 'Saved on this device.' : sync === 'synced' ? 'Synced with your account.' : 'Waiting for sync.'}</p>

      {watchlistContent.length === 0 ? (
        <div className="empty-state">
          <Bookmark className="empty-state__icon" />
          <p className="empty-state__title">Your Watch List is empty.</p>
          <p className="empty-state__subtitle">
            Save a title to watch later.
          </p>
          <button className="guest-link" onClick={() => setPage('search')}>Browse titles</button>
        </div>
      ) : (
        <div className="content-grid">
          {watchlistContent.map((item) => (
            <ContentCard
              key={item._id}
              content={item}
              progress={history[item._id]}
              onClick={onCardClick}
              isAdded={true}
              onToggleWatchlist={onToggleWatchlist}
              onPlayDirect={onPlayDirect}
            />
          ))}
        </div>
      )}
    </main>
  );
};

export default MyListPage;
