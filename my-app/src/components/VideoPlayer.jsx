import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import YouTubeFilm from './YouTubeFilm';
import Overlay from './Overlay';

function Film({content, progress, savePosition}) {
  const {film, _id} = content;
  const ref = useRef(null);
  const start = useRef(progress && !progress.finished ? progress.seconds : 0);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const save = useRef(savePosition);
  save.current = savePosition;
  useEffect(() => {
    const media = ref.current;
    let hls, cancelled = false, fallback = false, lastSave = 0;
    function remember(force = false) {
      if (cancelled || media.readyState < 1 || !Number.isFinite(media.duration)) return;
      if (!force && Date.now() - lastSave < 5000) return;
      lastSave = Date.now();
      start.current = media.ended ? 0 : media.currentTime;
      save.current(_id, media.currentTime, media.duration);
    }
    const update = () => remember();
    const flush = () => remember(true);
    const resume = () => {
      if (start.current > 0 && start.current < media.duration - 2) media.currentTime = start.current;
      media.play().catch(() => {}); // Native play control remains available if autoplay is blocked.
    };
    function playMp4() {
      if (cancelled || fallback) return;
      fallback = true;
      hls?.destroy();
      media.src = film.mp4;
    }
    const onError = () => {
      if (!fallback) playMp4();
      else setFailed(true);
    };
    media.addEventListener('loadedmetadata', resume);
    media.addEventListener('error', onError);
    media.addEventListener('timeupdate', update);
    media.addEventListener('pause', flush);
    media.addEventListener('ended', flush);
    window.addEventListener('pagehide', flush);
    if (!film.hls) playMp4();
    else if (media.canPlayType('application/vnd.apple.mpegurl')) media.src = film.hls;
    else import('hls.js').then(({default: Hls}) => {
      if (cancelled) return;
      if (!Hls.isSupported()) return playMp4();
      hls = new Hls({capLevelToPlayerSize:true});
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) playMp4(); });
      hls.loadSource(film.hls);
      hls.attachMedia(media);
    }).catch(playMp4);
    return () => {
      flush();
      cancelled = true;
      media.removeEventListener('loadedmetadata', resume);
      media.removeEventListener('error', onError);
      media.removeEventListener('timeupdate', update);
      media.removeEventListener('pause', flush);
      media.removeEventListener('ended', flush);
      window.removeEventListener('pagehide', flush);
      hls?.destroy();
      media.removeAttribute('src');
      media.load();
    };
  }, [film, _id, retry]);
  return <>
    <video ref={ref} playsInline controls crossOrigin="anonymous" poster={content.poster_url} aria-label={content.title}>
      {film.tracks.map(t => <track key={t.lang} kind="subtitles" srcLang={t.lang} src={t.src} label={t.label} />)}
    </video>
    {failed && <div className="player-error" role="alert">
      <p>Playback stopped. Check your connection or open the original film.</p>
      <button className="btn btn--primary" onClick={() => {setFailed(false); setRetry(n => n + 1);}}>Try again</button>
    </div>}
  </>;
}

export default function VideoPlayer({content, onClose, progress, savePosition}) {
  const {film, trailer, title} = content;
  return <Overlay label={'Playing ' + title} className="video-player-container" onClose={onClose}>
    <div className="player-bar">
      <button onClick={onClose}><ArrowLeft size={20}/>Back</button>
      <strong>{title}{!film && ' · Trailer'}</strong>
      <a target="_blank" rel="noreferrer" href={film ? film.watch : 'https://www.youtube.com/watch?v=' + trailer}>
        {film && !film.youtube ? 'Blender Studio' : 'YouTube'} <ExternalLink size={15} />
      </a>
    </div>
    <div className="video-player__wrapper">
      {film?.youtube ? <YouTubeFilm content={content} progress={progress} savePosition={savePosition}/> : film ? <Film content={content} progress={progress} savePosition={savePosition} /> :
        <iframe title={title + ' trailer'} src={'https://www.youtube-nocookie.com/embed/' + trailer + '?autoplay=1&rel=0&playsinline=1'}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
    </div>
  </Overlay>;
}
