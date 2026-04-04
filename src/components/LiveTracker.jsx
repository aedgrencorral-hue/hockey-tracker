import { useState } from 'react';
import { useActiveSession } from '../hooks/useSession';
import { useWakeLock } from '../hooks/useWakeLock';
import EventFeed from './EventFeed';
import { formatDuration } from '../utils/timestampUtils';

const PERIOD_LABELS = { 1: 'P1', 2: 'P2', 3: 'P3', 4: 'OT' };

const EVENTS = [
  { type: 'shot', label: '🏒 Skott', color: 'bg-blue-700' },
  { type: 'shot_on_goal', label: '🎯 På mål', color: 'bg-blue-600' },
  { type: 'goal', label: '⚽ MÅL', color: 'bg-yellow-500 text-gray-900' },
  { type: 'pass_attempt', label: '🔄 Pass-försök', color: 'bg-gray-600' },
  { type: 'pass_completed', label: '✅ Pass ok', color: 'bg-green-600' },
  { type: 'hit', label: '💥 Tackling', color: 'bg-orange-600' },
];

const PENALTY_TYPES = [
  { type: 'penalty_2', label: '🟨 2 min' },
  { type: 'penalty_4', label: '🟨 4 min' },
  { type: 'penalty_5', label: '🟥 5 min' },
];

export default function LiveTracker({ matchData, saveSession, onFinish }) {
  const {
    session, running, setRunning, elapsed,
    period, setPeriod, addEvent, undoLastEvent, deleteEvent
  } = useActiveSession(matchData, saveSession);

  useWakeLock(running);

  const [showCustom, setShowCustom] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [showPenalty, setShowPenalty] = useState(false);
  const [toiActive, setToiActive] = useState(false);
  const [showNextPeriod, setShowNextPeriod] = useState(false);

  function handleToi() {
    const type = toiActive ? 'toi_stop' : 'toi_start';
    addEvent(type);
    setToiActive(v => !v);
    if (navigator.vibrate) navigator.vibrate(toiActive ? [50, 30, 50] : 100);
  }

  function handleCustom() {
    if (!customNote.trim()) return;
    addEvent('custom', customNote.trim().slice(0, 30));
    setCustomNote('');
    setShowCustom(false);
  }

  function handleNextPeriod() {
    const next = period < 4 ? period + 1 : 4;
    addEvent('period_end', `Period ${period} slut`);
    setPeriod(next);
    setRunning(false);
    setShowNextPeriod(false);
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  }

  const { stats } = session;
  const shotAcc = stats.shots > 0 ? Math.round((stats.shotsOnGoal / stats.shots) * 100) : 0;
  const passAcc = stats.passAttempts > 0 ? Math.round((stats.passCompleted / stats.passAttempts) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-4">
      {/* Header — dark for arena use */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 pt-safe pb-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white font-black text-lg leading-tight">
              {session.home_team} <span className="text-gray-400">vs</span> {session.away_team}
            </p>
            <p className="text-gray-400 text-xs">{session.date}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black font-mono text-white">{formatDuration(elapsed)}</div>
            <div className="mt-1">
              <span className="bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full">
                {PERIOD_LABELS[period]}
              </span>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex gap-3 mt-3 text-center">
          <div className="flex-1 bg-gray-800 rounded-lg py-2">
            <div className="text-white font-black text-xl">{stats.shots}</div>
            <div className="text-gray-400 text-xs">Skott</div>
          </div>
          <div className="flex-1 bg-gray-800 rounded-lg py-2">
            <div className="text-white font-black text-xl">{stats.goals}</div>
            <div className="text-gray-400 text-xs">Mål</div>
          </div>
          <div className="flex-1 bg-gray-800 rounded-lg py-2">
            <div className="text-white font-black text-xl">{shotAcc}%</div>
            <div className="text-gray-400 text-xs">Träffsäkerhet</div>
          </div>
          <div className="flex-1 bg-gray-800 rounded-lg py-2">
            <div className="text-white font-black text-xl">{passAcc}%</div>
            <div className="text-gray-400 text-xs">Pass %</div>
          </div>
        </div>
      </div>

      {/* Body — light bg */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Start/stop */}
        <button
          onClick={() => setRunning(v => !v)}
          className={`w-full py-4 rounded-2xl font-black text-xl transition active:scale-95 ${running ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}
        >
          {running ? '⏸ Pausa' : '▶ Starta'}
        </button>

        {/* Period end button */}
        {showNextPeriod ? (
          <div className="bg-white rounded-2xl p-4 flex flex-col gap-3 border border-gray-200 shadow-sm">
            <p className="text-gray-900 font-bold text-center">Period {period} slut?</p>
            <div className="flex gap-2">
              <button
                onClick={handleNextPeriod}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-black active:scale-95 transition"
              >
                Ja, nästa period
              </button>
              <button
                onClick={() => setShowNextPeriod(false)}
                className="px-5 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold active:scale-95 transition"
              >
                Avbryt
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowNextPeriod(true)}
            className="w-full py-3 bg-white border border-gray-200 text-gray-700 rounded-2xl font-bold text-sm active:scale-95 transition shadow-sm"
          >
            🔔 Periodslutt / Nästa period
          </button>
        )}

        {/* Event buttons */}
        <div className="grid grid-cols-2 gap-3">
          {EVENTS.map(({ type, label, color }) => (
            <button
              key={type}
              onClick={() => addEvent(type)}
              className={`${color} text-white font-bold py-5 rounded-2xl text-base active:scale-95 transition shadow-lg`}
            >
              {label}
            </button>
          ))}

          {/* Time on ice */}
          <button
            onClick={handleToi}
            className={`${toiActive ? 'bg-teal-500 animate-pulse' : 'bg-teal-700'} text-white font-bold py-5 rounded-2xl text-base active:scale-95 transition shadow-lg`}
          >
            ⏱ {toiActive ? 'AV IS' : 'PÅ IS'}
          </button>

          {/* Penalty */}
          <button
            onClick={() => setShowPenalty(v => !v)}
            className="bg-yellow-600 text-white font-bold py-5 rounded-2xl text-base active:scale-95 transition shadow-lg"
          >
            🟨 Utvisning
          </button>
        </div>

        {showPenalty && (
          <div className="flex gap-2">
            {PENALTY_TYPES.map(({ type, label }) => (
              <button
                key={type}
                onClick={() => { addEvent(type); setShowPenalty(false); }}
                className="flex-1 bg-yellow-500 text-white py-3 rounded-xl font-semibold text-sm active:scale-95 transition"
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Custom event */}
        {showCustom ? (
          <div className="flex gap-2">
            <input
              autoFocus
              maxLength={30}
              value={customNote}
              onChange={e => setCustomNote(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCustom()}
              placeholder="Skriv händelse..."
              className="flex-1 bg-white text-gray-900 rounded-xl px-4 py-3 border border-gray-200 focus:border-blue-500 outline-none"
            />
            <button onClick={handleCustom} className="bg-blue-600 text-white px-5 rounded-xl font-bold">OK</button>
            <button onClick={() => setShowCustom(false)} className="bg-gray-100 text-gray-700 px-4 rounded-xl">✕</button>
          </div>
        ) : (
          <button
            onClick={() => setShowCustom(true)}
            className="w-full py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold text-sm active:scale-95 transition shadow-sm"
          >
            🛑 Anpassad händelse
          </button>
        )}

        {/* Undo */}
        <button
          onClick={undoLastEvent}
          className="w-full py-4 bg-gray-200 text-gray-800 rounded-2xl font-black text-base active:scale-95 transition"
        >
          ↩ ÅNGRA SENASTE
        </button>

        {/* Event feed */}
        <div>
          <h3 className="text-gray-500 text-sm font-semibold mb-2">Händelselogg</h3>
          <EventFeed
            events={session.events}
            matchUrl={session.match_url}
            onDelete={deleteEvent}
          />
        </div>

        {/* Finish */}
        <button
          onClick={() => { setRunning(false); saveSession(session); onFinish(session); }}
          className="w-full py-4 bg-white text-gray-700 rounded-2xl font-bold text-base active:scale-95 transition border border-gray-200 shadow-sm mt-2"
        >
          Avsluta match →
        </button>
      </div>
    </div>
  );
}
