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

export const MOOD_CONFIG: Record<number, { label: string; emoji: string; color: string; desc: string }> = {
  1: { label: 'Terrible', emoji: '😭', color: '#ef4444', desc: 'Stressed, exhausted, sad' },
  2: { label: 'Bad', emoji: '🙁', color: '#f97316', desc: 'A bit down, sluggish' },
  3: { label: 'Okay', emoji: '😐', color: '#eab308', desc: 'Steady, calm day' },
  4: { label: 'Good', emoji: '🙂', color: '#10b981', desc: 'Positive, happy, productive' },
  5: { label: 'Great', emoji: '😄', color: '#06b6d4', desc: 'Full of energy, excited' }
}

export const ENERGY_CONFIG: Record<number, { label: string; icon: string; desc: string }> = {
  1: { label: 'Very Low', icon: '🔋', desc: 'Need rest' },
  2: { label: 'Low', icon: '🪫', desc: 'Slightly tired' },
  3: { label: 'Normal', icon: '⚡', desc: 'Enough to get work done' },
  4: { label: 'High', icon: '⚡⚡', desc: 'Motivated' },
  5: { label: 'Peak', icon: '🔥', desc: 'Peak productivity' }
}
