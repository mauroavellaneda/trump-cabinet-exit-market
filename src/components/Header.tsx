import { Flame, Wallet, User, LogOut } from 'lucide-react'
import { useGameStore } from '../store'
import { useAuthStore } from '../lib/auth'

export function Header() {
  const { balance } = useGameStore()
  const { username, signOut } = useAuthStore()

  return (
    <header className="bg-navy-950/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Flame className="w-8 h-8 text-alert-red" />
            <Flame className="w-8 h-8 text-gold-400 absolute top-0 left-0 opacity-50 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display text-xl md:text-2xl font-bold tracking-wider uppercase">
              <span className="text-white">Trump Cabinet</span>{' '}
              <span className="text-alert-red">Exit Market</span>
            </h1>
            <p className="text-xs text-gray-400 font-mono hidden md:block">
              Who's getting fired next? Place your bets.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="glass-panel px-4 py-2 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-gold-400" />
            <span className="font-mono font-bold text-gold-400">
              {balance.toLocaleString()}
            </span>
            <span className="text-xs text-gray-400">FC</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-sm text-gray-300">
            <User className="w-4 h-4" />
            <span className="font-mono">{username}</span>
          </div>
          <button
            onClick={signOut}
            className="text-gray-500 hover:text-gray-300 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  )
}
