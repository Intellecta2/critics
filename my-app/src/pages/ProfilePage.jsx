import React, {useState} from 'react';
import { Clapperboard, Bookmark, Play, ChevronRight } from 'lucide-react';

export default function ProfilePage({name, user, onSignOut, setPage, count, stats, clearHistory}) {
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState(false);
  const finished = stats.filter(item => item.finished).length;
  const userStats = [
    {label:'Films finished', value:finished, icon:Clapperboard},
    {label:'In progress', value:stats.length - finished, icon:Play},
    {label:'Items on My List', value:count, icon:Bookmark},
  ];
  return (
    <main className="page-container">
      <h1 className="page-title">My Profile</h1>
      <p className="page-subtitle">{user ? name : 'Guest · My List is saved in this browser.'}</p>
      <div className="profile-card">
        <h2 className="profile-card__title">Viewing Summary</h2>
        <div className="profile-stats">
          {userStats.map(stat => (
            <div key={stat.label} className="profile-stat">
              <stat.icon className="profile-stat__icon" />
              <p className="profile-stat__value">{stat.value}</p>
              <p className="profile-stat__label">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="profile-card">
        <h2 className="profile-card__title">Your library</h2>
        <div className="settings-list">
          <button className="settings-item" onClick={() => setPage('mylist')}>My List <ChevronRight/></button>
          {!!stats.length && <button className="settings-item" onClick={() => {
            if (confirm) clearHistory();
            setConfirm(!confirm);
          }}>{confirm ? 'Confirm clearing playback history on this device' : 'Clear playback history on this device'} <ChevronRight/></button>}
          {confirm && <button className="guest-link" onClick={() => setConfirm(false)}>Cancel</button>}
        </div>
        <p className="credit">Playback progress stays on this device. Guest and signed-in lists are kept separate.</p>
      </div>
      {error && <p role="alert">Could not sign out. Please try again.</p>}
      {user ? <button className="btn btn--danger" onClick={() => onSignOut().catch(() => setError(true))}>Sign Out</button> :
        <button className="btn btn--primary" onClick={() => setPage('login')}>Sign In or Sign Up</button>}
    </main>
  );
}
