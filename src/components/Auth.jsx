import { useState } from 'react'

export default function Auth({ onSignIn, onSignUp }) {
  const [mode, setMode] = useState('login') // login | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    if (mode === 'login') {
      const { error } = await onSignIn(email, password)
      if (error) setError(error.message)
    } else {
      const { error } = await onSignUp(email, password)
      if (error) setError(error.message)
      else setSuccess('Kolla din e-post och bekräfta kontot, logga sedan in.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center p-6">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-black text-white">🏒</h1>
        <h2 className="text-2xl font-black text-white mt-2">Hockey Tracker</h2>
        <p className="text-slate-400 text-sm mt-1">Spåra matcher live, synkat med videon</p>
      </div>

      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800">
        <div className="flex mb-6 bg-slate-800 rounded-xl p-1">
          <button
            onClick={() => { setMode('login'); setError(''); setSuccess('') }}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === 'login' ? 'bg-sky-600 text-white' : 'text-slate-400'}`}
          >
            Logga in
          </button>
          <button
            onClick={() => { setMode('signup'); setError(''); setSuccess('') }}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === 'signup' ? 'bg-sky-600 text-white' : 'text-slate-400'}`}
          >
            Skapa konto
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-slate-400 text-xs font-semibold block mb-1">E-post</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="din@email.se"
              className="w-full bg-slate-800 text-white rounded-xl p-4 border border-slate-700 focus:border-sky-500 outline-none text-base"
            />
          </div>
          <div>
            <label className="text-slate-400 text-xs font-semibold block mb-1">Lösenord</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              minLength={6}
              className="w-full bg-slate-800 text-white rounded-xl p-4 border border-slate-700 focus:border-sky-500 outline-none text-base"
            />
          </div>

          {error && (
            <div className="bg-red-900/40 border border-red-800 text-red-300 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-900/40 border border-green-800 text-green-300 text-sm rounded-xl px-4 py-3">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-sky-600 text-white font-black text-lg rounded-2xl active:scale-95 transition disabled:opacity-50 mt-2"
          >
            {loading ? '...' : mode === 'login' ? 'Logga in' : 'Skapa konto'}
          </button>
        </form>
      </div>
    </div>
  )
}
