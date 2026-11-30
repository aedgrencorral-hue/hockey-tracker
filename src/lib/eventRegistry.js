import {
  IconStick, IconTarget, IconGoalNet, IconPassArrow, IconPassCheck,
  IconImpact, IconSkate, IconCard, IconNote, IconBell,
  IconZigzag, IconPuckPlus, IconPuckMinus, IconFaceoff, IconZoneEnter, IconZoneExit,
} from '../components/icons';

const POSITIONS = ['back', 'centerforward', 'winger'];

// Delade etiketter för valfria "egenskaper" som kan bockas i vid Detaljerad taggning.
// Rör aldrig statistiken (se statAccumulator.js) — bara informativa flaggor på eventet.
export const PROPERTY_LABELS = {
  first_pass: 'Förstapass',
  under_pressure: 'Under press',
  chance_creating: 'Målchansskapande',
  fint: 'Fint',
};

export const EVENT_DEFINITIONS = {
  shot: {
    id: 'shot', label: 'Skott', category: 'basic', color: 'bg-blue-700', Icon: IconStick,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { shots: 1 },
    properties: ['chance_creating'],
    outcomes: [
      { id: 'miss', label: 'Miss', countsAs: { shots: 1 } },
      { id: 'on_goal', label: 'På mål', countsAs: { shots: 1, shotsOnGoal: 1 } },
      { id: 'goal', label: 'Mål', countsAs: { shots: 1, shotsOnGoal: 1, goals: 1 } },
    ],
  },
  shot_on_goal: {
    id: 'shot_on_goal', label: 'På mål', category: 'basic', color: 'bg-blue-600', Icon: IconTarget,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { shots: 1, shotsOnGoal: 1 },
  },
  goal: {
    id: 'goal', label: 'MÅL', category: 'basic', color: 'bg-yellow-500 text-gray-900', Icon: IconGoalNet,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { shots: 1, shotsOnGoal: 1, goals: 1 },
  },
  pass_attempt: {
    id: 'pass_attempt', label: 'Passning', category: 'basic', color: 'bg-gray-600', Icon: IconPassArrow,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { passAttempts: 1 },
    properties: ['first_pass', 'under_pressure'],
    outcomes: [
      { id: 'completed', label: 'Lyckad', countsAs: { passAttempts: 1, passCompleted: 1 } },
      { id: 'failed', label: 'Misslyckad', countsAs: { passAttempts: 1 } },
      { id: 'first_assist', label: 'Förstaassist', countsAs: { passAttempts: 1, passCompleted: 1 } },
      { id: 'second_assist', label: 'Andraassist', countsAs: { passAttempts: 1, passCompleted: 1 } },
    ],
  },
  pass_completed: {
    id: 'pass_completed', label: 'Pass ok', category: 'basic', color: 'bg-green-600', Icon: IconPassCheck,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { passAttempts: 1, passCompleted: 1 },
  },
  hit: {
    id: 'hit', label: 'Tackling', category: 'basic', color: 'bg-orange-600', Icon: IconImpact,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { hits: 1 },
    outcomes: [
      { id: 'landed', label: 'Lyckad', countsAs: { hits: 1 } },
      { id: 'missed', label: 'Missad', countsAs: {} },
    ],
  },
  toi_start: {
    id: 'toi_start', label: 'PÅ IS', category: 'basic', color: 'bg-teal-700', Icon: IconSkate,
    positions: POSITIONS, statKind: null, legacyStatDeltas: {},
  },
  toi_stop: {
    id: 'toi_stop', label: 'AV IS', category: 'basic', color: 'bg-teal-500', Icon: IconSkate,
    positions: POSITIONS, statKind: null, legacyStatDeltas: {},
  },
  // Sammansatt id för själva PÅ IS/AV IS-knappen i taggkonfigurationen (de två riktiga
  // eventen ovan registreras fortfarande separat av handleToi i LiveTracker).
  toi: {
    id: 'toi', label: 'På/av is', category: 'basic', color: 'bg-teal-700', Icon: IconSkate,
    positions: POSITIONS, statKind: null, isToiToggle: true, legacyStatDeltas: {},
  },
  penalty_2: {
    id: 'penalty_2', label: '2 min', category: 'basic', color: 'bg-yellow-500', Icon: IconCard,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { penaltyMinutes: 2 },
  },
  penalty_4: {
    id: 'penalty_4', label: '4 min', category: 'basic', color: 'bg-yellow-500', Icon: IconCard,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { penaltyMinutes: 4 },
  },
  penalty_5: {
    id: 'penalty_5', label: '5 min', category: 'basic', color: 'bg-yellow-500', Icon: IconCard,
    positions: POSITIONS, statKind: 'count',
    legacyStatDeltas: { penaltyMinutes: 5 },
  },
  custom: {
    id: 'custom', label: 'Anpassad händelse', category: 'basic', color: 'bg-white border border-gray-200 text-gray-700', Icon: IconNote,
    positions: [...POSITIONS, 'goalie'], statKind: null, isCustom: true, legacyStatDeltas: {},
  },
  period_end: {
    id: 'period_end', label: 'Periodslutt', category: 'basic', color: 'bg-white border border-gray-200 text-gray-700', Icon: IconBell,
    positions: [...POSITIONS, 'goalie'], statKind: null, legacyStatDeltas: {},
  },

  // --- Nya taggar (Etapp 2) ---
  // Dold som egen tagg i dagsläget — finns kvar här bara så gamla, redan registrerade
  // "Fint"-händelser fortsätter visas korrekt i händelseloggen. Används nu istället som
  // tillägg (property) under Puckvinst, se ovan.
  fint: {
    id: 'fint', label: 'Fint', category: 'basic', color: 'bg-purple-600', Icon: IconZigzag,
    positions: POSITIONS, statKind: 'count', legacyStatDeltas: {}, hidden: true,
  },
  puck_won: {
    id: 'puck_won', label: 'Puckvinst', category: 'basic', color: 'bg-emerald-600', Icon: IconPuckPlus,
    positions: POSITIONS, statKind: 'count', legacyStatDeltas: {},
    properties: ['fint'],
  },
  puck_lost: {
    id: 'puck_lost', label: 'Puckförlust', category: 'basic', color: 'bg-rose-600', Icon: IconPuckMinus,
    positions: POSITIONS, statKind: 'count', legacyStatDeltas: {},
  },
  first_pass: {
    id: 'first_pass', label: 'Förstapass', category: 'defensive', color: 'bg-gray-600', Icon: IconPassArrow,
    positions: ['back'], statKind: 'count', legacyStatDeltas: {},
  },
  faceoff: {
    id: 'faceoff', label: 'Tekning', category: 'faceoff', color: 'bg-indigo-600', Icon: IconFaceoff,
    positions: ['centerforward'], statKind: 'count', legacyStatDeltas: {},
    outcomes: [
      { id: 'won', label: 'Vunnen', countsAs: {} },
      { id: 'lost', label: 'Förlorad', countsAs: {} },
    ],
  },
  zone_entry: {
    id: 'zone_entry', label: 'Zoningång', category: 'offensive', color: 'bg-cyan-600', Icon: IconZoneEnter,
    positions: ['winger'], statKind: 'count', legacyStatDeltas: {},
  },
  zone_exit: {
    id: 'zone_exit', label: 'Zonutträde', category: 'defensive', color: 'bg-cyan-700', Icon: IconZoneExit,
    positions: ['back'], statKind: 'count', legacyStatDeltas: {},
  },

  // --- Lagspecifika taggar ---
  shots_for: {
    id: 'shots_for', label: 'Skott för', category: 'team', color: 'bg-blue-700', Icon: IconStick,
    positions: ['team'], statKind: 'count', legacyStatDeltas: {},
  },
  shots_against: {
    id: 'shots_against', label: 'Skott emot', category: 'team', color: 'bg-rose-700', Icon: IconStick,
    positions: ['team'], statKind: 'count', legacyStatDeltas: {},
  },
  goals_for: {
    id: 'goals_for', label: 'Mål för', category: 'team', color: 'bg-yellow-500 text-gray-900', Icon: IconGoalNet,
    positions: ['team'], statKind: 'count', legacyStatDeltas: {},
  },
  goals_against: {
    id: 'goals_against', label: 'Mål emot', category: 'team', color: 'bg-rose-800', Icon: IconGoalNet,
    positions: ['team'], statKind: 'count', legacyStatDeltas: {},
  },
};

export function getEventDef(id) {
  return EVENT_DEFINITIONS[id];
}

// Dagens hårdkodade standardordning — används för matcher som saknar session.tag_config
export const LEGACY_EVENT_IDS = ['shot', 'shot_on_goal', 'goal', 'pass_attempt', 'pass_completed', 'hit'];
export const LEGACY_PENALTY_IDS = ['penalty_2', 'penalty_4', 'penalty_5'];
