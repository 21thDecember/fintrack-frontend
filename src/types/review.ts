export type ReviewStatus = 'DRAFT' | 'COMPLETED'

export interface WeeklyReview {
  id: string
  userId: string
  weekStartDate: string
  weekEndDate: string
  summary?: string | null
  content?: string | null
  wins?: string | null
  challenges?: string | null
  lessonsLearned?: string | null
  improvements?: string | null
  nextWeekPriorities?: string | null
  additionalNotes?: string | null
  status: ReviewStatus
  completedAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface WeeklyReviewRequest {
  weekStartDate: string
  summary?: string | null
  content?: string | null
  wins?: string | null
  challenges?: string | null
  lessonsLearned?: string | null
  improvements?: string | null
  nextWeekPriorities?: string | null
  additionalNotes?: string | null
  status?: ReviewStatus
}

export interface WeeklySummary {
  weekStartDate: string
  weekEndDate: string
  journalDaysCount: number
  moodDaysCount: number
  averageMood?: number | null
  averageEnergy?: number | null
  completedTasksCount: number
  totalTasksCount: number
  habitCheckinsCount: number
  totalIncome?: number
  totalExpense?: number
}

export interface WeeklyReviewFormData {
  // 1. Weekly Summary
  summaryOverview?: string
  threeWords?: string
  memorableEvent?: string

  // 2. Wins
  completedThings?: string
  proudOf?: string
  habitsMaintained?: string

  // 3. Lessons Learned
  notDoneWell?: string
  procrastinatedOn?: string
  rootCause?: string
  lessonLearned?: string

  // 4. Health & Wellbeing
  sleep?: string
  exercise?: string
  nutrition?: string
  mentalState?: string
  screenTime?: string

  // 6. Financial Review
  totalIncome?: string
  totalExpenses?: string
  biggestExpense?: string
  unnecessaryExpenses?: string
  financialLesson?: string

  // 7. Self-Improvement
  keep?: string
  stop?: string
  start?: string

  // 8. Next Week Priorities
  priority1?: string
  priority2?: string
  priority3?: string

  // 9. Reflection
  becomingWho?: string
  livingTrueValues?: string
  reminderForNextWeek?: string
}

