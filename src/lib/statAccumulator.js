import { getEventDef } from './eventRegistry';

export function applyEventToStats(stats, event, sign = 1) {
  const def = getEventDef(event.event_type);
  if (!def || def.isCustom) return stats;
  const next = { ...stats };

  // Om eventet har ett valt utfall (Detaljerad taggning) styr utfallets egna countsAs
  // statistiken istället för taggens generella legacyStatDeltas — annars oförändrat.
  const outcomeDef = def.outcomes?.find(o => o.id === event.outcome);
  const deltas = outcomeDef ? outcomeDef.countsAs : (def.legacyStatDeltas || {});
  for (const [key, delta] of Object.entries(deltas || {})) {
    next[key] = Math.max(0, (next[key] || 0) + sign * delta);
  }

  // Generisk räkning per tagg-id/utfall/egenskap — grund för framtida statistik (Etapp 5),
  // rör aldrig de namngivna legacy-fälten ovan.
  const counts = { ...(next.counts || {}) };
  const current = counts[event.event_type] || { total: 0, byOutcome: {}, byProperty: {} };
  const total = Math.max(0, current.total + sign);

  const byOutcome = { ...(current.byOutcome || {}) };
  if (event.outcome) {
    byOutcome[event.outcome] = Math.max(0, (byOutcome[event.outcome] || 0) + sign);
    if (byOutcome[event.outcome] === 0) delete byOutcome[event.outcome];
  }

  const byProperty = { ...(current.byProperty || {}) };
  for (const p of event.properties || []) {
    byProperty[p] = Math.max(0, (byProperty[p] || 0) + sign);
    if (byProperty[p] === 0) delete byProperty[p];
  }

  counts[event.event_type] = total > 0 ? { total, byOutcome, byProperty } : undefined;
  if (counts[event.event_type] === undefined) delete counts[event.event_type];
  next.counts = counts;

  return next;
}
