import { useState, useRef } from 'react';
import { buildVideoLink } from '../utils/timestampUtils';
import { getEventDef } from '../lib/eventRegistry';

export default function EventFeed({ events, matchUrl, onDelete }) {
  const [swipedId, setSwipedId] = useState(null);
  const touchRef = useRef({});

  function handleTouchStart(id, e) {
    touchRef.current[id] = { x: e.touches[0].clientX, time: Date.now() };
  }

  function handleTouchEnd(id, e) {
    const start = touchRef.current[id];
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dt = Date.now() - start.time;
    if (dx < -60 && dt < 400) setSwipedId(id);
    if (dt > 500) setSwipedId(id); // long press
  }

  return (
    <div className="flex flex-col gap-2 overflow-y-auto max-h-64 pb-2">
      {events.length === 0 && (
        <p className="text-neutral-500 text-sm text-center py-6">Inga händelser ännu</p>
      )}
      {events.map(event => {
        const def = getEventDef(event.event_type);
        const Icon = def?.Icon;
        const outcomeLabel = def?.outcomes?.find(o => o.id === event.outcome)?.label;
        return (
        <div
          key={event.id}
          className="relative overflow-hidden rounded-xl bg-neutral-900 border border-neutral-800 shrink-0"
          onTouchStart={e => handleTouchStart(event.id, e)}
          onTouchEnd={e => handleTouchEnd(event.id, e)}
        >
          <div className={`flex items-center gap-3 px-3 py-2.5 transition-transform ${swipedId === event.id ? '-translate-x-20' : ''}`}>
            <div className="flex-1 min-w-0 flex items-center gap-1.5">
              {Icon && <Icon className={`w-4 h-4 shrink-0 ${event.event_type === 'goal' ? 'text-yellow-400' : 'text-neutral-400'}`} />}
              <span className={`font-bold text-sm ${event.event_type === 'goal' ? 'text-yellow-400' : 'text-neutral-50'}`}>
                {def?.label || event.event_type}{outcomeLabel ? ` · ${outcomeLabel}` : ''}
              </span>
              {event.note && <span className="text-neutral-400 text-xs ml-1">— {event.note}</span>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-neutral-500 text-xs">P{event.period} {event.game_time}</span>
              {matchUrl && (
                <a
                  href={buildVideoLink(matchUrl, event.video_timestamp)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-ember-400 text-xs font-semibold bg-ember-500/10 px-2 py-1 rounded-lg"
                  onClick={e => e.stopPropagation()}
                >
                  ▶
                </a>
              )}
            </div>
          </div>
          {swipedId === event.id && (
            <div className="absolute right-0 top-0 bottom-0 flex">
              <button
                onClick={() => setSwipedId(null)}
                className="bg-neutral-800 text-neutral-200 text-xs px-3"
              >Avbryt</button>
              <button
                onClick={() => { onDelete(event.id); setSwipedId(null); }}
                className="bg-red-600 text-white text-xs px-4 rounded-r-xl"
              >Ta bort</button>
            </div>
          )}
        </div>
      );})}
    </div>
  );
}
