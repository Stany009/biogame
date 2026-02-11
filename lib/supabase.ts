import { createClient } from '@supabase/supabase-js'

// These will come from your Supabase project settings
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface LeaderboardEntry {
  id?: number
  name: string
  total_time: number
  score: number
  hero_class: string
  timestamp: string
  created_at?: string
}
