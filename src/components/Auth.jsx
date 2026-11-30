import { useState } from 'react'
import logo from '../assets/future-academy-logo.png'

export default function Auth({ onSignIn, onSignUp, onGuest }) {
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
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center p-6">
      <div className="mb-10 text-center">
        <img src={logo} alt="Future Academy" className="h-16 w-auto mx-auto mb-2" />
        <h1 className="text-4xl font-black">🏒</h1>
        <h2 className="font-display uppercase tracking-wide text-3xl font-bold text-neutral-50 mt-2">Hockey Tracker</h2>
        <p className="text-neutral-400 text-sm mt-1">Spåra matcher live, synkat med videon</p>
      </div>

      <div className="bg-neutral-900 rounded-2xl p-6 border border-neutral-800 shadow-sm">
        <div className="flex mb-6 bg-neutral-800 rounded-xl p-1">
          <button
            onClick={() => { setMode('login'); setError(''); setSuccess('') }}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === 'login' ? 'bg-ember-600 text-white' : 'text-neutral-400'}`}
          >
            Logga in
          </button>
          <button
            onClick={() => { setMode('signup'); setError(''); setSuccess('') }}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${mode === 'signup' ? 'bg-ember-600 text-white' : 'text-neutral-400'}`}
          >
            Skapa konto
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-neutral-400 text-xs font-semibold block mb-1">E-post</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="din@email.se"
              className="w-full bg-neutral-950 text-neutral-50 rounded-xl p-4 border border-neutral-800 focus:border-ember-500 outline-none text-base placeholder-neutral-600"
            />
          </div>
          <div>
            <label className="text-neutral-400 text-xs font-semibold block mb-1">Lösenord</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              minLength={6}
              className="w-full bg-neutral-950 text-neutral-50 rounded-xl p-4 border border-neutral-800 focus:border-ember-500 outline-none text-base placeholder-neutral-600"
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-800 text-red-400 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-emerald-500/10 border border-emerald-800 text-emerald-400 text-sm rounded-xl px-4 py-3">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-ember-600 text-white font-black text-lg rounded-2xl active:scale-95 transition disabled:opacity-50 mt-2"
          >
            {loading ? '...' : mode === 'login' ? 'Logga in' : 'Skapa konto'}
          </button>
        </form>
      </div>

      {onGuest && (
        <button
          onClick={onGuest}
          className="w-full py-3 text-neutral-500 text-sm font-semibold mt-6"
        >
          Testa appen som gäst (sparas bara på denna enhet)
        </button>
      )}
    </div>
  )
}
