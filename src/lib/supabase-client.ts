import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export const createClient = () => createClientComponentClient()

export type Profile = {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  plan: 'free' | 'starter' | 'pro' | 'agency'
  analyses_used: number
  analyses_limit: number
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  created_at: string
  updated_at: string
}

export type Analysis = {
  id: string
  user_id: string
  url: string
  platform: 'instagram' | 'tiktok' | 'youtube' | 'twitter' | 'linkedin' | 'other'
  category: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  result: AnalysisResult | null
  created_at: string
  updated_at: string
}

export type AnalysisResult = {
  score:           number
  sentiment:       'positive' | 'neutral' | 'negative'
  engagement_rate: number
  reach_estimate:  number
  hashtags:        string[]
  keywords:        string[]
  recommendations: string[]
  summary:         string
  metrics: {
    likes:    number
    comments: number
    shares:   number
    views:    number
  }
}