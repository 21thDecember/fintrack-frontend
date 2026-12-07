export type EnglishSkill =
  | 'LISTENING'
  | 'SPEAKING'
  | 'READING'
  | 'WRITING'
  | 'VOCABULARY'
  | 'GRAMMAR'

export type EnglishSessionMode =
  | 'EXTENSIVE'
  | 'INTENSIVE'
  | 'SHADOWING'
  | 'DICTATION'
  | 'FREE_TALK'
  | 'ROLEPLAY'
  | 'RETELLING'
  | 'TECHNICAL'
  | 'JOURNAL'
  | 'REVIEW'
  | 'QUIZ'
  | 'INTERVIEW_PRACTICE'

export interface EnglishGoal {
  id: string
  title: string
  description?: string
  targetType: string
  targetValue: number
  targetUnit: string
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED'
  createdAt?: string
}

export interface EnglishResource {
  id: string
  title: string
  resourceType: 'ARTICLE' | 'VIDEO' | 'AUDIO' | 'BOOK' | 'COURSE' | 'TEXT' | 'OTHER'
  url?: string
  contentText?: string
  author?: string
  estimatedLevel?: string
  tags?: string
  notes?: string
  status: string
  createdAt?: string
}

export interface EnglishSession {
  id: string
  skill: EnglishSkill
  mode: EnglishSessionMode
  title: string
  goalId?: string
  resourceId?: string
  startedAt: string
  completedAt?: string
  durationSeconds: number
  selfRating?: number
  difficulty?: string
  outcomeNotes?: string
  status: 'STARTED' | 'COMPLETED' | 'ABANDONED'
}

export interface EnglishVocabularyItem {
  id: string
  term: string
  itemType: 'WORD' | 'PHRASE' | 'COLLOCATION' | 'IDIOM' | 'SENTENCE_PATTERN'
  pronunciationText?: string
  definitionEnglish?: string
  meaningVietnamese?: string
  exampleSentence?: string
  learnerExample?: string
  partOfSpeech?: string
  collocations?: string
  wordFamily?: string
  synonyms?: string
  tags?: string
  level?: string
  status: 'ACTIVE' | 'MASTERED' | 'ARCHIVED'
  nextReviewAt: string
  intervalDays: number
  reviewCount: number
  lapseCount: number
}

export interface EnglishDashboard {
  sessionsCompletedThisWeek: number
  minutesThisWeek: number
  minutesBySkill: Record<EnglishSkill, number>
  dueReviewCount: number
  activeGoals: EnglishGoal[]
  recentResources: EnglishResource[]
  recentSessions: EnglishSession[]
}
