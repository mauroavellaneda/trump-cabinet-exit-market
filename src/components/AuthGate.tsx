import { useState } from 'react'
import { Flame, LogIn, UserPlus, Zap } from 'lucide-react'
import { useAuthStore } from '../lib/auth'

export function AuthGate() {
  const { signInAnonymously, signInWithEmail, signUpWithEmail } = useAuthStore()
  const [mode, setMode] = useState<'landing' | 'login' | 'signup'>('landing')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleAnonymous = async () => {
    setSubmitting(true)
    await signInAnonymously()
    setSubmitting(false)
  }

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    if (mode === 'login') {
      const res = await signInWithEmail(email, password)
      if (res.error) setError(res.error)
    } else {
      const res = await signUpWithEmail(email, password, username || 'Player')
      if (res.error) setError(res.error)
    }
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4">
      <div className="glass-panel border border-white/10 max-w-md w-full p-8 space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Flame className="w-12 h-12 text-alert-red" />
              <Flame className="w-12 h-12 text-gold-400 absolute top-0 left-0 opacity-50 animate-pulse" />
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-wider uppercase">
            <span className="text-white">Trump Cabinet</span>{' '}
            <span className="text-alert-red">Exit Market</span>
          </h1>
          <p className="text-sm text-gray-400 font-mono mt-2">
            Who gets fired next? Place your bets.
          </p>
        </div>

        {mode === 'landing' && (
          <div className="space-y-3">
            <button
              onClick={handleAnonymous}
              disabled={submitting}
              className="w-full py-3 bg-alert-red hover:bg-alert-red-dark text-white font-display font-bold text-lg uppercase tracking-wider rounded-lg transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Zap className="w-5 h-5" />
              {submitting ? 'Entering...' : 'Play Now — No Sign Up'}
            </button>
            <p className="text-xs text-gray-500 text-center font-mono">
              Start instantly with 1,000 Freedom Credits
            </p>
            <div className="border-t border-white/10 pt-4 space-y-2">
              <button
                onClick={() => setMode('login')}
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <LogIn className="w-4 h-4" />
                Sign In with Email
              </button>
              <button
                onClick={() => setMode('signup')}
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <UserPlus className="w-4 h-4" />
                Create Account
              </button>
            </div>
          </div>
        )}

        {(mode === 'login' || mode === 'signup') && (
          <form onSubmit={handleEmail} className="space-y-3">
            {mode === 'signup' && (
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 bg-navy-900 border border-white/10 rounded-lg text-sm font-mono text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50"
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-navy-900 border border-white/10 rounded-lg text-sm font-mono text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-navy-900 border border-white/10 rounded-lg text-sm font-mono text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50"
              required
              minLength={6}
            />
            {error && (
              <p className="text-xs text-alert-red font-mono">{error}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gold-400 hover:bg-gold-500 text-navy-900 font-display font-bold uppercase tracking-wider rounded-lg transition-all disabled:opacity-50"
            >
              {submitting ? 'Loading...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
            <button
              type="button"
              onClick={() => { setMode('landing'); setError('') }}
              className="w-full py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Back
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
