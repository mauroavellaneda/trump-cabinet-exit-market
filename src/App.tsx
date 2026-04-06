import { useEffect } from 'react'
import { Ticker } from './components/Ticker'
import { Header } from './components/Header'
import { HeatMap } from './components/HeatMap'
import { NewsFeed } from './components/NewsFeed'
import { Leaderboard } from './components/Leaderboard'
import { MyBets } from './components/MyBets'
import { AuthGate } from './components/AuthGate'
import { useAuthStore } from './lib/auth'
import { useGameStore } from './store'
import { Zap, Shield, Loader2 } from 'lucide-react'

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-gold-400 animate-spin" />
    </div>
  )
}

function Dashboard() {
  const { user } = useAuthStore()
  const { fetchMarketOdds, fetchUserData, subscribeRealtime } = useGameStore()

  useEffect(() => {
    fetchMarketOdds()
    if (user) fetchUserData(user.id)
  }, [user])

  useEffect(() => {
    const unsubscribe = subscribeRealtime()
    return unsubscribe
  }, [])

  return (
    <div className="min-h-screen bg-navy-900">
      <Ticker />
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Banner */}
        <div className="glass-panel p-6 md:p-8 mb-8 border border-alert-red/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-alert-red/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gold-400/5 rounded-full blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-5 h-5 text-gold-400" />
              <span className="text-xs font-mono text-gold-400 uppercase tracking-widest">
                Live Prediction Market — Realtime
              </span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white uppercase mb-2">
              Who Gets Fired Next?
            </h2>
            <p className="text-gray-400 max-w-2xl text-sm md:text-base">
              Use your <span className="text-gold-400 font-bold">1,000 Freedom Credits</span> to bet on
              which Trump cabinet member will be the next to be fired or resign. Dynamic odds powered by
              parimutuel betting — when someone bets on Kash Patel, the Trump Meter moves for everyone.
            </p>
            <div className="flex items-center gap-2 mt-4 text-xs text-gray-500 font-mono">
              <Shield className="w-4 h-4" />
              <span>Virtual currency only — no real money involved</span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <HeatMap />
          </div>
          <div className="space-y-6">
            <MyBets />
            <NewsFeed />
            <Leaderboard />
          </div>
        </div>
      </main>

      <footer className="border-t border-white/5 bg-navy-950/50 py-6 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-gray-500 font-mono">
            THE TRUMP CABINET EXIT MARKET — A social prediction game using virtual currency.
            Not affiliated with any political party or government entity. For entertainment purposes only.
          </p>
          <p className="text-xs text-gray-600 font-mono mt-2">
            &copy; 2025 Freedom Credits Inc. (not real)
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  const { user, loading, initialize } = useAuthStore()

  useEffect(() => {
    initialize()
  }, [])

  if (loading) return <LoadingScreen />
  if (!user) return <AuthGate />
  return <Dashboard />
}
