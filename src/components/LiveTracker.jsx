import { useState, useRef, Fragment } from 'react';
import { useActiveSession } from '../hooks/useSession';
import { useWakeLock } from '../hooks/useWakeLock';
import EventFeed from './EventFeed';
import TagCustomizer from './TagCustomizer';
import { formatDuration } from '../utils/timestampUtils';
import { IconSkate, IconCard, IconNote, IconBell, IconWhistle, IconPlay } from './icons';
import { EVENT_DEFINITIONS, LEGACY_EVENT_IDS, LEGACY_PENALTY_IDS, PROPERTY_LABELS } from '../lib/eventRegistry';

const PERIOD_LABELS = { 1: 'P1', 2: 'P2', 3: 'P3', 4: 'OT' };

const LEGACY_EVENTS = LEGACY_EVENT_IDS.map(id => EVENT_DEFINITIONS[id]);
const PENALTY_TYPES = LEGACY_PENALTY_IDS.map(id => EVENT_DEFINITIONS[id]);

// Fast prioritetsordning för dessa taggar när de är aktiva — övriga aktiva taggar
// (positionsspecifika extra-taggar) hamnar efter, i sin vanliga ordning.
const FIXED_TAG_ORDER = ['goal', 'faceoff', 'pass_attempt', 'shot', 'puck_won', 'puck_lost'];

function sortByFixedOrder(ids) {
  const fixed = FIXED_TAG_ORDER.filter(id => ids.includes(id));
  const rest = ids.filter(id => !FIXED_TAG_ORDER.includes(id));
  return [...fixed, ...rest];
}

export default function LiveTracker({ matchData, saveSession, onFinish }) {
  const {
    session, setSession, running, setRunning, elapsed,
    period, setPeriod, addEvent, undoLastEvent, deleteEvent
  } = useActiveSession(matchData, saveSession);

  useWakeLock(running);

  const [showCustom, setShowCustom] = useState(false);
  const [customNote, setCustomNote] = useState('');
  const [showPenalty, setShowPenalty] = useState(false);
  const [toiActive, setToiActive] = useState(false);
  const [toiPaused, setToiPaused] = useState(false);
  const pausedSecondsRef = useRef(0);
  const pauseStartRef = useRef(0);
  const [showNextPeriod, setShowNextPeriod] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [pendingTag, setPendingTag] = useState(null);
  const [pendingProperties, setPendingProperties] = useState([]);

  function handleToi() {
    if (!toiActive) {
      addEvent('toi_start');
      setToiActive(true);
      setToiPaused(false);
      pausedSecondsRef.current = 0;
      if (navigator.vibrate) navigator.vibrate(100);
    } else {
      const totalPaused = toiPaused
        ? pausedSecondsRef.current + (elapsed - pauseStartRef.current)
        : pausedSecondsRef.current;
      addEvent('toi_stop', '', { paused_seconds: totalPaused });
      setToiActive(false);
      setToiPaused(false);
      pausedSecondsRef.current = 0;
      if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
    }
  }

  function handleWhistleToggle() {
    if (!toiPaused) {
      pauseStartRef.current = elapsed;
      setToiPaused(true);
    } else {
      pausedSecondsRef.current += elapsed - pauseStartRef.current;
      setToiPaused(false);
    }
    if (navigator.vibrate) navigator.vibrate(60);
  }

  function handleTagClick(id) {
    const def = EVENT_DEFINITIONS[id];
    const hasDetailedOptions = (def?.outcomes?.length > 0) || (def?.properties?.length > 0);
    if (hasDetailedOptions && session.tag_config?.modes?.[id] === 'detailed') {
      setPendingTag(id);
      setPendingProperties([]);
    } else {
      setPendingTag(null);
      setPendingProperties([]);
      addEvent(id);
    }
  }

  function confirmOutcome(outcomeId) {
    addEvent(pendingTag, '', {
      outcome: outcomeId,
      ...(pendingProperties.length ? { properties: pendingProperties } : {}),
    });
    setPendingTag(null);
    setPendingProperties([]);
  }

  function confirmWithoutOutcome() {
    addEvent(pendingTag, '', pendingProperties.length ? { properties: pendingProperties } : {});
    setPendingTag(null);
    setPendingProperties([]);
  }

  function cancelPending() {
    setPendingTag(null);
    setPendingProperties([]);
  }

  function togglePendingProperty(propId) {
    setPendingProperties(prev => prev.includes(propId) ? prev.filter(p => p !== propId) : [...prev, propId]);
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

  const requiresToi = session.track_mode !== 'team';
  const hasTagConfig = !!session.tag_config;
  const toiVisible = requiresToi && (!hasTagConfig || session.tag_config.activeTags.includes('toi'));
  const locked = toiVisible && (!toiActive || toiPaused);

  const activeTagIds = (hasTagConfig ? session.tag_config.order : LEGACY_EVENT_IDS).filter(id => id !== 'toi');
  const activeTagDefs = (session.track_mode === 'team' ? activeTagIds : sortByFixedOrder(activeTagIds))
    .map(id => EVENT_DEFINITIONS[id])
    .filter(Boolean);
  const EVENTS = hasTagConfig ? activeTagDefs : LEGACY_EVENTS;

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col pb-4">
      {/* Header */}
      <div className="bg-neutral-950 border-b border-neutral-800 px-4 pt-safe pb-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display uppercase tracking-wide text-neutral-50 font-bold text-lg leading-tight">
              {session.home_team} <span className="text-neutral-500 normal-case font-normal">vs</span> {session.away_team}
            </p>
            <p className="text-neutral-500 text-xs">{session.date}</p>
            {session.track_mode === 'player' && session.tracked_player_name && (
              <p className="text-neutral-500 text-xs">👤 {session.tracked_player_name}</p>
            )}
          </div>
          <div className="text-right">
            <div className="text-2xl font-black font-mono text-neutral-50">{formatDuration(elapsed)}</div>
            <div className="mt-1">
              <span className="bg-ember-600 text-white text-xs font-black px-3 py-1 rounded-full">
                {PERIOD_LABELS[period]}
              </span>
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex gap-3 mt-3 text-center">
          <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg py-2">
            <div className="text-neutral-50 font-black text-xl">{stats.shots}</div>
            <div className="text-neutral-500 text-xs">Skott</div>
          </div>
          <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg py-2">
            <div className="text-neutral-50 font-black text-xl">{stats.goals}</div>
            <div className="text-neutral-500 text-xs">Mål</div>
          </div>
          <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg py-2">
            <div className="text-neutral-50 font-black text-xl">{shotAcc}%</div>
            <div className="text-neutral-500 text-xs">Träffsäkerhet</div>
          </div>
          <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg py-2">
            <div className="text-neutral-50 font-black text-xl">{passAcc}%</div>
            <div className="text-neutral-500 text-xs">Pass %</div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {hasTagConfig && (
          <button
            onClick={() => setShowCustomizer(true)}
            className="w-full py-2 text-neutral-500 text-xs font-semibold"
          >
            ⚙ Anpassa taggningar
          </button>
        )}

        {/* Period end button */}
        {showNextPeriod ? (
          <div className="bg-neutral-900 rounded-2xl p-4 flex flex-col gap-3 border border-neutral-800 shadow-sm">
            <p className="text-neutral-50 font-bold text-center">Period {period} slut?</p>
            <div className="flex gap-2">
              <button
                onClick={handleNextPeriod}
                className="flex-1 py-3 bg-ember-600 text-white rounded-xl font-black active:scale-95 transition"
              >
                Ja, nästa period
              </button>
              <button
                onClick={() => setShowNextPeriod(false)}
                className="px-5 py-3 bg-neutral-800 text-neutral-300 rounded-xl font-semibold active:scale-95 transition"
              >
                Avbryt
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowNextPeriod(true)}
            className="w-full py-3 bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-2xl font-bold text-sm active:scale-95 transition shadow-sm flex items-center justify-center gap-2"
          >
            <IconBell className="w-4 h-4" /> Periodslutt / Nästa period
          </button>
        )}

        {/* Locked hint */}
        {locked && (
          <p className="text-center text-sm font-semibold text-teal-400 bg-teal-500/10 border border-teal-800 rounded-xl py-2 flex items-center justify-center gap-2">
            {toiPaused ? (
              <><IconWhistle className="w-4 h-4" /> Avblåsning — tryck "Bytet igång igen" för att tagga</>
            ) : (
              <><IconSkate className="w-4 h-4" /> Tryck PÅ IS för att kunna tagga händelser</>
            )}
          </p>
        )}

        {/* Taggar i fast prioritetsordning, övriga aktiva taggar efter — utfallsmeny dyker
            upp direkt under just den tagg som trycktes, inte längst ner på sidan */}
        <div className="grid grid-cols-2 gap-3">
          {EVENTS.map(({ id, label, color, Icon }) => (
            <Fragment key={id}>
              <button
                disabled={locked}
                onClick={() => handleTagClick(id)}
                className={`${color} text-white font-bold py-5 rounded-2xl text-base transition shadow-lg flex flex-col items-center justify-center gap-1 ${locked ? 'opacity-30 pointer-events-none' : 'active:scale-95'}`}
              >
                <Icon className="w-6 h-6" />
                {label}
              </button>
              {pendingTag === id && !locked && (
                <div className="col-span-2 bg-neutral-900 rounded-2xl p-4 flex flex-col gap-3 border border-neutral-800 shadow-sm">
                  <p className="text-neutral-50 font-bold text-center">{label} — välj utfall</p>
                  {EVENT_DEFINITIONS[id].outcomes?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {EVENT_DEFINITIONS[id].outcomes.map(o => (
                        <button
                          key={o.id}
                          onClick={() => confirmOutcome(o.id)}
                          className="flex-1 min-w-[45%] py-3 bg-ember-600 text-white rounded-xl font-semibold text-sm active:scale-95 transition"
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {EVENT_DEFINITIONS[id].properties?.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {EVENT_DEFINITIONS[id].properties.map(propId => (
                        <button
                          key={propId}
                          onClick={() => togglePendingProperty(propId)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${pendingProperties.includes(propId) ? 'bg-purple-600 text-white border-purple-600' : 'bg-neutral-800 text-neutral-300 border-neutral-700'}`}
                        >
                          {PROPERTY_LABELS[propId] || propId}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <button onClick={confirmWithoutOutcome} className="flex-1 py-2 bg-neutral-800 text-neutral-300 rounded-xl font-semibold text-sm active:scale-95 transition">
                      {EVENT_DEFINITIONS[id].outcomes?.length > 0 ? 'Utan utfall' : 'Lägg till'}
                    </button>
                    <button onClick={cancelPending} className="flex-1 py-2 bg-neutral-800 text-red-400 rounded-xl font-semibold text-sm active:scale-95 transition">
                      ✕ Avbryt
                    </button>
                  </div>
                </div>
              )}
            </Fragment>
          ))}

          {/* Avblåsning + Utvisning — fast par, Avblåsning bara tryckbar när man är på isen */}
          {toiVisible && (
            <button
              onClick={handleWhistleToggle}
              disabled={!toiActive}
              className={`${toiPaused ? 'bg-amber-500 animate-pulse' : 'bg-teal-500'} text-white font-bold py-5 rounded-2xl text-base transition shadow-lg flex flex-col items-center justify-center gap-1 ${!toiActive ? 'opacity-30 pointer-events-none' : 'active:scale-95'}`}
            >
              {toiPaused ? <IconPlay className="w-6 h-6" /> : <IconWhistle className="w-6 h-6" />}
              {toiPaused ? 'Bytet igång igen' : 'Avblåsning'}
            </button>
          )}
          <button
            disabled={locked}
            onClick={() => setShowPenalty(v => !v)}
            className={`bg-yellow-600 text-white font-bold py-5 rounded-2xl text-base transition shadow-lg flex flex-col items-center justify-center gap-1 ${locked ? 'opacity-30 pointer-events-none' : 'active:scale-95'} ${!toiVisible ? 'col-span-2' : ''}`}
          >
            <IconCard className="w-6 h-6" />
            Utvisning
          </button>
          {showPenalty && !locked && (
            <div className="col-span-2 flex gap-2">
              {PENALTY_TYPES.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => { addEvent(id); setShowPenalty(false); }}
                  className="flex-1 bg-yellow-500 text-white py-3 rounded-xl font-semibold text-sm active:scale-95 transition flex items-center justify-center gap-1.5"
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          )}

          {/* PÅ IS / AV IS — alltid synliga som ett fast par, bara en av dem tryckbar åt gången */}
          {toiVisible && (
            <>
              <button
                onClick={handleToi}
                disabled={toiActive}
                className={`font-bold py-5 rounded-2xl text-base transition shadow-lg flex flex-col items-center justify-center gap-1 ${toiActive ? 'bg-neutral-800 text-neutral-600 opacity-60 pointer-events-none' : 'bg-teal-700 text-white active:scale-95'}`}
              >
                <IconSkate className="w-6 h-6" />
                PÅ IS
              </button>
              <button
                onClick={handleToi}
                disabled={!toiActive}
                className={`font-bold py-5 rounded-2xl text-base transition shadow-lg flex flex-col items-center justify-center gap-1 ${!toiActive ? 'bg-neutral-800 text-neutral-600 opacity-60 pointer-events-none' : 'bg-teal-700 text-white active:scale-95'}`}
              >
                <IconSkate className="w-6 h-6" />
                AV IS
              </button>
            </>
          )}
        </div>

        {/* Custom event */}
        {showCustom && !locked ? (
          <div className="flex gap-2">
            <input
              autoFocus
              maxLength={30}
              value={customNote}
              onChange={e => setCustomNote(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCustom()}
              placeholder="Skriv händelse..."
              className="flex-1 bg-neutral-900 text-neutral-50 rounded-xl px-4 py-3 border border-neutral-800 focus:border-ember-500 outline-none placeholder-neutral-600"
            />
            <button onClick={handleCustom} className="bg-ember-600 text-white px-5 rounded-xl font-bold">OK</button>
            <button onClick={() => setShowCustom(false)} className="bg-neutral-800 text-neutral-300 px-4 rounded-xl">✕</button>
          </div>
        ) : (
          <button
            disabled={locked}
            onClick={() => setShowCustom(true)}
            className={`w-full py-3 bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-xl font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 ${locked ? 'opacity-30 pointer-events-none' : 'active:scale-95'}`}
          >
            <IconNote className="w-4 h-4" /> Anpassad händelse
          </button>
        )}

        {/* Undo */}
        <button
          onClick={undoLastEvent}
          className="w-full py-4 bg-neutral-800 text-neutral-200 rounded-2xl font-black text-base active:scale-95 transition"
        >
          ↩ ÅNGRA SENASTE
        </button>

        {/* Event feed */}
        <div className="shrink-0">
          <h3 className="text-neutral-400 text-sm font-semibold mb-2">Händelselogg</h3>
          <EventFeed
            events={session.events}
            matchUrl={session.match_url}
            onDelete={deleteEvent}
          />
        </div>

        {/* Finish */}
        <button
          onClick={() => { setRunning(false); saveSession(session); onFinish(session); }}
          className="w-full py-4 bg-neutral-900 text-neutral-300 rounded-2xl font-bold text-base active:scale-95 transition border border-neutral-800 shadow-sm mt-2"
        >
          Avsluta match →
        </button>

        {/* Pause — klockan startar automatiskt, det här är bara för att pausa/återuppta vid behov */}
        <button
          onClick={() => setRunning(v => !v)}
          className={`w-full py-2 rounded-xl font-semibold text-sm transition active:scale-95 ${running ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}
        >
          {running ? '⏸ Pausa' : '▶ Starta'}
        </button>
      </div>

      {showCustomizer && hasTagConfig && (
        <TagCustomizer
          tagConfig={session.tag_config}
          trackMode={session.track_mode}
          onChange={newTagConfig => setSession(s => ({ ...s, tag_config: newTagConfig }))}
          onClose={() => setShowCustomizer(false)}
        />
      )}
    </div>
  );
}
