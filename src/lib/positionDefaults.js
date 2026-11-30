// Rena ID-listor mot eventRegistry.js — ingen UI-kod här.
// Målvakt är medvetet utelämnad tills vidare (väntar, enligt användarens beslut).

export const POSITION_OPTIONS = [
  { id: 'back', label: 'Back' },
  { id: 'centerforward', label: 'Centerforward' },
  { id: 'winger', label: 'Ytterforward' },
];

export const POSITION_DEFAULTS = {
  back: ['toi', 'pass_attempt', 'shot', 'goal', 'puck_won', 'puck_lost', 'first_pass'],
  centerforward: ['toi', 'pass_attempt', 'shot', 'goal', 'faceoff', 'puck_won', 'puck_lost'],
  winger: ['toi', 'pass_attempt', 'shot', 'goal', 'puck_won', 'puck_lost', 'zone_entry'],
  team: ['shots_for', 'shots_against', 'goals_for', 'goals_against', 'faceoff', 'zone_entry', 'zone_exit', 'puck_lost'],
};

export function getDefaultTagConfig({ trackMode, position }) {
  const activeTags = trackMode === 'team'
    ? POSITION_DEFAULTS.team
    : (POSITION_DEFAULTS[position] || POSITION_DEFAULTS.back);
  return {
    position: trackMode === 'team' ? null : position,
    activeTags: [...activeTags],
    order: [...activeTags],
    modes: {}, // tagg-id → 'basic' | 'detailed', fylls i Etapp 3 — alla taggar är Basic idag
  };
}
