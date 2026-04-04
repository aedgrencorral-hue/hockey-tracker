import { useState } from 'react';
import { parseSvenskHockeyUrl } from '../utils/scraper';

export default function MatchSetup({ onStart, onBack }) {
  const [url, setUrl] = useState('');
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [offsetMins, setOffsetMins] = useState(2);
  const [offsetSecs, setOffsetSecs] = useState(0);
  const [trackedTeam, setTrackedTeam] = useState('home');
  const [urlError, setUrlError] = useState('');

  function handleUrlChange(val) {
    setUrl(val);
    if (!val) { setUrlError(''); return; }
    const { valid } = parseSvenskHockeyUrl(val);
    setUrlError(valid ? '' : 'Klistra in en giltig länk från svenskhockey.tv');
  }

  function handleStart() {
    if (!homeTeam || !awayTeam) return;
    const { matchId } = parseSvenskHockeyUrl(url);
    const videoOffset = (parseInt(offsetMins) || 0) * 60 + (parseInt(offsetSecs) || 0);
    onStart({
      match_url: url,
      match_id: matchId,
      home_team: homeTeam,
      away_team: awayTeam,
      date,
      video_offset: videoOffset,
    });
  }

  return (
    <div className="min-h-screen bg-slate-950 p-4 flex flex-col gap-6">
      <div className="pt-8">
        {onBack && (
          <button onClick={onBack} className="text-slate-400 text-sm mb-4 flex items-center gap-1">
            ‹ Tillbaka
          </button>
        )}
        <h1 className="text-3xl font-black text-white tracking-tight">🏒 Hockey Tracker</h1>
        <p className="text-slate-400 text-sm mt-1">Spåra matchen live — synkat med videon</p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="text-slate-300 text-sm font-semibold block mb-2">SvenskHockey.tv länk</label>
          <textarea
            rows={3}
            value={url}
            onChange={e => handleUrlChange(e.target.value)}
            placeholder="https://www.svenskhockey.tv/watch/..."
            className="w-full bg-slate-800 text-white rounded-xl p-4 text-base border border-slate-700 focus:border-sky-500 outline-none resize-none placeholder-slate-500"
          />
          {urlError && <p className="text-red-400 text-xs mt-1">{urlError}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-slate-300 text-sm font-semibold block mb-2">Hemmalag</label>
            <input
              value={homeTeam}
              onChange={e => setHomeTeam(e.target.value)}
              placeholder="Frölunda"
              className="w-full bg-slate-800 text-white rounded-xl p-3 text-base border border-slate-700 focus:border-sky-500 outline-none"
            />
          </div>
          <div>
            <label className="text-slate-300 text-sm font-semibold block mb-2">Bortalag</label>
            <input
              value={awayTeam}
              onChange={e => setAwayTeam(e.target.value)}
              placeholder="Djurgården"
              className="w-full bg-slate-800 text-white rounded-xl p-3 text-base border border-slate-700 focus:border-sky-500 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-slate-300 text-sm font-semibold block mb-2">Matchdatum</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full bg-slate-800 text-white rounded-xl p-3 text-base border border-slate-700 focus:border-sky-500 outline-none"
          />
        </div>

        <div>
          <label className="text-slate-300 text-sm font-semibold block mb-2">Spårat lag</label>
          <div className="flex gap-2">
            {['home', 'away', 'both'].map(v => (
              <button
                key={v}
                onClick={() => setTrackedTeam(v)}
                className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${trackedTeam === v ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}`}
              >
                {v === 'home' ? homeTeam || 'Hemma' : v === 'away' ? awayTeam || 'Borta' : 'Båda'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 rounded-xl p-4 flex flex-col gap-3 border border-slate-800">
          <p className="text-slate-300 font-semibold text-sm">Videoinställningar</p>
          <div>
            <label className="text-slate-400 text-xs block mb-2">
              Hur långt in i videon startar period 1? (tid innan nedsläpp)
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={offsetMins}
                  onChange={e => setOffsetMins(e.target.value)}
                  className="w-full bg-slate-800 text-white rounded-lg p-3 text-base border border-slate-700 focus:border-sky-500 outline-none text-center"
                />
                <p className="text-slate-500 text-xs text-center mt-1">minuter</p>
              </div>
              <span className="text-white text-2xl font-black mb-4">:</span>
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={offsetSecs}
                  onChange={e => setOffsetSecs(e.target.value)}
                  className="w-full bg-slate-800 text-white rounded-lg p-3 text-base border border-slate-700 focus:border-sky-500 outline-none text-center"
                />
                <p className="text-slate-500 text-xs text-center mt-1">sekunder</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleStart}
        disabled={!homeTeam || !awayTeam}
        className="w-full py-5 rounded-2xl bg-sky-600 text-white font-black text-xl disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition"
      >
        Starta match ▶
      </button>
    </div>
  );
}
