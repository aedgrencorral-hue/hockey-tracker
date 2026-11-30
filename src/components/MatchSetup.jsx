import { useState } from 'react';
import { parseSvenskHockeyUrl } from '../utils/scraper';
import { POSITION_OPTIONS, getDefaultTagConfig } from '../lib/positionDefaults';
import TagCustomizer from './TagCustomizer';

export default function MatchSetup({ onStart, onBack, profile }) {
  const [url, setUrl] = useState('');
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [offsetMins, setOffsetMins] = useState(2);
  const [offsetSecs, setOffsetSecs] = useState(0);
  const [trackedTeam, setTrackedTeam] = useState('home');
  const [trackMode, setTrackMode] = useState(null);
  const [playerName, setPlayerName] = useState(profile?.player_name || '');
  const [position, setPosition] = useState(null);
  const [tagConfig, setTagConfig] = useState(null);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [urlError, setUrlError] = useState('');

  const canStart = homeTeam && awayTeam && trackMode
    && (trackMode !== 'player' || (playerName.trim() && position));

  function currentTagConfig() {
    if (tagConfig) return tagConfig;
    return getDefaultTagConfig({ trackMode, position });
  }

  function handlePositionChange(p) {
    setPosition(p);
    setTagConfig(null); // tillbaka till den nya positionens standard tills man anpassar igen
  }

  function handleUrlChange(val) {
    setUrl(val);
    if (!val) { setUrlError(''); return; }
    const { valid } = parseSvenskHockeyUrl(val);
    setUrlError(valid ? '' : 'Klistra in en giltig länk från svenskhockey.tv');
  }

  function handleStart() {
    if (!canStart) return;
    const { matchId } = parseSvenskHockeyUrl(url);
    const videoOffset = (parseInt(offsetMins) || 0) * 60 + (parseInt(offsetSecs) || 0);
    onStart({
      match_url: url,
      match_id: matchId,
      home_team: homeTeam,
      away_team: awayTeam,
      date,
      video_offset: videoOffset,
      track_mode: trackMode,
      tracked_player_name: trackMode === 'player' ? playerName.trim() : null,
      tag_config: currentTagConfig(),
    });
  }

  return (
    <div className="min-h-screen bg-neutral-950 p-4 flex flex-col gap-6">
      <div className="pt-8">
        {onBack && (
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-100 text-xl flex items-center justify-center mb-4 active:scale-90 transition"
            aria-label="Tillbaka"
          >
            ←
          </button>
        )}
        <h1 className="font-display uppercase tracking-wide text-3xl font-bold text-neutral-50">🏒 Hockey Tracker</h1>
        <p className="text-neutral-400 text-sm mt-1">Spåra matchen live — synkat med videon</p>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <label className="text-neutral-300 text-sm font-semibold block mb-2">SvenskHockey.tv länk</label>
          <textarea
            rows={3}
            value={url}
            onChange={e => handleUrlChange(e.target.value)}
            placeholder="https://www.svenskhockey.tv/watch/..."
            className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-4 text-base border border-neutral-800 focus:border-ember-500 outline-none resize-none placeholder-neutral-600"
          />
          {urlError && <p className="text-red-400 text-xs mt-1">{urlError}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-neutral-300 text-sm font-semibold block mb-2">Hemmalag</label>
            <input
              value={homeTeam}
              onChange={e => setHomeTeam(e.target.value)}
              placeholder="Frölunda"
              className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-3 text-base border border-neutral-800 focus:border-ember-500 outline-none placeholder-neutral-600"
            />
          </div>
          <div>
            <label className="text-neutral-300 text-sm font-semibold block mb-2">Bortalag</label>
            <input
              value={awayTeam}
              onChange={e => setAwayTeam(e.target.value)}
              placeholder="Djurgården"
              className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-3 text-base border border-neutral-800 focus:border-ember-500 outline-none placeholder-neutral-600"
            />
          </div>
        </div>

        <div>
          <label className="text-neutral-300 text-sm font-semibold block mb-2">Matchdatum</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-3 text-base border border-neutral-800 focus:border-ember-500 outline-none"
          />
        </div>

        <div>
          <label className="text-neutral-300 text-sm font-semibold block mb-2">Vad vill du följa?</label>
          <div className="flex gap-2">
            {[
              { v: 'team', label: '🏒 Laget' },
              { v: 'player', label: '👤 En spelare' },
            ].map(({ v, label }) => (
              <button
                key={v}
                onClick={() => { setTrackMode(v); setTagConfig(null); }}
                className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${trackMode === v ? 'bg-ember-600 text-white' : 'bg-neutral-800 text-neutral-300'}`}
              >
                {label}
              </button>
            ))}
          </div>
          {trackMode === 'player' && (
            <>
              <input
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                placeholder="Spelarens namn eller nummer"
                className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-3 text-base border border-neutral-800 focus:border-ember-500 outline-none mt-2 placeholder-neutral-600"
              />
              <label className="text-neutral-300 text-sm font-semibold block mb-2 mt-3">Position</label>
              <div className="flex gap-2">
                {POSITION_OPTIONS.map(({ id, label }) => (
                  <button
                    key={id}
                    onClick={() => handlePositionChange(id)}
                    className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${position === id ? 'bg-ember-600 text-white' : 'bg-neutral-800 text-neutral-300'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
          {trackMode && (trackMode === 'team' || position) && (
            <button
              onClick={() => setShowCustomizer(true)}
              className="w-full py-3 mt-3 bg-neutral-900 border border-neutral-800 text-neutral-300 rounded-xl font-semibold text-sm active:scale-95 transition shadow-sm"
            >
              ⚙ Anpassa taggningar ({currentTagConfig().activeTags.length} aktiva)
            </button>
          )}
        </div>

        <div>
          <label className="text-neutral-300 text-sm font-semibold block mb-2">Spårat lag</label>
          <div className="flex gap-2">
            {['home', 'away', 'both'].map(v => (
              <button
                key={v}
                onClick={() => setTrackedTeam(v)}
                className={`flex-1 py-3 rounded-xl font-semibold text-sm transition ${trackedTeam === v ? 'bg-ember-600 text-white' : 'bg-neutral-800 text-neutral-300'}`}
              >
                {v === 'home' ? homeTeam || 'Hemma' : v === 'away' ? awayTeam || 'Borta' : 'Båda'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-neutral-900 rounded-xl p-4 flex flex-col gap-3 border border-neutral-800 shadow-sm">
          <p className="text-neutral-300 font-semibold text-sm">Videoinställningar</p>
          <div>
            <label className="text-neutral-500 text-xs block mb-2">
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
                  className="w-full bg-neutral-950 text-neutral-50 rounded-lg p-3 text-base border border-neutral-800 focus:border-ember-500 outline-none text-center"
                />
                <p className="text-neutral-500 text-xs text-center mt-1">minuter</p>
              </div>
              <span className="text-neutral-50 text-2xl font-black mb-4">:</span>
              <div className="flex-1">
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={offsetSecs}
                  onChange={e => setOffsetSecs(e.target.value)}
                  className="w-full bg-neutral-950 text-neutral-50 rounded-lg p-3 text-base border border-neutral-800 focus:border-ember-500 outline-none text-center"
                />
                <p className="text-neutral-500 text-xs text-center mt-1">sekunder</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={handleStart}
        disabled={!canStart}
        className="w-full py-5 rounded-2xl bg-ember-600 text-white font-black text-xl disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition"
      >
        Starta match ▶
      </button>

      {showCustomizer && (
        <TagCustomizer
          tagConfig={currentTagConfig()}
          trackMode={trackMode}
          onChange={setTagConfig}
          onClose={() => setShowCustomizer(false)}
        />
      )}
    </div>
  );
}
