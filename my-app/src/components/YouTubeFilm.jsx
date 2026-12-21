import React, {useEffect, useRef, useState} from 'react';

let api;
function playerApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!api) api = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    const fail = () => { api = null; script.remove(); reject(new Error('Player API unavailable')); };
    script.onerror = fail;
    const timeout = setTimeout(fail, 15000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timeout); resolve(window.YT); };
    document.head.append(script);
  });
  return api;
}

export default function YouTubeFilm({content, progress, savePosition}) {
  const host = useRef(null);
  const start = useRef(progress?.finished ? 0 : progress?.seconds || 0);
  const save = useRef(savePosition);
  save.current = savePosition;
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    let player, disposed = false, started = false;
    const frame = document.createElement('iframe');
    frame.title = content.title + ' full movie';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const params = new URLSearchParams({autoplay:'1', playsinline:'1', enablejsapi:'1',
      rel:'0', origin:location.origin, start:String(Math.floor(start.current))});
    frame.src = 'https://www.youtube-nocookie.com/embed/' + content.film.youtube + '?' + params;
    host.current.replaceChildren(frame);
    function remember(ended = false) {
      if (!started || !player?.getDuration) return;
      const duration = player.getDuration();
      const seconds = ended ? duration : player.getCurrentTime();
      if (duration > 0 && seconds > 0) save.current(content._id, seconds, duration);
    }
    playerApi().then(YT => {
      if (disposed) return;
      player = new YT.Player(frame, {events:{
        onStateChange: event => {
          if (event.data === YT.PlayerState.PLAYING) started = true;
          if (event.data === YT.PlayerState.PAUSED) remember();
          if (event.data === YT.PlayerState.ENDED) { remember(true); started = false; }
        },
        onError: () => setUnavailable(true),
      }});
    }).catch(() => {}); // The standard embedded player still works without the JavaScript API.
    const timer = setInterval(() => remember(), 5000);
    const flush = () => remember();
    window.addEventListener('pagehide', flush);
    return () => {
      disposed = true;
      clearInterval(timer);
      window.removeEventListener('pagehide', flush);
      remember();
      player?.destroy();
      frame.remove();
    };
  }, [content._id, content.film.youtube, content.title]);
  return <>
    <div ref={host}/>
    {unavailable && <div className="player-error" role="alert"><p>This film is unavailable in this player.</p>
      <a className="btn btn--primary" href={content.film.watch} target="_blank" rel="noreferrer">Open on YouTube</a></div>}
  </>;
}
