export interface Database {
  public: {
    Tables: {
      officials: {
        Row: {
          id: string
          name: string
          role: string
          image_url: string
          status: 'Active' | 'Fired' | 'Resigned'
          is_high_risk: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['officials']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['officials']['Insert']>
      }
      market_odds: {
        Row: {
          id: string
          official_id: string
          leave_pool: number
          stay_pool: number
          current_probability: number
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['market_odds']['Row'], 'id' | 'updated_at'>
        Update: Partial<Database['public']['Tables']['market_odds']['Insert']>
      }
      profiles: {
        Row: {
          id: string
          username: string
          balance: number
          total_winnings: number
          created_at: string
        }
        Insert: {
          id: string
          username: string
          balance?: number
          total_winnings?: number
        }
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
      }
      user_bets: {
        Row: {
          id: string
          user_id: string
          official_id: string
          amount: number
          prediction: 'LEAVE' | 'STAY'
          settled: boolean
          payout: number | null
          created_at: string
        }
        Insert: {
          user_id: string
          official_id: string
          amount: number
          prediction: 'LEAVE' | 'STAY'
        }
        Update: Partial<{
          settled: boolean
          payout: number | null
        }>
      }
    }
    Views: {
      leaderboard: {
        Row: {
          user_id: string
          username: string
          balance: number
          total_bets: number
          win_rate: number
        }
      }
    }
    Functions: {
      place_bet: {
        Args: {
          p_user_id: string
          p_official_id: string
          p_amount: number
          p_prediction: 'LEAVE' | 'STAY'
        }
        Returns: {
          success: boolean
          new_balance: number
          new_leave_pool: number
          new_stay_pool: number
          new_probability: number
        }
      }
    }
  }
}
