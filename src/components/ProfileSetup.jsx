import { useState } from 'react';

const POSITIONS = ['Back', 'Forward', 'Centerforward'];

export default function ProfileSetup({ onSave, onSkip }) {
  const [position, setPosition] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthDay, setBirthDay] = useState('');
  const [saving, setSaving] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 25 }, (_, i) => currentYear - 8 - i);
  const months = [
    'Januari','Februari','Mars','April','Maj','Juni',
    'Juli','Augusti','September','Oktober','November','December'
  ];
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  async function handleSave() {
    if (!position || !birthYear || !birthMonth || !birthDay) return;
    setSaving(true);
    const birth_date = `${birthYear}-${String(birthMonth).padStart(2,'0')}-${String(birthDay).padStart(2,'0')}`;
    await onSave({ position, birth_date });
    setSaving(false);
  }

  const complete = position && birthYear && birthMonth && birthDay;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-gray-900">Din spelarprofil</h1>
        <p className="text-gray-500 text-sm mt-2 leading-relaxed">
          Ju mer info du fyller i, desto bättre statistik och jämförelser får du.
          Du kan alltid ändra detta senare.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <label className="text-gray-700 text-sm font-semibold block mb-2">Position</label>
          <div className="flex flex-col gap-2">
            {POSITIONS.map(p => (
              <button
                key={p}
                onClick={() => setPosition(p)}
                className={`py-4 rounded-xl font-bold text-base transition active:scale-95 ${position === p ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-gray-700 text-sm font-semibold block mb-2">Spelarens födelsedatum</label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <select
                value={birthYear}
                onChange={e => setBirthYear(e.target.value)}
                className="w-full bg-white text-gray-900 rounded-xl p-3 border border-gray-200 focus:border-blue-500 outline-none text-sm"
              >
                <option value="">År</option>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <select
                value={birthMonth}
                onChange={e => setBirthMonth(e.target.value)}
                className="w-full bg-white text-gray-900 rounded-xl p-3 border border-gray-200 focus:border-blue-500 outline-none text-sm"
              >
                <option value="">Månad</option>
                {months.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
              </select>
            </div>
            <div>
              <select
                value={birthDay}
                onChange={e => setBirthDay(e.target.value)}
                className="w-full bg-white text-gray-900 rounded-xl p-3 border border-gray-200 focus:border-blue-500 outline-none text-sm"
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
          className="w-full py-4 bg-blue-600 text-white font-black text-lg rounded-2xl active:scale-95 transition disabled:opacity-40"
        >
          {saving ? 'Sparar...' : 'Spara profil'}
        </button>
        <button
          onClick={onSkip}
          className="w-full py-3 text-gray-400 text-sm font-semibold"
        >
          Hoppa över för nu
        </button>
      </div>
    </div>
  );
}
