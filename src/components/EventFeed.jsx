import { useState, useRef } from 'react';
import { buildVideoLink } from '../utils/timestampUtils';

const EVENT_LABELS = {
  shot: '🏒 Skott',
  shot_on_goal: '🎯 Skott på mål',
  goal: '⚽ MÅL',
  pass_attempt: '🔄 Passningsförsök',
  pass_completed: '✅ Passning',
  hit: '💥 Tackling',
  toi_start: '⏱ PÅ IS',
  toi_stop: '⏱ AV IS',
  penalty_2: '🟨 Utvisning 2 min',
  penalty_4: '🟨 Utvisning 4 min',
  penalty_5: '🟥 Utvisning 5 min',
  custom: '📝 Anteckning',
};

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
        <p className="text-slate-500 text-sm text-center py-6">Inga händelser ännu</p>
      )}
      {events.map(event => (
        <div
          key={event.id}
          className="relative overflow-hidden rounded-xl bg-slate-800"
          onTouchStart={e => handleTouchStart(event.id, e)}
          onTouchEnd={e => handleTouchEnd(event.id, e)}
        >
          <div className={`flex items-center gap-3 px-3 py-2.5 transition-transform ${swipedId === event.id ? '-translate-x-20' : ''}`}>
            <div className="flex-1 min-w-0">
              <span className={`font-bold text-sm ${event.event_type === 'goal' ? 'text-yellow-400' : 'text-white'}`}>
                {EVENT_LABELS[event.event_type] || event.event_type}
              </span>
              {event.note && <span className="text-slate-400 text-xs ml-1">— {event.note}</span>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-slate-400 text-xs">P{event.period} {event.game_time}</span>
              {matchUrl && (
                <a
                  href={buildVideoLink(matchUrl, event.video_timestamp)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-400 text-xs font-semibold bg-sky-900/40 px-2 py-1 rounded-lg"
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
                className="bg-slate-700 text-white text-xs px-3"
              >Avbryt</button>
              <button
                onClick={() => { onDelete(event.id); setSwipedId(null); }}
                className="bg-red-600 text-white text-xs px-4 rounded-r-xl"
              >Ta bort</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
