import { useEffect, useState } from 'react';
import { arrayRemove, arrayUnion, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from './config/firebase';

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(fallback)) return Array.isArray(value) ? value.filter(id => typeof id === 'string') : fallback;
    return Object.fromEntries(Object.entries(value || {}).filter(([,item]) =>
      Number.isFinite(item?.seconds) && Number.isFinite(item?.duration)));
  }
  catch { return fallback; }
}

// App remounts this hook when the active account changes.
export default function useLibrary(uid) {
  const key = 'critics.' + (uid || 'guest');
  const [watchlist, setList] = useState(() => read(key + '.list', []));
  const [history, setHistory] = useState(() => read(key + '.history', {}));
  const [notice, setNotice] = useState('');
  const [retry, setRetry] = useState(0);
  const [sync, setSync] = useState(uid ? 'loading' : 'guest');

  useEffect(() => {
    try {
      localStorage.setItem(key + '.list', JSON.stringify(watchlist));
      localStorage.setItem(key + '.history', JSON.stringify(history));
    } catch { setNotice('Device storage is unavailable. Changes may not survive a refresh.'); }
  }, [key, watchlist, history]);

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(doc(db, 'users', uid, 'watchlist', 'items'), {includeMetadataChanges: true}, snap => {
      const ids = snap.data()?.contentIds;
      if (!snap.metadata.fromCache || snap.exists()) setList(Array.isArray(ids) ? ids : []);
      setSync(snap.metadata.fromCache || snap.metadata.hasPendingWrites ? 'pending' : 'synced');
    }, () => setSync('error'));
  }, [uid, retry]);

  function toggle(id) {
    if (uid) {
      const change = watchlist.includes(id) ? arrayRemove(id) : arrayUnion(id);
      setDoc(doc(db, 'users', uid, 'watchlist', 'items'), {contentIds: change}, {merge: true})
        .catch(() => setNotice('My List could not sync. Please check your connection and try again.'));
    } else {
      setList(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
    }
  }

  function savePosition(id, seconds, duration) {
    if (!Number.isFinite(duration) || duration < 1 || !Number.isFinite(seconds)) return;
    setHistory(prev => {
      const next = {...prev};
      if (seconds < 2) delete next[id];
      else next[id] = {seconds: Math.floor(seconds), duration, updated: Date.now(), finished: seconds >= duration - 2};
      return next;
    });
  }
  return {watchlist, toggle, history, savePosition, clearHistory: () => setHistory({}),
    notice, dismiss: () => setNotice(''), sync, retrySync: () => setRetry(n => n + 1)};
}
