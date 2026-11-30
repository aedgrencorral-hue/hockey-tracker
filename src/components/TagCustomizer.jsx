import { EVENT_DEFINITIONS } from '../lib/eventRegistry';
import { POSITION_DEFAULTS } from '../lib/positionDefaults';

export default function TagCustomizer({ tagConfig, trackMode, onChange, onClose }) {
  const relevantIds = Object.values(EVENT_DEFINITIONS)
    .filter(d => !d.isCustom && !d.hidden && d.id !== 'period_end' && d.id !== 'toi_start' && d.id !== 'toi_stop')
    .filter(d => (trackMode === 'team' ? d.positions.includes('team') : !d.positions.includes('team')))
    .map(d => d.id);

  const active = tagConfig.activeTags;
  const inactive = relevantIds.filter(id => !active.includes(id));

  function toggle(id) {
    if (active.includes(id)) {
      onChange({ ...tagConfig, activeTags: active.filter(x => x !== id), order: tagConfig.order.filter(x => x !== id) });
    } else {
      onChange({ ...tagConfig, activeTags: [...active, id], order: [...tagConfig.order, id] });
    }
  }

  function move(id, dir) {
    const idx = active.indexOf(id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= active.length) return;
    const next = [...active];
    [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
    onChange({ ...tagConfig, activeTags: next, order: next });
  }

  function resetToDefault() {
    const defaults = trackMode === 'team' ? POSITION_DEFAULTS.team : (POSITION_DEFAULTS[tagConfig.position] || POSITION_DEFAULTS.back);
    onChange({ ...tagConfig, activeTags: [...defaults], order: [...defaults] });
  }

  function toggleMode(id) {
    const current = tagConfig.modes?.[id] === 'detailed' ? 'detailed' : 'basic';
    onChange({ ...tagConfig, modes: { ...tagConfig.modes, [id]: current === 'detailed' ? 'basic' : 'detailed' } });
  }

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 overflow-y-auto"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="min-h-screen flex items-start justify-center p-4 py-8">
        <div className="bg-neutral-900 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-neutral-800">
          <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between shrink-0">
            <h2 className="font-display uppercase tracking-wide font-bold text-lg text-neutral-50">Anpassa taggningar</h2>
            <button onClick={onClose} className="text-neutral-500 text-2xl leading-none">✕</button>
          </div>

          <div className="p-5 flex flex-col gap-5 max-h-[65vh] overflow-y-auto">
            <div>
              <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest mb-2">Aktiva ({active.length})</p>
              <div className="flex flex-col gap-2">
                {active.map((id, i) => {
                  const def = EVENT_DEFINITIONS[id];
                  if (!def) return null;
                  const Icon = def.Icon;
                  return (
                    <div key={id} className="flex items-center gap-2 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2">
                      <div className={`${def.color} w-8 h-8 rounded-lg flex items-center justify-center shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="flex-1 text-sm font-semibold text-neutral-50">{def.label}</span>
                      {(def.outcomes?.length > 0 || def.properties?.length > 0) && (
                        <button
                          onClick={() => toggleMode(id)}
                          className={`text-xs font-bold px-2 py-1 rounded-lg shrink-0 ${tagConfig.modes?.[id] === 'detailed' ? 'bg-ember-600 text-white' : 'bg-neutral-800 text-neutral-400'}`}
                        >
                          {tagConfig.modes?.[id] === 'detailed' ? 'Detaljerad' : 'Enkel'}
                        </button>
                      )}
                      <button onClick={() => move(id, -1)} disabled={i === 0} className="text-neutral-500 disabled:opacity-30 px-1 text-sm">↑</button>
                      <button onClick={() => move(id, 1)} disabled={i === active.length - 1} className="text-neutral-500 disabled:opacity-30 px-1 text-sm">↓</button>
                      <button onClick={() => toggle(id)} className="text-red-400 text-xs font-semibold px-2">Ta bort</button>
                    </div>
                  );
                })}
                {active.length === 0 && (
                  <p className="text-neutral-500 text-sm text-center py-4">Inga aktiva taggningar</p>
                )}
              </div>
            </div>

            {inactive.length > 0 && (
              <div>
                <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest mb-2">Tillgängliga</p>
                <div className="flex flex-col gap-2">
                  {inactive.map(id => {
                    const def = EVENT_DEFINITIONS[id];
                    const Icon = def.Icon;
                    return (
                      <div key={id} className="flex items-center gap-2 border border-neutral-800 rounded-xl px-3 py-2">
                        <div className={`${def.color} w-8 h-8 rounded-lg flex items-center justify-center shrink-0 opacity-50`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="flex-1 text-sm text-neutral-400">{def.label}</span>
                        <button onClick={() => toggle(id)} className="text-ember-400 text-xs font-semibold px-2">+ Lägg till</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="p-5 border-t border-neutral-800 flex gap-2 shrink-0">
            <button onClick={resetToDefault} className="flex-1 py-3 bg-neutral-800 text-neutral-300 rounded-xl font-semibold text-sm active:scale-95 transition">
              Återställ standard
            </button>
            <button onClick={onClose} className="flex-1 py-3 bg-ember-600 text-white rounded-xl font-semibold text-sm active:scale-95 transition">
              Klar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
