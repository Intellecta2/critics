import React, { useRef, useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import ContentCard from './ContentCard';

export default function ContentRow({title, content, onCardClick, watchlist, onToggleWatchlist, onPlayDirect, history}) {
  const track = useRef(null);
  const [edges, setEdges] = useState({left:false,right:false});
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () => setEdges({left:el.scrollLeft > 2, right:el.scrollLeft + el.clientWidth < el.scrollWidth - 2});
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update);
    return () => {observer.disconnect(); el.removeEventListener('scroll', update);};
  }, [content.length]);
  const scroll = n => track.current.scrollBy({left: n * track.current.clientWidth * 0.8, behavior:'smooth'});
  if (!content.length) return null;
  return (
    <section className={'content-row' + (content[0].film ? ' content-row--films' : '')} aria-label={title}>
      <h2 className="content-row__title">{title}</h2>
      {edges.left && <button className="content-row__scroll-btn content-row__scroll-btn--left" onClick={() => scroll(-1)}
        aria-label={'Scroll left in ' + title}><ChevronLeft size={28}/></button>}
      {edges.right && <button className="content-row__scroll-btn content-row__scroll-btn--right" onClick={() => scroll(1)}
        aria-label={'Scroll right in ' + title}><ChevronRight size={28}/></button>}
      <div ref={track} className="content-row__track no-scrollbar">
        {content.map(item => (
          <div key={item._id} className="content-row__item">
            <ContentCard content={item} onClick={onCardClick} isAdded={watchlist.includes(item._id)}
              onToggleWatchlist={onToggleWatchlist} onPlayDirect={onPlayDirect} progress={history[item._id]} />
          </div>
        ))}
      </div>
    </section>
  );
}
