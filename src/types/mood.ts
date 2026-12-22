import type { Component } from 'vue'
import { Angry, Frown, Meh, Smile, Laugh, BatteryLow, BatteryMedium, BatteryFull, Zap, Flame } from 'lucide-vue-next'
export interface MoodEntry {
  id: string
  userId: string
  recordedDate: string
  moodScore: number
  energyScore?: number | null
  note?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface MoodEntryRequest {
  recordedDate: string
  moodScore: number
  energyScore?: number | null
  note?: string | null
}

export interface MoodCalendarDay {
  date: string
  hasEntry: boolean
  id?: string | null
  moodScore?: number | null
  energyScore?: number | null
  note?: string | null
  hasJournal: boolean
}

export interface MoodStatistics {
  from: string
  to: string
  totalRecordedDays: number
  averageMood?: number | null
  averageEnergy?: number | null
  moodDistribution: Record<number, number>
  energyDistribution: Record<number, number>
  predominantMood: string
}

export const MOOD_CONFIG: Record<number, { label: string; icon: Component; color: string; desc: string }> = {
  1: { label: 'Terrible', icon: Angry, color: '#ef4444', desc: 'Stressed, exhausted, sad' },
  2: { label: 'Bad', icon: Frown, color: '#f97316', desc: 'A bit down, sluggish' },
  3: { label: 'Okay', icon: Meh, color: '#eab308', desc: 'Steady, calm day' },
  4: { label: 'Good', icon: Smile, color: '#10b981', desc: 'Positive, happy, productive' },
  5: { label: 'Great', icon: Laugh, color: '#06b6d4', desc: 'Full of energy, excited' }
}

export const ENERGY_CONFIG: Record<number, { label: string; icon: Component; desc: string }> = {
  1: { label: 'Very Low', icon: BatteryLow, desc: 'Need rest' },
  2: { label: 'Low', icon: BatteryMedium, desc: 'Slightly tired' },
  3: { label: 'Normal', icon: BatteryFull, desc: 'Enough to get work done' },
  4: { label: 'High', icon: Zap, desc: 'Motivated' },
  5: { label: 'Peak', icon: Flame, desc: 'Peak productivity' }
}
