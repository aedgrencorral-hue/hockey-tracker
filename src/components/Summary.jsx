import { buildVideoLink } from '../utils/timestampUtils';
import { exportAsJSON, exportAsCSV, copyAsText } from '../utils/exportUtils';
import { useSweHockeyStats } from '../hooks/useSweHockeyStats';
import { useEffect, useState } from 'react';

const EVENT_LABELS = {
  shot: '🏒 Skott', shot_on_goal: '🎯 Skott på mål', goal: '⚽ MÅL',
  pass_attempt: '🔄 Passningsförsök', pass_completed: '✅ Passning framgången',
  hit: '💥 Tackling', toi_start: '⏱ På is', toi_stop: '⏱ Av is',
  penalty_2: '🟨 Utvisning 2 min', penalty_4: '🟨 Utvisning 4 min',
  penalty_5: '🟥 Utvisning 5 min', custom: '📝 Anteckning',
};

function StatRow({ label, value, sub }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-slate-800">
      <span className="text-slate-400 text-sm">{label}</span>
      <div className="text-right">
        <span className="text-white font-bold">{value}</span>
        {sub && <span className="text-slate-500 text-xs ml-1">{sub}</span>}
      </div>
    </div>
  );
}

export default function Summary({ session, onBack, onNewMatch }) {
  const { stats, events = [], match_url, home_team, away_team, date } = session;
  const { stats: sweStats, loading, fetchStats } = useSweHockeyStats();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (home_team && away_team && date) {
      fetchStats(home_team, away_team, date);
    }
  }, []);

  const shotAcc = stats.shots > 0 ? Math.round((stats.shotsOnGoal / stats.shots) * 100) : 0;
  const passAcc = stats.passAttempts > 0 ? Math.round((stats.passCompleted / stats.passAttempts) * 100) : 0;

  const chronoEvents = [...events].sort((a, b) => a.session_timestamp - b.session_timestamp);

  function handleCopy() {
    copyAsText(session);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-8">
      <div className="bg-slate-900 border-b border-slate-800 px-4 pt-safe pb-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="text-slate-400 text-2xl leading-none">‹</button>
          <div>
            <h1 className="text-white font-black text-lg">{home_team} vs {away_team}</h1>
            <p className="text-slate-400 text-sm">{date}</p>
          </div>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-6">
        {/* Your stats */}
        <div className="bg-slate-900 rounded-2xl p-4">
          <h2 className="text-white font-black text-base mb-3">Dina stats</h2>
          <StatRow label="Skott totalt" value={stats.shots} />
          <StatRow label="Skott på mål" value={stats.shotsOnGoal} />
          <StatRow label="Träffsäkerhet" value={`${shotAcc}%`} />
          <StatRow label="Mål" value={stats.goals} />
          <StatRow label="Passningsförsök" value={stats.passAttempts} />
          <StatRow label="Passningar framgångna" value={stats.passCompleted} />
          <StatRow label="Passningsprocent" value={`${passAcc}%`} />
          <StatRow label="Tackningar" value={stats.hits} />
          <StatRow label="Utvisningstid" value={`${stats.penaltyMinutes} min`} />
        </div>

        {/* SweHockey stats */}
        {loading && (
          <div className="bg-slate-900 rounded-2xl p-4 text-center text-slate-400 text-sm">
            Hämtar officiell matchdata...
          </div>
        )}
        {sweStats?.found && (
          <div className="bg-slate-900 rounded-2xl p-4">
            <h2 className="text-white font-black text-base mb-3">Officiell data</h2>
            {sweStats.score && <StatRow label="Slutresultat" value={sweStats.score} />}
            {sweStats.goals?.length > 0 && (
              <div className="mt-3">
                <p className="text-slate-400 text-xs font-semibold mb-2">MÅLSKYTTE</p>
                {sweStats.goals.map((g, i) => (
                  <div key={i} className="flex justify-between py-1.5 border-b border-slate-800">
                    <span className="text-white text-sm">{g.scorer}</span>
                    <span className="text-slate-400 text-sm">{g.team} — {g.time}</span>
                  </div>
                ))}
              </div>
            )}
            {sweStats.penalties?.length > 0 && (
              <div className="mt-3">
                <p className="text-slate-400 text-xs font-semibold mb-2">UTVISNINGAR</p>
                {sweStats.penalties.map((p, i) => (
                  <div key={i} className="flex justify-between py-1.5 border-b border-slate-800">
                    <span className="text-white text-sm">{p.player}</span>
                    <span className="text-slate-400 text-sm">{p.minutes} min — {p.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Full event log */}
        <div className="bg-slate-900 rounded-2xl p-4">
          <h2 className="text-white font-black text-base mb-3">Händelselogg ({events.length})</h2>
          {chronoEvents.length === 0 && <p className="text-slate-500 text-sm">Inga händelser loggade</p>}
          {chronoEvents.map(event => (
            <div key={event.id} className="flex items-center gap-3 py-2.5 border-b border-slate-800">
              <div className="flex-1 min-w-0">
                <span className={`font-semibold text-sm ${event.event_type === 'goal' ? 'text-yellow-400' : 'text-white'}`}>
                  {EVENT_LABELS[event.event_type] || event.event_type}
                </span>
                {event.note && <span className="text-slate-400 text-xs ml-1">— {event.note}</span>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-slate-400 text-xs">P{event.period} {event.game_time}</span>
                {match_url && (
                  <a
                    href={buildVideoLink(match_url, event.video_timestamp)}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-sky-900/50 text-sky-400 text-xs px-2 py-1 rounded-lg font-semibold"
                  >
                    ▶ Hoppa till klipp
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Export */}
        <div className="bg-slate-900 rounded-2xl p-4">
          <h2 className="text-white font-black text-base mb-3">Exportera</h2>
          <div className="flex flex-col gap-2">
            <button
              onClick={handleCopy}
              className="w-full py-3 bg-green-700 text-white rounded-xl font-semibold active:scale-95 transition"
            >
              {copied ? '✓ Kopierat!' : '📋 Kopiera som text'}
            </button>
            <button
              onClick={() => exportAsJSON(session)}
              className="w-full py-3 bg-sky-700 text-white rounded-xl font-semibold active:scale-95 transition"
            >
              ⬇ Ladda ner JSON
            </button>
            <button
              onClick={() => exportAsCSV(session)}
              className="w-full py-3 bg-slate-700 text-white rounded-xl font-semibold active:scale-95 transition"
            >
              ⬇ Ladda ner CSV
            </button>
          </div>
        </div>

        <button
          onClick={onNewMatch}
          className="w-full py-4 bg-sky-600 text-white rounded-2xl font-black text-lg active:scale-95 transition"
        >
          + Ny match
        </button>
      </div>
    </div>
  );
}
