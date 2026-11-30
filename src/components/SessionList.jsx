export default function SessionList({ sessions, loadingCloud, profile, guestMode, onSelect, onDelete, onNewMatch, onSignOut, onEditProfile }) {
  return (
    <div className="min-h-screen bg-neutral-950">
      <div className="bg-neutral-950 border-b border-neutral-800 px-4 pt-safe pb-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h1 className="font-display uppercase tracking-wide text-neutral-50 font-bold text-2xl">Mina matcher</h1>
          <div className="flex items-center gap-2">
            <button onClick={onEditProfile} className="text-neutral-300 text-xs font-semibold bg-neutral-800 px-3 py-1.5 rounded-lg">
              Min profil
            </button>
            <button onClick={onSignOut} className="text-neutral-300 text-xs font-semibold bg-neutral-800 px-3 py-1.5 rounded-lg">
              {guestMode ? 'Avsluta gästläge' : 'Logga ut'}
            </button>
          </div>
        </div>
        {guestMode && (
          <p className="text-amber-400 text-xs mt-1">⚠ Gästläge: matcher sparas bara på denna enhet, inte i molnet</p>
        )}
        {profile && (
          <p className="text-neutral-400 text-xs mt-1">{profile.position} · {profile.birth_date?.slice(0,4)}</p>
        )}
        {!profile && (
          <button onClick={onEditProfile} className="text-ember-400 text-xs mt-1">
            + Fyll i din spelarprofil för bättre statistik
          </button>
        )}
      </div>

      <div className="p-4 flex flex-col gap-3">
        <button
          onClick={onNewMatch}
          className="w-full py-4 bg-ember-600 text-white rounded-2xl font-black text-base active:scale-95 transition"
        >
          + Ny match
        </button>

        {loadingCloud && (
          <p className="text-neutral-400 text-center text-sm py-2">Hämtar dina matcher...</p>
        )}

        {!loadingCloud && sessions.length === 0 && (
          <p className="text-neutral-500 text-center py-12 text-sm">Inga sparade matcher ännu</p>
        )}

        {sessions.map(session => (
          <div
            key={session.id}
            className="bg-neutral-900 rounded-2xl p-4 border border-neutral-800 shadow-sm active:bg-neutral-800 transition"
          >
            <div className="flex items-start justify-between" onClick={() => onSelect(session)}>
              <div className="flex-1 min-w-0">
                <p className="text-neutral-50 font-bold text-base truncate">
                  {session.home_team} vs {session.away_team}
                </p>
                <p className="text-neutral-400 text-sm">{session.date}</p>
                <div className="flex gap-3 mt-2 text-xs text-neutral-400">
                  <span>🏒 {session.stats?.shots || 0} skott</span>
                  <span>⚽ {session.stats?.goals || 0} mål</span>
                  <span>📝 {session.events?.length || 0} händelser</span>
                </div>
              </div>
              <span className="text-neutral-600 text-2xl ml-2">›</span>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); if (confirm('Ta bort denna match?')) onDelete(session.id); }}
              className="mt-3 text-red-400 text-xs font-semibold"
            >
              Ta bort
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
