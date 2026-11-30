import { buildVideoLink } from '../utils/timestampUtils';
import { exportAsJSON, exportAsCSV, copyAsText } from '../utils/exportUtils';
import { useSweHockeyStats } from '../hooks/useSweHockeyStats';
import { useEffect, useState } from 'react';
import PlayerPerformanceReport from './PlayerPerformanceReport';
import { EVENT_ICONS } from './eventIcons';

const EVENT_LABELS = {
  shot: 'Skott', shot_on_goal: 'Skott på mål', goal: 'MÅL',
  pass_attempt: 'Passningsförsök', pass_completed: 'Passning framgången',
  hit: 'Tackling', toi_start: 'På is', toi_stop: 'Av is',
  penalty_2: 'Utvisning 2 min', penalty_4: 'Utvisning 4 min',
  penalty_5: 'Utvisning 5 min', custom: 'Anteckning',
  period_end: 'Periodslutt',
};

function StatRow({ label, value, highlight }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-neutral-800">
      <span className="text-neutral-400 text-sm">{label}</span>
      <span className={`font-bold text-sm ${highlight ? 'text-ember-400' : 'text-neutral-50'}`}>{value}</span>
    </div>
  );
}

function computePeriodStats(events, period) {
  const pe = events.filter(e => e.period === period);
  const shots = pe.filter(e => ['shot','shot_on_goal','goal'].includes(e.event_type)).length;
  const shotsOnGoal = pe.filter(e => ['shot_on_goal','goal'].includes(e.event_type)).length;
  const goals = pe.filter(e => e.event_type === 'goal').length;
  const passAttempts = pe.filter(e => ['pass_attempt','pass_completed'].includes(e.event_type)).length;
  const passCompleted = pe.filter(e => e.event_type === 'pass_completed').length;
  const hits = pe.filter(e => e.event_type === 'hit').length;
  return { shots, shotsOnGoal, goals, passAttempts, passCompleted, hits };
}

function generateHighlights(events, stats) {
  const highlights = [];
  const periods = [1, 2, 3, 4];
  const periodStats = periods.map(p => ({ period: p, ...computePeriodStats(events, p) }));
  const activePeriods = periodStats.filter(p => p.shots + p.passAttempts + p.hits > 0);

  if (activePeriods.length > 0) {
    const bestShotPeriod = [...activePeriods].sort((a, b) => b.shotsOnGoal - a.shotsOnGoal)[0];
    if (bestShotPeriod.shotsOnGoal > 0) {
      highlights.push(`🎯 Flest skott på mål under P${bestShotPeriod.period} — ${bestShotPeriod.shotsOnGoal} skott på mål`);
    }
    const bestPassPeriod = [...activePeriods].sort((a, b) => b.passCompleted - a.passCompleted)[0];
    if (bestPassPeriod.passCompleted > 0) {
      highlights.push(`✅ Bäst passningsspel i P${bestPassPeriod.period} — ${bestPassPeriod.passCompleted}/${bestPassPeriod.passAttempts} passningar`);
    }
  }

  const shotAcc = stats.shots > 0 ? Math.round((stats.shotsOnGoal / stats.shots) * 100) : 0;
  if (shotAcc >= 70) highlights.push(`🔥 Hög träffsäkerhet — ${shotAcc}% av skotten var på mål`);
  if (stats.goals >= 2) highlights.push(`⚽ ${stats.goals} mål loggade under matchen`);

  const passAcc = stats.passAttempts > 0 ? Math.round((stats.passCompleted / stats.passAttempts) * 100) : 0;
  if (passAcc >= 75) highlights.push(`💪 Stark passningsprocent — ${passAcc}%`);

  return highlights;
}

const PERIOD_LABELS = { 1: 'P1', 2: 'P2', 3: 'P3', 4: 'OT' };

export default function Summary({ session, onBack, onNewMatch }) {
  const { stats, events = [], match_url, home_team, away_team, date, track_mode, tracked_player_name } = session;
  const { stats: sweStats, loading, fetchStats } = useSweHockeyStats();
  const [copied, setCopied] = useState(false);
  const [showFullLog, setShowFullLog] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);

  useEffect(() => {
    if (home_team && away_team && date) fetchStats(home_team, away_team, date);
  }, []);

  const shotAcc = stats.shots > 0 ? Math.round((stats.shotsOnGoal / stats.shots) * 100) : 0;
  const passAcc = stats.passAttempts > 0 ? Math.round((stats.passCompleted / stats.passAttempts) * 100) : 0;
  const chronoEvents = [...events].sort((a, b) => a.session_timestamp - b.session_timestamp);
  const highlights = generateHighlights(events, stats);

  const periods = [1, 2, 3, 4];
  const periodStats = periods.map(p => ({ period: p, ...computePeriodStats(events, p) }));
  const activePeriods = periodStats.filter(p => p.shots + p.passAttempts + p.hits > 0);

  function handleCopy() {
    copyAsText(session);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-neutral-950 pb-8">
      <div className="bg-neutral-950 border-b border-neutral-800 px-4 pt-safe pb-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 shrink-0 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-100 text-xl flex items-center justify-center active:scale-90 transition"
            aria-label="Tillbaka"
          >
            ←
          </button>
          <div>
            <h1 className="font-display uppercase tracking-wide text-neutral-50 font-bold text-xl">{home_team} vs {away_team}</h1>
            <p className="text-neutral-400 text-sm">{date}</p>
            {track_mode === 'player' && tracked_player_name && (
              <p className="text-neutral-400 text-xs">👤 {tracked_player_name}</p>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-5">

        {/* Highlights */}
        {highlights.length > 0 && (
          <div className="bg-ember-500/10 rounded-2xl p-4 border border-ember-900/50">
            <h2 className="text-neutral-50 font-black text-base mb-3">Matchhöjdpunkter</h2>
            <div className="flex flex-col gap-2">
              {highlights.map((h, i) => (
                <p key={i} className="text-neutral-300 text-sm leading-snug">{h}</p>
              ))}
            </div>
          </div>
        )}

        {/* Total stats */}
        <div className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 shadow-sm">
          <h2 className="text-neutral-50 font-black text-base mb-3">Totalt</h2>
          <StatRow label="Skott" value={`${stats.shotsOnGoal}/${stats.shots}`} />
          <StatRow label="Träffsäkerhet" value={`${shotAcc}%`} highlight={shotAcc >= 70} />
          <StatRow label="Mål" value={stats.goals} highlight={stats.goals > 0} />
          <StatRow label="Passningar" value={`${stats.passCompleted}/${stats.passAttempts}`} />
          <StatRow label="Passningsprocent" value={`${passAcc}%`} highlight={passAcc >= 75} />
          <StatRow label="Tackningar" value={stats.hits} />
          <StatRow label="Utvisningstid" value={`${stats.penaltyMinutes} min`} />
        </div>

        {/* Period breakdown */}
        {activePeriods.length > 0 && (
          <div className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 shadow-sm">
            <h2 className="text-neutral-50 font-black text-base mb-3">Per period</h2>
            <div className="grid gap-3">
              {activePeriods.map(({ period, shots, shotsOnGoal, goals, passAttempts, passCompleted, hits }) => {
                const acc = shots > 0 ? Math.round((shotsOnGoal / shots) * 100) : 0;
                const pAcc = passAttempts > 0 ? Math.round((passCompleted / passAttempts) * 100) : 0;
                return (
                  <div key={period} className="bg-neutral-950 rounded-xl p-3 border border-neutral-800">
                    <p className="text-ember-400 font-black text-sm mb-2">{PERIOD_LABELS[period]}</p>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-neutral-50 font-bold text-lg">{shotsOnGoal}/{shots}</p>
                        <p className="text-neutral-500 text-xs">Skott ({acc}%)</p>
                      </div>
                      <div>
                        <p className="text-neutral-50 font-bold text-lg">{passCompleted}/{passAttempts}</p>
                        <p className="text-neutral-500 text-xs">Pass ({pAcc}%)</p>
                      </div>
                      <div>
                        <p className={`font-bold text-lg ${goals > 0 ? 'text-yellow-400' : 'text-neutral-50'}`}>{goals}</p>
                        <p className="text-neutral-500 text-xs">Mål</p>
                      </div>
                    </div>
                    {hits > 0 && (
                      <p className="text-neutral-500 text-xs mt-2">💥 {hits} tackling{hits > 1 ? 'ar' : ''}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Official stats */}
        {loading && (
          <div className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 shadow-sm text-center text-neutral-400 text-sm">
            Hämtar officiell matchdata...
          </div>
        )}
        {sweStats?.found && (
          <div className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 shadow-sm">
            <h2 className="text-neutral-50 font-black text-base mb-3">Officiell data</h2>
            {sweStats.score && <StatRow label="Slutresultat" value={sweStats.score} />}
            {sweStats.goals?.length > 0 && (
              <div className="mt-3">
                <p className="text-neutral-500 text-xs font-semibold mb-2 tracking-widest">MÅLSKYTTE</p>
                {sweStats.goals.map((g, i) => (
                  <div key={i} className="flex justify-between py-1.5 border-b border-neutral-800">
                    <span className="text-neutral-50 text-sm">{g.scorer}</span>
                    <span className="text-neutral-500 text-sm">{g.team} — {g.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Event log */}
        <div className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-neutral-50 font-black text-base">Händelselogg ({events.length})</h2>
            <button
              onClick={() => setShowFullLog(v => !v)}
              className="text-ember-400 text-xs font-semibold"
            >
              {showFullLog ? 'Dölj' : 'Visa alla'}
            </button>
          </div>
          {(showFullLog ? chronoEvents : chronoEvents.slice(0, 5)).map(event => {
            const Icon = EVENT_ICONS[event.event_type];
            return (
            <div key={event.id} className="flex items-center gap-3 py-2.5 border-b border-neutral-800">
              <div className="flex-1 min-w-0 flex items-center gap-1.5">
                {Icon && <Icon className={`w-4 h-4 shrink-0 ${event.event_type === 'goal' ? 'text-yellow-400' : 'text-neutral-500'}`} />}
                <span className={`font-semibold text-sm ${event.event_type === 'goal' ? 'text-yellow-400' : event.event_type === 'period_end' ? 'text-neutral-500' : 'text-neutral-50'}`}>
                  {EVENT_LABELS[event.event_type] || event.event_type}
                </span>
                {event.note && <span className="text-neutral-400 text-xs ml-1">— {event.note}</span>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-neutral-500 text-xs">P{event.period} {event.game_time}</span>
                {match_url && event.event_type !== 'period_end' && (
                  <a
                    href={buildVideoLink(match_url, event.video_timestamp)}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-ember-500/10 text-ember-400 text-xs px-2 py-1 rounded-lg font-semibold"
                  >
                    ▶
                  </a>
                )}
              </div>
            </div>
          );})}
          {!showFullLog && chronoEvents.length > 5 && (
            <button onClick={() => setShowFullLog(true)} className="text-neutral-500 text-xs mt-2 w-full text-center">
              + {chronoEvents.length - 5} fler händelser
            </button>
          )}
        </div>

        {track_mode !== 'team' && (
          <button
            onClick={() => setShowReport(true)}
            className="w-full py-4 bg-neutral-800 border border-neutral-700 text-neutral-100 rounded-2xl font-black text-lg active:scale-95 transition"
          >
            Visa Performance Report
          </button>
        )}

        {/* Export */}
        <div className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 shadow-sm">
          {!showExportOptions ? (
            <button
              onClick={() => setShowExportOptions(true)}
              className="w-full py-3 bg-neutral-800 text-neutral-100 rounded-xl font-semibold active:scale-95 transition"
            >
              ⬇ Exportera som...
            </button>
          ) : (
            <>
              <h2 className="text-neutral-50 font-black text-base mb-3">Exportera som</h2>
              <div className="flex flex-col gap-2">
                <button onClick={handleCopy} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold active:scale-95 transition">
                  {copied ? '✓ Kopierat!' : '📋 Kopiera som text'}
                </button>
                <button onClick={() => exportAsJSON(session)} className="w-full py-3 bg-ember-600 text-white rounded-xl font-semibold active:scale-95 transition">
                  ⬇ Ladda ner JSON
                </button>
                <button onClick={() => exportAsCSV(session)} className="w-full py-3 bg-neutral-800 text-neutral-300 rounded-xl font-semibold active:scale-95 transition">
                  ⬇ Ladda ner CSV
                </button>
              </div>
            </>
          )}
        </div>

        <button onClick={onNewMatch} className="w-full py-4 bg-ember-600 text-white rounded-2xl font-black text-lg active:scale-95 transition">
          + Ny match
        </button>
      </div>

      {showReport && (
        <PlayerPerformanceReport session={session} onClose={() => setShowReport(false)} />
      )}
    </div>
  );
}
