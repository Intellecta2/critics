import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './config/firebase';
import { catalog } from './catalog';
import useLibrary from './useLibrary';
import Header from './components/Header';
import FooterNav from './components/FooterNav';
import ContentDetailModal from './components/ContentDetailModal';
import VideoPlayer from './components/VideoPlayer';
import HomePage from './pages/HomePage';
import MyListPage from './pages/MyListPage';
import SearchPage from './pages/SearchPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';

const pages = ['home', 'watch', 'mylist', 'search', 'profile', 'login'];
const readRoute = () => {
  const [page, id, action] = location.hash.slice(1).split('/');
  return { page: pages.includes(page) ? page : 'home', id, play: action === 'play' };
};

function useCatalog() {
  const [allContent, setContent] = useState(() => catalog());
  const [offline, setOffline] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort('timeout'), 65000);
    let current = true;
    const retry = () => setAttempt(n => n + 1);
    const endpoint = import.meta.env.DEV && import.meta.env.VITE_API_URL || '/api/content';
    fetch(endpoint, {signal: controller.signal})
      .then(response => {
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('Catalog unavailable');
        }
        return response.json();
      })
      .then(catalog)
      .then(data => { if (current) { setContent(data); setOffline(false); } })
      .catch(() => { if (current) setOffline(true); })
      .finally(() => clearTimeout(timeout));
    window.addEventListener('online', retry);
    return () => {
      current = false;
      controller.abort();
      clearTimeout(timeout);
      window.removeEventListener('online', retry);
    };
  }, [attempt]);
  return {allContent, offline, retry: () => {setOffline(false); setAttempt(n => n + 1);}};
}

function Library({user, allContent, offline, retry}) {
  const [route, setRoute] = useState(readRoute);
  const {page, id, play} = route;
  const lib = useLibrary(user?.uid);
  const content = allContent.find(t => t._id === id);
  const name = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Guest';
  const setPage = next => { location.hash = next; };
  const close = () => {
    if (window.history.state?.criticsOverlay) window.history.back();
    else { window.history.replaceState(null, '', '#' + page); setRoute(readRoute()); }
  };
  const open = (key, watch = false) => {
    window.history.pushState({criticsOverlay:true}, '', '#' + page + '/' + key + (watch ? '/play' : ''));
    setRoute(readRoute());
  };

  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);
  useEffect(() => {
    window.scrollTo({top:0, behavior:'instant'});
    if (page === 'login' && user) {
      window.history.replaceState(null, '', '#home');
      setRoute(readRoute());
    }
  }, [page, user]);
  useEffect(() => {
    document.title = content ? content.title + ' · Critics' : 'Critics — Movies, Series & Short Films';
  }, [content]);

  if (page === 'login' && !user) return <LoginPage onBack={() => setPage('home')} />;
  const shared = {
    allContent, history:lib.history, watchlist:lib.watchlist, onToggleWatchlist:lib.toggle,
    onCardClick:key => open(key), onPlayDirect:title => open(title._id, true),
  };
  const stats = Object.values(lib.history);
  const signOutUser = async () => {
    await signOut(auth);
    setPage('home');
  };
  return (
    <div className="app-container">
      <Header page={page} setPage={setPage} name={name} signedIn={!!user} />
      {offline && <p className="status" role="status">Showing the saved catalog. <button onClick={retry}>Retry live catalog</button></p>}
      {lib.sync === 'error' && <p className="status" role="alert">My List is unable to sync. <button onClick={lib.retrySync}>Try again</button></p>}
      {lib.notice && <p className="status" role="alert">{lib.notice} <button onClick={lib.dismiss}>Dismiss</button></p>}
      {id && !content && <p className="status">This title is unavailable. <button onClick={close}>Go back</button></p>}
      {page === 'mylist' ? <MyListPage {...shared} setPage={setPage} sync={lib.sync} /> :
        (page === 'search' || page === 'watch') ? <SearchPage key={page} {...shared} watchOnly={page === 'watch'} /> :
        page === 'profile' ? <ProfilePage name={name} user={user} setPage={setPage} onSignOut={signOutUser}
          count={lib.watchlist.length} stats={stats} clearHistory={lib.clearHistory} /> :
        <HomePage {...shared} />}
      <FooterNav page={page} setPage={setPage} />
      {content && (play && (content.film || content.trailer)
        ? <VideoPlayer key={content._id} content={content} onClose={close}
            progress={lib.history[id]} savePosition={lib.savePosition} />
        : <ContentDetailModal content={content} onClose={close}
            isAddedToWatchlist={lib.watchlist.includes(id)} onToggleWatchlist={() => lib.toggle(id)}
            onPlay={() => open(id, true)} progress={lib.history[id]} />)}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const data = useCatalog();
  useEffect(() => onAuthStateChanged(auth, setUser, () => setUser(null)), []);
  return <Library key={user?.uid || 'guest'} user={user} {...data} />;
}
