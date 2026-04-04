export default function SessionList({ sessions, loadingCloud, profile, onSelect, onDelete, onNewMatch, onSignOut, onEditProfile }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-4 pt-safe pb-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-gray-900 font-black text-xl">Mina matcher</h1>
          <div className="flex items-center gap-2">
            <button onClick={onEditProfile} className="text-gray-700 text-xs font-semibold bg-gray-100 px-3 py-1.5 rounded-lg">
              Min profil
            </button>
            <button onClick={onSignOut} className="text-gray-700 text-xs font-semibold bg-gray-100 px-3 py-1.5 rounded-lg">
              Logga ut
            </button>
          </div>
        </div>
        {profile && (
          <p className="text-gray-500 text-xs mt-1">{profile.position} · {profile.birth_date?.slice(0,4)}</p>
        )}
        {!profile && (
          <button onClick={onEditProfile} className="text-blue-600 text-xs mt-1">
            + Fyll i din spelarprofil för bättre statistik
          </button>
        )}
      </div>

      <div className="p-4 flex flex-col gap-3">
        <button
          onClick={onNewMatch}
          className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black text-base active:scale-95 transition"
        >
          + Ny match
        </button>

        {loadingCloud && (
          <p className="text-gray-500 text-center text-sm py-2">Hämtar dina matcher...</p>
        )}

        {!loadingCloud && sessions.length === 0 && (
          <p className="text-gray-500 text-center py-12 text-sm">Inga sparade matcher ännu</p>
        )}

        {sessions.map(session => (
          <div
            key={session.id}
            className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm active:bg-gray-50 transition"
          >
            <div className="flex items-start justify-between" onClick={() => onSelect(session)}>
              <div className="flex-1 min-w-0">
                <p className="text-gray-900 font-bold text-base truncate">
                  {session.home_team} vs {session.away_team}
                </p>
                <p className="text-gray-500 text-sm">{session.date}</p>
                <div className="flex gap-3 mt-2 text-xs text-gray-500">
                  <span>🏒 {session.stats?.shots || 0} skott</span>
                  <span>⚽ {session.stats?.goals || 0} mål</span>
                  <span>📝 {session.events?.length || 0} händelser</span>
                </div>
              </div>
              <span className="text-gray-400 text-2xl ml-2">›</span>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); if (confirm('Ta bort denna match?')) onDelete(session.id); }}
              className="mt-3 text-red-500 text-xs font-semibold"
            >
              Ta bort
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
