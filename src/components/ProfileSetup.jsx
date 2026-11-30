import { useState } from 'react';

const POSITIONS = ['Back', 'Forward', 'Centerforward'];

export default function ProfileSetup({ onSave, onSkip, profile }) {
  const [playerName, setPlayerName] = useState(profile?.player_name || '');
  const [position, setPosition] = useState(profile?.position || '');
  const [birthYear, setBirthYear] = useState(profile?.birth_date?.slice(0, 4) || '');
  const [birthMonth, setBirthMonth] = useState(profile?.birth_date ? String(Number(profile.birth_date.slice(5, 7))) : '');
  const [birthDay, setBirthDay] = useState(profile?.birth_date ? String(Number(profile.birth_date.slice(8, 10))) : '');
  const [saving, setSaving] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 25 }, (_, i) => currentYear - 8 - i);
  const months = [
    'Januari','Februari','Mars','April','Maj','Juni',
    'Juli','Augusti','September','Oktober','November','December'
  ];
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  async function handleSave() {
    if (!playerName.trim() || !position || !birthYear || !birthMonth || !birthDay) return;
    setSaving(true);
    const birth_date = `${birthYear}-${String(birthMonth).padStart(2,'0')}-${String(birthDay).padStart(2,'0')}`;
    await onSave({ player_name: playerName.trim(), position, birth_date });
    setSaving(false);
  }

  const complete = playerName.trim() && position && birthYear && birthMonth && birthDay;

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center p-6">
      <div className="mb-8">
        <h1 className="font-display uppercase tracking-wide text-2xl font-bold text-neutral-50">Din spelarprofil</h1>
        <p className="text-neutral-400 text-sm mt-2 leading-relaxed">
          Ju mer info du fyller i, desto bättre statistik och jämförelser får du.
          Du kan alltid ändra detta senare.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <label className="text-neutral-300 text-sm font-semibold block mb-2">Spelarens namn</label>
          <input
            value={playerName}
            onChange={e => setPlayerName(e.target.value)}
            placeholder="För- och efternamn eller nummer"
            className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-4 border border-neutral-800 focus:border-ember-500 outline-none text-base placeholder-neutral-600"
          />
        </div>

        <div>
          <label className="text-neutral-300 text-sm font-semibold block mb-2">Position</label>
          <div className="flex flex-col gap-2">
            {POSITIONS.map(p => (
              <button
                key={p}
                onClick={() => setPosition(p)}
                className={`py-4 rounded-xl font-bold text-base transition active:scale-95 ${position === p ? 'bg-ember-600 text-white' : 'bg-neutral-900 text-neutral-300 border border-neutral-800'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-neutral-300 text-sm font-semibold block mb-2">Spelarens födelsedatum</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <select
                value={birthYear}
                onChange={e => setBirthYear(e.target.value)}
                className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-3 border border-neutral-800 focus:border-ember-500 outline-none text-sm"
              >
                <option value="">År</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <select
                value={birthMonth}
                onChange={e => setBirthMonth(e.target.value)}
                className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-3 border border-neutral-800 focus:border-ember-500 outline-none text-sm"
              >
                <option value="">Månad</option>
                {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <select
                value={birthDay}
                onChange={e => setBirthDay(e.target.value)}
                className="w-full bg-neutral-900 text-neutral-50 rounded-xl p-3 border border-neutral-800 focus:border-ember-500 outline-none text-sm"
              >
                <option value="">Dag</option>
                {days.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-8">
        <button
          onClick={handleSave}
          disabled={!complete || saving}
          className="w-full py-4 bg-ember-600 text-white font-black text-lg rounded-2xl active:scale-95 transition disabled:opacity-40"
        >
          {saving ? 'Sparar...' : 'Spara profil'}
        </button>
        <button
          onClick={onSkip}
          className="w-full py-3 text-neutral-500 text-sm font-semibold"
        >
          Hoppa över för nu
        </button>
      </div>
    </div>
  );
}
